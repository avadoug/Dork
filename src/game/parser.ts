import type { ParsedCommand } from "./types";

const directionAliases: Record<string, string> = {
  n: "north",
  s: "south",
  e: "east",
  w: "west",
  u: "up",
  d: "down"
};

const movementWords = new Set(["go", "walk", "move", "run", "head"]);

export function normalize(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[?!]/g, "")
    .replace(/\b(the|a|an)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function afterPrefix(text: string, prefixes: string[]): string | null {
  for (const prefix of prefixes) {
    if (text === prefix) return "";
    if (text.startsWith(`${prefix} `)) {
      return text.slice(prefix.length + 1).trim();
    }
  }
  return null;
}

function splitRelation(text: string, relations: string[]): [string, string] {
  for (const relation of relations) {
    const marker = ` ${relation} `;
    if (text.includes(marker)) {
      const [left, ...rest] = text.split(marker);
      return [left.trim(), rest.join(marker).trim()];
    }
  }
  return [text.trim(), ""];
}

export function parseCommand(raw: string): ParsedCommand {
  const original = raw.replace(/\n$/, "");
  const text = normalize(original);
  if (!text) return { verb: "empty", raw: original };

  if (["q", "quit", "exit game"].includes(text)) return { verb: "quit", raw: original };
  if (["again", "g"].includes(text)) return { verb: "again", raw: original };
  if (text === "restart" || text === "new game") return { verb: "restart", raw: original };

  if (directionAliases[text]) return { verb: "move", noun: directionAliases[text], raw: original };
  if (["north", "south", "east", "west", "up", "down", "in", "out"].includes(text)) {
    return { verb: "move", noun: text === "in" ? "enter" : text === "out" ? "exit" : text, raw: original };
  }

  if (["look", "l"].includes(text)) return { verb: "look", raw: original };
  let noun = afterPrefix(text, ["look at", "examine", "inspect", "x"]);
  if (noun !== null) return { verb: "examine", noun, raw: original };

  if (["inventory", "inv", "i", "bag", "pockets"].includes(text)) return { verb: "inventory", raw: original };
  if (["help", "commands", "command reference", "?"].includes(text)) return { verb: "help", raw: original };
  if (text === "map") return { verb: "map", raw: original };
  if (["score", "status"].includes(text)) return { verb: "score", raw: original };
  if (text === "stats") return { verb: "stats", raw: original };
  if (["journal", "log"].includes(text)) return { verb: "journal", raw: original };
  if (["achievements", "badges"].includes(text)) return { verb: "achievements", raw: original };
  if (["wait", "z"].includes(text)) return { verb: "wait", raw: original };
  if (["listen", "hear"].includes(text)) return { verb: "listen", raw: original };
  if (text === "smell") return { verb: "smell", raw: original };
  if (text === "undo") return { verb: "undo", raw: original };

  noun = afterPrefix(text, ["hint"]);
  if (noun !== null) return { verb: "hint", noun, raw: original };
  noun = afterPrefix(text, ["save"]);
  if (noun !== null) return { verb: "save", noun: noun || "autosave", raw: original };
  noun = afterPrefix(text, ["load", "restore"]);
  if (noun !== null) return { verb: "load", noun: noun || "autosave", raw: original };
  noun = afterPrefix(text, ["mode", "set mode"]);
  if (noun !== null) return { verb: "mode", noun, raw: original };

  for (const word of movementWords) {
    const rest = afterPrefix(text, [word]);
    if (rest !== null) return { verb: "move", noun: directionAliases[rest] ?? rest, raw: original };
  }

  noun = afterPrefix(text, ["enter", "climb into", "step into"]);
  if (noun !== null) return { verb: "move", noun: "enter", target: noun, raw: original };
  noun = afterPrefix(text, ["exit", "leave"]);
  if (noun !== null) return { verb: "move", noun: "exit", target: noun, raw: original };

  noun = afterPrefix(text, ["take", "get", "pick up", "grab"]);
  if (noun !== null) return { verb: "take", noun, raw: original };
  noun = afterPrefix(text, ["drop", "discard", "put down"]);
  if (noun !== null) return { verb: "drop", noun, raw: original };
  noun = afterPrefix(text, ["wear", "put on"]);
  if (noun !== null) return { verb: "wear", noun, raw: original };
  noun = afterPrefix(text, ["remove", "take off"]);
  if (noun !== null) return { verb: "remove", noun, raw: original };
  noun = afterPrefix(text, ["read"]);
  if (noun !== null) return { verb: "read", noun, raw: original };
  noun = afterPrefix(text, ["open"]);
  if (noun !== null) return { verb: "open", noun, raw: original };
  noun = afterPrefix(text, ["close", "shut"]);
  if (noun !== null) return { verb: "close", noun, raw: original };

  noun = afterPrefix(text, ["unlock"]);
  if (noun !== null) {
    const [left, right] = splitRelation(noun, ["with", "using"]);
    return { verb: "unlock", noun: left, target: right, raw: original };
  }
  noun = afterPrefix(text, ["lock"]);
  if (noun !== null) return { verb: "lock", noun, raw: original };

  noun = afterPrefix(text, ["scan", "analyze", "analyse"]);
  if (noun !== null) return { verb: "scan", noun, raw: original };
  noun = afterPrefix(text, ["sonic", "use sonic on", "use sonic screwdriver on"]);
  if (noun !== null) return { verb: "use", noun: "sonic screwdriver", target: noun, raw: original };

  noun = afterPrefix(text, ["use", "activate", "apply"]);
  if (noun !== null) {
    const [left, right] = splitRelation(noun, ["on", "with", "to"]);
    return { verb: "use", noun: left, target: right, raw: original };
  }
  noun = afterPrefix(text, ["combine", "join"]);
  if (noun !== null) {
    const [left, right] = splitRelation(noun, ["with", "and"]);
    return { verb: "combine", noun: left, target: right, raw: original };
  }

  noun = afterPrefix(text, ["talk to", "speak to", "chat with", "chat to", "talk", "speak", "chat"]);
  if (noun !== null) return { verb: "talk", noun, raw: original };
  noun = afterPrefix(text, ["ask"]);
  if (noun !== null) {
    const [left, right] = splitRelation(noun, ["about"]);
    return { verb: "ask", noun: left, topic: right, raw: original };
  }
  noun = afterPrefix(text, ["tell"]);
  if (noun !== null) {
    const [left, right] = splitRelation(noun, ["about"]);
    return { verb: "tell", noun: left, topic: right, raw: original };
  }
  noun = afterPrefix(text, ["give", "offer", "show"]);
  if (noun !== null) {
    const [left, right] = splitRelation(noun, ["to"]);
    return { verb: "give", noun: left, target: right, raw: original };
  }
  noun = afterPrefix(text, ["distract"]);
  if (noun !== null) {
    const [left, right] = splitRelation(noun, ["with", "using"]);
    return { verb: "distract", noun: left, target: right, raw: original };
  }
  noun = afterPrefix(text, ["remember", "recall"]);
  if (noun !== null) return { verb: "remember", noun, raw: original };

  noun = afterPrefix(text, ["travel to", "travel", "set coordinates to", "set coordinates", "pilot tardis to", "fly to"]);
  if (noun !== null) return { verb: "travel", noun, raw: original };

  if (text === "regenerate") return { verb: "regenerate", raw: original };
  return { verb: "unknown", noun: text, raw: original };
}
