# Congregation shop, navigation, Gods tab (§2f, §2g)

> Part of the Skyrise design doc. Index and legend: [GAME_CONCEPT.md](../../GAME_CONCEPT.md). Section numbers (§) are kept so code comments still resolve.
> Legend: ✅ decided · 🟡 proposal · ❓ open · 🔮 future / post-v1

### 2f. Congregation: the shop (✅ concept, numbers 🟡 placeholders)
- ✅ The tab where you spend resources on things that work for you is called the **Congregation**.
- ✅ It has **two kinds of purchase**:

| Kind | How it works | Examples (placeholder names) |
|---|---|---|
| **Followers** | Repeatable passive automation. Cost `base × 1.15^owned`, with buy ×1 / ×10 / max. | Diggers, Auto-gamblers |
| **Rites** | **One-time** purchases per run that boost followers or gathering. | Sharpened Spades, Weighted Bones |

- ✅ **First slice:** two followers, one for each resource that can be gathered today.
  - **Digger** (bought with Bone): cost 10 Bones, +0.5 Bone/s each.
  - **Auto-gambler** (bought with Shimmers): cost 5 Shimmers, one gamble per 2 s, consumes 1 Bone each, idles when out of Bones.
- 🟡 **Placeholder rites:** *Bone Charm* (50 Bones): +1 Bone per click. *Sharpened Spades* (100 Bones, needs 5 Diggers): Diggers produce ×2. *Weighted Bones* (25 Shimmers, needs 3 Auto-gamblers): Auto-gamblers gamble twice as fast.
- ✅ Followers and rites **reset each run** (reset layer 1). Meta upgrades may grant starting ones later.
- ✅ Passive gains **award XP** like any gain, and each resource shows its **per-second rate**.
- ✅ **Tutorial:** Sekmeth introduces the first Digger in run 1, which also reveals the Congregation tab. 🟡 The trigger is **time-based**: about **75 s of game time** into the run, and at least **20 s after the last pop-up** (pick or dialogue), and never while another screen is open. It is not tied to a level number, because early levels come very quickly (see the pacing note above).
- ✅ **The Congregation shows what you spend:** each row displays the cost in its resource with "have / cost", and the cost is dimmed when you can't afford it. The always-visible resource strip (§2g) keeps your balances on screen.
- Later: Ember and Whispers followers (Braziers, Listeners) once those resources exist. Roguelike upgrades and pact bonuses can modify follower output.

### 2g. Navigation and the Gods tab (✅ concept)
- ✅ A **left-side navigation** with four tabs: **Resources**, **Congregation**, **Upgrades** (a codex of every god's upgrades with your picks this run; unseen cards show as "???"), **Gods**. It should be easy to add more (🔮: a Pantheon / Souls tree between runs, a Journal of milestones).
- ✅ **A resource strip is visible on every tab** (found in playtesting: the Congregation hid your balances). It shows each resource you can gather, with its count and per-second rate, and shows XP and level too. Only resources unlocked this run appear.
- ✅ **Tabs never pause the timer.** Only choice screens, dialogue and Manage pause it. The pact slots and doom bar stay visible on every tab.
- ✅ **Gods tab:** a **grid of the gods' portraits**. Clicking one opens its details: portrait, flavor text, complexity and playstyle labels, the three rank bonuses, your **Devotion rank and milestones**. 🔮 Deicide will live here later.
- ✅ **Locked gods** (not yet unlocked) show as **silhouettes** with "???". The silhouettes are made from the existing transparent portraits (a CSS filter), so no extra art is needed.
- 🟡 The Gods detail and the Manage screen share one component. Deepening appears only for a pacted god during a run.
