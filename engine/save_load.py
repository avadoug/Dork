from __future__ import annotations

import json
from pathlib import Path

from engine.game_state import GameState


SAVE_DIR = Path(__file__).resolve().parent.parent / "saves"


def _slot_path(slot: str) -> Path:
    safe = "".join(ch for ch in slot if ch.isalnum() or ch in {"_", "-"}).strip()
    if not safe:
        safe = "autosave"
    return SAVE_DIR / f"{safe}.json"


def save_state(state: GameState, slot: str = "autosave") -> Path:
    SAVE_DIR.mkdir(parents=True, exist_ok=True)
    path = _slot_path(slot)
    with path.open("w", encoding="utf-8") as handle:
        json.dump(state.to_dict(), handle, indent=2)
    return path


def load_state(slot: str = "autosave") -> GameState:
    path = _slot_path(slot)
    with path.open("r", encoding="utf-8") as handle:
        return GameState.from_dict(json.load(handle))
