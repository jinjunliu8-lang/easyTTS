"""Kokoro speech synthesis bound to this computer's loopback interface."""

import io
import json
import re
import wave
from functools import lru_cache
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

import numpy as np
from kokoro_onnx import Kokoro

HOST = "127.0.0.1"
PORT = 8765
MODELS = Path(__file__).resolve().parent / "models"
VOICE = "af_heart"
engine: Kokoro


@lru_cache(maxsize=64)
def synthesize(text: str) -> bytes:
    samples, rate = engine.create(text, voice=VOICE, speed=1.0, lang="en-us")
    if not samples.size:
        raise ValueError("No speech generated")
    pcm = (np.clip(samples, -1, 1) * 32767).astype("<i2")
    output = io.BytesIO()
    with wave.open(output, "wb") as audio:
        audio.setparams((1, 2, rate, 0, "NONE", "not compressed"))
        audio.writeframes(pcm.tobytes())
    return output.getvalue()


class Handler(BaseHTTPRequestHandler):
    def reply(self, status: int, content_type: str, body: bytes) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:
        if self.path == "/health" and self.headers.get("Host") == f"{HOST}:{PORT}":
            self.reply(200, "application/json", b'{"ready":true}')
        else:
            self.send_error(404)

    def do_POST(self) -> None:
        if self.path != "/speak":
            self.send_error(404)
            return
        origin = self.headers.get("Origin", "")
        if (
            self.headers.get("Host") != f"{HOST}:{PORT}"
            or self.headers.get("X-EasyTTS") != "1"
            or (origin and not re.fullmatch(r"chrome-extension://[a-p]{32}", origin))
        ):
            self.send_error(403)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 8192 or self.headers.get_content_type() != "application/json":
                raise ValueError("Invalid request")
            request = json.loads(self.rfile.read(length))
            text = request.get("text") if isinstance(request, dict) else None
            if not isinstance(text, str) or not 0 < len(text) <= 600:
                raise ValueError("Invalid text")
            text = re.sub(r"^\d{1,3}[.)]\s+", "", " ".join(text.split()))
            if not re.search(r"[a-zA-Z]", text):
                raise ValueError("English text required")
        except (ValueError, UnicodeError):
            self.send_error(400)
            return
        try:
            audio = synthesize(text)
        except Exception:
            self.log_error("Speech synthesis failed")
            self.send_error(500)
            return
        self.reply(200, "audio/wav", audio)


class LocalServer(HTTPServer):
    def get_request(self):
        connection, address = super().get_request()
        connection.settimeout(5)
        return connection, address


if __name__ == "__main__":
    with LocalServer((HOST, PORT), Handler) as server:
        engine = Kokoro(str(MODELS / "kokoro-v1.0.onnx"), str(MODELS / "voices-v1.0.bin"))
        synthesize("Ready.")
        print(f"easyTTS ready at http://{HOST}:{PORT}", flush=True)
        server.serve_forever()
