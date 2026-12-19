# Gods, pacts, ranks (§3)

> Part of the Skyrise design doc. Index and legend: [GAME_CONCEPT.md](../../GAME_CONCEPT.md). Section numbers (§) are kept so code comments still resolve.
> Legend: ✅ decided · 🟡 proposal · ❓ open · 🔮 future / post-v1

## 3. Gods & pacts

### Rules
- ✅ Pacts are made **both within a run and across runs**.
  - **In-run:** pacts define your build. They change which upgrades are offered, and every upgrade/power is **god-themed**.
  - **Across runs:** allying with a god over time earns **permanent upgrades added to your pool**.
- ✅ **Limit of 2 pacts per run**, so you can't ally with everyone. The limit forces build decisions. 🔮 Future upgrades could raise the limit.
- ✅ **Bond strength is earned through actions, not just spent on.** Examples: offerings, sacrifices, and acting in a god's domain.
- 🟡 Passive "spend points to rank up" should not be the only way to build bonds.
- ✅ **Making a pact is free** (no resource cost). **Deepening** a pact costs resources (see below).
- ✅ **Pact selection is a roguelike element:** **3 gods are offered at the start of the run**, and **a second set of 3 is offered at level 5**. You pick one each time, which gives the 2 pacts per run.
  - Run 1 skips this: Sekmeth is the only god and is given as part of the tutorial.
  - 🟡 With only 4 gods, the level-5 offer is effectively the 3 gods you didn't pick. Offers get more interesting as more gods are added.
  - ✅ All choice screens (pacts, level-up upgrades) **pause the game-time timer**, like dialogue.
- 🟡 **Input guard:** every choice or dialogue screen **ignores input for about 0.7 s after opening** (cards shown dimmed until active), so rapid clicking while gathering can't pick a card by accident. Found in playtesting.

### Starting roster (simple, dark tone)
| God | Domain | Notes |
|---|---|---|
| ✅ **Vyzemir**, dragon god of **Greed** | Hoarding, resource multipliers, risk/reward | Concept from the user |
| ✅ **Aoqaa**, flying whale god of **Omens** | Foresight and information: peeking at upcoming upgrades, revealing hidden things, timer manipulation | Concept from the user |
| ✅ **Garrak Ogul**, lava crocodile god of **Wrath** | Destruction-for-power, burst gains, burning resources | Concept from the user |
| ✅ **Sekmeth**, trickster snake god of **Luck** | Probability: rerolls, rarity odds, gambles with risk/reward | Concept from the user. Friendly **tutorial guide** (see §7). |

✅ **Omens vs. Luck:** **Aoqaa = information** (see what's coming), **Sekmeth = probability** (change the odds, reroll, gamble).

### Deepening pacts (✅ concept, details 🟡)
- ✅ You can **deepen** a pact with a god. Deepening **costs resources** and **grants more advantages**.
- ✅ It ties into the **Devotion** mechanics. 🟡 Proposed split into two layers:

| Layer | Scope | How it grows | Role |
|---|---|---|---|
| **Pact depth** | In-run, resets each run | Spend resources | Power for this run |
| **Devotion rank** | Permanent | One-time achievements (see §4) | Sets the **maximum depth** you can reach and unlocks that god's deeper content |

- 🟡 **Cost:** mostly the god's **favored resource**, rising with each depth level. This gives every resource a meaningful sink beyond automation, and it makes your pacts shape your economy (invest in automation, or in power).
- ✅ **v1: pact ranks 1 to 3** (see "Pact ranks" below). Later ranks could also add that god's rarer upgrades to your offer pool, and at the top unlock a signature ability (🔮).
- Spending resources never costs XP.
- ✅ **Devotion rank caps pact depth.** With no Devotion, a god can't be deepened, so the **tutorial run has no deepening**. The first-pact milestone, earned in that run, raises the cap for later runs.
- 🟡 Consequence: a god can only be deepened from your **next run with them** after the first pact. Run 2 deepening is therefore limited to Sekmeth, and the other gods open up from run 3.

#### Pact ranks (✅ concept, numbers 🟡 placeholders)
- ✅ A pact has **ranks 1 to 3**. **Rank 1 is the free pact itself, and every rank grants a passive bonus, including rank 1.** Ranks 2 and 3 are bought by **deepening**.
- ✅ Bonuses are **cumulative** (rank 3 keeps the rank 1 and 2 bonuses). They go through the modifier pipeline, labeled by source (e.g. "Sekmeth, rank 2").
- 🟡 **Deepening cost:** rank 2 costs **100**, rank 3 costs **400**, in the god's **favored resource**. Spending never costs XP.
- 🟡 **Rank requirements are specific milestones, all of which must be earned with that god** (`RANK_REQUIREMENTS` in `src/data/pacts.js`). **Rank 2:** *First pact* (awarded when a run with that pact ends) and *Complete a run with that pact* (✅ ending a run early counts as completing it). **Rank 3 (placeholder):** *Deepen the pact to rank 2* and *Complete 3 runs with that pact*. More milestones come later (see §4).
- Result: the **tutorial run stays at rank 1**. After it, Sekmeth has both rank 2 milestones, so he can reach rank 2 in run 2. Rank 3 needs a deepened pact plus 3 completed runs with him. Each other god earns its first milestones in its first run, and can be deepened to rank 2 from the next run with it.

Placeholder passive bonuses, **made much stronger after playtesting** (each rank adds its own):

| God | Rank 1 (free) | Rank 2 | Rank 3 |
|---|---|---|---|
| **Sekmeth** (favored: Shimmers) | +10% Shimmer hit chance | +5% Shimmer crit chance | +2 Shimmer crit amount |
| **Vyzemir** (favored: Bone) | ×1.5 Bone per click | ×1.5 Bone per click | ×2 Bone per click |
| **Garrak Ogul** (favored: Ember) | ×1.25 XP gain | ×1.25 XP gain | ×1.5 XP gain |
| **Aoqaa** (favored: Whispers) | +30 s doom timer | +60 s doom timer | +90 s doom timer |

- Totals at rank 3: Sekmeth's expected yield rises from 0.55 to about **0.95 Shimmers per Bone** (hit 55%, crit 10% for 4), so gambling is nearly break-even. Vyzemir gives **×4.5** Bone per click, Garrak Ogul **×2.3** XP, and Aoqaa **+3 minutes** of timer (about +0.6 Souls on a 10-minute run).
- 🟡 Garrak Ogul's and Aoqaa's bonuses are **temporary stand-ins**. They'll be replaced with Ember and Whispers effects once those resources exist. Until then their favored resource can't be gathered, so **their rank 2 and 3 can't be bought yet**, and the Gods tab should say so.

### Active Pacts panel (✅ concept)
- ✅ The run screen has a section listing the **active pacts** (2 slots): god portrait and name in its accent color, and **rank pips (filled for the current rank, out of 3)**. Clicking a pact's portrait opens the **Gods tab** with that god selected.
- ✅ The god's details live on the Gods tab: the rank pips, **all three ranks' bonuses (unlocked ones lit, locked ones dimmed)**, the deepen button (cost in the favored resource, how much you have, and the reason when it's disabled: not enough resources, Devotion rank too low, max rank, or resource not available yet), Devotion milestone progress, and its complexity and playstyle labels. The **upgrades taken this run** are listed on its General sub-tab for now.
- 🔮 The Gods tab is the natural home for later features: dialogue, pact downsides, oath-breaking and deicide.
- ✅ Choosing a god on the Gods tab does not pause the timer, like every other tab.

### God complexity and playstyle labels (✅ concept, values 🟡)
Each god gets a **complexity rating** and **playstyle qualifiers**, in the style of Spirit Island's spirit descriptions. They help players choose pacts and make progressive god rollout easy to order (simplest first).

| God | Complexity | Playstyle qualifiers |
|---|---|---|
| Sekmeth (Luck) | Low | Gambler, Variance, Support |
| Vyzemir (Greed) | Low | Economy, Snowball |
| Garrak Ogul (Wrath) | Moderate | Burst, Risk/reward |
| Aoqaa (Omens) | High | Planning, Information, Control |

- Shown on the hub's god list and when choosing a pact.
- Later gods are introduced roughly in order of complexity.
