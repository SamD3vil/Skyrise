# Core loop, run structure, reset layers (§2, 2b, 2d, run length)

> Part of the Skyrise design doc. Index and legend: [GAME_CONCEPT.md](../../GAME_CONCEPT.md). Section numbers (§) are kept so code comments still resolve.
> Legend: ✅ decided · 🟡 proposal · ❓ open · 🔮 future / post-v1

## 2. Core loop

1. Start a run (a "cycle"). The doom timer begins.
2. Gather neutral resources. This is active play, not fully idle.
3. Resources → XP → **level up** → pick **1 of 3 upgrades** (with rarities).
4. Make **pacts** with gods (offered roguelike-style: 3 choices at the start, 3 more at level 5). Pacts determine which god-themed upgrades appear in your offers.
5. The doom timer hits zero (or you end the run early) → earn Souls → spend them on permanent upgrades in the hub.
6. Restart stronger. Repeat. (Post-v1: until you can slay all the gods and defeat the World Ender in time.)

### Decisions
| Topic | Decision | Status |
|---|---|---|
| Player engagement | Active (choices, clicking, decisions), not pure AFK | ✅ |
| Source of progress | **Gathering resources** drives XP/levels. No combat system. | ✅ |
| Combat | None for now. Revisit only if it's clearly beneficial. | ✅ |
| Run vs. cycle | **Same thing.** A run ends **only when the doom timer hits zero**, or when the player ends it early with a button (no combat, so no other "death"). "Delay apocalypse" upgrades extend the timer. | ✅ |
| Active mechanic | **Clicker / auto-gathering hybrid**, not auto-fighting (see §2b) | ✅ |
| Time model | **Game time** (not real time, not number of runs) | ✅ |
| Timer reset | Resets per cycle. **You can never lose permanently.** | ✅ |
| World Ender | **No victory condition in v1.** When the timer hits zero it simply ends the run. Post-v1, it can only be defeated after slaying all the gods in the current run (see §3). | ✅ |

### 2b. Active mechanic: gathering (✅ decided)

**Clicker / auto-gathering hybrid** instead of auto-fighting.

- No enemies, so no enemy design, health bars, or combat balance. The scope stays small and the game stays about gods.
- It matches the settled design: resources drive XP, and "big number" checks decide boss fights.
- Early on the player gathers by hand. Upgrades add automation (auto-gatherers) and active bursts (timed or charged actions), so engagement shifts from tapping to decisions.
- Gods flavor the gathering. Greed multiplies and hoards, Omens reveals, Wrath burns resources for burst gains, and Luck gambles and bends odds.
- Dark theming comes from the resources themselves (offerings, relics, souls).

### 2d. Reset layers (✅ decided to include; **v1 has layer 1 only**)

Reset layers are a standard idler feature. Resetting trades current progress for a permanent, higher-tier currency.

Suggested structure:

| Layer | Reset trigger | Resets | Keeps / grants |
|---|---|---|---|
| **0: In-run** | Constant | | Neutral resources, XP, levels, upgrade picks |
| **1: Death / apocalypse** | End of a run (already decided) | Resources, level, in-run upgrades, pacts | Meta currency, permanent upgrades, god devotion |
| **2: Deeper layer** (🔮) | A major milestone, e.g. slaying a god or a full "age" | Layer 1 meta progress (partially) | A new, stronger currency and a new upgrade tree |

- The run reset is **layer 1**, so it already fits the structure.
- Layer 2 should wait until layer 1 is fun. Slaying a god is a natural trigger for it, since it's already a costly, permanent choice.
- Each new layer should unlock a new mechanic, not just bigger numbers.

✅ **Layer 2 is not in v1.** Design the layer 1 data model so a second layer can be added later.

### Run length progression
- **Run 1:** about 5 minutes, a tutorial with minimal mechanics (Sekmeth guides, Bone and Shimmers only). Sekmeth introduces the first Digger and the Congregation about 75 s in (see §2f).
- **Run 2:** 5 minutes, after buying The Pantheon with the first Soul. It is not longer, because with one god and no deepening it is not much more varied than run 1. ✅ (decided 2026-12-19)
- ✅ **Philosophy:** keep the early runs short so players stay engaged before they have something to aim for, then settle on a longer "real" run length (the 30-minute late game below). No 20-minute run early on.
- ❓ How runs lengthen (timer-extension nodes in the Souls tree, unlocked mechanics, or both), the steps between 5 and 30 minutes, and the "real" length are not decided.
- Each later run is naturally longer as mechanics are introduced.
- Late game: about 30-minute runs.
- Mechanics are introduced gradually, with new systems unlocking over runs.
