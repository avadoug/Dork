import type { GameState, LogEntry, SaveData } from "./types";

const MANUAL_SAVE_KEY = "fractured-vortex-manual-save-v1";
const AUTOSAVE_KEY = "fractured-vortex-autosave-v1";
const SETTINGS_KEY = "fractured-vortex-settings-v1";

export function saveGame(state: GameState, log: LogEntry[]): SaveData {
  return writeSave(MANUAL_SAVE_KEY, state, log);
}

export function saveAutosave(state: GameState, log: LogEntry[]): SaveData {
  return writeSave(AUTOSAVE_KEY, state, log);
}

function writeSave(key: string, state: GameState, log: LogEntry[]): SaveData {
  const data: SaveData = {
    version: 1,
    savedAt: new Date().toISOString(),
    state,
    log
  };
  localStorage.setItem(key, JSON.stringify(data));
  return data;
}

export function loadGame(): SaveData | null {
  const raw = localStorage.getItem(MANUAL_SAVE_KEY) ?? localStorage.getItem(AUTOSAVE_KEY);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as SaveData;
    return data.version === 1 && data.state ? data : null;
  } catch {
    return null;
  }
}

export function hasSave(): boolean {
  return Boolean(localStorage.getItem(MANUAL_SAVE_KEY) ?? localStorage.getItem(AUTOSAVE_KEY));
}

export function clearSave(): void {
  localStorage.removeItem(MANUAL_SAVE_KEY);
  localStorage.removeItem(AUTOSAVE_KEY);
}

export function exportSave(): string {
  return localStorage.getItem(MANUAL_SAVE_KEY) ?? localStorage.getItem(AUTOSAVE_KEY) ?? "";
}

export function importSave(raw: string): SaveData | null {
  try {
    const data = JSON.parse(raw) as SaveData;
    if (data.version !== 1 || !data.state) return null;
    localStorage.setItem(MANUAL_SAVE_KEY, JSON.stringify(data));
    return data;
  } catch {
    return null;
  }
}

export function saveSettings<T>(settings: T): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadSettings<T>(fallback: T): T {
  const raw = localStorage.getItem(SETTINGS_KEY);
  if (!raw) return fallback;
  try {
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}
