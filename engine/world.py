from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from engine.parser import normalize


class World:
    def __init__(self, data_dir: str | Path | None = None) -> None:
        self.data_dir = Path(data_dir or Path(__file__).resolve().parent.parent / "data")
        self.rooms: dict[str, Any] = self._load("rooms.json")
        self.items: dict[str, Any] = self._load("items.json")
        self.npcs: dict[str, Any] = self._load("npcs.json")
        self.dialogue: dict[str, Any] = self._load("dialogue.json")
        self.puzzles: dict[str, Any] = self._load("puzzles.json")
        self.events: dict[str, Any] = self._load("events.json")

    def _load(self, filename: str) -> dict[str, Any]:
        with (self.data_dir / filename).open("r", encoding="utf-8") as handle:
            return json.load(handle)

    def room(self, room_id: str) -> dict[str, Any]:
        return self.rooms[room_id]

    def item(self, item_id: str) -> dict[str, Any]:
        return self.items[item_id]

    def npc(self, npc_id: str) -> dict[str, Any]:
        return self.npcs[npc_id]

    def object_data(self, room_id: str, object_id: str) -> dict[str, Any]:
        return self.rooms[room_id].get("objects", {})[object_id]

    def display_item(self, item_id: str) -> str:
        return self.items[item_id]["name"]

    def display_npc(self, npc_id: str) -> str:
        return self.npcs[npc_id]["name"]

    def aliases_for_item(self, item_id: str) -> set[str]:
        data = self.items[item_id]
        aliases = set(data.get("aliases", []))
        aliases.add(data["name"])
        aliases.add(item_id.replace("_", " "))
        return {normalize(alias) for alias in aliases}

    def aliases_for_npc(self, npc_id: str) -> set[str]:
        data = self.npcs[npc_id]
        aliases = set(data.get("aliases", []))
        aliases.add(data["name"])
        aliases.add(npc_id.replace("_", " "))
        return {normalize(alias) for alias in aliases}

    def aliases_for_object(self, room_id: str, object_id: str) -> set[str]:
        data = self.object_data(room_id, object_id)
        aliases = set(data.get("aliases", []))
        aliases.add(data.get("name", object_id.replace("_", " ")))
        aliases.add(object_id.replace("_", " "))
        return {normalize(alias) for alias in aliases}

    def resolve_item(
        self,
        name: str,
        state: Any,
        include_inventory: bool = True,
        include_room: bool = True,
        include_all: bool = False,
    ) -> str | None:
        needle = normalize(name)
        candidates: list[str] = []
        if include_inventory:
            candidates.extend(state.inventory)
        if include_room:
            candidates.extend(state.room_items.get(state.location, []))
        if include_all:
            candidates.extend(self.items.keys())

        seen: set[str] = set()
        for item_id in candidates:
            if item_id in seen or item_id not in self.items:
                continue
            seen.add(item_id)
            aliases = self.aliases_for_item(item_id)
            if needle in aliases or any(alias.startswith(needle) for alias in aliases):
                return item_id
        return None

    def resolve_npc(self, name: str, state: Any, include_companion: bool = True) -> str | None:
        needle = normalize(name)
        candidates = list(self.room(state.location).get("npcs", []))
        if include_companion and state.companion:
            candidates.append(state.companion)
        for npc_id in candidates:
            if npc_id not in self.npcs:
                continue
            aliases = self.aliases_for_npc(npc_id)
            if needle in aliases or any(alias.startswith(needle) for alias in aliases):
                return npc_id
        return None

    def resolve_object(self, name: str, state: Any) -> str | None:
        needle = normalize(name)
        for object_id, data in self.room(state.location).get("objects", {}).items():
            hidden_flag = data.get("hidden_until_flag")
            if hidden_flag and not state.has_flag(hidden_flag):
                continue
            aliases = self.aliases_for_object(state.location, object_id)
            if needle in aliases or any(alias.startswith(needle) for alias in aliases):
                return object_id
        return None

    def exit_for(self, room_id: str, direction: str) -> dict[str, Any] | None:
        exits = self.rooms[room_id].get("exits", {})
        if direction not in exits:
            return None
        raw = exits[direction]
        if isinstance(raw, str):
            return {"to": raw}
        return raw

    def visible_exits(self, room_id: str, state: Any) -> list[str]:
        visible: list[str] = []
        for direction, raw in self.rooms[room_id].get("exits", {}).items():
            data = {"to": raw} if isinstance(raw, str) else raw
            hidden_until = data.get("hidden_until_flag")
            if hidden_until and not state.has_flag(hidden_until):
                continue
            visible.append(direction)
        return visible

    def npcs_in_room(self, state: Any) -> list[str]:
        npcs = list(self.room(state.location).get("npcs", []))
        if state.companion and state.companion not in npcs:
            npcs.append(state.companion)
        return npcs

    def current_zone(self, state: Any) -> str:
        return self.room(state.location).get("zone", "Unknown")
