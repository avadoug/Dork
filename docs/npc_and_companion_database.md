# NPC And Companion Database

Canonical NPC data lives in `data/npcs.json`.

| NPC | Role | Location | Topics | Puzzle Relevance | Trust |
| --- | --- | --- | --- | --- | --- |
| Night watchman | Social gatekeeper | Junkyard Gate | gate, fog, blue box | Can be convinced with psychic paper or jelly babies | Low-stakes trust |
| Sarah Jane | Companion-style investigator | Junkyard Office | signal, crack, Continuity Engine, Dalek, Doctor | Points toward cracked TV and emotional stakes | Trust increases through conversation and kindness |
| K9 memory echo | Optional logic cameo | TARDIS Library | signal, banana, Continuity Engine | Lore hint and achievement | Friendly memory echo |
| Archivist echo | Villain foreshadowing | Memory Gallery | Continuity Engine, companions, change | Establishes final antagonist philosophy | Ambiguous |
| Damaged Dalek | Enemy puzzle force | Dalek Logic Chamber | mercy, choice, archive, Doctor | Blocks Thal archive until logic/empathy puzzle solved | Starts hostile, can be interrupted |

## Companion Expansion Notes

The engine can support a `state.companion` field. Future work should let one companion travel with the Doctor at a time and expose special verbs:

- `ask companion for hint`
- `give item to companion`
- `travel with companion`
- context reactions on room entry

Companions should never solve the game for the player. They should notice overlooked details, call out moral risk, and provide alternate puzzle routes.
