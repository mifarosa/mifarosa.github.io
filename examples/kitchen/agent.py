from ollama import chat

MODEL = "qwen3.5:2b"
MAX_STEPS = 8

PANTRY = {"eggs": "4", "tomatoes": "3", "onions": "1", "rice": "500 g"}
RECIPES = {
    "menemen": ["eggs", "tomatoes", "peppers"],
    "tomato rice": ["rice", "tomatoes", "onions"],
}
SHOPPING = []


# ---- Tools: ordinary functions. The docstring tells the model when to use each one ----
def list_pantry() -> dict:
    """List every ingredient in the pantry with its amount."""
    return PANTRY


def get_recipe(dish: str) -> dict:
    """Get the ingredients a dish needs.

    Args:
        dish: Name of the dish in lower case, for example "menemen"
    """
    if dish.lower() not in RECIPES:
        return {"error": f"No recipe for {dish}. Known dishes: {', '.join(RECIPES)}"}
    return {"dish": dish.lower(), "needs": RECIPES[dish.lower()]}


def add_to_shopping_list(item: str) -> dict:
    """Add one missing ingredient to the shopping list.

    Args:
        item: The ingredient to buy
    """
    if item not in SHOPPING:
        SHOPPING.append(item)
    return {"shopping_list": SHOPPING}


TOOLS = {f.__name__: f for f in [list_pantry, get_recipe, add_to_shopping_list]}


def run_tool(name, arguments):
    """Run one tool. Errors go back to the model as text, so it can correct itself."""
    if name not in TOOLS:
        return {"error": f"There is no tool called {name}"}
    try:
        return TOOLS[name](**arguments)
    except Exception as error:
        return {"error": str(error)}


# ---- The agent: a loop around the model ----
def run_agent(goal):
    messages = [
        {"role": "system", "content": "You are a kitchen assistant. Use the tools instead of guessing."},
        {"role": "user", "content": goal},
    ]
    for step in range(1, MAX_STEPS + 1):
        response = chat(model=MODEL, messages=messages, tools=list(TOOLS.values()))
        messages.append(response.message)

        if not response.message.tool_calls:      # no tool wanted: this is the answer
            return response.message.content

        for call in response.message.tool_calls:
            name, arguments = call.function.name, dict(call.function.arguments)
            result = run_tool(name, arguments)
            print(f"[{step}] {name}({arguments}) -> {result}")
            messages.append({"role": "tool", "tool_name": name, "content": str(result)})

    return "Stopped: too many steps."


if __name__ == "__main__":
    print(run_agent("I want to cook menemen. Put whatever is missing on my shopping list."))
