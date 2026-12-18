# Skyrise

A solo hobby browser game: an active idle-incremental / roguelike hybrid about gods. Desktop only, dark tone, plain JavaScript (ES modules), Vite, DOM and CSS with no framework.

## Source of truth (read selectively, never everything)
- `GAME_CONCEPT.md` is a short **index**. It has a map from task to topic file in `docs/design/`. For design work, read the index, then **only the one or two topic files the task needs**. Do not read the whole `docs/design/` folder, `CHANGELOG.md` (history only) or `docs/art/` (art tasks only).
- Each design file marks decisions: ✅ decided, 🟡 proposal, ❓ open, 🔮 future / post-v1. Code comments cite sections like `§2e`; the map in the index says which file holds each §.
- `docs/CHOICES.md` records choices where the design is silent, plus tuning notes. **Grep it by keyword** before deciding something the doc may not cover; don't read it whole. Add an entry only for a rule, rationale or gap the code can't show, mark it **new**, and put where-things-live notes in JSDoc instead.
- Do **not** edit `docs/design/` or `GAME_CONCEPT.md` unless the user asks. Design decisions are made in a separate planning session, which keeps the docs up to date.
- If the code and the docs disagree, or a doc has a contradiction, **report it to the user** instead of silently choosing. Where the docs are silent, pick the simplest option and note it in `docs/CHOICES.md`.
- Don't build 🔮 or post-v1 features (deicide, reset layer 2, pact downsides, oath-breaking, combat) unless asked.

## Working economically
- Find code with Grep/Glob first and read only the relevant file or line range. `src/core/game.js` and `src/ui/` files are the largest; don't read them whole for a small change.
- Content is data (`src/data/`), so most tasks touch one data file plus its tests.
- Run the single relevant test file while iterating (`npx vitest run tests/<file>.test.js`), and the full `npm test` once at the end.

## Tech rules (from §8, `docs/design/tech.md`)
- Game time is driven by ticks, never `Date.now()`. Choice screens, pact screens and dialogue pause game time.
- Keep logic in `src/core/` (no DOM), content as data in `src/data/`, rendering in `src/ui/`.
- State is one plain serializable object. Stats come from the modifier pipeline.
- Randomness goes through the seeded PRNG, and its state is saved.
- Saves are versioned with migrations. Bump the version and add a migration when the save shape changes.
- Add Vitest tests for economy and modifier math, and keep `npm test` passing.

## Commands
- `npm run dev`: dev server
- `npm run build`: static build into `dist/`
- `npm test`: Vitest
- `npm run sim`: pacing simulation (`scripts/sim.js`)

See `README.md` for the file layout.
