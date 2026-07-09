from __future__ import annotations

from dataclasses import dataclass
import re


DIRECTION_ALIASES = {
    "n": "north",
    "s": "south",
    "e": "east",
    "w": "west",
    "u": "up",
    "d": "down",
}

MOVEMENT_WORDS = {"go", "walk", "move", "run", "head"}
ARTICLE_RE = re.compile(r"\b(the|a|an)\b")


@dataclass(frozen=True)
class ParsedCommand:
    verb: str
    noun: str = ""
    target: str = ""
    topic: str = ""
    raw: str = ""


def normalize(text: str) -> str:
    text = text.strip().lower()
    text = text.replace("'", "")
    text = re.sub(r"[?!]", "", text)
    text = re.sub(r"\s+", " ", text)
    text = ARTICLE_RE.sub("", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def _after_prefix(text: str, prefixes: tuple[str, ...]) -> str | None:
    for prefix in prefixes:
        if text == prefix:
            return ""
        if text.startswith(prefix + " "):
            return text[len(prefix) + 1 :].strip()
    return None


def _split_relation(text: str, relations: tuple[str, ...]) -> tuple[str, str]:
    for rel in relations:
        marker = f" {rel} "
        if marker in text:
            left, right = text.split(marker, 1)
            return left.strip(), right.strip()
    return text.strip(), ""


def parse_command(raw: str) -> ParsedCommand:
    original = raw.rstrip("\n")
    text = normalize(original)
    if not text:
        return ParsedCommand("empty", raw=original)

    if text in {"q", "quit", "exit game"}:
        return ParsedCommand("quit", raw=original)

    if text in {"again", "g"}:
        return ParsedCommand("again", raw=original)

    if text in DIRECTION_ALIASES:
        return ParsedCommand("move", noun=DIRECTION_ALIASES[text], raw=original)
    if text in {"north", "south", "east", "west", "up", "down", "in", "out"}:
        direction = {"in": "enter", "out": "exit"}.get(text, text)
        return ParsedCommand("move", noun=direction, raw=original)

    if text in {"look", "l"}:
        return ParsedCommand("look", raw=original)
    noun = _after_prefix(text, ("look at", "examine", "inspect", "x"))
    if noun is not None:
        return ParsedCommand("examine", noun=noun, raw=original)

    if text in {"inventory", "inv", "i", "bag", "pockets"}:
        return ParsedCommand("inventory", raw=original)

    if text in {"help", "commands", "command reference", "?"}:
        return ParsedCommand("help", raw=original)
    if text == "map":
        return ParsedCommand("map", raw=original)
    if text in {"score", "status"}:
        return ParsedCommand("score", raw=original)
    if text == "stats":
        return ParsedCommand("stats", raw=original)
    if text in {"journal", "log"}:
        return ParsedCommand("journal", raw=original)
    if text in {"achievements", "badges"}:
        return ParsedCommand("achievements", raw=original)
    if text in {"wait", "z"}:
        return ParsedCommand("wait", raw=original)
    if text in {"listen", "hear"}:
        return ParsedCommand("listen", raw=original)
    if text == "smell":
        return ParsedCommand("smell", raw=original)
    if text == "undo":
        return ParsedCommand("undo", raw=original)

    noun = _after_prefix(text, ("hint",))
    if noun is not None:
        return ParsedCommand("hint", noun=noun, raw=original)

    noun = _after_prefix(text, ("save",))
    if noun is not None:
        return ParsedCommand("save", noun=noun or "autosave", raw=original)
    noun = _after_prefix(text, ("load", "restore"))
    if noun is not None:
        return ParsedCommand("load", noun=noun or "autosave", raw=original)

    noun = _after_prefix(text, ("mode", "set mode"))
    if noun is not None:
        return ParsedCommand("mode", noun=noun, raw=original)

    for word in MOVEMENT_WORDS:
        rest = _after_prefix(text, (word,))
        if rest is not None:
            direction = DIRECTION_ALIASES.get(rest, rest)
            return ParsedCommand("move", noun=direction, raw=original)

    noun = _after_prefix(text, ("enter", "climb into", "step into"))
    if noun is not None:
        return ParsedCommand("move", noun="enter", target=noun, raw=original)
    noun = _after_prefix(text, ("exit", "leave"))
    if noun is not None:
        return ParsedCommand("move", noun="exit", target=noun, raw=original)

    noun = _after_prefix(text, ("take", "get", "pick up", "grab"))
    if noun is not None:
        return ParsedCommand("take", noun=noun, raw=original)
    noun = _after_prefix(text, ("drop", "discard", "put down"))
    if noun is not None:
        return ParsedCommand("drop", noun=noun, raw=original)

    noun = _after_prefix(text, ("wear", "put on"))
    if noun is not None:
        return ParsedCommand("wear", noun=noun, raw=original)
    noun = _after_prefix(text, ("remove", "take off"))
    if noun is not None:
        return ParsedCommand("remove", noun=noun, raw=original)

    noun = _after_prefix(text, ("read",))
    if noun is not None:
        return ParsedCommand("read", noun=noun, raw=original)
    noun = _after_prefix(text, ("open",))
    if noun is not None:
        return ParsedCommand("open", noun=noun, raw=original)
    noun = _after_prefix(text, ("close", "shut"))
    if noun is not None:
        return ParsedCommand("close", noun=noun, raw=original)
    noun = _after_prefix(text, ("unlock",))
    if noun is not None:
        left, right = _split_relation(noun, ("with", "using"))
        return ParsedCommand("unlock", noun=left, target=right, raw=original)
    noun = _after_prefix(text, ("lock",))
    if noun is not None:
        return ParsedCommand("lock", noun=noun, raw=original)

    noun = _after_prefix(text, ("scan", "analyze", "analyse"))
    if noun is not None:
        return ParsedCommand("scan", noun=noun, raw=original)
    noun = _after_prefix(text, ("sonic", "use sonic on", "use sonic screwdriver on"))
    if noun is not None:
        return ParsedCommand("use", noun="sonic screwdriver", target=noun, raw=original)

    noun = _after_prefix(text, ("use", "activate", "apply"))
    if noun is not None:
        left, right = _split_relation(noun, ("on", "with", "to"))
        return ParsedCommand("use", noun=left, target=right, raw=original)

    noun = _after_prefix(text, ("combine", "join"))
    if noun is not None:
        left, right = _split_relation(noun, ("with", "and"))
        return ParsedCommand("combine", noun=left, target=right, raw=original)

    noun = _after_prefix(text, ("talk to", "speak to", "chat to", "talk", "speak", "chat"))
    if noun is not None:
        return ParsedCommand("talk", noun=noun, raw=original)
    noun = _after_prefix(text, ("ask",))
    if noun is not None:
        left, right = _split_relation(noun, ("about",))
        return ParsedCommand("ask", noun=left, topic=right, raw=original)
    noun = _after_prefix(text, ("tell",))
    if noun is not None:
        left, right = _split_relation(noun, ("about",))
        return ParsedCommand("tell", noun=left, topic=right, raw=original)
    noun = _after_prefix(text, ("give", "offer", "show"))
    if noun is not None:
        left, right = _split_relation(noun, ("to",))
        return ParsedCommand("give", noun=left, target=right, raw=original)

    noun = _after_prefix(text, ("distract",))
    if noun is not None:
        left, right = _split_relation(noun, ("with", "using"))
        return ParsedCommand("distract", noun=left, target=right, raw=original)

    noun = _after_prefix(text, ("remember", "recall"))
    if noun is not None:
        return ParsedCommand("remember", noun=noun, raw=original)

    noun = _after_prefix(
        text,
        (
            "travel to",
            "travel",
            "set coordinates to",
            "set coordinates",
            "pilot tardis to",
            "fly to",
        ),
    )
    if noun is not None:
        return ParsedCommand("travel", noun=noun, raw=original)

    if text == "regenerate":
        return ParsedCommand("regenerate", raw=original)

    return ParsedCommand("unknown", noun=text, raw=original)
