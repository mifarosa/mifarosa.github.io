from ollama import chat

MODEL = "qwen3:4b"

response = chat(
    model=MODEL,
    messages=[{"role": "user", "content": "Say hello in one short sentence."}],
)
print(response.message.content)
