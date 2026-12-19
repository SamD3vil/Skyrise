# Gods, pacts, pact depth, Devotion Rank (§3)

> Part of the Skyrise design doc. Index and legend: [GAME_CONCEPT.md](../../GAME_CONCEPT.md). Section numbers (§) are kept so code comments still resolve.
> Legend: ✅ decided · 🟡 proposal · ❓ open · 🔮 future / post-v1

## 3. Gods & pacts

### Rules
- ✅ Pacts are made **both within a run and across runs**.
  - **In-run:** pacts define your build. They change which upgrades are offered, and every upgrade/power is **god-themed**.
  - **Across runs:** allying with a god over time earns **permanent upgrades added to your pool**.
- ✅ **How many pacts you can hold is limited by Pact Capacity** (below), so you can't ally with everyone. The limit forces build decisions.
- ✅ **Bond strength is earned through actions, not just spent on.** Examples: offerings, sacrifices, and acting in a god's domain.
- 🟡 Passive "spend points to rank up" should not be the only way to build bonds.
- ✅ **Making a pact is free** (no resource cost). **Deepening** a pact costs resources (see below).
- ✅ **Pact selection is a roguelike element:** **3 gods are offered at the start of the run, and again every 5 levels**, while Pact Capacity has room. You may pick one or decline (see Pact Capacity).
  - Run 1 skips this: Sekmeth is the only god and is given as part of the tutorial.
  - 🟡 With only 4 gods, later offers are effectively the gods you did not pick. Offers get more interesting as more gods are added.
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

### Pact depth and Devotion Rank (✅ decided 2026-12-19, numbers 🟡)
Two separate systems. The words are fixed: **Pact Depth** is in-run, **Devotion Rank** is permanent. Never call both "rank".

| | Pact Depth | Devotion Rank |
|---|---|---|
| Scope | This run only, resets each run | Permanent, per god |
| Grows by | **Deepening**: meeting a list of requirements | **Milestones**: one-time achievements (see §4) |
| Range | 1 to 3 | 1 to 10 (short-term goal) |
| Role | Power for this run | Meta progression and unlocks |
| Shown on | Gods tab, **Pact** sub-tab | Gods tab, **Devotion** and **Talents** sub-tabs |

- ✅ **Grades:** each Pact Depth also unlocks that Grade for the god's upgrade cards (§4).
- ✅ **One-way dependency:** Pact Depth reads Devotion Rank, never the reverse. "Deepen the pact to depth 2" is not a Devotion milestone.

#### Pact Capacity (✅ decided 2026-12-19, name 🟡)
A meta-set cap on how much pact the player can hold in a run. It replaces the old "2 pacts per run" rule. It is a **capacity, not a currency**: nothing is spent, and it shows as "used / cap" (e.g. 1/3).
- ✅ **Used = the sum of Pact Depth across all your pacts.** A new god is depth 1 (1 used), and each deepening is +1. You may never exceed the cap.
- ✅ So the player chooses: **take a new god, or deepen one you hold.** Both use 1. Total depth is bounded by the cap, and the number of gods is bounded by it too (no separate god limit).
- ✅ **Deepening needs 1 free capacity** as one more line in its requirements list, besides resources, Devotion Rank and level.
- ✅ **The cap is set by the Souls tree** (§4). Run 1: **1, once Sekmeth's intro opens** (0 before). Later runs: from Souls upgrades. The maximum is ❓ open.
- ✅ **Pact offers:** a god offer (3 gods you don't hold) appears **at the start of a run and every 5 levels after**, as long as there is free capacity and a god left to offer. Run 1 skips offers: Sekmeth is given.
- ✅ **A player can decline an offer.** Declining keeps the capacity free (for deepening, or the next offer). Declining everything means no pact, which is when the **Unaligned boons** appear (so they are now reachable). 🟡 Declining a level-up upgrade is allowed in principle, but nothing needs it yet.
- ✅ **Portraits (bottom left) show the possible pacts:** each pact you hold, plus one "?" portrait for each free capacity. Deepening removes a "?", because it uses capacity a new god could have used. Examples at cap 3: 0 used shows 3 "?"; one god at depth 1 shows the god and 2 "?"; the same god at depth 2 shows the god and 1 "?" (2 portraits); one god at depth 3 shows just the god.
- 🟡 **Name and display:** "Pact Capacity" is a working name ("Pact points" sounds spendable). It is shown as plain numbers ("used / cap"), with no pips, since the portraits already show the free room.
- ✅ **The Pantheon does not raise the cap.** Run 2 has cap 1 (one god of your choice from the four, no deepening). The cap rises only through the Souls tree (§4).

#### Pact Depth (✅)
- ✅ Depth 1 is the free pact itself, and **every depth grants a passive bonus, including depth 1**. Depths 2 and 3 are bought by **deepening**.
- ✅ Bonuses are **cumulative** and go through the modifier pipeline, labeled by source (e.g. "Sekmeth, depth 2").
- ✅ **Pact tab layout:** an upper **list of the depth bonuses** (reached ones lit, locked ones dimmed), and **one Deepen button at the bottom** with a **requirements checklist** (a tick or cross per line). No buttons slotted into a timeline.
- ✅ **Requirements are a list**, and the god's depth data owns it. Types so far: a **resource cost** (the god's favored resource), a **Devotion Rank**, a **run level**, and **1 free Pact Capacity**. Spending never costs XP.
- ✅ **Level requirement:** fixed per depth. It exists so a player can't start a run and deepen at once. It is not a pacing knob per god.
- 🟡 **Placeholders:** depth 2 needs 100 favored resource, Devotion Rank 2 and level 5. Depth 3 needs 400, Devotion Rank 4 and level 10.
- Result: the tutorial run stays at depth 1. Run 2 has cap 1, so no deepening. From run 3 (once "+1 Pact Capacity" is bought) a player can deepen Sekmeth, who by then has Devotion Rank 2, once they reach level 5.

#### Devotion Rank (✅ concept, details 🟡)
- ✅ **Short-term goal: 10 ranks per god.** Each rank is earned by milestones (§4).
- ✅ A Devotion Rank offers:
  1. **A cap on Pact Depth** (the Devotion Rank each depth requires).
  2. **Dialogue** with that god.
  3. **Depth in the god's talent tree** (below).
- ❓ Which ranks unlock which dialogue and talent rows, and how many milestones a god needs for 10 ranks (§4 lists about 4–6 per god).

#### Talent tree (✅ concept, ❓ details)
- ✅ A new **Talents** sub-tab on the Gods tab. The player gives the god **permanent passive perks**, and the tree goes **deeper as the Devotion Rank rises**.
- ❓ What buys a talent (Souls, a per-god currency, or free picks per rank), whether talents work only while pacted, and how this stays distinct from the global Souls tree (§4).


Placeholder passive bonuses, **made much stronger after playtesting** (each depth adds its own):

| God | Depth 1 (free) | Depth 2 | Depth 3 |
|---|---|---|---|
| **Sekmeth** (favored: Shimmers) | +10% Shimmer hit chance | +5% Shimmer crit chance | +2 Shimmer crit amount |
| **Vyzemir** (favored: Bone) | ×1.5 Bone per click | ×1.5 Bone per click | ×2 Bone per click |
| **Garrak Ogul** (favored: Ember) | ×1.25 XP gain | ×1.25 XP gain | ×1.5 XP gain |
| **Aoqaa** (favored: Whispers) | +30 s doom timer | +60 s doom timer | +90 s doom timer |

- Totals at depth 3: Sekmeth's expected yield rises from 0.55 to about **0.95 Shimmers per Bone** (hit 55%, crit 10% for 4), so gambling is nearly break-even. Vyzemir gives **×4.5** Bone per click, Garrak Ogul **×2.3** XP, and Aoqaa **+3 minutes** of timer (about +0.6 Souls on a 10-minute run).
- 🟡 Garrak Ogul's and Aoqaa's bonuses are **temporary stand-ins**. They'll be replaced with Ember and Whispers effects once those resources exist. Ember and Whispers can now be gathered (from run 2), so their depth 2 and 3 can be bought, but the stand-in effects still need replacing.

### Active Pacts panel (✅ concept)
- ✅ The run screen has a section listing the **active pacts** (one portrait per possible pact, see Pact Capacity): god portrait and name in its accent color, and **depth pips (filled for the current depth, out of 3)**. Clicking a pact's portrait opens the **Gods tab** with that god selected.
- ✅ The god's details live on the Gods tab, in four sub-tabs: **General** (portrait, flavor, complexity and playstyle labels, upgrades taken this run), **Pact** (the depth bonus list, then the Deepen button with its requirements checklist), **Devotion** (the Devotion Rank ladder and milestone progress) and **Talents** (the permanent perk tree, see above).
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
