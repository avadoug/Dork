from __future__ import annotations

import random
from pathlib import Path
from textwrap import fill

from engine.dialogue import DialogueManager
from engine.game_state import GameState
from engine.parser import ParsedCommand, normalize, parse_command
from engine.puzzles import PuzzleManager
from engine.save_load import load_state, save_state
from engine.world import World


WRAP = 96


class Game:
    def __init__(self, data_dir: str | Path | None = None) -> None:
        self.world = World(data_dir)
        self.state = GameState.new_game()
        self.state.initialize_world_items(self.world.rooms)
        self.dialogue = DialogueManager(self.world)
        self.puzzles = PuzzleManager(self.world)
        self.undo_stack: list[GameState] = []
        self.last_command: str = ""
        self.should_quit = False

    def start_text(self) -> str:
        self.state.set_flag("opening_seen")
        return (
            "Doctor Who: The Fractured Vortex\n"
            "A parser adventure for private fan play.\n\n"
            "The TARDIS is falling sideways through a storm of borrowed memories. "
            "Somewhere beyond the doors, a machine is stealing important moments and pinning them in place.\n\n"
            "Type HELP for commands. Type LOOK whenever reality seems too pleased with itself.\n\n"
            + self.look()
        )

    def handle(self, raw: str) -> str:
        parsed = parse_command(raw)
        if parsed.verb == "again":
            if not self.last_command:
                return "Again what? The TARDIS has many faults, but mind-reading remains optional."
            parsed = parse_command(self.last_command)
        elif parsed.verb not in {"empty", "unknown"}:
            self.last_command = raw

        if parsed.verb in {"look", "inventory", "help", "map", "score", "stats", "journal", "achievements", "empty"}:
            return self._dispatch(parsed)

        self.undo_stack.append(self.state.copy())
        if len(self.undo_stack) > 20:
            self.undo_stack.pop(0)
        self.state.turns += 1
        response = self._dispatch(parsed)
        if parsed.verb not in {"quit", "save", "load", "undo"}:
            response = self._append_turn_effects(response)
        return response

    def _dispatch(self, parsed: ParsedCommand) -> str:
        verb = parsed.verb
        if verb == "empty":
            return "The silence does not parse, but it has excellent dramatic timing."
        if verb == "unknown":
            return self.unknown(parsed.noun)
        if verb == "quit":
            self.should_quit = True
            return "You step away from the console. The universe keeps a bookmark."
        if verb == "look":
            return self.look()
        if verb == "examine":
            return self.examine(parsed.noun)
        if verb == "inventory":
            return self.inventory()
        if verb == "help":
            return self.help()
        if verb == "map":
            return self.map()
        if verb == "score":
            return self.score()
        if verb == "stats":
            return self.stats()
        if verb == "journal":
            return self.journal()
        if verb == "achievements":
            return self.achievements()
        if verb == "move":
            return self.move(parsed.noun, parsed.target)
        if verb == "take":
            return self.take(parsed.noun)
        if verb == "drop":
            return self.drop(parsed.noun)
        if verb == "wear":
            return self.wear(parsed.noun)
        if verb == "remove":
            return self.remove(parsed.noun)
        if verb == "use":
            return self.use(parsed.noun, parsed.target)
        if verb == "scan":
            return self.scan(parsed.noun)
        if verb == "talk":
            return self.talk(parsed.noun)
        if verb == "ask":
            return self.ask(parsed.noun, parsed.topic)
        if verb == "tell":
            return self.tell(parsed.noun, parsed.topic)
        if verb == "give":
            return self.give(parsed.noun, parsed.target)
        if verb == "distract":
            return self.distract(parsed.noun, parsed.target)
        if verb == "combine":
            return self.combine(parsed.noun, parsed.target)
        if verb == "read":
            return self.read(parsed.noun)
        if verb == "open":
            return self.open(parsed.noun)
        if verb == "close":
            return self.close(parsed.noun)
        if verb == "unlock":
            return self.unlock(parsed.noun, parsed.target)
        if verb == "lock":
            return "Locking things is rarely where the fun starts."
        if verb == "remember":
            return self.puzzles.remember(self.state, parsed.noun)
        if verb == "travel":
            return self.travel(parsed.noun)
        if verb == "hint":
            return self.hint(parsed.noun)
        if verb == "save":
            return self.save(parsed.noun)
        if verb == "load":
            return self.load(parsed.noun)
        if verb == "wait":
            return self.wait()
        if verb == "listen":
            return self.listen()
        if verb == "smell":
            return self.smell()
        if verb == "mode":
            return self.mode(parsed.noun)
        if verb == "undo":
            return self.undo()
        if verb == "regenerate":
            return self.regenerate()
        return self.unknown(parsed.raw)

    def look(self) -> str:
        room = self.world.room(self.state.location)
        parts = [f"{room['name']}", "", room["description"]]
        if self.state.location == "console_room" and self.state.has_flag("console_stable"):
            parts.append("The console has settled into a wary glow. London, 1963, pulses on the coordinate display.")
        if self.state.location == "cracked_television_room" and self.state.has_flag("london_shard_claimed"):
            parts.append("The cracked television now shows ordinary static, which is exactly the sort of thing ordinary static would do if it were hiding something.")
        if self.state.location == "dalek_logic_chamber" and self.state.has_flag("dalek_encounter_resolved"):
            parts.append("The damaged Dalek has rolled aside. The northern archive door stands open.")

        items = [self.world.display_item(item) for item in self.state.room_items.get(self.state.location, [])]
        if items:
            parts.append("You can see: " + ", ".join(items) + ".")
        npcs = [self.world.display_npc(npc) for npc in self.world.npcs_in_room(self.state)]
        if npcs:
            parts.append("Here: " + ", ".join(npcs) + ".")
        exits = self.world.visible_exits(self.state.location, self.state)
        parts.append("Exits: " + (", ".join(exits) if exits else "none") + ".")
        return self._format("\n".join(parts))

    def examine(self, noun: str) -> str:
        if not noun:
            return self.look()
        item_id = self.world.resolve_item(noun, self.state, include_inventory=True, include_room=True)
        if item_id:
            data = self.world.item(item_id)
            extra = ""
            if item_id in self.state.worn:
                extra = "\nYou are wearing it with exactly as much dignity as the situation permits."
            return self._format(data["description"] + extra)
        npc_id = self.world.resolve_npc(noun, self.state)
        if npc_id:
            npc = self.world.npc(npc_id)
            return self._format(npc["description"])
        object_id = self.world.resolve_object(noun, self.state)
        if object_id:
            obj = self.world.object_data(self.state.location, object_id)
            if object_id == "roundels" and not self.state.has_flag("round_things_joke"):
                self.state.set_flag("round_things_joke")
                self.state.add_achievement("Round Things")
            return self._format(obj["description"])
        return f"You give {noun} a very Doctor-ish look, but nothing here admits to being that."

    def inventory(self) -> str:
        if not self.state.inventory:
            return "Your pockets are empty. This is probably a trap."
        lines = ["You are carrying:"]
        for item_id in self.state.inventory:
            worn = " (worn)" if item_id in self.state.worn else ""
            lines.append(f"- {self.world.display_item(item_id)}{worn}")
        if self.state.companion:
            lines.append(f"Travelling with you: {self.world.display_npc(self.state.companion)}.")
        lines.append(f"Paradox meter: {self.state.paradox}/10.")
        return "\n".join(lines)

    def help(self) -> str:
        return (
            "Core commands: LOOK, X/EXAMINE, N/S/E/W/U/D, ENTER, EXIT, TAKE, DROP, INVENTORY.\n"
            "Interaction: USE item ON target, SCAN target, SONIC target, OPEN, READ, WEAR, REMOVE, COMBINE item WITH item.\n"
            "People: TALK TO person, ASK person ABOUT topic, GIVE item TO person, DISTRACT person WITH idea/item.\n"
            "Doctor-ish extras: REMEMBER topic, HINT, HINT puzzle, MAP, JOURNAL, STATS, SCORE, ACHIEVEMENTS.\n"
            "TARDIS: TRAVEL london, ENTER TARDIS, EXIT TARDIS. Save tools: SAVE slot, LOAD slot, UNDO, AGAIN.\n"
            "Modes: MODE story, MODE adventure, MODE chaos. Story mode never random-blocks progress."
        )

    def map(self) -> str:
        room = self.world.room(self.state.location)
        exits = self.world.visible_exits(self.state.location, self.state)
        visited = [self.world.room(room_id)["name"] for room_id in self.state.visited if self.world.room(room_id).get("zone") == room.get("zone")]
        return (
            f"Zone: {room.get('zone')}.\n"
            f"Current room: {room['name']}.\n"
            f"Visible exits: {', '.join(exits) if exits else 'none'}.\n"
            f"Visited in this zone: {', '.join(visited)}."
        )

    def score(self) -> str:
        return (
            f"Score: {self.state.score}. Turns: {self.state.turns}. Paradox: {self.state.paradox}/10. "
            f"Lives saved: {self.state.lives_saved}. Violence avoided: {self.state.violence_avoided}."
        )

    def stats(self) -> str:
        lines = [f"Mode: {self.state.mode.title()}", f"Incarnation flavor: {self.state.incarnation_flavor}"]
        for key, value in self.state.stats.items():
            lines.append(f"{key.replace('_', ' ').title()}: {value}")
        return "\n".join(lines)

    def journal(self) -> str:
        return "\n".join(f"- {entry}" for entry in self.state.journal)

    def achievements(self) -> str:
        if not self.state.achievements:
            return "No achievements yet. The universe is pretending not to be impressed."
        return "\n".join(f"- {item}" for item in self.state.achievements)

    def move(self, direction: str, target: str = "") -> str:
        direction = normalize(direction)
        target = normalize(target)
        if direction == "enter":
            if target in {"tardis", "police box", "blue box", ""}:
                if self.state.location == "police_box_exterior":
                    if not self.state.has_flag("police_box_unlocked"):
                        return "The police box doors are locked. Conveniently, you own the key."
                    self.state.location = "console_room"
                    self.state.mark_visited(self.state.location)
                    return self.look()
                if self.state.location == "junkyard_gate":
                    return "The TARDIS is deeper in the junkyard. The fog is being coy about it."
            return f"You cannot enter {target or 'that'} from here."
        if direction == "exit":
            if self.state.location == "console_room":
                self.state.location = self.state.last_outside_room
                self.state.mark_visited(self.state.location)
                return self.look()
            return "You are already as outside as this room currently offers."

        exit_data = self.world.exit_for(self.state.location, direction)
        if not exit_data:
            return "You stride purposefully in that direction and discover a shortage of direction."
        hidden_until = exit_data.get("hidden_until_flag")
        if hidden_until and not self.state.has_flag(hidden_until):
            return "You cannot find a way through that way yet."
        required_flag = exit_data.get("requires_flag")
        if required_flag and not self.state.has_flag(required_flag):
            return exit_data.get("locked_message", "Something prevents you from going that way.")
        self.state.location = exit_data["to"]
        if self.world.room(self.state.location).get("zone") != "TARDIS":
            self.state.last_outside_room = self.state.location
        self.state.mark_visited(self.state.location)
        return self._on_enter_room()

    def _on_enter_room(self) -> str:
        messages: list[str] = []
        if self.state.location == "junkyard_gate" and not self.state.has_flag("seen_london"):
            self.state.set_flag("seen_london")
            messages.append("The TARDIS lands with a sulky thump, as if the 1960s have offended her personally.")
        if self.state.location == "weeping_preview":
            self.state.add_achievement("Blink And You Miss The Demo")
        messages.append(self.look())
        return "\n\n".join(messages)

    def take(self, noun: str) -> str:
        item_id = self.world.resolve_item(noun, self.state, include_inventory=False, include_room=True)
        if not item_id:
            if self.world.resolve_item(noun, self.state, include_inventory=True, include_room=False):
                return "You already have that. Check the pockets. There are always more pockets."
            return f"You do not see {noun} here."
        item = self.world.item(item_id)
        if not item.get("portable", True):
            return item.get("take_failure", "That is not the sort of thing one simply pockets.")
        self.state.room_items[self.state.location].remove(item_id)
        self.state.add_item(item_id)
        self.state.add_score(1)
        if item_id == "sonic_screwdriver":
            self.state.add_achievement("Never Leave Without It")
        return item.get("take_message", f"Taken: {item['name']}.")

    def drop(self, noun: str) -> str:
        item_id = self.world.resolve_item(noun, self.state, include_inventory=True, include_room=False)
        if not item_id:
            return "You cannot drop what you do not have, unless this is a very advanced philosophical exercise."
        if item_id == "tardis_key":
            return "No. Some instincts are survival instincts."
        self.state.remove_item(item_id)
        self.state.room_items.setdefault(self.state.location, []).append(item_id)
        return f"You drop {self.world.display_item(item_id)}. The universe fails to collapse, which is always nice."

    def wear(self, noun: str) -> str:
        item_id = self.world.resolve_item(noun, self.state, include_inventory=True, include_room=False)
        if not item_id:
            return "You do not have that to wear."
        item = self.world.item(item_id)
        if not item.get("wearable", False):
            return item.get("wear_failure", "That would be a bold fashion choice and a poor medical decision.")
        if item_id not in self.state.worn:
            self.state.worn.append(item_id)
        if item_id == "fez":
            self.state.add_achievement("Hat Logic")
        return item.get("wear_message", f"You put on {item['name']}.")

    def remove(self, noun: str) -> str:
        item_id = self.world.resolve_item(noun, self.state, include_inventory=True, include_room=False)
        if not item_id or item_id not in self.state.worn:
            return "You are not wearing that."
        self.state.worn.remove(item_id)
        return f"You remove {self.world.display_item(item_id)}. The timeline makes no comment."

    def use(self, noun: str, target: str) -> str:
        item_id = self.world.resolve_item(noun, self.state, include_inventory=True, include_room=False)
        if not item_id:
            return f"You do not have {noun}."
        if not target:
            return self.world.item(item_id).get("use_alone", "Use it on what? The universe is large and easily startled.")
        response = self.puzzles.use(self.state, item_id, target)
        if response:
            return self._format(response)
        return self.world.item(item_id).get("misuse", "That produces an effect best described as 'educationally disappointing.'")

    def scan(self, noun: str) -> str:
        if not noun:
            noun = "area"
        if not (self.state.has_item("sonic_screwdriver") or self.state.has_item("timey_wimey_detector") or self.state.has_item("wideband_timey_wimey_detector")):
            return "You pat your pockets for something scan-ish and find only confidence."
        response = self.puzzles.scan(self.state, noun)
        if response:
            return self._format(response)
        room = self.world.room(self.state.location)
        return self._format(room.get("scan", "The scan returns several confident numbers and one tiny question mark."))

    def talk(self, noun: str) -> str:
        npc_id = self.world.resolve_npc(noun, self.state)
        if not npc_id:
            return "Nobody by that name is here, unless they are being extremely quiet."
        return self._format(self.dialogue.talk(self.state, npc_id))

    def ask(self, noun: str, topic: str) -> str:
        npc_id = self.world.resolve_npc(noun, self.state)
        if not npc_id:
            return "You ask the air. The air is withholding comment."
        response = self.dialogue.ask(self.state, npc_id, topic)
        if npc_id == "damaged_dalek" and normalize(topic) in {"mercy", "choice"} and self.state.has_flag("dalek_scanned"):
            response += "\n\n" + self.puzzles.resolve_dalek(
                self.state,
                "The Dalek's logic snags on the idea that a spared enemy may change the future. Its weapon lowers one precise inch. The archive door unlocks.",
            )
        return self._format(response)

    def tell(self, noun: str, topic: str) -> str:
        npc_id = self.world.resolve_npc(noun, self.state)
        if not npc_id:
            return "You confide in the architecture. It has heard worse."
        return self._format(self.dialogue.tell(self.state, npc_id, topic))

    def give(self, noun: str, target: str) -> str:
        item_id = self.world.resolve_item(noun, self.state, include_inventory=True, include_room=False)
        if not item_id:
            return "You cannot give away what you do not have."
        npc_id = self.world.resolve_npc(target, self.state)
        if not npc_id:
            return "That recipient is not here."
        response = self.puzzles.give(self.state, item_id, npc_id)
        if response:
            return self._format(response)
        return f"{self.world.display_npc(npc_id)} declines {self.world.display_item(item_id)} with admirable narrative restraint."

    def distract(self, noun: str, target: str) -> str:
        npc_id = self.world.resolve_npc(noun, self.state)
        if not npc_id:
            return "There is no one here by that name to distract."
        response = self.puzzles.distract(self.state, npc_id, target)
        if response:
            return self._format(response)
        return "You attempt a distraction. It has charm, but not enough plot leverage."

    def combine(self, noun: str, target: str) -> str:
        item_a = self.world.resolve_item(noun, self.state, include_inventory=True, include_room=False)
        item_b = self.world.resolve_item(target, self.state, include_inventory=True, include_room=False)
        if not item_a or not item_b:
            return "You need both things in your inventory before you can combine them."
        if item_a == item_b:
            return "Combining a thing with itself is how you get committee meetings."
        response = self.puzzles.combine(self.state, item_a, item_b)
        if response:
            return self._format(response)
        return "They refuse to become a clever new thing. For now."

    def read(self, noun: str) -> str:
        response = self.puzzles.read(self.state, noun)
        if response:
            return self._format(response)
        item_id = self.world.resolve_item(noun, self.state, include_inventory=True, include_room=True)
        if item_id:
            return self.world.item(item_id).get("read", "There is nothing legible on it, unless you count vibes.")
        object_id = self.world.resolve_object(noun, self.state)
        if object_id:
            return self.world.object_data(self.state.location, object_id).get("read", "It is not the reading sort of object.")
        return "You find nothing readable by that name."

    def open(self, noun: str) -> str:
        response = self.puzzles.open(self.state, noun)
        if response:
            return self._format(response)
        return "It does not open in any useful, legal, or emotionally satisfying way."

    def close(self, noun: str) -> str:
        return f"You close {noun}. Somewhere, a draught feels personally rejected."

    def unlock(self, noun: str, target: str) -> str:
        if target:
            return self.use(target, noun)
        if normalize(noun) in {"police box", "tardis", "blue box"}:
            return self.use("tardis key", noun)
        return "Unlock it with what?"

    def travel(self, destination: str) -> str:
        dest = normalize(destination)
        if self.state.location != "console_room":
            return "TARDIS travel works best from the TARDIS console room. Usually. Mostly."
        if not self.state.has_flag("console_stable"):
            return "The console is still bucking. Stabilize it before asking it to cross history."
        if dest in {"london", "london 1963", "1963", "coal hill", "junkyard"}:
            self.state.location = "junkyard_gate"
            self.state.last_outside_room = "junkyard_gate"
            self.state.mark_visited(self.state.location)
            return self._on_enter_room()
        if dest in {"skaro", "dalek", "dalek bunker", "skaro bunker"}:
            if not self.state.has_flag("london_shard_claimed"):
                return "The Skaro coordinates are buried behind the first fracture. London has to give up its secret first."
            self.state.location = "fractured_bunker"
            self.state.last_outside_room = "fractured_bunker"
            self.state.mark_visited(self.state.location)
            return self._on_enter_room()
        return "The TARDIS refuses those coordinates with the firm dignity of a cat ignoring a whistle."

    def hint(self, noun: str) -> str:
        puzzle_id = self._current_puzzle_id(noun)
        puzzle = self.world.puzzles.get(puzzle_id)
        if not puzzle:
            return "No hint locks on. Try HINT console, HINT gate, HINT television, HINT cable, or HINT dalek."
        count = self.state.hint_counts.get(puzzle_id, 0)
        hints = puzzle.get("hints", [])
        hint = hints[min(count, len(hints) - 1)]
        self.state.hint_counts[puzzle_id] = count + 1
        return f"Hint - {puzzle['name']}: {hint}"

    def _current_puzzle_id(self, noun: str) -> str:
        needle = normalize(noun)
        if needle:
            for puzzle_id, puzzle in self.world.puzzles.items():
                aliases = {normalize(puzzle["name"]), puzzle_id.replace("_", " ")}
                aliases.update(normalize(alias) for alias in puzzle.get("aliases", []))
                if needle in aliases or any(alias in needle for alias in aliases):
                    return puzzle_id
        mapping = {
            "console_room": "stabilize_console",
            "junkyard_gate": "junkyard_gate",
            "cracked_television_room": "cracked_television",
            "cable_nest": "cable_bridge",
            "dalek_logic_chamber": "dalek_logic",
        }
        return mapping.get(self.state.location, "")

    def save(self, slot: str) -> str:
        path = save_state(self.state, slot)
        return f"Saved to {path}."

    def load(self, slot: str) -> str:
        try:
            self.state = load_state(slot)
            self.state.initialize_world_items(self.world.rooms)
            return "Loaded.\n\n" + self.look()
        except FileNotFoundError:
            return "No save by that name. Time travel, yes. Inventing save files, no."

    def wait(self) -> str:
        if self.state.location == "weeping_preview":
            self.state.adjust_paradox(1)
            return "You wait. Somewhere stone moves with the patience of a closing book."
        return "You wait. The universe takes the opportunity to be suspiciously quiet."

    def listen(self) -> str:
        return self.world.room(self.state.location).get("sound", "You hear the soft old argument between time and space.")

    def smell(self) -> str:
        return self.world.room(self.state.location).get("smell", "It smells faintly of dust, ozone, and decisions.")

    def mode(self, noun: str) -> str:
        mode = normalize(noun)
        if mode not in {"story", "adventure", "chaos"}:
            return "Choose MODE story, MODE adventure, or MODE chaos."
        self.state.mode = mode
        return f"Mode set to {mode.title()}. The puzzles remain fair; the universe merely changes how dramatic it feels."

    def undo(self) -> str:
        if not self.undo_stack:
            return "Nothing to undo. For once, causality is being tidy."
        self.state = self.undo_stack.pop()
        return "Undone.\n\n" + self.look()

    def regenerate(self) -> str:
        if self.state.paradox < 8 and not self.state.has_flag("slice_completed"):
            return "Regeneration energy stirs, then settles. Dramatic, yes. Necessary, not yet."
        self.state.set_flag("regenerated")
        self.state.add_achievement("Regeneration Ending")
        return (
            "Golden light spills across your hands. Not death. Not escape. Change. "
            "The Continuity Engine screams because it cannot archive someone who keeps becoming."
        )

    def unknown(self, noun: str) -> str:
        return (
            f"I do not understand '{noun}' yet. Try HELP, or phrase it as USE item ON target, "
            "ASK person ABOUT topic, SCAN target, or GO direction."
        )

    def _append_turn_effects(self, response: str) -> str:
        extras: list[str] = []
        if self.state.mode in {"adventure", "chaos"} and self.state.turns % (9 if self.state.mode == "adventure" else 5) == 0:
            if random.randint(1, 6) <= (1 if self.state.mode == "adventure" else 2):
                self.state.adjust_paradox(1)
                extras.append("A small paradox ripple passes through the room. For a moment, your shadow looks better informed than you.")
        if self.state.paradox >= 7 and self.state.turns % 4 == 0:
            extras.append("The TARDIS warning bell knocks once, then decides twice would be melodramatic.")
        if extras:
            return response + "\n\n" + "\n".join(extras)
        return response

    def _format(self, text: str) -> str:
        blocks = text.split("\n")
        return "\n".join(fill(block, WRAP) if block else "" for block in blocks)
