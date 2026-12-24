import importlib
import json
import sys

import pytest

anthropic = pytest.importorskip("anthropic")
httpx = pytest.importorskip("httpx2")


def test_claude_agent_runs_the_same_tools(monkeypatch):
    turns = [
        ([{"type": "tool_use", "id": "a", "name": "get_recipe", "input": {"dish": "menemen"}},
          {"type": "tool_use", "id": "b", "name": "list_pantry", "input": {}}], "tool_use"),
        ([{"type": "text", "text": "Buy peppers."}], "end_turn"),
    ]
    seen = []

    def answer(request):
        seen.append(json.loads(request.content))
        content, stop = turns[len(seen) - 1]
        return httpx.Response(200, json={
            "id": "m", "type": "message", "role": "assistant", "model": "fake", "content": content,
            "stop_reason": stop, "stop_sequence": None, "usage": {"input_tokens": 1, "output_tokens": 1}})

    client = anthropic.Anthropic(api_key="fake", http_client=httpx.Client(transport=httpx.MockTransport(answer)))
    monkeypatch.setattr(anthropic, "Anthropic", lambda: client)
    sys.modules.pop("agent_claude", None)
    assert importlib.import_module("agent_claude").run_agent("menemen") == "Buy peppers."
    assert seen[0]["tools"][1]["input_schema"]["required"] == ["dish"]
    assert [r["tool_use_id"] for r in seen[1]["messages"][2]["content"]] == ["a", "b"]
