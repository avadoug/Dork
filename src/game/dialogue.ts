import { normalize } from "./parser";
import type { GameState } from "./types";
import { addAchievement, addJournal, adjustTrust, npc, setFlag } from "./world";

export function talkTo(state: GameState, npcId: string): string {
  const data = npc(npcId);
  if (npcId === "sarah_jane" && !state.companion) {
    adjustTrust(state, "sarah_jane", 1);
    setFlag(state, "met_sarah_jane");
    addJournal(
      state,
      "Sarah Jane has found the same impossible signal near Coal Hill. She is already two steps into the mystery."
    );
  }
  if (npcId === "k9_echo") addAchievement(state, "Good Dog, Bad Timeline");
  return data.talk ?? "They seem willing to talk, but the moment needs a better question.";
}

export function askNpc(state: GameState, npcId: string, topicRaw = ""): string {
  const data = npc(npcId);
  const topic = normalize(topicRaw);
  for (const [key, response] of Object.entries(data.topics ?? {})) {
    const topicKeys = [key, ...(data.topic_aliases?.[key] ?? [])].map(normalize);
    if (topicKeys.includes(topic)) {
      topicEffect(state, npcId, key);
      return response;
    }
  }
  if (!topic) {
    return `Ask ${data.name} about something specific: the signal, the crack, the Dalek, the gate, or the Continuity Engine.`;
  }
  return data.unknown_topic ?? `${data.name} considers that, then admits the universe is being unhelpfully coy.`;
}

export function tellNpc(state: GameState, npcId: string, topicRaw = ""): string {
  const data = npc(npcId);
  if (npcId === "sarah_jane" && normalize(topicRaw).includes("continuity")) {
    adjustTrust(state, npcId, 1);
    return "Sarah Jane listens without interrupting. 'Then it is not just a machine. It is a scrapbook with teeth.'";
  }
  return `${data.name} listens. It may matter later; it may already have mattered yesterday.`;
}

function topicEffect(state: GameState, npcId: string, key: string): void {
  if (npcId === "sarah_jane" && ["signal", "crack"].includes(key)) {
    setFlag(state, "sarah_signal_clue");
    adjustTrust(state, npcId, 1);
  }
  if (npcId === "damaged_dalek" && ["mercy", "choice"].includes(key)) {
    setFlag(state, "dalek_heard_mercy_argument");
    adjustTrust(state, npcId, 1);
  }
  if (npcId === "night_watchman" && key === "gate") setFlag(state, "watchman_gate_clue");
}
