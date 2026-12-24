import importlib
import sys

import pytest
from conftest import wants

import server

MENEMEN = [
    wants("list_pantry"),
    wants("get_recipe", dish="menemen"),
    wants("add_to_shopping_list", item="peppers"),
    {"content": "Peppers are on your list."},
]


def fresh(name):
    sys.modules.pop(name, None)
    return importlib.import_module(name)


def test_agent_uses_tools_then_answers(model):
    model.replies = list(MENEMEN)
    agent = fresh("agent")
    assert agent.run_agent("menemen") == "Peppers are on your list."
    assert agent.SHOPPING == ["peppers"]
    assert len(model.tool_results()) == 3


def test_agent_stops_when_the_model_never_does(model):
    model.replies = [wants("list_pantry")]
    agent = fresh("agent")
    assert agent.run_agent("loop") == "Stopped: too many steps."
    assert len(model.requests) == agent.MAX_STEPS


def test_agent_sends_mistakes_back_to_the_model(model):
    model.replies = [wants("order_pizza"), wants("get_recipe", wrong="x"), {"content": "Sorry."}]
    assert fresh("agent").run_agent("pizza") == "Sorry."
    assert all("error" in r for r in model.tool_results())


def test_one_tool(model, capsys):
    model.replies = [wants("list_pantry"), {"content": "You have 4 eggs."}]
    fresh("one_tool")
    out = capsys.readouterr().out
    assert "The model asks for: list_pantry {}" in out and "You have 4 eggs." in out


@pytest.mark.anyio
async def test_mcp_agent_over_stdio_schema_and_result(model, tmp_path):
    model.replies = [wants("get_recipe", dish="menemen"), wants("get_recipe", dish="pizza"), {"content": "Done."}]
    agent = fresh("agent_mcp")
    assert await agent.run_agent("menemen") == "Done."      # starts the real server.py as a subprocess
    assert model.requests[0]["tools"][1]["function"]["parameters"]["required"] == ["dish"]
    assert "peppers" in model.tool_results()[0]
    assert model.tool_results()[1].startswith("ERROR:")


@pytest.mark.anyio
@pytest.mark.parametrize("answer, expected", [(True, ["peppers"]), (False, [])])
async def test_safe_agent_asks_before_writing(model, tmp_path, monkeypatch, answer, expected):
    monkeypatch.setattr(server, "SHOPPING_FILE", tmp_path / "shopping.json")
    model.replies = list(MENEMEN)
    asked = []
    agent = fresh("agent_safe")
    await agent.run_agent("menemen", server=server.mcp, approve=lambda name, args: asked.append(name) or answer)
    assert asked == ["add_to_shopping_list"]
    assert server.load_shopping() == expected
