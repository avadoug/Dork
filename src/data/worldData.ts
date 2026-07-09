import roomsJson from "../../data/rooms.json";
import itemsJson from "../../data/items.json";
import npcsJson from "../../data/npcs.json";
import puzzlesJson from "../../data/puzzles.json";
import eventsJson from "../../data/events.json";

import type { Item, NPC, Puzzle, Room } from "@/game/types";

export const rooms = roomsJson as Record<string, Room>;
export const items = itemsJson as Record<string, Item>;
export const npcs = npcsJson as Record<string, NPC>;
export const puzzles = puzzlesJson as Record<string, Puzzle>;
export const events = eventsJson as {
  achievements: string[];
  full_game_flags_reserved: string[];
};
