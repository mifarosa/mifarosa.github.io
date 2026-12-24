import json
from pathlib import Path

from mcp.server import MCPServer
from mcp.server.mcpserver.exceptions import ToolError
from mcp.types import ToolAnnotations

mcp = MCPServer("Kitchen")

PANTRY = {"eggs": "4", "tomatoes": "3", "onions": "1", "rice": "500 g"}
RECIPES = {
    "menemen": ["eggs", "tomatoes", "peppers"],
    "tomato rice": ["rice", "tomatoes", "onions"],
}

# Next to this file, so the list survives a restart no matter where the server is started from
SHOPPING_FILE = Path(__file__).with_name("shopping.json")


def load_shopping() -> list[str]:
    return json.loads(SHOPPING_FILE.read_text()) if SHOPPING_FILE.exists() else []


@mcp.tool(annotations=ToolAnnotations(read_only_hint=True))
def list_pantry() -> dict[str, str]:
    """List every ingredient in the pantry with its amount."""
    return PANTRY


@mcp.tool(annotations=ToolAnnotations(read_only_hint=True))
def get_recipe(dish: str) -> list[str]:
    """Get the ingredients a dish needs. Use the dish name in lower case, for example "menemen"."""
    if dish.lower() not in RECIPES:
        raise ToolError(f"No recipe for {dish}. Known dishes: {', '.join(RECIPES)}")
    return RECIPES[dish.lower()]


@mcp.tool()
def add_to_shopping_list(item: str) -> list[str]:
    """Add one missing ingredient to the shopping list and return the whole list."""
    items = load_shopping()
    if item not in items:
        items.append(item)
        SHOPPING_FILE.write_text(json.dumps(items))
    return items


@mcp.resource("kitchen://shopping-list")
def shopping_list() -> str:
    """The current shopping list, one item per line."""
    return "\n".join(load_shopping()) or "The list is empty."


@mcp.prompt()
def plan_dinner(dish: str) -> str:
    """Check a dish against the pantry and list what to buy."""
    return f"I want to cook {dish}. Check my pantry and add whatever is missing to the shopping list."


if __name__ == "__main__":
    mcp.run()
