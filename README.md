# Skyrise

Active idle/roguelike browser game about gods. Design lives in [GAME_CONCEPT.md](GAME_CONCEPT.md) (an index into `docs/design/`, the source of truth). Choices where the design is silent are in [docs/CHOICES.md](docs/CHOICES.md).

```
npm install
npm run dev     # dev server
npm run build   # static build into dist/
npm test        # Vitest
```

Press `` ` `` (or the Debug button) for the debug panel: speed ×, grant resources, skip to the end of the timer.

## Layout
- `src/core/`: state, tick/game rules (`game.js`), fixed-timestep loop, modifier pipeline, seeded RNG (mulberry32), XP, Shimmers, boon offers, saves. No DOM.
- `src/data/`: gods, resources, rarities, stats, boons (`upgrades.js`). Content = data entries.
- `src/ui/`: DOM rendering and the debug panel. `src/styles/`: CSS variables, dark theme.

## Docs
- `GAME_CONCEPT.md`: design index and map; topic files are in `docs/design/`.
- `docs/CHOICES.md`: implementation choices where the design is silent, and tuning notes.
- `docs/art/`: art direction, portrait specs, one brief per god.
