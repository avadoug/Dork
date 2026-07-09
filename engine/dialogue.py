from __future__ import annotations

from engine.parser import normalize


class DialogueManager:
    def __init__(self, world) -> None:
        self.world = world

    def talk(self, state, npc_id: str) -> str:
        npc = self.world.npc(npc_id)
        response = npc.get("talk", "They seem willing to talk, but the moment needs a better question.")
        if npc_id == "sarah_jane" and not state.companion:
            state.adjust_trust("sarah_jane", 1)
            state.set_flag("met_sarah_jane")
            state.add_journal("Sarah Jane has found the same impossible signal near Coal Hill. She is already two steps into the mystery.")
        if npc_id == "k9_echo":
            state.add_achievement("Good Dog, Bad Timeline")
        return response

    def ask(self, state, npc_id: str, topic: str) -> str:
        npc = self.world.npc(npc_id)
        topics = npc.get("topics", {})
        needle = normalize(topic)
        for key, response in topics.items():
            keys = [key] + npc.get("topic_aliases", {}).get(key, [])
            if needle in {normalize(k) for k in keys}:
                self._topic_effect(state, npc_id, key)
                return response
        if not topic:
            return f"Ask {npc['name']} about something specific: the signal, the crack, the Dalek, the gate, or the Continuity Engine."
        return npc.get(
            "unknown_topic",
            f"{npc['name']} considers that, then admits the universe is being unhelpfully coy.",
        )

    def tell(self, state, npc_id: str, topic: str) -> str:
        npc = self.world.npc(npc_id)
        if npc_id == "sarah_jane" and "continuity" in normalize(topic):
            state.adjust_trust(npc_id, 1)
            return (
                "Sarah Jane listens without interrupting. 'Then it is not just a machine. "
                "It is a scrapbook with teeth.'"
            )
        return f"{npc['name']} listens. It may matter later; it may already have mattered yesterday."

    def _topic_effect(self, state, npc_id: str, key: str) -> None:
        if npc_id == "sarah_jane" and key in {"signal", "crack"}:
            state.set_flag("sarah_signal_clue")
            state.adjust_trust(npc_id, 1)
        if npc_id == "damaged_dalek" and key in {"mercy", "choice"}:
            state.set_flag("dalek_heard_mercy_argument")
            state.adjust_trust(npc_id, 1)
        if npc_id == "night_watchman" and key == "gate":
            state.set_flag("watchman_gate_clue")
