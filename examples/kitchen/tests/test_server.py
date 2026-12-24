import pytest
from mcp import Client

import server


@pytest.fixture
def anyio_backend():
    return "asyncio"


@pytest.fixture(autouse=True)
def empty_list(tmp_path, monkeypatch):
    monkeypatch.setattr(server, "SHOPPING_FILE", tmp_path / "shopping.json")


@pytest.mark.anyio
async def test_lists_the_three_tools():
    async with Client(server.mcp) as client:
        assert [t.name for t in (await client.list_tools()).tools] == ["list_pantry", "get_recipe", "add_to_shopping_list"]


@pytest.mark.anyio
async def test_adding_twice_keeps_one_item():
    async with Client(server.mcp) as client:
        await client.call_tool("add_to_shopping_list", {"item": "peppers"})
        result = await client.call_tool("add_to_shopping_list", {"item": "peppers"})
        assert result.structured_content == {"result": ["peppers"]}
        assert (await client.read_resource("kitchen://shopping-list")).contents[0].text == "peppers"


@pytest.mark.anyio
async def test_unknown_dish_is_an_error_the_model_can_read():
    async with Client(server.mcp) as client:
        result = await client.call_tool("get_recipe", {"dish": "pizza"})
        assert result.is_error
        assert "Known dishes: menemen, tomato rice" in result.content[0].text
