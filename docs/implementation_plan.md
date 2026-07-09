# Implementation Plan

## Architecture

The project uses a Python terminal parser with a data-driven content layer.

```text
main.py
engine/
  parser.py
  commands.py
  game_state.py
  world.py
  dialogue.py
  puzzles.py
  save_load.py
data/
  rooms.json
  items.json
  npcs.json
  dialogue.json
  puzzles.json
  events.json
```

## Engine Responsibilities

- `parser.py`: normalize input, parse verbs, synonyms, nouns, targets, topics.
- `commands.py`: command dispatch, movement, inventory, room presentation, convenience features.
- `game_state.py`: serializable player state, flags, stats, paradox, trust, achievements.
- `world.py`: load JSON and resolve aliases for items, NPCs, and room objects.
- `dialogue.py`: NPC topic responses and trust effects.
- `puzzles.py`: special case world logic.
- `save_load.py`: JSON save/load.

## Data Responsibilities

- `rooms.json`: room graph, descriptions, exits, locks, objects, items, NPC placement.
- `items.json`: item descriptions, aliases, usability, failures, optional uses.
- `npcs.json`: NPC descriptions, dialogue topics, aliases.
- `puzzles.json`: puzzle documentation and hint tiers.
- `events.json`: achievements and reserved future flags.

## Full Game Milestones

1. Expand TARDIS hub with companion guest room, swimming pool secrets, wardrobe memories, and deeper engine repair.
2. Build zone packs for Satellite Five, Mars, Angel Cathedral, Library, Gallifrey, Trap Street, Mondas, and Pandorica.
3. Add active companion travel and context reactions.
4. Add fixed-point system and moral ledger summaries.
5. Add richer NPC memory and consequence callbacks.
6. Add finale archive zone with multiple routes into the Continuity Engine.
7. Add regression tests for every major puzzle route.

## Testing Strategy

- Smoke-test golden path with `tests/smoke_test.py`.
- Add one test per puzzle route.
- Add parser tests for common synonyms.
- Add save/load round-trip tests after any state schema changes.
- Test high paradox and companion trust endings separately.
