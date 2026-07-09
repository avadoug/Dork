import { items, puzzles, rooms } from "@/data/worldData";
import { askNpc, talkTo, tellNpc } from "./dialogue";
import { createNewGameState } from "./gameState";
import { parseCommand, normalize } from "./parser";
import {
  combinePuzzle,
  distractPuzzle,
  givePuzzle,
  openPuzzle,
  readPuzzle,
  rememberPuzzle,
  resolveDalek,
  scanPuzzle,
  usePuzzle
} from "./puzzles";
import type { CommandResult, GameMode, GameState, ParsedCommand } from "./types";
import {
  addAchievement,
  addScore,
  adjustParadox,
  cloneState,
  displayItem,
  displayNpc,
  exitFor,
  hasFlag,
  isTarget,
  item,
  markVisited,
  npc,
  npcsInRoom,
  resolveItem,
  resolveNpc,
  resolveObject,
  room,
  setFlag,
  visibleExits
} from "./world";

export function startText(state: GameState): string {
  setFlag(state, "opening_seen");
  return `Doctor Who: The Fractured Vortex
A parser adventure for private fan play.

The TARDIS is falling sideways through a storm of borrowed memories. Somewhere beyond the doors, a machine is stealing important moments and pinning them in place.

Type HELP for commands. Type LOOK whenever reality seems too pleased with itself.

${look(state)}`;
}

export function newGameWithIntro(): { state: GameState; response: string } {
  const state = createNewGameState();
  return { state, response: startText(state) };
}

export function handleCommand(stateInput: GameState, raw: string, lastCommand = ""): CommandResult {
  let state = cloneState(stateInput);
  let parsed = parseCommand(raw);

  if (parsed.verb === "again") {
    if (!lastCommand) return { state, response: "Again what? The TARDIS has many faults, but mind-reading remains optional." };
    parsed = parseCommand(lastCommand);
  }

  if (parsed.verb === "save") return { state, response: "Manual save complete. The browser has tucked this timeline into LocalStorage.", event: "save" };
  if (parsed.verb === "load") return { state, response: "Loading the last saved timeline.", event: "load" };
  if (parsed.verb === "restart") return { state, response: "Restart requested.", event: "restart" };

  const noTurn = new Set(["empty", "look", "inventory", "help", "map", "score", "stats", "journal", "achievements"]);
  if (!noTurn.has(parsed.verb)) state.turns += 1;

  const response = dispatch(state, parsed);
  return {
    state,
    response: appendTurnEffects(state, response, parsed)
  };
}

function dispatch(state: GameState, parsed: ParsedCommand): string {
  switch (parsed.verb) {
    case "empty":
      return "The silence does not parse, but it has excellent dramatic timing.";
    case "unknown":
      return helpfulUnknown(parsed.noun ?? parsed.raw);
    case "quit":
      return "You step away from the console. The universe keeps a bookmark.";
    case "look":
      return look(state);
    case "examine":
      return examine(state, parsed.noun ?? "");
    case "inventory":
      return inventory(state);
    case "help":
      return help();
    case "map":
      return mapText(state);
    case "score":
      return score(state);
    case "stats":
      return stats(state);
    case "journal":
      return journal(state);
    case "achievements":
      return achievements(state);
    case "move":
      return move(state, parsed.noun ?? "", parsed.target ?? "");
    case "take":
      return take(state, parsed.noun ?? "");
    case "drop":
      return drop(state, parsed.noun ?? "");
    case "wear":
      return wear(state, parsed.noun ?? "");
    case "remove":
      return remove(state, parsed.noun ?? "");
    case "use":
      return use(state, parsed.noun ?? "", parsed.target ?? "");
    case "scan":
      return scan(state, parsed.noun || "area");
    case "talk":
      return talk(state, parsed.noun ?? "");
    case "ask":
      return ask(state, parsed.noun ?? "", parsed.topic ?? "");
    case "tell":
      return tell(state, parsed.noun ?? "", parsed.topic ?? "");
    case "give":
      return give(state, parsed.noun ?? "", parsed.target ?? "");
    case "distract":
      return distract(state, parsed.noun ?? "", parsed.target ?? "");
    case "combine":
      return combine(state, parsed.noun ?? "", parsed.target ?? "");
    case "read":
      return read(state, parsed.noun ?? "");
    case "open":
      return open(state, parsed.noun ?? "");
    case "close":
      return `You close ${parsed.noun ?? "that"}. Somewhere, a draught feels personally rejected.`;
    case "unlock":
      return unlock(state, parsed.noun ?? "", parsed.target ?? "");
    case "lock":
      return "Locking things is rarely where the fun starts.";
    case "remember":
      return rememberPuzzle(state, parsed.noun ?? "");
    case "travel":
      return travel(state, parsed.noun ?? "");
    case "hint":
      return hint(state, parsed.noun ?? "");
    case "wait":
      return wait(state);
    case "listen":
      return room(state.location).sound ?? "You hear the soft old argument between time and space.";
    case "smell":
      return room(state.location).smell ?? "It smells faintly of dust, ozone, and decisions.";
    case "mode":
      return mode(state, parsed.noun ?? "");
    case "undo":
      return "Use the web console's timeline controls for undo in a future build. For now, LOAD restores your last saved timeline.";
    case "regenerate":
      return regenerate(state);
    default:
      return helpfulUnknown(parsed.raw);
  }
}

export function look(state: GameState): string {
  const current = room(state.location);
  const parts = [current.name, "", current.description];
  if (state.location === "console_room" && hasFlag(state, "console_stable")) {
    parts.push("The console has settled into a wary glow. London, 1963, pulses on the coordinate display.");
  }
  if (state.location === "cracked_television_room" && hasFlag(state, "london_shard_claimed")) {
    parts.push("The cracked television now shows ordinary static, which is exactly the sort of thing ordinary static would do if it were hiding something.");
  }
  if (state.location === "dalek_logic_chamber" && hasFlag(state, "dalek_encounter_resolved")) {
    parts.push("The damaged Dalek has rolled aside. The northern archive door stands open.");
  }

  const roomItems = (state.roomItems[state.location] ?? []).map(displayItem);
  if (roomItems.length) parts.push(`You can see: ${roomItems.join(", ")}.`);
  const presentNpcs = npcsInRoom(state).map(displayNpc);
  if (presentNpcs.length) parts.push(`Here: ${presentNpcs.join(", ")}.`);
  const exits = visibleExits(state.location, state);
  parts.push(`Exits: ${exits.length ? exits.join(", ") : "none"}.`);
  return parts.join("\n");
}

function examine(state: GameState, noun: string): string {
  if (!noun) return look(state);
  const itemId = resolveItem(noun, state, { inventory: true, currentRoom: true });
  if (itemId) {
    const worn = state.worn.includes(itemId) ? "\nYou are wearing it with exactly as much dignity as the situation permits." : "";
    return item(itemId).description + worn;
  }
  const npcId = resolveNpc(noun, state);
  if (npcId) return npc(npcId).description;
  const objectId = resolveObject(noun, state);
  if (objectId) {
    if (objectId === "roundels" && !hasFlag(state, "round_things_joke")) {
      setFlag(state, "round_things_joke");
      addAchievement(state, "Round Things");
    }
    return room(state.location).objects?.[objectId]?.description ?? "It resists inspection in a narratively unhelpful way.";
  }
  return `You give ${noun} a very Doctor-ish look, but nothing here admits to being that.`;
}

function inventory(state: GameState): string {
  if (!state.inventory.length) return "Your pockets are empty. This is probably a trap.";
  const lines = ["You are carrying:"];
  for (const id of state.inventory) lines.push(`- ${displayItem(id)}${state.worn.includes(id) ? " (worn)" : ""}`);
  if (state.companion) lines.push(`Travelling with you: ${displayNpc(state.companion)}.`);
  lines.push(`Paradox meter: ${state.paradox}/10.`);
  return lines.join("\n");
}

function help(): string {
  return [
    "Core commands: LOOK, X/EXAMINE, N/S/E/W/U/D, ENTER, EXIT, TAKE, DROP, INVENTORY.",
    "Interaction: USE item ON target, SCAN target, SONIC target, OPEN, READ, WEAR, REMOVE, COMBINE item WITH item.",
    "People: TALK TO person, ASK person ABOUT topic, GIVE item TO person, DISTRACT person WITH idea/item.",
    "Doctor-ish extras: REMEMBER topic, HINT, HINT puzzle, MAP, JOURNAL, STATS, SCORE, ACHIEVEMENTS.",
    "TARDIS: TRAVEL london, ENTER TARDIS, EXIT TARDIS. Save tools: SAVE, LOAD, AGAIN, RESTART.",
    "Modes: MODE story, MODE adventure, MODE chaos."
  ].join("\n");
}

function mapText(state: GameState): string {
  const current = room(state.location);
  const exits = visibleExits(state.location, state);
  const visited = state.visited.filter((id) => rooms[id]?.zone === current.zone).map((id) => rooms[id].name);
  return `Zone: ${current.zone}.\nCurrent room: ${current.name}.\nVisible exits: ${exits.length ? exits.join(", ") : "none"}.\nVisited in this zone: ${visited.join(", ")}.`;
}

function score(state: GameState): string {
  return `Score: ${state.score}. Turns: ${state.turns}. Paradox: ${state.paradox}/10. Lives saved: ${state.livesSaved}. Violence avoided: ${state.violenceAvoided}.`;
}

function stats(state: GameState): string {
  const lines = [`Mode: ${title(state.mode)}`, `Incarnation flavor: ${state.incarnationFlavor}`];
  Object.entries(state.stats).forEach(([key, value]) => lines.push(`${title(key.replaceAll("_", " "))}: ${value}`));
  return lines.join("\n");
}

function journal(state: GameState): string {
  return state.journal.map((entry) => `- ${entry}`).join("\n");
}

function achievements(state: GameState): string {
  return state.achievements.length ? state.achievements.map((entry) => `- ${entry}`).join("\n") : "No achievements yet. The universe is pretending not to be impressed.";
}

function move(state: GameState, directionRaw: string, targetRaw = ""): string {
  const direction = normalize(directionRaw);
  const target = normalize(targetRaw);
  if (direction === "enter") {
    if (["tardis", "police box", "blue box", ""].includes(target)) {
      if (state.location === "police_box_exterior") {
        if (!hasFlag(state, "police_box_unlocked")) return "The police box doors are locked. Conveniently, you own the key.";
        state.location = "console_room";
        markVisited(state, state.location);
        return look(state);
      }
      if (state.location === "junkyard_gate") return "The TARDIS is deeper in the junkyard. The fog is being coy about it.";
    }
    return `You cannot enter ${target || "that"} from here.`;
  }
  if (direction === "exit") {
    if (state.location === "console_room") {
      state.location = state.lastOutsideRoom;
      markVisited(state, state.location);
      return onEnterRoom(state);
    }
    return "You are already as outside as this room currently offers.";
  }

  const exit = exitFor(state.location, direction);
  if (!exit) return "You stride purposefully in that direction and discover a shortage of direction.";
  if (exit.hidden_until_flag && !hasFlag(state, exit.hidden_until_flag)) return "You cannot find a way through that way yet.";
  if (exit.requires_flag && !hasFlag(state, exit.requires_flag)) return exit.locked_message ?? "Something prevents you from going that way.";
  state.location = exit.to;
  if (room(state.location).zone !== "TARDIS") state.lastOutsideRoom = state.location;
  markVisited(state, state.location);
  return onEnterRoom(state);
}

function onEnterRoom(state: GameState): string {
  const messages: string[] = [];
  if (state.location === "junkyard_gate" && !hasFlag(state, "seen_london")) {
    setFlag(state, "seen_london");
    messages.push("The TARDIS lands with a sulky thump, as if the 1960s have offended her personally.");
  }
  if (state.location === "weeping_preview") addAchievement(state, "Blink And You Miss The Demo");
  messages.push(look(state));
  return messages.join("\n\n");
}

function take(state: GameState, noun: string): string {
  const itemId = resolveItem(noun, state, { inventory: false, currentRoom: true });
  if (!itemId) {
    if (resolveItem(noun, state, { inventory: true, currentRoom: false })) return "You already have that. Check the pockets. There are always more pockets.";
    return `You do not see ${noun} here.`;
  }
  const data = item(itemId);
  if (data.portable === false) return data.take_failure ?? "That is not the sort of thing one simply pockets.";
  state.roomItems[state.location] = (state.roomItems[state.location] ?? []).filter((id) => id !== itemId);
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
  addScore(state, 1);
  if (itemId === "sonic_screwdriver") addAchievement(state, "Never Leave Without It");
  return data.take_message ?? `Taken: ${data.name}.`;
}

function drop(state: GameState, noun: string): string {
  const itemId = resolveItem(noun, state, { inventory: true, currentRoom: false });
  if (!itemId) return "You cannot drop what you do not have, unless this is a very advanced philosophical exercise.";
  if (itemId === "tardis_key") return "No. Some instincts are survival instincts.";
  state.inventory = state.inventory.filter((id) => id !== itemId);
  state.worn = state.worn.filter((id) => id !== itemId);
  state.roomItems[state.location] = [...(state.roomItems[state.location] ?? []), itemId];
  return `You drop ${displayItem(itemId)}. The universe fails to collapse, which is always nice.`;
}

function wear(state: GameState, noun: string): string {
  const itemId = resolveItem(noun, state, { inventory: true, currentRoom: false });
  if (!itemId) return "You do not have that to wear.";
  const data = item(itemId);
  if (!data.wearable) return data.wear_failure ?? "That would be a bold fashion choice and a poor medical decision.";
  if (!state.worn.includes(itemId)) state.worn.push(itemId);
  if (itemId === "fez") addAchievement(state, "Hat Logic");
  return data.wear_message ?? `You put on ${data.name}.`;
}

function remove(state: GameState, noun: string): string {
  const itemId = resolveItem(noun, state, { inventory: true, currentRoom: false });
  if (!itemId || !state.worn.includes(itemId)) return "You are not wearing that.";
  state.worn = state.worn.filter((id) => id !== itemId);
  return `You remove ${displayItem(itemId)}. The timeline makes no comment.`;
}

function use(state: GameState, noun: string, target: string): string {
  const itemId = resolveItem(noun, state, { inventory: true, currentRoom: false });
  if (!itemId) return `You do not have ${noun}.`;
  if (!target) return item(itemId).use_alone ?? "Use it on what? The universe is large and easily startled.";
  const puzzle = usePuzzle(state, itemId, target);
  if (puzzle) return puzzle;

  const optional = item(itemId).optional_uses ?? {};
  for (const [key, response] of Object.entries(optional)) {
    if (isTarget(target, ...key.split("|"))) return response;
  }
  return item(itemId).misuse ?? "That produces an effect best described as 'educationally disappointing.'";
}

function scan(state: GameState, noun: string): string {
  const hasScanner =
    state.inventory.includes("sonic_screwdriver") ||
    state.inventory.includes("timey_wimey_detector") ||
    state.inventory.includes("wideband_timey_wimey_detector");
  if (!hasScanner) return "You pat your pockets for something scan-ish and find only confidence.";
  return scanPuzzle(state, noun) ?? room(state.location).scan ?? "The scan returns several confident numbers and one tiny question mark.";
}

function talk(state: GameState, noun: string): string {
  const npcId = resolveNpc(noun, state);
  if (!npcId) return "Nobody by that name is here, unless they are being extremely quiet.";
  return talkTo(state, npcId);
}

function ask(state: GameState, noun: string, topic: string): string {
  const npcId = resolveNpc(noun, state);
  if (!npcId) return "You ask the air. The air is withholding comment.";
  let response = askNpc(state, npcId, topic);
  if (npcId === "damaged_dalek" && ["mercy", "choice"].includes(normalize(topic)) && hasFlag(state, "dalek_scanned")) {
    response +=
      "\n\n" +
      resolveDalek(
        state,
        "The Dalek's logic snags on the idea that a spared enemy may change the future. Its weapon lowers one precise inch. The archive door unlocks."
      );
  }
  return response;
}

function tell(state: GameState, noun: string, topic: string): string {
  const npcId = resolveNpc(noun, state);
  if (!npcId) return "You confide in the architecture. It has heard worse.";
  return tellNpc(state, npcId, topic);
}

function give(state: GameState, noun: string, target: string): string {
  const itemId = resolveItem(noun, state, { inventory: true, currentRoom: false });
  if (!itemId) return "You cannot give away what you do not have.";
  const npcId = resolveNpc(target, state);
  if (!npcId) return "That recipient is not here.";
  return givePuzzle(state, itemId, npcId) ?? `${displayNpc(npcId)} declines ${displayItem(itemId)} with admirable narrative restraint.`;
}

function distract(state: GameState, noun: string, target: string): string {
  const npcId = resolveNpc(noun, state);
  if (!npcId) return "There is no one here by that name to distract.";
  return distractPuzzle(state, npcId, target) ?? "You attempt a distraction. It has charm, but not enough plot leverage.";
}

function combine(state: GameState, noun: string, target: string): string {
  const itemA = resolveItem(noun, state, { inventory: true, currentRoom: false });
  const itemB = resolveItem(target, state, { inventory: true, currentRoom: false });
  if (!itemA || !itemB) return "You need both things in your inventory before you can combine them.";
  if (itemA === itemB) return "Combining a thing with itself is how you get committee meetings.";
  return combinePuzzle(state, itemA, itemB) ?? "They refuse to become a clever new thing. For now.";
}

function read(state: GameState, noun: string): string {
  const puzzle = readPuzzle(state, noun);
  if (puzzle) return puzzle;
  const itemId = resolveItem(noun, state, { inventory: true, currentRoom: true });
  if (itemId) return item(itemId).read ?? "There is nothing legible on it, unless you count vibes.";
  const objectId = resolveObject(noun, state);
  if (objectId) return room(state.location).objects?.[objectId]?.read ?? "It is not the reading sort of object.";
  return "You find nothing readable by that name.";
}

function open(state: GameState, noun: string): string {
  return openPuzzle(state, noun) ?? "It does not open in any useful, legal, or emotionally satisfying way.";
}

function unlock(state: GameState, noun: string, target: string): string {
  if (target) return use(state, target, noun);
  if (["police box", "tardis", "blue box"].includes(normalize(noun))) return use(state, "tardis key", noun);
  return "Unlock it with what?";
}

function travel(state: GameState, destinationRaw: string): string {
  const destination = normalize(destinationRaw);
  if (state.location !== "console_room") return "TARDIS travel works best from the TARDIS console room. Usually. Mostly.";
  if (!hasFlag(state, "console_stable")) return "The console is still bucking. Stabilize it before asking it to cross history.";
  if (["london", "london 1963", "1963", "coal hill", "junkyard"].includes(destination)) {
    state.location = "junkyard_gate";
    state.lastOutsideRoom = "junkyard_gate";
    markVisited(state, state.location);
    return onEnterRoom(state);
  }
  if (["skaro", "dalek", "dalek bunker", "skaro bunker"].includes(destination)) {
    if (!hasFlag(state, "london_shard_claimed")) return "The Skaro coordinates are buried behind the first fracture. London has to give up its secret first.";
    state.location = "fractured_bunker";
    state.lastOutsideRoom = "fractured_bunker";
    markVisited(state, state.location);
    return onEnterRoom(state);
  }
  return "The TARDIS refuses those coordinates with the firm dignity of a cat ignoring a whistle.";
}

function hint(state: GameState, noun: string): string {
  const puzzleId = currentPuzzleId(state, noun);
  const puzzle = puzzles[puzzleId];
  if (!puzzle) return "No hint locks on. Try HINT console, HINT gate, HINT television, HINT cable, or HINT dalek.";
  const count = state.hintCounts[puzzleId] ?? 0;
  const hints = puzzle.hints ?? [];
  state.hintCounts[puzzleId] = count + 1;
  return `Hint - ${puzzle.name}: ${hints[Math.min(count, hints.length - 1)]}`;
}

function currentPuzzleId(state: GameState, nounRaw: string): string {
  const noun = normalize(nounRaw);
  if (noun) {
    for (const [id, puzzle] of Object.entries(puzzles)) {
      const aliases = [puzzle.name, id.replaceAll("_", " "), ...(puzzle.aliases ?? [])].map(normalize);
      if (aliases.includes(noun) || aliases.some((alias) => noun.includes(alias))) return id;
    }
  }
  const mapping: Record<string, string> = {
    console_room: "stabilize_console",
    junkyard_gate: "junkyard_gate",
    cracked_television_room: "cracked_television",
    cable_nest: "cable_bridge",
    dalek_logic_chamber: "dalek_logic"
  };
  return mapping[state.location] ?? "";
}

function wait(state: GameState): string {
  if (state.location === "weeping_preview") {
    adjustParadox(state, 1);
    return "You wait. Somewhere stone moves with the patience of a closing book.";
  }
  return "You wait. The universe takes the opportunity to be suspiciously quiet.";
}

function mode(state: GameState, nounRaw: string): string {
  const value = normalize(nounRaw) as GameMode;
  if (!["story", "adventure", "chaos"].includes(value)) return "Choose MODE story, MODE adventure, or MODE chaos.";
  state.mode = value;
  return `Mode set to ${title(value)}. The puzzles remain fair; the universe merely changes how dramatic it feels.`;
}

function regenerate(state: GameState): string {
  if (state.paradox < 8 && !hasFlag(state, "slice_completed")) {
    return "Regeneration energy stirs, then settles. Dramatic, yes. Necessary, not yet.";
  }
  setFlag(state, "regenerated");
  addAchievement(state, "Regeneration Ending");
  return "Golden light spills across your hands. Not death. Not escape. Change. The Continuity Engine screams because it cannot archive someone who keeps becoming.";
}

function appendTurnEffects(state: GameState, response: string, parsed: ParsedCommand): string {
  if (["quit", "save", "load", "restart", "undo"].includes(parsed.verb)) return response;
  const extras: string[] = [];
  const interval = state.mode === "adventure" ? 9 : state.mode === "chaos" ? 5 : 0;
  if (interval && state.turns % interval === 0) {
    const chance = state.mode === "adventure" ? 0.18 : 0.35;
    if (Math.random() < chance) {
      adjustParadox(state, 1);
      extras.push("A small paradox ripple passes through the room. For a moment, your shadow looks better informed than you.");
    }
  }
  if (state.paradox >= 7 && state.turns % 4 === 0) extras.push("The TARDIS warning bell knocks once, then decides twice would be melodramatic.");
  return extras.length ? `${response}\n\n${extras.join("\n")}` : response;
}

function helpfulUnknown(noun: string): string {
  return `The TARDIS hums uncertainly at '${noun}'. Try something like 'examine console,' 'go north,' 'use sonic on panel,' 'ask Sarah Jane about signal,' or 'inventory.'`;
}

function title(value: string): string {
  return value.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function stateSummary(state: GameState) {
  return {
    location: room(state.location).name,
    zone: room(state.location).zone,
    exits: visibleExits(state.location, state),
    inventory: state.inventory.map((id) => ({ id, name: displayItem(id), worn: state.worn.includes(id) })),
    score: state.score,
    turns: state.turns,
    paradox: state.paradox,
    mode: state.mode,
    achievements: state.achievements,
    journal: state.journal,
    visited: state.visited.map((id) => ({ id, name: rooms[id]?.name, zone: rooms[id]?.zone })).filter((entry) => entry.name)
  };
}
