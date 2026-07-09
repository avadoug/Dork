from __future__ import annotations

from engine.parser import normalize


class PuzzleManager:
    def __init__(self, world) -> None:
        self.world = world

    def use(self, state, item_id: str, target: str) -> str | None:
        target_norm = normalize(target)
        location = state.location

        if item_id == "sonic_screwdriver" and self._target(target_norm, "console", "control panel", "central column"):
            if location != "console_room":
                return "The sonic chirps helpfully, which is not the same as help."
            if not state.has_flag("console_stable"):
                state.set_flag("console_stable")
                state.set_flag("london_coordinates_unlocked")
                state.unlocked_coordinates.append("london_1963")
                state.adjust_paradox(-1)
                state.add_score(15)
                state.add_achievement("TARDIS Whisperer")
                state.add_journal("London, 1963, is now reachable. The fracture has a Coal Hill accent.")
                return (
                    "You touch the sonic to the console's open seam. The screwdriver sings in seven tiny keys; "
                    "the central column steadies from panic to merely offended. Coordinates burn across the scanner: "
                    "London, 1963. A junkyard. A beginning with a hairline crack through it."
                )
            return "The console is stable enough to disagree with your methods in a dignified wheeze."

        if item_id == "dematerialization_circuit" and self._target(target_norm, "console", "control panel"):
            if location == "console_room":
                state.adjust_paradox(-1)
                state.add_score(5)
                state.add_journal("The dematerialization circuit is no longer trying to become a hat.")
                return (
                    "You reseat the dematerialization circuit. The TARDIS makes a grateful clonk, "
                    "then pretends she meant to make that noise."
                )

        if item_id == "tardis_key" and self._target(target_norm, "police box", "tardis", "blue box", "lock"):
            if location == "police_box_exterior":
                state.set_flag("police_box_unlocked")
                state.add_score(5)
                return (
                    "The key turns in a lock that is older on the inside than the outside. "
                    "The police box doors open onto impossible light."
                )

        if item_id == "psychic_paper" and self._target(target_norm, "watchman", "guard", "night watchman"):
            if location == "junkyard_gate":
                state.set_flag("junkyard_gate_open")
                state.adjust_trust("night_watchman", 1)
                state.add_score(10)
                state.add_journal("The junkyard watchman thinks you are from the Emergency Committee for Unusual Fog.")
                return (
                    "The watchman squints at the psychic paper. 'Emergency Committee for Unusual Fog?' "
                    "He looks at the fog, decides this is above his pay grade, and opens the gate."
                )

        if item_id == "jelly_babies" and self._target(target_norm, "watchman", "guard", "night watchman"):
            if location == "junkyard_gate":
                state.set_flag("junkyard_gate_open")
                state.add_achievement("Sugar-Based Diplomacy")
                state.add_score(8)
                return (
                    "The watchman accepts a jelly baby with grave suspicion. It survives inspection. "
                    "The gate opens in the name of confectionery diplomacy."
                )

        if item_id == "sonic_screwdriver" and self._target(target_norm, "television", "cracked television", "screen", "crack"):
            if location == "cracked_television_room":
                if not state.has_flag("television_scanned"):
                    return (
                        "The sonic squeals and throws a tiny spark into your sleeve. Scan the crack first; "
                        "it is tuned to something more personal than electricity."
                    )
                return self._claim_london_shard(state, "sonic")

        if item_id == "gallifreyan_cube" and self._target(target_norm, "television", "cracked television", "screen", "crack"):
            if location == "cracked_television_room":
                state.adjust_paradox(-1)
                return self._claim_london_shard(state, "cube")

        if item_id == "scarf" and self._target(target_norm, "cable", "cables", "cable nest", "gap"):
            if location == "cable_nest":
                state.set_flag("cable_bridge")
                state.add_score(10)
                state.add_achievement("Fashion Engineering")
                return (
                    "You loop the scarf around a sparking cable trunk and pull. The absurd length becomes a safety line. "
                    "For once, fashion has become engineering."
                )

        if item_id == "perception_filter" and self._target(target_norm, "dalek", "damaged dalek"):
            if location == "dalek_logic_chamber":
                return self.resolve_dalek(state, "You tune the perception filter to 'unimportant maintenance problem.' The Dalek looks directly at you and decides you are beneath extermination paperwork.")

        if item_id == "jelly_babies" and self._target(target_norm, "dalek", "damaged dalek"):
            if location == "dalek_logic_chamber":
                state.add_achievement("The Dalek Declines A Sweet")
                state.adjust_trust("damaged_dalek", 1)
                return (
                    "The Dalek does not appreciate your offer of a jelly baby. It does, however, spend four valuable seconds "
                    "classifying the object as weapon, insult, or dessert. That is almost a conversation."
                )

        if item_id == "sonic_screwdriver" and self._target(target_norm, "dalek", "damaged dalek", "empathy relay", "relay"):
            if location == "dalek_logic_chamber":
                if state.has_flag("dalek_scanned"):
                    return self.resolve_dalek(
                        state,
                        "You do not hack the Dalek. You give its damaged empathy relay one clear second without the war shouting over it. The eyestalk lowers. 'CONFLICTING DIRECTIVE.' The archive door releases.",
                    )
                state.adjust_paradox(1)
                return "The sonic rattles against Dalek shielding. Brute forcing a war machine is a good way to make the war machine cross."

        if item_id == "temporal_shard" and self._target(target_norm, "console", "engine", "continuity engine"):
            if location == "console_room":
                return self.complete_slice(state)

        data = self.world.item(item_id)
        optional = data.get("optional_uses", {})
        for key, response in optional.items():
            if self._target(target_norm, *key.split("|")):
                return response
        return None

    def scan(self, state, target: str) -> str | None:
        target_norm = normalize(target)
        location = state.location
        if location == "console_room" and self._target(target_norm, "crack", "time crack", "fracture", "console", "roundels"):
            state.set_flag("saw_time_crack")
            state.add_journal("The fracture is not damage. It is an index mark, as if someone catalogued the Doctor's life.")
            return (
                "The scan reads artron scar tissue, borrowed grief, and a label written in impossible negative time: "
                "CONTINUITY ENGINE / SOURCE MOMENT: BEGINNING."
            )
        if location == "cracked_television_room" and self._target(target_norm, "television", "screen", "crack", "cracked television"):
            state.set_flag("television_scanned")
            state.add_score(5)
            return (
                "The cracked television is receiving yesterday, tomorrow, and one broadcast that has never been made. "
                "The fracture will respond to sonic resonance or Gallifreyan geometry."
            )
        if location == "dalek_logic_chamber" and self._target(target_norm, "dalek", "damaged dalek", "relay"):
            state.set_flag("dalek_scanned")
            state.add_journal("The Dalek's command lattice is damaged. An empathy relay is not supposed to be there, which means someone tried to teach it choice.")
            return (
                "The Dalek casing screams war, but beneath the casing is a miswired empathy relay, pulsing like a terrified second heart. "
                "A careful sonic adjustment or a conversation about mercy could break the loop."
            )
        if location == "cable_nest" and self._target(target_norm, "cables", "cable", "gap"):
            return "The cables are live with artron feedback. A long insulating object could make a bridge without making you crispy."
        return None

    def open(self, state, noun: str) -> str | None:
        noun_norm = normalize(noun)
        if state.location == "console_room" and self._target(noun_norm, "panel", "control panel", "console panel"):
            if state.has_flag("console_panel_open"):
                return "The panel is already open, exposing wires that look organized only in higher mathematics."
            state.set_flag("console_panel_open")
            state.add_score(3)
            return (
                "The console panel swings open. Inside: wires, a scorched socket, a biscuit crumb from a previous century, "
                "and enough temporal charge to make your teeth remember being stars."
            )
        if state.location == "forgotten_door" and self._target(noun_norm, "door", "forgotten door"):
            if state.has_flag("forgotten_what"):
                state.set_flag("memory_gallery_secret")
                return "The door opens because, for one blessed moment, you cannot remember why it should not."
            return "The door refuses to open while you are paying attention to it. Rude, but thematically consistent."
        if state.location == "junkyard_gate" and self._target(noun_norm, "gate"):
            if state.has_flag("junkyard_gate_open"):
                return "The gate is already open. It squeaks with the theatrical timing of a suspicious violin."
            return "The gate is locked, and the watchman is very invested in keeping it that way."
        return None

    def read(self, state, noun: str) -> str | None:
        noun_norm = normalize(noun)
        if state.location == "hidden_thal_archive" and self._target(noun_norm, "archive", "thal archive", "records"):
            state.set_flag("thal_archive_read")
            state.lives_saved += 1
            state.violence_avoided += 1
            state.add_score(15)
            state.add_journal("The Thal archive contains a list of survivors displaced by the fracture. The names matter more than the mystery.")
            return (
                "The Thal archive is not a battle plan. It is a list of names, allergies, birthdays, jokes, unfinished songs. "
                "A civilization reduced to data, still stubbornly alive. You copy the survivor coordinates into the TARDIS."
            )
        if self._target(noun_norm, "river diary", "diary") and state.has_item("rivers_diary"):
            return "The diary politely refuses to spoil you. Several pages have rearranged themselves into a crossword about archaeology."
        return None

    def give(self, state, item_id: str, npc_id: str) -> str | None:
        if item_id == "jelly_babies" and npc_id == "sarah_jane":
            state.adjust_trust("sarah_jane", 1)
            state.add_achievement("Old Friends, New Sweets")
            return (
                "Sarah Jane accepts one with a smile that has seen too much and given up on being surprised. "
                "'You still use sugar as a diplomatic instrument, then?'"
            )
        if item_id == "psychic_paper" and npc_id == "night_watchman":
            return self.use(state, item_id, "watchman")
        if item_id == "jelly_babies" and npc_id == "night_watchman":
            return self.use(state, item_id, "watchman")
        if item_id == "jelly_babies" and npc_id == "damaged_dalek":
            return self.use(state, item_id, "dalek")
        return None

    def combine(self, state, item_a: str, item_b: str) -> str | None:
        pair = {item_a, item_b}
        if pair == {"artron_battery", "vortex_manipulator"}:
            state.remove_item("artron_battery")
            state.remove_item("vortex_manipulator")
            state.add_item("charged_vortex_manipulator")
            state.add_score(10)
            state.add_achievement("Absolutely Not A Safe Idea")
            return (
                "You clip the artron battery to the vortex manipulator. It wakes with a smug blue blink. "
                "This is now either a precision instrument or a wrist-mounted bad decision."
            )
        if pair == {"dalek_eyestalk_lens", "timey_wimey_detector"}:
            state.remove_item("dalek_eyestalk_lens")
            state.remove_item("timey_wimey_detector")
            state.add_item("wideband_timey_wimey_detector")
            state.add_score(8)
            return (
                "The eyestalk lens snaps onto the detector. The readings become clearer and much more judgmental."
            )
        return None

    def distract(self, state, npc_id: str, tool: str) -> str | None:
        tool_norm = normalize(tool)
        if npc_id == "damaged_dalek" and state.location == "dalek_logic_chamber":
            if self._target(tool_norm, "paradox", "emotional paradox", "choice", "mercy"):
                return self.resolve_dalek(
                    state,
                    "You ask the Dalek to calculate the tactical value of mercy shown to an enemy who may become an ally. The logic loop blooms, cracks, and becomes a choice. The archive door opens.",
                )
            if self._target(tool_norm, "jelly babies", "sweet"):
                return self.use(state, "jelly_babies", "dalek")
        return None

    def remember(self, state, topic: str) -> str:
        topic_norm = normalize(topic)
        if self._target(topic_norm, "beginning", "coal hill", "1963", "junkyard"):
            state.set_flag("remembered_beginning")
            return (
                "You remember that beginnings are never tidy. A strange child, worried teachers, a blue box in a junkyard. "
                "The fracture is hiding where curiosity first became a doorway."
            )
        if self._target(topic_norm, "mercy", "dalek", "choice"):
            state.set_flag("dalek_heard_mercy_argument")
            return (
                "You remember that even a creature built as a weapon can be forced to notice the shape of a choice. "
                "Not rescued. Not excused. Not hopeless."
            )
        if self._target(topic_norm, "door", "forgotten door", "forget"):
            state.set_flag("forgotten_what")
            return "You make yourself forget what you came here to find. The door takes an interest."
        state.adjust_paradox(1)
        return "You remember something that has not happened to you yet. The TARDIS lights dim in polite alarm."

    def resolve_dalek(self, state, response: str) -> str:
        if not state.has_flag("dalek_encounter_resolved"):
            state.set_flag("dalek_encounter_resolved")
            state.violence_avoided += 1
            state.add_score(20)
            state.add_achievement("Argument Over Armament")
            state.add_journal("The damaged Dalek is no longer guarding the Thal archive. It is not redeemed. It is interrupted.")
        return response

    def complete_slice(self, state) -> str:
        if state.has_flag("slice_completed"):
            return "The London shard is already seated in the console, humming like a repaired memory."
        state.set_flag("slice_completed")
        state.add_score(30)
        ending = self._slice_ending(state)
        state.add_achievement(f"Ending: {ending}")
        state.add_journal(f"Opening slice completed with the {ending}.")
        return (
            "You set the London shard into the console. The TARDIS inhales. Across the scanner flicker Skaro, a library under dead stars, "
            "a red planet holding its breath, and a cathedral where every statue is too patient.\n\n"
            f"Slice ending unlocked: {ending}.\n"
            "The Continuity Engine has noticed you. Good. Let it worry."
        )

    def _claim_london_shard(self, state, method: str) -> str:
        if state.has_item("temporal_shard"):
            return "The television is only a television now, which is almost more suspicious."
        state.add_item("temporal_shard")
        state.set_flag("london_shard_claimed")
        state.add_score(20)
        state.add_achievement("The First Fracture")
        state.add_journal("The London fracture shard is portable, which is comforting until you think about it.")
        if method == "cube":
            return (
                "You place the Gallifreyan cube against the cracked screen. Geometry remembers geometry. "
                "A silver shard folds out of the broadcast and drops into your hand, cool as moonlight."
            )
        return (
            "You tune the sonic to the ache behind the broadcast. The cracked screen exhales a splinter of frozen Vortex light. "
            "It lands in your palm and tries to show you every goodbye at once."
        )

    def _slice_ending(self, state) -> str:
        if state.paradox >= 7:
            return "Paradox Bloom Ending"
        if state.trust.get("sarah_jane", 0) >= 3 and state.lives_saved > 0:
            return "Companion Ending"
        if "Sugar-Based Diplomacy" in state.achievements or state.is_wearing("fez"):
            return "Trickster Ending"
        if state.violence_avoided > 0 and state.paradox <= 3:
            return "Doctor Ending"
        return "Lonely God Ending"

    def _target(self, needle: str, *options: str) -> bool:
        normalized = {normalize(option) for option in options}
        return needle in normalized or any(option in needle for option in normalized)
