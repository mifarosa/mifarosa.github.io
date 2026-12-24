import json
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

import pytest


class FakeOllama:
    """Answers /api/chat with prepared replies, so tests need no model. Keeps every request it got."""

    def __init__(self):
        self.replies, self.requests = [], []
        fake = self

        class Handler(BaseHTTPRequestHandler):
            def do_POST(self):
                fake.requests.append(json.loads(self.rfile.read(int(self.headers["Content-Length"]))))
                reply = fake.replies.pop(0) if len(fake.replies) > 1 else fake.replies[0]
                body = json.dumps({"model": "fake", "done": True, "message": {"role": "assistant", "content": "", **reply}}).encode()
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

            def log_message(self, *args):
                pass

        self.http = HTTPServer(("127.0.0.1", 0), Handler)
        threading.Thread(target=self.http.serve_forever, daemon=True).start()
        self.url = f"http://127.0.0.1:{self.http.server_port}"

    def tool_results(self):
        return [m["content"] for m in self.requests[-1]["messages"] if m["role"] == "tool"]


def wants(name, **arguments):
    return {"tool_calls": [{"function": {"name": name, "arguments": arguments}}]}


@pytest.fixture
def anyio_backend():
    return "asyncio"


@pytest.fixture
def model(monkeypatch):
    import ollama

    fake = FakeOllama()
    # Point both the module-level chat() and AsyncClient() at the fake
    monkeypatch.setenv("OLLAMA_HOST", fake.url)
    monkeypatch.setattr("ollama.chat", ollama.Client(host=fake.url).chat)
    yield fake
    fake.http.shutdown()
