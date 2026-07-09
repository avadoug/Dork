# The Fractured Vortex

A deployable browser-based parser adventure inspired by classic interactive fiction and cosmic time-travel fan storytelling. This is a free, private/non-commercial fan project with original code, writing, and parody sci-fi artwork.

The primary app is now a Next.js + React + TypeScript web game that runs entirely in the browser. No backend is required to play.

## Run Locally

```powershell
npm install
npm run dev
```

Open:

```text
http://127.0.0.1:3000
```

Production check:

```powershell
npm run typecheck
npm run build
```

## Deploy To Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New Project**.
3. Import the GitHub repo.
4. Vercel should detect Next.js automatically.
5. Use the defaults:
   - Install command: `npm install`
   - Build command: `npm run build`
   - Output: Next.js default
6. Deploy.

`vercel.json` is included for explicit Next.js deployment settings.

## Upload To GitHub

```powershell
git init
git add .
git commit -m "Build Fractured Vortex web game"
git branch -M main
git remote add origin https://github.com/YOUR-NAME/YOUR-REPO.git
git push -u origin main
```

## File Structure

```text
src/
  app/
    globals.css
    layout.tsx
    page.tsx
  components/
    CommandGuide.tsx
    CommandInput.tsx
    GameShell.tsx
    InventoryPanel.tsx
    JournalPanel.tsx
    MapPanel.tsx
    OutputLog.tsx
    SettingsPanel.tsx
    TitleScreen.tsx
  data/
    worldData.ts
  game/
    dialogue.ts
    engine.ts
    gameState.ts
    parser.ts
    puzzles.ts
    saveLoad.ts
    types.ts
    world.ts
data/
  rooms.json
  items.json
  npcs.json
  puzzles.json
  events.json
public/
  assets/
    vortex-archive-hero.png
```

The older Python terminal build remains in `main.py`, `engine/`, and `tests/` as a reference implementation and smoke-testable prototype.

## How The Parser Works

- `src/game/parser.ts` normalizes text and maps synonyms into structured commands.
- `src/game/engine.ts` dispatches commands against game state.
- `src/game/world.ts` resolves item, NPC, object, and exit aliases.
- `src/game/puzzles.ts` contains special puzzle effects.
- `src/game/dialogue.ts` handles NPC topic effects.
- `src/game/saveLoad.ts` stores manual saves and autosaves in LocalStorage.

Supported commands include:

```text
look, examine, x, take, drop, inventory, map, help
n, s, e, w, u, d, enter, exit
use item on target, scan, sonic, combine item with item
talk to npc, ask npc about topic, give item to npc
read, open, close, unlock, wear, remove
remember, hint, journal, achievements, save, load, restart
```

## Playable Features

- Cinematic title screen.
- Large central parser game window.
- Command history with arrow keys.
- Clickable inventory command insertion.
- Map, journal, achievements, and settings panels.
- LocalStorage autosave and manual save/load.
- Export/import save data.
- Responsive desktop/mobile layout.
- High contrast and reduced motion settings.
- TARDIS hub, London 1963, Skaro bunker echo, companion encounter, Dalek encounter.
- 20+ rooms, 20+ items, 5+ puzzles, optional Easter eggs, and multiple slice endings.

## Add Rooms

Edit `data/rooms.json`.

Each room can define:

- `name`
- `zone`
- `description`
- `sound`
- `smell`
- `items`
- `npcs`
- `objects`
- `exits`

Example exit:

```json
"east": {
  "to": "new_room_id",
  "requires_flag": "some_flag",
  "locked_message": "Something blocks the way."
}
```

## Add Items

Edit `data/items.json`.

Add:

- `name`
- `aliases`
- `description`
- `portable`
- `wearable`
- `use_alone`
- `misuse`
- optional `optional_uses`

For puzzle-specific behavior, add a handler in `src/game/puzzles.ts`.

## Add NPCs And Dialogue

Edit `data/npcs.json`.

Add:

- `name`
- `aliases`
- `description`
- `talk`
- `topics`
- `topic_aliases`

For trust changes or special topic effects, update `src/game/dialogue.ts`.

## Customize Artwork

The main generated original parody artwork is:

```text
public/assets/vortex-archive-hero.png
```

Replace it with another original image if desired. Avoid official logos, exact prop designs, actor likenesses, episode stills, copied promotional art, copied symbols, or copied dialogue.

## Legal / Fan Project Disclaimer

This is a free, non-commercial fan-made interactive fiction project. It is an original tribute and is not affiliated with or endorsed by the owners of Doctor Who. All original code, writing, and artwork in this project are fan-created.

## Legacy Python Prototype

You can still run the original terminal prototype:

```powershell
python main.py
python tests\smoke_test.py
```
