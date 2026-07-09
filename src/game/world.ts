import { items, npcs, rooms } from "@/data/worldData";
import { normalize } from "./parser";
import type { ExitConfig, GameState } from "./types";

function aliases(name: string, id: string, extra: string[] = []): Set<string> {
  return new Set([name, id.replaceAll("_", " "), ...extra].map(normalize));
}

export function room(id: string) {
  return rooms[id];
}

export function item(id: string) {
  return items[id];
}

export function npc(id: string) {
  return npcs[id];
}

export function displayItem(id: string): string {
  return items[id]?.name ?? id;
}

export function displayNpc(id: string): string {
  return npcs[id]?.name ?? id;
}

export function hasFlag(state: GameState, flag: string): boolean {
  return Boolean(state.flags[flag]);
}

export function setFlag(state: GameState, flag: string, value: unknown = true): void {
  state.flags[flag] = value;
}

export function addJournal(state: GameState, entry: string): void {
  if (!state.journal.includes(entry)) state.journal.push(entry);
}

export function addAchievement(state: GameState, achievement: string): boolean {
  if (state.achievements.includes(achievement)) return false;
  state.achievements.push(achievement);
  return true;
}

export function addScore(state: GameState, amount: number): void {
  state.score += amount;
}

export function adjustParadox(state: GameState, amount: number): void {
  state.paradox = Math.max(0, Math.min(10, state.paradox + amount));
}

export function adjustTrust(state: GameState, id: string, amount: number): void {
  state.trust[id] = Math.max(-5, Math.min(5, (state.trust[id] ?? 0) + amount));
}

export function markVisited(state: GameState, id: string): void {
  if (!state.visited.includes(id)) state.visited.push(id);
}

export function resolveItem(
  name: string,
  state: GameState,
  options: { inventory?: boolean; currentRoom?: boolean; all?: boolean } = { inventory: true, currentRoom: true }
): string | null {
  const needle = normalize(name);
  const candidates = new Set<string>();
  if (options.inventory) state.inventory.forEach((id) => candidates.add(id));
  if (options.currentRoom) (state.roomItems[state.location] ?? []).forEach((id) => candidates.add(id));
  if (options.all) Object.keys(items).forEach((id) => candidates.add(id));

  for (const id of candidates) {
    const data = items[id];
    if (!data) continue;
    const itemAliases = aliases(data.name, id, data.aliases);
    if (itemAliases.has(needle) || [...itemAliases].some((alias) => alias.startsWith(needle))) return id;
  }
  return null;
}

export function resolveNpc(name: string, state: GameState, includeCompanion = true): string | null {
  const needle = normalize(name);
  const candidates = new Set<string>(room(state.location)?.npcs ?? []);
  if (includeCompanion && state.companion) candidates.add(state.companion);

  for (const id of candidates) {
    const data = npcs[id];
    if (!data) continue;
    const npcAliases = aliases(data.name, id, data.aliases);
    if (npcAliases.has(needle) || [...npcAliases].some((alias) => alias.startsWith(needle))) return id;
  }
  return null;
}

export function resolveObject(name: string, state: GameState): string | null {
  const needle = normalize(name);
  const objects = room(state.location)?.objects ?? {};
  for (const [id, data] of Object.entries(objects)) {
    if (data.hidden_until_flag && !hasFlag(state, data.hidden_until_flag)) continue;
    const objectAliases = aliases(data.name, id, data.aliases);
    if (objectAliases.has(needle) || [...objectAliases].some((alias) => alias.startsWith(needle))) return id;
  }
  return null;
}

export function exitFor(roomId: string, direction: string): ExitConfig | null {
  const exit = rooms[roomId]?.exits?.[direction];
  if (!exit) return null;
  return typeof exit === "string" ? { to: exit } : exit;
}

export function visibleExits(roomId: string, state: GameState): string[] {
  return Object.entries(rooms[roomId]?.exits ?? {})
    .filter(([, exit]) => {
      const data = typeof exit === "string" ? { to: exit } : exit;
      return !data.hidden_until_flag || hasFlag(state, data.hidden_until_flag);
    })
    .map(([direction]) => direction);
}

export function npcsInRoom(state: GameState): string[] {
  const list = [...(room(state.location)?.npcs ?? [])];
  if (state.companion && !list.includes(state.companion)) list.push(state.companion);
  return list;
}

export function isTarget(needleRaw: string, ...options: string[]): boolean {
  const needle = normalize(needleRaw);
  const normalized = options.map(normalize);
  return normalized.includes(needle) || normalized.some((option) => needle.includes(option));
}

export function cloneState(state: GameState): GameState {
  return JSON.parse(JSON.stringify(state)) as GameState;
}
