# Meta-progression: Souls, Devotions, The Pantheon (§4)

> Part of the Skyrise design doc. Index and legend: [GAME_CONCEPT.md](../../GAME_CONCEPT.md). Section numbers (§) are kept so code comments still resolve.
> Legend: ✅ decided · 🟡 proposal · ❓ open · 🔮 future / post-v1

## 4. Meta-progression

✅ The player keeps permanent upgrades between runs, and the doom timer resets each cycle.

✅ **Two meta currencies:**

| Currency | Earned by | Spent on |
|---|---|---|
| **Souls** | The end of a run: **run minutes ÷ 5** (game time) | A global permanent-upgrade tree |
| **Devotions** | **One-time achievements** per god (e.g. the first pact with a new god) | Not spent. They raise that god's **Devotion Rank** (goal: 10 ranks), which caps Pact Depth, unlocks dialogue and opens deeper rows of the god's talent tree (§3) |

✅ **Souls:** a 5-minute tutorial run gives 1 Soul, and a 30-minute run gives 6. Time paused in dialogue doesn't count.
✅ Rounding: round down, so ending a run early gives fewer Souls.
✅ **The run screen shows the Souls you will get:** if the run ended now, when the next Soul arrives, and the total at the timer's end. The "End run early" confirmation also states how many Souls it would give.
🟡 **Souls only grow with run length**, so the way to earn more is to extend the timer. Add a performance bonus later if that feels too flat.

✅ **Devotions are limited to one-time things, tied to achievements.**
✅ Accepted: per-god milestones (about 4–6 each, roughly 20 in total), as bond rank. Starting list:
- First pact with this god
- Deepen a pact with this god (first time, and to its maximum depth)
- Complete a run with this god's pact
- Be offered or take one of this god's **Godly** (or rarer) upgrades
- Gather a lot of that god's favored resource in a single run
- Complete 3 / 10 runs with this god
- ✅ Devotions work as a **Devotion Rank** that unlocks things automatically (see §3), not as a currency you spend. 🟡 10 ranks per god needs about 9 milestones per god, so the list above must grow from its current 4–6.

#### First meta upgrade: The Pantheon (✅)
- ✅ Opens up **the three remaining gods at once** (Vyzemir, Garrak Ogul, Aoqaa) for the next run, and **extends the doom timer to 10 minutes**.
- 🟡 Cost: **1 Soul**, exactly what the tutorial run earns.
- ✅ **Run 1 has Sekmeth only** (the tutorial guide), so Pact Capacity first matters from run 3 (see Pact Capacity upgrades). Resources unlock with their god, so run 1 is **Bone and Shimmers** only.
- ✅ These four are the **introductory gods**. 🔮 When more gods are added later, they **roll out progressively through further Soul upgrades**, so the second run isn't overwhelming. Later gods get their own separate upgrades.

Meta-upgrades should include things that **delay the apocalypse**: extra timer, a slower doom clock, or earlier access to the boss.

✅ **A run is the same as a cycle.** A run ends only when the doom timer hits zero, or when the player ends it early with a button. "Delay apocalypse" upgrades extend the timer, and the 5 → 30 min length growth comes from timer extensions and unlocked mechanics.

#### Pact Capacity upgrades (✅ decided 2026-12-19, maximum ❓)
- ✅ Pact Capacity (§3) comes from the Souls tree. The tree has **The Pantheon** (above, which does not raise the cap) and a one-time node **"+1 Pact Capacity"**, **blocked by The Pantheon**. Its cost is ❓ open.
- ✅ So run 2 is a single-god run (cap 1), which keeps the second run simple. Run 3 is the earliest with cap 2, and 10 minutes of run 2 earns 2 Souls toward the node.
- ❓ The maximum cap is open: more nodes can be added later.
