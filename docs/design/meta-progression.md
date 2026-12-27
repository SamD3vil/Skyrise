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
- ✅ **Rank rule (2026-12-20):** every milestone carries the rank it unlocks. A god is at rank R when all milestones up to R are earned (rank 1 is the baseline). Built so far: First pact (1), Complete 3 runs (2), Depth 2 reached (3), Gather 300 (4). "Complete a run" was dropped, so rank 2 needs 3 finished runs. Ranks 5 to 10 have no milestone yet. ❓
- 🟡 **Rank 4 milestone, replacement proposed (2026-12-23, not built):** gathering a resource is not a natural follow-up to rank 3 ("Depth 2 reached"), so rank 4 becomes **use your kit**, one milestone per god, in a single run with that god's pact:

| God | Rank 4 milestone | Why |
|---|---|---|
| Sekmeth | Reroll 5 times in one run | Reroll is his depth 1 ability and is kept; Jackpot at depth 2 is passive |
| Garrak Ogul | Overstoke 10 times in one run | A depth 2 action, so it follows rank 3 directly |
| Aoqaa | Glimpse 3 times in one run | Five Glimpses cost 68 Whispers, which a short run cannot reach; three cost 25 |
| Vyzemir | Reach Hoard's maximum bonus in one run | Hoard is passive; at depth 2 the max is +40%, 1,000 Bone held |

  The counts are placeholders. The milestone needs the pact (the ability exists only with it). The counts live in the run's ability state, reset each run. Reroll and Glimpse carry a price, which keeps the count from being free; Overstoke is cheap, so 10 may be too easy. The "Gather 300" milestone below is only a stopgap that unblocks depth 3: do not tune it.
- ✅ (stopgap) **Rank 4 milestone, built 2026-12-22 (unblocks depth 3):** "Gather 300 of this god's favored resource in a single run". "Gathered" is every gain of that resource in the run (clicks, gambles, Ember, Whispers, Diggers), never reduced by spending. It needs **no pact** with the god and is checked at the moment of the gain, not at run end. 🟡 300 is a placeholder and one number for every god, but the resources come at very different rates (Bone is easy, 300 caught Whispers is hard), so it may need to differ per god. Tune with `npm run sim` and playtests. Ranks 5 to 10 can wait.
- ✅ Devotions work as a **Devotion Rank** that unlocks things automatically (see §3), not as a currency you spend. 🟡 10 ranks per god needs about 9 milestones per god, so the list above must grow from its current 4–6.

#### First meta upgrade: The Pantheon (✅)
- ✅ Opens up **the three remaining gods at once** (Vyzemir, Garrak Ogul, Aoqaa) for the next run. ✅ It **no longer extends the doom timer**: run 2 stays 5 minutes (decided 2026-12-19).
- 🟡 Cost: **1 Soul**, exactly what the tutorial run earns.
- ✅ **Run 1 has Sekmeth only** (the tutorial guide), so Pact Capacity first matters from run 3 (see Pact Capacity upgrades). Bone is always available and other resources come with their god's pact (§2c), so run 1 is **Bone and Shimmers** only.
- ✅ These four are the **introductory gods**. 🔮 When more gods are added later, they **roll out progressively through further Soul upgrades**, so the second run isn't overwhelming. Later gods get their own separate upgrades.

Meta-upgrades should include things that **delay the apocalypse**: extra timer, a slower doom clock, or earlier access to the boss.

✅ **A run is the same as a cycle.** A run ends only when the doom timer hits zero, or when the player ends it early with a button. "Delay apocalypse" upgrades extend the timer, and the 5 → 30 min length growth comes from timer extensions and unlocked mechanics.

#### Pact Capacity upgrades (✅ decided 2026-12-19, maximum ❓)
- ✅ Pact Capacity (§3) comes from the Souls tree. The tree has **The Pantheon** (above, which does not raise the cap) and a one-time node **"+1 Pact Capacity"**, **blocked by The Pantheon**. ✅ Both cost **1 Soul**, so the tutorial run buys The Pantheon and run 2 buys the "+1".
- ✅ So run 2 is a single-god run (cap 1), which keeps the second run simple. Run 2 is 5 minutes and earns 1 Soul, which buys "+1 Pact Capacity", so run 3 is the earliest with cap 2.
- ❓ The maximum cap is open: more nodes can be added later.

#### Hub and Souls tree screen (✅ decided 2026-12-19, look 🟡)
- ✅ **Run-end flow:** the run ends, a summary shows the Souls earned, then the **hub**, then the next run starts from a "Begin next run" button.
- ✅ **The hub shows:** the Souls balance, the Souls tree, the god list, and the "Begin next run" button. It is also meant to be the place to **talk to the gods** (Devotion Rank unlocks dialogue, §3). 🔮 Hub conversations come after v1 (§7 agrees: none in v1). The hub is designed so they can be added.
- ✅ **Tree layout:** nodes joined by lines. A node whose prerequisite is not bought is **grayed out**. Bought, available and locked nodes need distinct looks (🟡, judge once built).
- ✅ **Costs:** The Pantheon 1 Soul, "+1 Pact Capacity" 1 Soul.
- ✅ **Persistence:** Souls and bought nodes are saved (save version bump and migration). The hub itself is UI state: reloading mid-hub shows the run-end summary again. Saves from before the tree existed get The Pantheon and "+1 Pact Capacity" for free, so no one loses what they had.
