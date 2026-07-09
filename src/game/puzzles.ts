import { normalize } from "./parser";
import type { GameState } from "./types";
import {
  addAchievement,
  addJournal,
  addScore,
  adjustParadox,
  adjustTrust,
  displayItem,
  hasFlag,
  isTarget,
  setFlag
} from "./world";

export function usePuzzle(state: GameState, itemId: string, targetRaw: string): string | null {
  const target = normalize(targetRaw);
  const location = state.location;

  if (itemId === "sonic_screwdriver" && isTarget(target, "console", "control panel", "central column")) {
    if (location !== "console_room") return "The sonic chirps helpfully, which is not the same as help.";
    if (!hasFlag(state, "console_stable")) {
      setFlag(state, "console_stable");
      setFlag(state, "london_coordinates_unlocked");
      if (!state.unlockedCoordinates.includes("london_1963")) state.unlockedCoordinates.push("london_1963");
      adjustParadox(state, -1);
      addScore(state, 15);
      addAchievement(state, "TARDIS Whisperer");
      addJournal(state, "London, 1963, is now reachable. The fracture has a Coal Hill accent.");
      return "You touch the sonic to the console's open seam. The screwdriver sings in seven tiny keys; the central column steadies from panic to merely offended. Coordinates burn across the scanner: London, 1963. A junkyard. A beginning with a hairline crack through it.";
    }
    return "The console is stable enough to disagree with your methods in a dignified wheeze.";
  }

  if (itemId === "dematerialization_circuit" && isTarget(target, "console", "control panel")) {
    if (location === "console_room") {
      adjustParadox(state, -1);
      addScore(state, 5);
      addJournal(state, "The dematerialization circuit is no longer trying to become a hat.");
      return "You reseat the dematerialization circuit. The TARDIS makes a grateful clonk, then pretends she meant to make that noise.";
    }
  }

  if (itemId === "tardis_key" && isTarget(target, "police box", "tardis", "blue box", "lock")) {
    if (location === "police_box_exterior") {
      setFlag(state, "police_box_unlocked");
      addScore(state, 5);
      return "The key turns in a lock that is older on the inside than the outside. The police box doors open onto impossible light.";
    }
  }

  if (itemId === "psychic_paper" && isTarget(target, "watchman", "guard", "night watchman")) {
    if (location === "junkyard_gate") {
      setFlag(state, "junkyard_gate_open");
      adjustTrust(state, "night_watchman", 1);
      addScore(state, 10);
      addJournal(state, "The junkyard watchman thinks you are from the Emergency Committee for Unusual Fog.");
      return "The watchman squints at the psychic paper. 'Emergency Committee for Unusual Fog?' He looks at the fog, decides this is above his pay grade, and opens the gate.";
    }
  }

  if (itemId === "jelly_babies" && isTarget(target, "watchman", "guard", "night watchman")) {
    if (location === "junkyard_gate") {
      setFlag(state, "junkyard_gate_open");
      addAchievement(state, "Sugar-Based Diplomacy");
      addScore(state, 8);
      return "The watchman accepts a jelly baby with grave suspicion. It survives inspection. The gate opens in the name of confectionery diplomacy.";
    }
  }

  if (itemId === "sonic_screwdriver" && isTarget(target, "television", "cracked television", "screen", "crack")) {
    if (location === "cracked_television_room") {
      if (!hasFlag(state, "television_scanned")) {
        return "The sonic squeals and throws a tiny spark into your sleeve. Scan the crack first; it is tuned to something more personal than electricity.";
      }
      return claimLondonShard(state, "sonic");
    }
  }

  if (itemId === "gallifreyan_cube" && isTarget(target, "television", "cracked television", "screen", "crack")) {
    if (location === "cracked_television_room") {
      adjustParadox(state, -1);
      return claimLondonShard(state, "cube");
    }
  }

  if (itemId === "scarf" && isTarget(target, "cable", "cables", "cable nest", "gap")) {
    if (location === "cable_nest") {
      setFlag(state, "cable_bridge");
      addScore(state, 10);
      addAchievement(state, "Fashion Engineering");
      return "You loop the scarf around a sparking cable trunk and pull. The absurd length becomes a safety line. For once, fashion has become engineering.";
    }
  }

  if (itemId === "perception_filter" && isTarget(target, "dalek", "damaged dalek")) {
    if (location === "dalek_logic_chamber") {
      return resolveDalek(
        state,
        "You tune the perception filter to 'unimportant maintenance problem.' The Dalek looks directly at you and decides you are beneath extermination paperwork."
      );
    }
  }

  if (itemId === "jelly_babies" && isTarget(target, "dalek", "damaged dalek")) {
    if (location === "dalek_logic_chamber") {
      addAchievement(state, "The Dalek Declines A Sweet");
      adjustTrust(state, "damaged_dalek", 1);
      return "The Dalek does not appreciate your offer of a jelly baby. It does, however, spend four valuable seconds classifying the object as weapon, insult, or dessert. That is almost a conversation.";
    }
  }

  if (itemId === "sonic_screwdriver" && isTarget(target, "dalek", "damaged dalek", "empathy relay", "relay")) {
    if (location === "dalek_logic_chamber") {
      if (hasFlag(state, "dalek_scanned")) {
        return resolveDalek(
          state,
          "You do not hack the Dalek. You give its damaged empathy relay one clear second without the war shouting over it. The eyestalk lowers. 'CONFLICTING DIRECTIVE.' The archive door releases."
        );
      }
      adjustParadox(state, 1);
      return "The sonic rattles against Dalek shielding. Brute forcing a war machine is a good way to make the war machine cross.";
    }
  }

  if (itemId === "temporal_shard" && isTarget(target, "console", "engine", "continuity engine")) {
    if (location === "console_room") return completeSlice(state);
  }

  return null;
}

export function scanPuzzle(state: GameState, targetRaw: string): string | null {
  const target = normalize(targetRaw);
  const location = state.location;
  if (location === "console_room" && isTarget(target, "crack", "time crack", "fracture", "console", "roundels")) {
    setFlag(state, "saw_time_crack");
    addJournal(state, "The fracture is not damage. It is an index mark, as if someone catalogued the Doctor's life.");
    return "The scan reads artron scar tissue, borrowed grief, and a label written in impossible negative time: CONTINUITY ENGINE / SOURCE MOMENT: BEGINNING.";
  }
  if (location === "cracked_television_room" && isTarget(target, "television", "screen", "crack", "cracked television")) {
    setFlag(state, "television_scanned");
    addScore(state, 5);
    return "The cracked television is receiving yesterday, tomorrow, and one broadcast that has never been made. The fracture will respond to sonic resonance or Gallifreyan geometry.";
  }
  if (location === "dalek_logic_chamber" && isTarget(target, "dalek", "damaged dalek", "relay")) {
    setFlag(state, "dalek_scanned");
    addJournal(
      state,
      "The Dalek's command lattice is damaged. An empathy relay is not supposed to be there, which means someone tried to teach it choice."
    );
    return "The Dalek casing screams war, but beneath the casing is a miswired empathy relay, pulsing like a terrified second heart. A careful sonic adjustment or a conversation about mercy could break the loop.";
  }
  if (location === "cable_nest" && isTarget(target, "cables", "cable", "gap")) {
    return "The cables are live with artron feedback. A long insulating object could make a bridge without making you crispy.";
  }
  return null;
}

export function openPuzzle(state: GameState, nounRaw: string): string | null {
  const noun = normalize(nounRaw);
  if (state.location === "console_room" && isTarget(noun, "panel", "control panel", "console panel")) {
    if (hasFlag(state, "console_panel_open")) {
      return "The panel is already open, exposing wires that look organized only in higher mathematics.";
    }
    setFlag(state, "console_panel_open");
    addScore(state, 3);
    return "The console panel swings open. Inside: wires, a scorched socket, a biscuit crumb from a previous century, and enough temporal charge to make your teeth remember being stars.";
  }
  if (state.location === "forgotten_door" && isTarget(noun, "door", "forgotten door")) {
    if (hasFlag(state, "forgotten_what")) {
      setFlag(state, "memory_gallery_secret");
      return "The door opens because, for one blessed moment, you cannot remember why it should not.";
    }
    return "The door refuses to open while you are paying attention to it. Rude, but thematically consistent.";
  }
  if (state.location === "junkyard_gate" && isTarget(noun, "gate")) {
    if (hasFlag(state, "junkyard_gate_open")) return "The gate is already open. It squeaks with the theatrical timing of a suspicious violin.";
    return "The gate is locked, and the watchman is very invested in keeping it that way.";
  }
  return null;
}

export function readPuzzle(state: GameState, nounRaw: string): string | null {
  const noun = normalize(nounRaw);
  if (state.location === "hidden_thal_archive" && isTarget(noun, "archive", "thal archive", "records")) {
    setFlag(state, "thal_archive_read");
    state.livesSaved += 1;
    state.violenceAvoided += 1;
    addScore(state, 15);
    addJournal(state, "The Thal archive contains a list of survivors displaced by the fracture. The names matter more than the mystery.");
    return "The Thal archive is not a battle plan. It is a list of names, allergies, birthdays, jokes, unfinished songs. A civilization reduced to data, still stubbornly alive. You copy the survivor coordinates into the TARDIS.";
  }
  if (isTarget(noun, "river diary", "diary") && state.inventory.includes("rivers_diary")) {
    return "The diary politely refuses to spoil you. Several pages have rearranged themselves into a crossword about archaeology.";
  }
  return null;
}

export function givePuzzle(state: GameState, itemId: string, npcId: string): string | null {
  if (itemId === "jelly_babies" && npcId === "sarah_jane") {
    adjustTrust(state, "sarah_jane", 1);
    addAchievement(state, "Old Friends, New Sweets");
    return "Sarah Jane accepts one with a smile that has seen too much and given up on being surprised. 'You still use sugar as a diplomatic instrument, then?'";
  }
  if (itemId === "psychic_paper" && npcId === "night_watchman") return usePuzzle(state, itemId, "watchman");
  if (itemId === "jelly_babies" && npcId === "night_watchman") return usePuzzle(state, itemId, "watchman");
  if (itemId === "jelly_babies" && npcId === "damaged_dalek") return usePuzzle(state, itemId, "dalek");
  return null;
}

export function combinePuzzle(state: GameState, itemA: string, itemB: string): string | null {
  const pair = new Set([itemA, itemB]);
  if (pair.has("artron_battery") && pair.has("vortex_manipulator")) {
    removeInventory(state, "artron_battery");
    removeInventory(state, "vortex_manipulator");
    addInventory(state, "charged_vortex_manipulator");
    addScore(state, 10);
    addAchievement(state, "Absolutely Not A Safe Idea");
    return "You clip the artron battery to the vortex manipulator. It wakes with a smug blue blink. This is now either a precision instrument or a wrist-mounted bad decision.";
  }
  if (pair.has("dalek_eyestalk_lens") && pair.has("timey_wimey_detector")) {
    removeInventory(state, "dalek_eyestalk_lens");
    removeInventory(state, "timey_wimey_detector");
    addInventory(state, "wideband_timey_wimey_detector");
    addScore(state, 8);
    return "The eyestalk lens snaps onto the detector. The readings become clearer and much more judgmental.";
  }
  return null;
}

export function distractPuzzle(state: GameState, npcId: string, toolRaw: string): string | null {
  const tool = normalize(toolRaw);
  if (npcId === "damaged_dalek" && state.location === "dalek_logic_chamber") {
    if (isTarget(tool, "paradox", "emotional paradox", "choice", "mercy")) {
      return resolveDalek(
        state,
        "You ask the Dalek to calculate the tactical value of mercy shown to an enemy who may become an ally. The logic loop blooms, cracks, and becomes a choice. The archive door opens."
      );
    }
    if (isTarget(tool, "jelly babies", "sweet")) return usePuzzle(state, "jelly_babies", "dalek");
  }
  return null;
}

export function rememberPuzzle(state: GameState, topicRaw = ""): string {
  const topic = normalize(topicRaw);
  if (isTarget(topic, "beginning", "coal hill", "1963", "junkyard")) {
    setFlag(state, "remembered_beginning");
    return "You remember that beginnings are never tidy. A strange child, worried teachers, a blue box in a junkyard. The fracture is hiding where curiosity first became a doorway.";
  }
  if (isTarget(topic, "mercy", "dalek", "choice")) {
    setFlag(state, "dalek_heard_mercy_argument");
    return "You remember that even a creature built as a weapon can be forced to notice the shape of a choice. Not rescued. Not excused. Not hopeless.";
  }
  if (isTarget(topic, "door", "forgotten door", "forget")) {
    setFlag(state, "forgotten_what");
    return "You make yourself forget what you came here to find. The door takes an interest.";
  }
  adjustParadox(state, 1);
  return "You remember something that has not happened to you yet. The TARDIS lights dim in polite alarm.";
}

export function resolveDalek(state: GameState, response: string): string {
  if (!hasFlag(state, "dalek_encounter_resolved")) {
    setFlag(state, "dalek_encounter_resolved");
    state.violenceAvoided += 1;
    addScore(state, 20);
    addAchievement(state, "Argument Over Armament");
    addJournal(state, "The damaged Dalek is no longer guarding the Thal archive. It is not redeemed. It is interrupted.");
  }
  return response;
}

function claimLondonShard(state: GameState, method: "sonic" | "cube"): string {
  if (state.inventory.includes("temporal_shard")) return "The television is only a television now, which is almost more suspicious.";
  addInventory(state, "temporal_shard");
  setFlag(state, "london_shard_claimed");
  addScore(state, 20);
  addAchievement(state, "The First Fracture");
  addJournal(state, "The London fracture shard is portable, which is comforting until you think about it.");
  if (method === "cube") {
    return "You place the Gallifreyan cube against the cracked screen. Geometry remembers geometry. A silver shard folds out of the broadcast and drops into your hand, cool as moonlight.";
  }
  return "You tune the sonic to the ache behind the broadcast. The cracked screen exhales a splinter of frozen Vortex light. It lands in your palm and tries to show you every goodbye at once.";
}

export function completeSlice(state: GameState): string {
  if (hasFlag(state, "slice_completed")) return "The London shard is already seated in the console, humming like a repaired memory.";
  setFlag(state, "slice_completed");
  addScore(state, 30);
  const ending = sliceEnding(state);
  addAchievement(state, `Ending: ${ending}`);
  addJournal(state, `Opening slice completed with the ${ending}.`);
  return `You set the London shard into the console. The TARDIS inhales. Across the scanner flicker Skaro, a library under dead stars, a red planet holding its breath, and a cathedral where every statue is too patient.\n\nSlice ending unlocked: ${ending}.\nThe Continuity Engine has noticed you. Good. Let it worry.`;
}

function sliceEnding(state: GameState): string {
  if (state.paradox >= 7) return "Paradox Bloom Ending";
  if ((state.trust.sarah_jane ?? 0) >= 3 && state.livesSaved > 0) return "Companion Ending";
  if (state.achievements.includes("Sugar-Based Diplomacy") || state.worn.includes("fez")) return "Trickster Ending";
  if (state.violenceAvoided > 0 && state.paradox <= 3) return "Doctor Ending";
  return "Lonely God Ending";
}

function removeInventory(state: GameState, itemId: string): void {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  state.worn = state.worn.filter((id) => id !== itemId);
}

function addInventory(state: GameState, itemId: string): void {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function optionalItemUse(itemId: string, targetRaw: string): string | null {
  const data = displayItem(itemId);
  void data;
  return null;
}
