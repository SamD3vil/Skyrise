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
- ✅ **Follower pricing:** unit cost is `ceil(base × 1.15^owned)`, and a bulk buy is the sum of its units. "Buy ×10" with fewer than 10 affordable buys nothing; "Max" buys as many as possible.
- ✅ **Net Bone rate:** the Bone per-second figure is net of what Auto-gamblers consume (the tooltip shows both). An idle Auto-gambler keeps its progress at one gamble, so it fires the moment Bone arrives.
- ✅ Follower output (`diggerOutput`, `autoGambleRate`) are stats, so boons and pacts can modify followers.
- ✅ Followers and rites **reset each run** (reset layer 1). Meta upgrades may grant starting ones later.
- ✅ Passive gains **award XP** like any gain, and each resource shows its **per-second rate**.
- ✅ **Tutorial:** Sekmeth introduces the first Digger in run 1, which also reveals the Congregation tab. 🟡 The trigger is **time-based**: about **75 s of game time** into the run, and at least **20 s after the last pop-up** (pick or dialogue), and never while another screen is open. It is not tied to a level number, because early levels come very quickly (see the pacing note above).
- ✅ **The Congregation shows what you spend:** each row displays the cost in its resource with "have / cost", and the cost is dimmed when you can't afford it. The always-visible resource strip (§2g) keeps your balances on screen.
- Later: Ember and Whispers followers (Braziers, Listeners) once those resources exist. Roguelike boons and pact bonuses can modify follower output.

### 2g. Navigation and the Gods tab (✅ concept)
- ✅ A **left-side navigation** with four tabs: **Resources**, **Congregation**, **Boons** (a codex of every god's boons with your picks this run; unseen boons show as "???", and a god with nothing discovered has no section yet), **Gods**. It should be easy to add more (🔮: a Pantheon / Souls tree between runs, a Journal of milestones).
- ✅ **Layout:** a sticky **top bar** shows XP and level, and a sticky **right-hand Resources column** shows the resources. Both stay on every tab. The column has a count and per-second rate per gatherable resource (a negative net rate in red), and costs read "have / cost", dimmed red when unaffordable.
- ✅ **A resource strip is visible on every tab** (found in playtesting: the Congregation hid your balances). It shows each resource you can gather, with its count and per-second rate, and shows XP and level too. Only resources unlocked this run appear.
- ✅ **A tab pulses when it first appears** (Congregation after the intro, Boons at level 2, Gods at the intro) so the player notices it. It pulses once per save: not on reload, and not in later runs. Importing a save counts its tabs as known; wiping starts again from Resources alone.
- ✅ **Tabs never pause the timer.** Only choice screens and dialogue pause it. The pact slots and doom bar stay visible on every tab.
- ✅ **Gods tab:** a **grid of the gods' portraits**. Clicking one opens its details: portrait, flavor text, complexity and playstyle labels, the three depth bonuses, your **Devotion rank and milestones**. 🔮 Deicide will live here later.
- ✅ **Locked gods** (not yet unlocked) show as **silhouettes** with "???". The silhouettes are made from the existing transparent portraits (a CSS filter), so no extra art is needed.
- 🟡 Deepening appears on the Gods tab's Pact sub-tab, and only for a pacted god during a run.

#### Boons tab and Grades (✅ concept 2026-12-19, look 🟡)
- ✅ Each boon in the codex shows **clickable Grade pips**, the same circles as Pact Depth. Clicking a pip shows that Grade's numbers on the boon. This is a viewer, not a record of what you own.
- ✅ **A seen boon shows all three Grades.** Grade numbers come from a formula, so nothing is hidden, and the preview shows what deepening is worth. Unseen boons stay "???" with no pips. Unaligned boons have no pips.
- ✅ **Default view:** a boon you hold this run opens at the Grade you hold. Any other boon opens at Grade 1.
- 🟡 **Affordances (judge once built):** pointer cursor, hover preview, click to pin, a small "Grade" label beside the pips, and keyboard focus.
- ✅ **"Your boons this run"** has one row per boon and Grade (e.g. "Cinder ●○○ ×2", "Cinder ●●● ×1"), not one combined count.
- 🔮 A global "show Grade N" switch above the codex, only if players ask for it.
