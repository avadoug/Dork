from __future__ import annotations

import argparse
import json
import mimetypes
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import secrets
from typing import Any
from urllib.parse import parse_qs, urlparse

from engine.commands import Game


ROOT = Path(__file__).resolve().parent
WEB_ROOT = ROOT / "web"
SESSIONS: dict[str, Game] = {}


def game_summary(game: Game) -> dict[str, Any]:
    state = game.state
    room = game.world.room(state.location)
    return {
        "location": room["name"],
        "zone": room.get("zone", "Unknown"),
        "score": state.score,
        "turns": state.turns,
        "paradox": state.paradox,
        "mode": state.mode,
        "inventory": [game.world.display_item(item) for item in state.inventory],
        "worn": [game.world.display_item(item) for item in state.worn],
        "achievements": list(state.achievements),
        "companion": game.world.display_npc(state.companion) if state.companion else "",
        "flags": {
            "console_stable": state.has_flag("console_stable"),
            "london_shard_claimed": state.has_flag("london_shard_claimed"),
            "dalek_resolved": state.has_flag("dalek_encounter_resolved"),
            "slice_completed": state.has_flag("slice_completed"),
        },
    }


class FracturedVortexHandler(SimpleHTTPRequestHandler):
    server_version = "FracturedVortex/1.0"

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, directory=str(WEB_ROOT), **kwargs)

    def log_message(self, format: str, *args: Any) -> None:
        print(f"{self.address_string()} - {format % args}")

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/api/state":
            game, session_id = self._get_game()
            self._send_json({"state": game_summary(game)}, session_id=session_id)
            return
        if parsed.path == "/health":
            self._send_json({"ok": True})
            return
        if parsed.path == "/":
            self.path = "/index.html"
        super().do_GET()

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/api/start":
            params = parse_qs(parsed.query)
            reset = params.get("reset", ["0"])[0] in {"1", "true", "yes"}
            game, session_id = self._get_game(reset=reset)
            text = game.start_text()
            self._send_json({"response": text, "state": game_summary(game)}, session_id=session_id)
            return

        if parsed.path == "/api/command":
            game, session_id = self._get_game()
            payload = self._read_json()
            command = str(payload.get("command", "")).strip()
            if not command:
                self._send_json({"response": "The silence does not parse, but it has excellent dramatic timing.", "state": game_summary(game)}, session_id=session_id)
                return
            response = game.handle(command)
            self._send_json({"response": response, "state": game_summary(game)}, session_id=session_id)
            return

        self.send_error(HTTPStatus.NOT_FOUND, "Unknown API route")

    def guess_type(self, path: str) -> str:
        if path.endswith(".webmanifest"):
            return "application/manifest+json"
        return mimetypes.guess_type(path)[0] or "application/octet-stream"

    def _read_json(self) -> dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8"))
            return data if isinstance(data, dict) else {}
        except json.JSONDecodeError:
            return {}

    def _get_game(self, reset: bool = False) -> tuple[Game, str]:
        session_id = self._session_id()
        if reset or session_id not in SESSIONS:
            SESSIONS[session_id] = Game()
        return SESSIONS[session_id], session_id

    def _session_id(self) -> str:
        cookie = self.headers.get("Cookie", "")
        for part in cookie.split(";"):
            name, _, value = part.strip().partition("=")
            if name == "fv_session" and value:
                return value
        return secrets.token_urlsafe(18)

    def _send_json(self, data: dict[str, Any], session_id: str | None = None) -> None:
        body = json.dumps(data).encode("utf-8")
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        if session_id:
            self.send_header("Set-Cookie", f"fv_session={session_id}; Path=/; SameSite=Lax")
        self.end_headers()
        self.wfile.write(body)


def main() -> None:
    parser = argparse.ArgumentParser(description="Run the Fractured Vortex web server.")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()

    server = ThreadingHTTPServer((args.host, args.port), FracturedVortexHandler)
    print(f"Doctor Who: The Fractured Vortex web build")
    print(f"Serving on http://{args.host}:{args.port}")
    print("Press Ctrl+C to stop.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
