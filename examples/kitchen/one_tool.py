from ollama import chat

MODEL = "qwen3.5:2b"

PANTRY = {"eggs": "4", "tomatoes": "3", "onions": "1", "rice": "500 g"}


def list_pantry() -> dict:
    """List every ingredient in the pantry with its amount."""
    return PANTRY


messages = [{"role": "user", "content": "How many eggs do I have?"}]

# 1. Send the question together with the tool the model may ask for
response = chat(model=MODEL, messages=messages, tools=[list_pantry])
messages.append(response.message)

# 2. The model does not run anything. It only tells us which tool it wants
for call in response.message.tool_calls or []:
    print("The model asks for:", call.function.name, dict(call.function.arguments))

    # 3. Our code runs the function and adds the result to the conversation
    result = list_pantry()
    messages.append({"role": "tool", "tool_name": call.function.name, "content": str(result)})

# 4. Ask again. Now the model can read the result
response = chat(model=MODEL, messages=messages, tools=[list_pantry])
print(response.message.content)
