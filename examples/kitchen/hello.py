from ollama import chat

MODEL = "qwen3.5:2b"

response = chat(
    model=MODEL,
    messages=[{"role": "user", "content": "Say hello in one short sentence."}],
    think=False,  # answer right away instead of reasoning at length first
)
print(response.message.content)
