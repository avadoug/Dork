# Game Design Bible

## Core Premise

The TARDIS is damaged by a fracture in the Time Vortex. The Doctor discovers that someone has built the Continuity Engine, a reality archive that steals emotionally significant moments from the Doctor's timeline and freezes them into permanent myth.

The vertical slice covers the TARDIS malfunction, London in 1963, a cracked television fracture, and a Skaro bunker echo bleeding into the junkyard.

## Player Role

The player is the Doctor. The current build defaults to an undefined Doctor so the player can imagine any incarnation. The state model already stores an `incarnation_flavor` field for later expansion into flavor modes:

- The Ancient Trickster
- The Cosmic Professor
- The Velvet Rebel
- The Lonely Warrior
- The Grinning Madman
- The Storm in a Bow Tie
- The Sharp-Tongued Healer
- The Wildcard Regenerator

These should affect prose, optional checks, and conversation style without locking major content.

## Tone

The game should be vivid, concise, curious, funny, eerie, and morally warm. It should reward poking at the world, not merely following the main objective. The Doctor wins by noticing, caring, improvising, and refusing the obvious violent answer.

## Implemented Systems

- Parser commands with synonyms and shortcuts.
- TARDIS hub exploration.
- Data-driven rooms, items, NPCs, puzzle metadata, and events.
- Inventory and wearable items.
- Item use, item-target use, combine, scan, sonic, read, open, give, ask, talk, distract, remember.
- Save/load via JSON.
- Undo and repeat-last-command.
- Story, Adventure, and Chaos modes.
- Paradox meter.
- Score, achievements, journal, stats, map, hints.
- Companion/trust scaffolding.
- Multiple opening-slice endings.

## Paradox Mechanics

Paradox is a 0-10 meter. It rises when the player forces unstable time logic, remembers things out of order, or lets chaos build. It falls when the player repairs fractures or stabilizes the TARDIS.

High paradox should cause:

- Ambient warning messages.
- Rooms changing descriptions.
- NPC memory discrepancies.
- Duplicate or displaced objects.
- Optional regeneration conditions.
- Strange but recoverable complications.

In the current build, paradox affects flavor, the Regeneration option, and the slice ending.

## Moral Mechanics

Tracked values:

- `lives_saved`
- `violence_avoided`
- `lies_told`
- NPC trust
- Paradox level
- Achievements

The best outcomes should come from compassion plus cleverness, not perfect optimization.

## Companion Mechanics

The current build includes Sarah Jane as the main companion-style NPC and K9 as a memory echo. Sarah Jane can provide clues, react morally, and build trust. Future builds should allow one active travelling companion at a time.

Companion ability targets:

- Sarah Jane: investigation, human stakes, social truth.
- K9: scanning, logic, absurd analysis.
- Donna: social nonsense detection.
- Martha: medicine and science.
- Rose: courage and empathy.
- River: archaeology and dangerous almost-spoilers.

## Enemy Mechanics

Enemies are puzzle forces, not combat sacks.

- Daleks: logic loops, fear, impossible moral arguments.
- Cybermen: identity, emotion, conversion pressure.
- Weeping Angels: line of sight, light, cameras, mirrors.
- The Master: social deception and rival planning.
- Vashta Nerada: shadow geometry and movement limits.
- Judoon: legal procedure and loopholes.
- Zygons: identity trust tests.
- Silence: memory notes and forgotten commands.

The implemented Dalek encounter can be solved by scanning, talking about mercy or choice, tuning the empathy relay, or using the perception filter.

## Item Philosophy

Items should be toys, not single-use keys. Every major item needs:

- A clear description.
- An obvious use.
- A funny failure response.
- At least one optional or flavorful use.
- A role in either puzzles, exploration, companion moments, or Easter eggs.

Implemented sandbox examples include the scarf as engineering, jelly babies as diplomacy, psychic paper for bureaucracy, and the sonic as tuner/scanner/tool with opinions.

## Puzzle Philosophy

Rules:

- No random moon logic.
- Clues must exist through examining, scanning, talking, reading, or environmental details.
- Violence is rarely useful.
- The funniest solution can work.
- The most compassionate solution often gives the best outcome.
- Required progress should not depend on random checks.

## Ending Structure

The vertical slice supports:

- Doctor Ending
- Companion Ending
- Trickster Ending
- Lonely God Ending
- Paradox Bloom Ending
- Regeneration Ending, if conditions are severe enough

The full game should add:

- Archivist Ending
- Bad Wolf-style Echo Ending
- Companion-saves-the-Doctor finale
- Sacrificial but hopeful Time War repair ending

## Bells And Whistles Added

- Undo.
- Again/repeat command.
- Achievements.
- Journal.
- Score and stats.
- Tiered hints.
- Multiple play modes.
- Optional Easter eggs.
- Wearable costume pieces.
- Secret door puzzle in the TARDIS.
- Data-driven content.
- Smoke-testable command sequence.
- Future flags for unbuilt zones.
