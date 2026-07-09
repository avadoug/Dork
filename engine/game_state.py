from __future__ import annotations

from copy import deepcopy
from dataclasses import dataclass, field
from typing import Any


DEFAULT_STATS = {
    "sonic_skill": 4,
    "temporal_insight": 5,
    "empathy": 6,
    "bluff": 4,
    "engineering": 5,
    "history_lore": 5,
    "courage": 6,
    "paradox_stability": 6,
}


@dataclass
class GameState:
    location: str = "console_room"
    inventory: list[str] = field(default_factory=list)
    worn: list[str] = field(default_factory=list)
    room_items: dict[str, list[str]] = field(default_factory=dict)
    flags: dict[str, Any] = field(default_factory=dict)
    stats: dict[str, int] = field(default_factory=lambda: deepcopy(DEFAULT_STATS))
    trust: dict[str, int] = field(default_factory=dict)
    companion: str | None = None
    paradox: int = 1
    lives_saved: int = 0
    violence_avoided: int = 0
    lies_told: int = 0
    score: int = 0
    turns: int = 0
    mode: str = "story"
    visited: list[str] = field(default_factory=lambda: ["console_room"])
    journal: list[str] = field(default_factory=list)
    achievements: list[str] = field(default_factory=list)
    hint_counts: dict[str, int] = field(default_factory=dict)
    unlocked_coordinates: list[str] = field(default_factory=list)
    last_outside_room: str = "police_box_exterior"
    incarnation_flavor: str = "Undefined Doctor"

    @classmethod
    def new_game(cls) -> "GameState":
        state = cls()
        state.inventory = ["tardis_key"]
        state.flags = {
            "console_unstable": True,
            "opening_seen": False,
            "round_things_joke": False,
            "slice_completed": False,
        }
        state.trust = {
            "sarah_jane": 1,
            "night_watchman": 0,
            "damaged_dalek": -2,
            "k9_echo": 1,
            "archivist_echo": 0,
        }
        state.journal = [
            "The TARDIS is bucking in the Vortex. Something is stealing moments from history and filing them like evidence."
        ]
        return state

    def initialize_world_items(self, rooms: dict[str, Any]) -> None:
        if self.room_items:
            return
        self.room_items = {
            room_id: list(room.get("items", [])) for room_id, room in rooms.items()
        }

    def to_dict(self) -> dict[str, Any]:
        return {
            "location": self.location,
            "inventory": self.inventory,
            "worn": self.worn,
            "room_items": self.room_items,
            "flags": self.flags,
            "stats": self.stats,
            "trust": self.trust,
            "companion": self.companion,
            "paradox": self.paradox,
            "lives_saved": self.lives_saved,
            "violence_avoided": self.violence_avoided,
            "lies_told": self.lies_told,
            "score": self.score,
            "turns": self.turns,
            "mode": self.mode,
            "visited": self.visited,
            "journal": self.journal,
            "achievements": self.achievements,
            "hint_counts": self.hint_counts,
            "unlocked_coordinates": self.unlocked_coordinates,
            "last_outside_room": self.last_outside_room,
            "incarnation_flavor": self.incarnation_flavor,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> "GameState":
        state = cls()
        for key, value in data.items():
            if hasattr(state, key):
                setattr(state, key, value)
        return state

    def copy(self) -> "GameState":
        return GameState.from_dict(deepcopy(self.to_dict()))

    def has_item(self, item_id: str) -> bool:
        return item_id in self.inventory

    def add_item(self, item_id: str) -> None:
        if item_id not in self.inventory:
            self.inventory.append(item_id)

    def remove_item(self, item_id: str) -> None:
        if item_id in self.inventory:
            self.inventory.remove(item_id)
        if item_id in self.worn:
            self.worn.remove(item_id)

    def is_wearing(self, item_id: str) -> bool:
        return item_id in self.worn

    def set_flag(self, name: str, value: Any = True) -> None:
        self.flags[name] = value

    def has_flag(self, name: str) -> bool:
        return bool(self.flags.get(name))

    def add_score(self, amount: int) -> None:
        self.score += amount

    def adjust_paradox(self, amount: int) -> None:
        self.paradox = max(0, min(10, self.paradox + amount))

    def add_journal(self, entry: str) -> None:
        if entry not in self.journal:
            self.journal.append(entry)

    def add_achievement(self, achievement: str) -> bool:
        if achievement in self.achievements:
            return False
        self.achievements.append(achievement)
        return True

    def adjust_trust(self, npc_id: str, amount: int) -> None:
        self.trust[npc_id] = max(-5, min(5, self.trust.get(npc_id, 0) + amount))

    def mark_visited(self, room_id: str) -> None:
        if room_id not in self.visited:
            self.visited.append(room_id)
