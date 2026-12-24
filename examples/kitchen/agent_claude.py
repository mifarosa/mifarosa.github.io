from anthropic import Anthropic, beta_tool

from agent import MAX_STEPS, TOOLS, run_tool

MODEL = "PUT-A-MODEL-NAME-HERE"  # copy one from https://platform.claude.com/docs/en/about-claude/models/overview


def run_agent(goal):
    client = Anthropic()  # reads ANTHROPIC_API_KEY
    tools = [beta_tool(f).to_dict() for f in TOOLS.values()]
    messages = [{"role": "user", "content": goal}]
    for step in range(1, MAX_STEPS + 1):
        response = client.messages.create(
            model=MODEL,
            max_tokens=16000,
            system="You are a kitchen assistant. Use the tools instead of guessing.",
            messages=messages,
            tools=tools,
        )
        messages.append({"role": "assistant", "content": response.content})

        if response.stop_reason != "tool_use":
            text = "".join(block.text for block in response.content if block.type == "text")
            return text or f"Stopped: {response.stop_reason}"

        # All results of one step go back together, each with the id of the request it answers
        results = []
        for block in response.content:
            if block.type == "tool_use":
                result = run_tool(block.name, block.input)
                print(f"[{step}] {block.name}({block.input}) -> {result}")
                results.append({"type": "tool_result", "tool_use_id": block.id, "content": str(result)})
        messages.append({"role": "user", "content": results})

    return "Stopped: too many steps."


if __name__ == "__main__":
    print(run_agent("I want to cook menemen. Put whatever is missing on my shopping list."))
