import { rooms } from "@/data/worldData";
import type { GameState, GameStats } from "./types";

export const defaultStats: GameStats = {
  sonic_skill: 4,
  temporal_insight: 5,
  empathy: 6,
  bluff: 4,
  engineering: 5,
  history_lore: 5,
  courage: 6,
  paradox_stability: 6
};

export function initialRoomItems(): Record<string, string[]> {
  return Object.fromEntries(Object.entries(rooms).map(([id, data]) => [id, [...(data.items ?? [])]]));
}

export function createNewGameState(): GameState {
  return {
    location: "console_room",
    inventory: ["tardis_key"],
    worn: [],
    roomItems: initialRoomItems(),
    flags: {
      console_unstable: true,
      opening_seen: false,
      round_things_joke: false,
      slice_completed: false
    },
    stats: { ...defaultStats },
    trust: {
      sarah_jane: 1,
      night_watchman: 0,
      damaged_dalek: -2,
      k9_echo: 1,
      archivist_echo: 0
    },
    companion: null,
    paradox: 1,
    livesSaved: 0,
    violenceAvoided: 0,
    liesTold: 0,
    score: 0,
    turns: 0,
    mode: "story",
    visited: ["console_room"],
    journal: [
      "The TARDIS is bucking in the Vortex. Something is stealing moments from history and filing them like evidence."
    ],
    achievements: [],
    hintCounts: {},
    unlockedCoordinates: [],
    lastOutsideRoom: "police_box_exterior",
    incarnationFlavor: "Undefined Doctor"
  };
}
