import asyncio
import sys
from pathlib import Path

from mcp import Client, StdioServerParameters
from ollama import AsyncClient

MODEL = "qwen3.5:2b"
MAX_STEPS = 8

# Tools that may run without asking. We decide this, not the model and not the server
SAFE_TOOLS = {"list_pantry", "get_recipe"}

# How to start our server: the same Python that runs this file, plus the path to server.py
SERVER = StdioServerParameters(
    command=sys.executable,
    args=[str(Path(__file__).with_name("server.py"))],
)


def to_ollama(tool):
    """An MCP tool and an Ollama tool hold the same three facts under different names."""
    return {
        "type": "function",
        "function": {"name": tool.name, "description": tool.description, "parameters": tool.input_schema},
    }


def to_text(result):
    text = "\n".join(block.text for block in result.content if block.type == "text")
    return f"ERROR: {text}" if result.is_error else text


def ask_user(name, arguments):
    answer = input(f"Allow {name}({arguments})? [y/N] ")
    return answer.strip().lower() == "y"


async def run_agent(goal, server=SERVER, approve=ask_user):
    model = AsyncClient()
    async with Client(server) as kitchen:
        # The agent no longer knows its tools in advance: it asks the server
        tools = [to_ollama(t) for t in (await kitchen.list_tools()).tools]
        messages = [
            {"role": "system", "content": "You are a kitchen assistant. Use the tools instead of guessing."},
            {"role": "user", "content": goal},
        ]
        for step in range(1, MAX_STEPS + 1):
            response = await model.chat(model=MODEL, messages=messages, tools=tools)
            messages.append(response.message)

            if not response.message.tool_calls:
                return response.message.content

            for call in response.message.tool_calls:
                name, arguments = call.function.name, dict(call.function.arguments)
                if name in SAFE_TOOLS or approve(name, arguments):
                    result = to_text(await kitchen.call_tool(name, arguments))
                else:
                    result = "The user said no. Do not try this again."
                print(f"[{step}] {name}({arguments}) -> {result}")
                messages.append({"role": "tool", "tool_name": name, "content": result})

    return "Stopped: too many steps."


if __name__ == "__main__":
    print(asyncio.run(run_agent("I want to cook menemen. Put whatever is missing on my shopping list.")))
