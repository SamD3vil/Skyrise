# Tech stack (§8)

> Part of the Skyrise design doc. Index and legend: [GAME_CONCEPT.md](../../GAME_CONCEPT.md). Section numbers (§) are kept so code comments still resolve.
> Legend: ✅ decided · 🟡 proposal · ❓ open · 🔮 future / post-v1

## 8. Tech stack (✅ accepted)

| Area | Proposal | Reasoning |
|---|---|---|
| Language | **Plain JavaScript (ES modules)**, with `// @ts-check` and JSDoc where it helps | No framework needed for a text/UI game. `@ts-check` catches typos in data and state at almost no cost. Full TypeScript is an option later. |
| Tooling | **Vite** (dev server plus static build) | ES modules don't load from `file://`, so a dev server is needed anyway. Vite gives instant reload and a one-command static build, with no config. |
| UI rendering | **DOM and CSS**, no framework | The game is mostly text, buttons and bars. CSS variables make rarity colors and the dark theme easy. Canvas only if effects need it later. |
| Game loop | **Fixed-timestep tick** (e.g. 10 ticks/s) with a delta accumulator, rendered via `requestAnimationFrame` | The doom timer is game time, so it must be driven by ticks, never `Date.now()`. It stays deterministic and testable. Cap the delta so tab throttling doesn't create giant jumps. |
| Offline time | **None.** Game time only advances while the tab is open. | The game is active, not AFK, and this avoids exploits and a whole class of bugs. |
| State | **One plain serializable state object**, separate from the UI | Makes saving trivial and keeps rendering a pure "draw the state" step. |
| Content | **Data-driven**: gods, upgrades, rarities, resources and dialogue live in data files | Adding an upgrade becomes writing a data entry, not code. Roughly 40 upgrades are easier to balance as data. |
| Effects | **Modifier pipeline**: stat = base × multipliers + bonuses, computed from the list of active modifiers (pacts, upgrades, meta) | Roguelike picks and permanent upgrades stack cleanly, and each source can be shown in tooltips. |
| Numbers | **Plain `Number`** for v1, behind a small math helper | Doubles reach about 1e308, which is plenty for v1. The helper makes swapping in `break_infinity.js` easy if layer 2 needs it. |
| RNG | **Seedable PRNG** (e.g. mulberry32) for upgrade offers and gambles | Reproducible bugs, and no reroll exploits through reloading. |
| Saving | **localStorage JSON** with a **version number and migrations**, autosave, plus **export/import** as a text string | Migrations avoid breaking saves while the design keeps changing. Export protects against cleared browser data. |
| Dialogue | **Small custom system** reading data files (speaker, text, trigger conditions) | Enough for v1. Ink (`inkjs`) is an option if branching grows. |
| Testing | **Vitest** for economy and modifier math only, plus a **debug panel** (time-speed multiplier, grant resources, skip to the end of the timer) | Balancing a 5 to 30 minute loop is much faster at 10× speed. |
| Hosting | **Static site**: GitHub Pages or itch.io | No backend needed, and it's free. |
| Source control | Git repo (created by the user) | Version history while the design and code keep changing. |

Suggested folder layout:
```
Skyrise/
  index.html
  src/
    main.js          # boot, game loop
    core/            # state, tick, modifiers, rng, save
    data/            # gods, upgrades, rarities, resources, dialogue
    ui/              # screens and DOM rendering
    styles/          # css
  tests/
  GAME_CONCEPT.md
```
