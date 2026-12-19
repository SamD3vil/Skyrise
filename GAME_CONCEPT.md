# Skyrise: Game Concept (index)

> Living design doc, source of truth. It is split by topic so you can read only what a task needs. **Do not read every file.** Find the topic below, open that one file.
> Legend: ✅ decided · 🟡 proposal / needs confirmation · ❓ open · 🔮 future / post-v1
> Code comments cite sections as `§2e`, `§4` and so on. Those numbers are kept inside the files, so use the map to find them.

## 1. Elevator pitch

An active idle-incremental / roguelike hybrid about (invented) gods. You gather neutral resources, level up, and choose one of three rarity-tiered upgrades each time. You make pacts with gods, and each god shapes your build. Eventually you die, then restart with permanent upgrades. An entity beyond the gods, a mass of shadows (the gods call it the **World Ender**; no one knows its true name), has set the world on a **destruction timer**. The player teams up with the gods against it, and the endgame is to **defeat it before time runs out** (post-v1; v1 has no victory condition).

- **Tone:** dark. **Platform:** desktop web browser only. **Scope:** solo hobby project.
- **Art:** UI-first. God portraits are in v1 (AI-generated, see `narrative-art.md`).

## Map: task → file (`docs/design/`)

| If the task is about... | Read | § |
|---|---|---|
| Run structure, what ends a run, gathering as the active mechanic, reset layers, run lengths | [core-loop.md](docs/design/core-loop.md) | 2, 2b, 2d, run length |
| Resources, Shimmers odds, automation numbers, XP values and level curve, pacing targets | [economy.md](docs/design/economy.md) | 2c, 2e |
| Congregation shop (followers, rites), left nav tabs, Gods tab, resource strip | [congregation-ui.md](docs/design/congregation-ui.md) | 2f, 2g |
| Gods roster, pact rules, pact ranks and bonuses, Active Pacts panel, complexity labels | [gods-pacts.md](docs/design/gods-pacts.md) | 3 |
| World Ender, deicide, other post-v1 god features | [world-ender-and-future.md](docs/design/world-ender-and-future.md) | 3 (🔮) |
| Souls, Devotions and milestones, The Pantheon, other meta upgrades | [meta-progression.md](docs/design/meta-progression.md) | 4 |
| Upgrade rarities, drop weights, repeatable Mortal tier, boons, card tags | [upgrades-rarities.md](docs/design/upgrades-rarities.md) | 4 |
| What is in and out of v1, open questions | [scope-and-open-questions.md](docs/design/scope-and-open-questions.md) | 5, 6 |
| Dialogue, hub, god accent colors, portrait paths and spec | [narrative-art.md](docs/design/narrative-art.md) | 7, 7b |
| Tech stack and architecture decisions | [tech.md](docs/design/tech.md) | 8 |
| History of design changes (not current state) | [CHANGELOG.md](docs/design/CHANGELOG.md) | 9 |

Art briefs (portraits, per-god prompts) are in `docs/art/`; read them only for art tasks. Implementation choices where this doc is silent are in `docs/CHOICES.md`.

## Rules for editing this doc
- Keep the § numbers in headings, and put a new decision in the file whose topic it belongs to. Add a changelog line to `docs/design/CHANGELOG.md`.
- Keep each file focused (aim under about 8 KB). If one grows past that, split it and update the map above.
