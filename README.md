# Luigi Ancheta: playable portfolio

A pixel art portfolio that opens like a game. The landing page is a start menu;
Start drops you into a small street in the Baguio hills where each building
opens a section.

```bash
npm install
npm run dev
```

## Where things live

| To change | Edit |
| --- | --- |
| Experience, projects, skills, training, schools, links | `src/data/portfolio.ts` |
| Section names and order | `src/data/places.ts` |
| Panel layouts | `src/components/panels.tsx` |
| Menu, HUD, touch controls | `src/components/Game.tsx` |
| Movement, camera, animation | `src/game/engine.ts` |
| Buildings and props | `src/game/street.ts` |
| Sky, hills, town, trees, ground | `src/game/backdrop.ts` |
| Luigi, the dog, pickups, flag | `src/game/actors.ts` |
| Colors and type | `src/app/globals.css`, `src/app/layout.tsx` |

Adding an item to `languages` also needs a matching position in `PICKUPS` in
`src/game/engine.ts`.

## Controls

Arrow keys or A/D to walk, Space to jump, E or Enter to open, Esc for the menu.
On phones, use the on-screen buttons or tap a building.
