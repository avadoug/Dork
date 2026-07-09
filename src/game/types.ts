export type ExitConfig = {
  to: string;
  requires_flag?: string;
  hidden_until_flag?: string;
  locked_message?: string;
};

export type Exit = string | ExitConfig;

export type RoomObject = {
  name: string;
  aliases?: string[];
  description: string;
  read?: string;
  hidden_until_flag?: string;
};

export type Room = {
  name: string;
  zone: string;
  description: string;
  sound?: string;
  smell?: string;
  scan?: string;
  items?: string[];
  npcs?: string[];
  objects?: Record<string, RoomObject>;
  exits?: Record<string, Exit>;
};

export type Item = {
  name: string;
  aliases?: string[];
  portable?: boolean;
  wearable?: boolean;
  description: string;
  take_message?: string;
  take_failure?: string;
  wear_message?: string;
  wear_failure?: string;
  use_alone?: string;
  misuse?: string;
  read?: string;
  optional_uses?: Record<string, string>;
};

export type NPC = {
  name: string;
  aliases?: string[];
  description: string;
  talk: string;
  unknown_topic?: string;
  topics?: Record<string, string>;
  topic_aliases?: Record<string, string[]>;
};

export type Puzzle = {
  name: string;
  aliases?: string[];
  location: string;
  required_items?: string[];
  clues?: string[];
  solution?: string;
  alternate_solution?: string;
  reward?: string;
  hints?: string[];
};

export type GameMode = "story" | "adventure" | "chaos";

export type GameStats = {
  sonic_skill: number;
  temporal_insight: number;
  empathy: number;
  bluff: number;
  engineering: number;
  history_lore: number;
  courage: number;
  paradox_stability: number;
};

export type GameState = {
  location: string;
  inventory: string[];
  worn: string[];
  roomItems: Record<string, string[]>;
  flags: Record<string, unknown>;
  stats: GameStats;
  trust: Record<string, number>;
  companion: string | null;
  paradox: number;
  livesSaved: number;
  violenceAvoided: number;
  liesTold: number;
  score: number;
  turns: number;
  mode: GameMode;
  visited: string[];
  journal: string[];
  achievements: string[];
  hintCounts: Record<string, number>;
  unlockedCoordinates: string[];
  lastOutsideRoom: string;
  incarnationFlavor: string;
};

export type CommandKind =
  | "empty"
  | "unknown"
  | "again"
  | "quit"
  | "look"
  | "examine"
  | "inventory"
  | "help"
  | "map"
  | "score"
  | "stats"
  | "journal"
  | "achievements"
  | "move"
  | "take"
  | "drop"
  | "wear"
  | "remove"
  | "use"
  | "scan"
  | "talk"
  | "ask"
  | "tell"
  | "give"
  | "distract"
  | "combine"
  | "read"
  | "open"
  | "close"
  | "unlock"
  | "lock"
  | "remember"
  | "travel"
  | "hint"
  | "save"
  | "load"
  | "restart"
  | "wait"
  | "listen"
  | "smell"
  | "mode"
  | "undo"
  | "regenerate";

export type ParsedCommand = {
  verb: CommandKind;
  noun?: string;
  target?: string;
  topic?: string;
  raw: string;
};

export type CommandResult = {
  state: GameState;
  response: string;
  shouldQuit?: boolean;
  event?: "save" | "load" | "restart";
};

export type LogEntry = {
  id: string;
  kind: "system" | "command" | "response" | "warning" | "achievement";
  text: string;
};

export type SaveData = {
  version: 1;
  savedAt: string;
  state: GameState;
  log: LogEntry[];
};

export type Settings = {
  fontScale: number;
  textSpeed: "instant" | "relaxed";
  reduceMotion: boolean;
  highContrast: boolean;
  sound: boolean;
};
