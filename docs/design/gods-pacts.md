# Gods, pacts, pact depth, Devotion Rank (§3)

> Part of the Skyrise design doc. Index and legend: [GAME_CONCEPT.md](../../GAME_CONCEPT.md). Section numbers (§) are kept so code comments still resolve.
> Legend: ✅ decided · 🟡 proposal · ❓ open · 🔮 future / post-v1

## 3. Gods & pacts

### Rules
- ✅ Pacts are made **both within a run and across runs**.
  - **In-run:** pacts define your build. They change which boons are offered, and every boon/power is **god-themed**.
  - **Across runs:** allying with a god over time earns **permanent boons added to your pool**.
- ✅ **How many pacts you can hold is limited by Pact Capacity** (below), so you can't ally with everyone. The limit forces build decisions.
- ✅ **Bond strength is earned through actions, not just spent on.** Examples: offerings, sacrifices, and acting in a god's domain.
- 🟡 Passive "spend points to rank up" should not be the only way to build bonds.
- ✅ **Making a pact is free** (no resource cost). **Deepening** a pact has no resource cost either, only requirements (see below; the cost was dropped 2026-12-22, built 2026-12-30).
- ✅ **Pact selection is a roguelike element:** **3 gods are offered at the start of the run, and again every 5 levels**, while Pact Capacity has room. You may pick one or decline (see Pact Capacity).
  - Run 1 skips this: Sekmeth is the only god and is given as part of the tutorial.
  - 🟡 With only 4 gods, later offers are effectively the gods you did not pick. Offers get more interesting as more gods are added.
  - ✅ All choice screens (pacts, level-up boons) **pause the game-time timer**, like dialogue.
  - ✅ **Deepen hint (built 2026-12-30):** when a god offer opens and a held god can deepen now, the **Decline** button shows a "Deepen available" tag and accent border, so the player knows to deepen. Deepening itself happens on the Gods tab's Pact sub-tab after declining (no deepen button on the offer). It is not shown when nothing is met.
- 🟡 **Input guard:** every choice or dialogue screen **ignores input for about 0.7 s after opening** (choices shown dimmed until active), so rapid clicking while gathering can't pick one by accident. Found in playtesting.

### Starting roster (simple, dark tone)
| God | Domain | Notes |
|---|---|---|
| ✅ **Vyzemir**, dragon god of **Greed** | Hoarding, resource multipliers, risk/reward | Concept from the user |
| ✅ **Aoqaa**, flying whale god of **Omens** | Foresight and information: peeking at upcoming boons, revealing hidden things, timer manipulation | Concept from the user |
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

- ✅ **Grades:** each Pact Depth also unlocks that Grade for the god's boon boons (§4).
- ✅ **Dependency (revised 2026-12-20):** Pact Depth reads Devotion Rank (each depth requires a rank), and "Depth 2 reached" is also a Devotion milestone (rank 3). This is not circular, because depth 2 needs only rank 2. 🟡 Keep it that way: a milestone must never be a prerequisite of its own depth.

#### Pact Capacity (✅ decided 2026-12-19, name 🟡)
A meta-set cap on how much pact the player can hold in a run. It replaces the old "2 pacts per run" rule. It is a **capacity, not a currency**: nothing is spent, and it shows as "used / cap" (e.g. 1/3).
- ✅ **Used = the sum of Pact Depth across all your pacts.** A new god is depth 1 (1 used), and each deepening is +1. You may never exceed the cap.
- ✅ So the player chooses: **take a new god, or deepen one you hold.** Both use 1. Total depth is bounded by the cap, and the number of gods is bounded by it too (no separate god limit).
- ✅ **Deepening needs 1 free capacity** as one more line in its requirements list, besides Devotion Rank and level.
- ✅ **The cap is set by the Souls tree** (§4). Run 1: **1, once Sekmeth's intro opens** (0 before). Later runs: from Souls upgrades. The maximum is ❓ open.
- ✅ **Pact offers:** a god offer (3 gods you don't hold) appears **at the start of a run and every 5 levels after**, as long as there is free capacity and a god left to offer. Run 1 skips offers: Sekmeth is given and cannot be declined. Offer n is due at level 5 × n; skipped levels do not stack offers. An offer with no free capacity or no god left is skipped silently, and the next is due 5 levels later. Level-up boons wait only for the first pact decision (declining every offer gives the Unaligned boons). The "used / cap" display is hidden while the cap is 0.
- 🟡 **Deepen on the offer screen (decided 2026-12-22, not built):** when a god offer opens and one of your pacts **can be deepened right now**, the screen shows a plain "Deepen [god]" choice under the god cards, one per pact that qualifies. It is **not shown at all** if something is missing, and it **lists no requirements** (keep text to what matters). Taking it closes the screen, like taking a god, since both use the free capacity. This turns the collision of offers and deepening (both land on the 5-level beat) into a visible choice. With no cost, every requirement is met whenever the row shows, so the row needs no unaffordable state.
- ✅ **A player can decline an offer.** Declining keeps the capacity free (for deepening, or the next offer). Declining everything means no pact, which is when the **Unaligned boons** appear (so they are now reachable). 🟡 Declining a level-up boon is allowed in principle, but nothing needs it yet.
- ✅ **Portraits (bottom left) show the possible pacts:** each pact you hold, plus one "?" portrait for each free capacity. Deepening removes a "?", because it uses capacity a new god could have used. Examples at cap 3: 0 used shows 3 "?"; one god at depth 1 shows the god and 2 "?"; the same god at depth 2 shows the god and 1 "?" (2 portraits); one god at depth 3 shows just the god.
- 🟡 **Name and display:** "Pact Capacity" is a working name ("Pact points" sounds spendable). It is shown as plain numbers ("used / cap"), with no pips, since the portraits already show the free room.
- ✅ **The Pantheon does not raise the cap.** Run 2 has cap 1 (one god of your choice from the four, no deepening). The cap rises only through the Souls tree (§4).

#### Pact Depth (✅)
- ✅ Depth 1 is the free pact itself. It grants an **ability or an effect that reaches outside the god's own resource**, but no stat bonus on that resource (that is the baseline, see Sekmeth's depth bonuses). Depths 2 and 3 add the stat upgrades. Depths 2 and 3 are bought by **deepening**.
- ✅ Bonuses go through the modifier pipeline, labeled by source (e.g. "Sekmeth, depth 2"). **Abilities are cumulative; a stat bonus is one line that upgrades in place with depth** (see Sekmeth's depth bonuses below).
- ✅ **Pact tab layout:** an upper **list of the depth bonuses** (reached ones lit, locked ones dimmed), and **one Deepen button at the bottom** with a **requirements checklist** (a tick or cross per line). No buttons slotted into a timeline.
- ✅ **Requirements are a list**, and the god's depth data owns it. Types: a **Devotion Rank**, a **run level**, and **1 Pact Capacity**. ✅ **No resource cost (decided 2026-12-22, built 2026-12-30):** its job was to gate depth early, and the level requirement already does that. The depth data has no resource line.
- ✅ **Level requirement:** fixed per depth. It exists so a player can't start a run and deepen at once. It is not a pacing knob per god.
- 🟡 **Placeholders:** depth 2 needs Devotion Rank 2 and level 5. Depth 3 needs Devotion Rank 4 and level 10.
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


- ✅ **Design direction (2026-12-20): every god should play differently, not just add numbers.** So a depth can grant **more than one bonus**, and bonuses may be **abilities with a trade-off**, not only passives. Example (🟡): Sekmeth at some depth lets you **reroll a level-up's boon offer, at the cost of a chance that the reroll offers no boons**. All four gods are built to this direction (2026-12-22); the sections below describe what the code does. Numbers stay placeholders.
#### Sekmeth's depth bonuses (✅ built 2026-12-22, numbers 🟡, template for the other gods)
Sekmeth is the tutorial guide, and run 1 shows only his depth 1 (Shimmers and Reroll), so the start stays forgiving. Across all three depths he is **Moderate** complexity (re-rated 2026-12-22): gambles, a risky reroll, refunds and crits give him more to read than Garrak. His identity is **probability you can lean on, at a price**. His boons already cover the Shimmer odds (§4), so the depth bonuses are mechanics, not more odds numbers. Each depth has one steady bonus and one new ability.

| Depth | Stats (each line upgrades in place) | Ability |
|---|---|---|
| 1 (free) | *None: the baseline Shimmers (45% hit, 5% crit for 2)* | **Reroll:** once per level-up, you may reroll the offered boons. **30% of rerolls fail and offer nothing, so you lose that pick.** The risk is shown on the button. |
| 2 | **New:** hit chance **+10%**, crit chance **+5%**, Bone refund on a miss **20%** | 🟡 **Jackpot (proposal 2026-12-22, replaces Pity; code still has Pity):** every gamble has a **1% chance of a Super Crit** paying **×10 a normal crit's return**. The 1% sits on top of the crit chance. Reroll is kept. |
| 3 | Hit chance **+20%**. Crit chance **+5%** (kept). **New:** crit amount **+2**. Refund **30%**. Rarity weights **+50%** on every tier above Mortal | **Steadier Reroll:** the fail chance drops to 15%. Jackpot is kept. |

- ✅ **Reroll and Pity swapped places (2026-12-22):** the first proposal had Pity at depth 1 and Reroll at depth 2. The build put Reroll at depth 1, because Reroll is the decision ("take this pick or gamble it"). Pity at 3 misses was too rare to carry depth 2 (about 4% of streaks), so Jackpot is proposed instead. Reroll at depth 1 was confirmed as right (2026-12-22), including in the tutorial run.
- ✅ **Details:** a refunded miss gives the Bone back **without XP** (it was not gathered), and the refund roll is skipped at 0% so the random sequence is unchanged. (Built today: Pity after 3 misses gives a plain hit and resets the streak like any hit; it goes when Jackpot is built.) Reroll is once per level-up and rolls rarity, boon and Grade again; a failed reroll closes the offer and spends the pick (the fail roll uses the seeded PRNG). Rarity weights ×1.5 apply to every tier above Mortal when offers roll.

- ✅ **Each depth adds new stat lines and upgrades the old ones in place (2026-12-20).** A stat that appears at several depths shows one line with its current value (hit chance is +20% at depth 3, not +10 plus +20), and a depth may also add new lines (crit chance at depth 2, crit amount at depth 3). Abilities are kept and may be improved by later depths. This is the rule for every god, and every depth should feel like a significant step. It updates the earlier "bonuses are cumulative" rule.
- ✅ **Depth 1 is the baseline (2026-12-20):** it keeps Shimmers exactly as the base mechanic (§2c) and lists no stat bonus, because Shimmers only exist with Sekmeth, so a "bonus" over the base would mean nothing. His depth 1 is an ability (Reroll). Depths 2 and 3 are the real upgrades. This is the rule for every god: **depth 1 = the baseline experience of the god's resource, with an ability or an effect that reaches outside it. Own-resource stat upgrades start at depth 2. Depth lines that touch Bone, XP, offers or the timer are real bonuses at any depth.** (Vyzemir's Bone bonuses are real from depth 1, since Bone is always there.)
- 🟡 **Yield (hit chance 45%, crit 5% for 2 at base, before boons):** depth 1 about 0.55 Shimmers per Bone, depth 2 about 0.75 (hit 55%, crit 10% for 2, about 0.8 counting refunds, and about +0.2 more from Jackpot, depth 3 about 1.05 (hit 65%, crit 10% for 4), about 1.1 counting refunds. That is about ×2 the base 0.55, so at depth 3 gambling is clearly profitable. Misses stay at 25%, so the hit-plus-crit clamp (`shimmerOdds`) is not reached. The planned depth-3 Grade-odds shift is **dropped** for now: Grades already compound depth bonuses (Vyzemir snowball risk).

- ✅ **Why this works as a template:** depth 1 is an ability that changes a *decision* (not just a number), and depths 2 and 3 add the stat upgrades on the god's own resource plus a stronger or extra ability. Sekmeth's decision is "take this pick or gamble it".
- 🟡 **Synergies:** Aoqaa's peek lets you see the boons before choosing to reroll. Rerolling rolls rarity, boon and Grade again (§4). Future boons can add rerolls or lower the fail chance.
- 🟡 **Pacing:** Jackpot and the refund raise Shimmer yield (replaces the old +10%/+5%/+2 table, which reached about 0.95 Shimmers per Bone at depth 3). The sim now plays Reroll; its findings are in `docs/CHOICES.md`. Numbers (3 misses, 30%, 30%, +50%, 15%) are placeholders.
- ❓ A failed reroll could instead give a **Mortal** boon, as a softer penalty. Pick after a playtest.

#### Garrak Ogul's depth bonuses (✅ built 2026-12-22, numbers 🟡)
Garrak is **Low** complexity (re-rated 2026-12-22; a Stoke button on a cooldown and two more buttons): **burst and timing, paid for by burning things**. Ember has no free income and Bone is always there (§2c), so his first ability makes Bone feed Ember, which fixes his slow start. His boons cover Ember rate, Braziers and the Stoke numbers (§4), so the depth abilities are decisions about *when* and *what to burn*.

| Depth | Stats (new lines marked) | Ability |
|---|---|---|
| 1 (free) | *None: the baseline Ember (Braziers, Stoke)* | **Burn Bone:** a button that turns your held Bone into Ember at 2:1 at once (needs at least 10 Bone). 🟡 Decided 2026-12-22, not built: the code still burns a flat 10 Bone for 5 Ember. Bone feeds the first Braziers, and Diggers become an Ember engine. |
| 2 | **New:** Brazier output **×1.15**, Stoke multiplier **+1** (×3 becomes ×4) | **Overstoke:** you may Stoke while it is still cooling down, by paying Ember. 🟡 Decided 2026-12-22, not built: the price is **4 seconds of your Ember income (the rate without a burst), with 25 as the floor** (the code still charges a flat 25). The cooldown then restarts. Burst timing becomes a choice. |
| 3 | Brazier output **×1.3** (upgraded). Stoke multiplier +1 (kept). **New:** Stoke burst **+3 s** (5 s becomes 8 s), passive Ember **+0.5/s** (a small free base rate) | **Wildfire:** while a Stoke burst is on, Bone per second (Diggers) is **×2** too, and 🟡 (decided 2026-12-23, not built) **Brazier output is ×1.5 as well**, on top of the burst. Bursts become the centre of the run. |

- ✅ Same rule as Sekmeth: stat lines upgrade in place, new lines may appear, abilities are kept.
- ✅ **Wildfire reaches Braziers (decided 2026-12-23, not built):** as a Digger-only ×2 it was a dead slot in the sim (changing level-ups by 0.0 to 0.2 at every length, since a Digger makes 0.5 Bone/s and a Bone is worth 1 XP), while Braziers (Ember, 2 XP) are Garrak's real income. Adding a Brazier output ×1.5 during the burst (placeholder) makes the burst the centre of the run for Garrak himself. Roughly +30% Ember income at depth 3 on average. It is on top of Garrak's early strength, so tune it with the Garrak ceiling (§3 roles); depth 3 is out of reach early.
- ✅ **Burn Bone is a conversion, not a gain (decided 2026-12-23, not built):** the Ember from a burn gives **no XP**, like a refunded miss ("converted, not gathered"). The Bone already gave its XP, so a burn is XP-neutral as intended, and its value is buying Braziers. The code currently gives the Ember XP (+10 per burn). The Ember still counts for what it buys.
- 🟡 **Why Burn Bone:** it gives the "destruction-for-power" concept a button (§3, roster), solves the dead start for an Ember-only opening, and lets a Bone-heavy build (Diggers) still matter in a Garrak run. 10 Bone is worth 10 XP and 5 Ember is worth 10 XP (§2e). The conversion is XP-neutral (see the bullet above; the code does not do that yet).
- 🟡 **Synergies:** Pyroclasm (Stoke cooldown ×0.25) makes Overstoke rarely needed, and Eruption (Stoke ×6 and +20 flat, §4) pairs with Overstoke. Vyzemir plus Garrak is the Bone-and-Ember pair: Wildfire turns Diggers into the burst, and (once built) lifts Brazier Ember during it.
- 🟡 **Risk:** Wildfire plus Brazier mults is a fast snowball, and Garrak is an Economy god, so being strong is fine. Check with `npm run sim` once the sim can model Stoke timing. Numbers are placeholders. Overstoke's cost could scale with level.
- ✅ The old stand-in (×1.25 / ×1.25 / ×1.5 XP gain) is dropped. XP gain stays on boons (§4).
- ✅ **Built rules (2026-12-22):** Overstoke is always shown and works any time Stoke is not ready, **including during a running burst** (so you can stay stoked for 25 Ember per restart), but needs Ember income above 0 (never after a flat Stoke); it starts a normal burst plus a fresh cooldown. Burn Bone spends the Bone without losing XP, and its Ember counts as gathered (5 Ember = 10 XP). Wildfire is a ×2 Digger output modifier while the burst runs.
- 🟡 **Scaling costs (decided 2026-12-22, not built):** flat costs stopped mattering as income grew. Worked out against the built timings (burst 5 s, cooldown 5 s after it; depth 3 burst 8 s): the free cycle averages ×2.5 income at depth 2 (×4 burst) and about ×2.85 at depth 3. Restarting a burst at once with Overstoke gives ×4 minus the price per restart, so a price of c seconds of income nets 4 − c/5 at depth 2 and 4 − c/8 at depth 3. It only beats the free cycle for c under 7.5 (depth 2) and 9.2 (depth 3), so the first guess of 8 s would have made Overstoke useless at depth 2. At 4 s it nets ×3.2 and ×3.5, about +25% over the free cycle, which is profitable but thin. Boons that shorten the cooldown (Pyroclasm) make it worse, and Stoke multiplier boons make it better. Burn Bone now scales with held Bone, which ties it to Diggers and Vyzemir's Hoard: burning your hoard to fuel a burst. At 2:1 and with no XP on the Ember it stays XP-neutral. The share is a placeholder (all held Bone, minimum 10, keeps the opening at 10 Bone for 5 Ember). A lower share would weaken the opening.
- ❓ Garrak is the strongest early god in the sim, which is a separate point (see the open points in `docs/CHOICES.md`).

#### Aoqaa's depth bonuses (✅ built 2026-12-22, numbers 🟡)
Aoqaa is High complexity: **information and control**. Bone is always available (§2c), so a Whispers-only start is not dead: Whispers are the catch-it-in-time bonus, and the god's power is in the offers. His boons cover Whisper gain, lifetime, Listeners and the timer (§4), so the depth abilities act on the level-up offers.

| Depth | Stats (new lines marked) | Ability |
|---|---|---|
| 1 (free) | *None: the baseline Whispers (3 per catch, 6 s)* | **Glimpse the Future:** pay Whispers to see the next level-up's offer, and you may **take one of its boons now**. That boon leaves the offer, so at that level you choose from one boon fewer. **Seeing** costs Whispers: `ceil(5 × 1.5^n)` for the n-th Glimpse this run (5, 8, 12, 17, 26, ...), with no cap. 🟡 **Taking** a boon also costs **doom-timer seconds** (proposal 2026-12-22, not built; the code takes a boon for Whispers only): placeholder 8 s, +2 s per boon taken this run. |
| 2 | **New:** Whispers per catch **+1** (3 becomes 4), lifetime **+2 s**, doom timer **+30 s** | **Fourth Omen:** level-up offers have **4 boons** instead of 3 (a Glimpse then leaves 3). |
| 3 | Whispers per catch **+2** (upgraded), lifetime **+3 s** (upgraded), doom timer **+60 s** (upgraded). **New:** Listener auto-catch **+10%** | **Hold the Hour:** spend 10 Whispers to freeze the doom timer for 15 s (a 60 s cooldown, at most 3 per run). |

- ✅ Same rules as Sekmeth: depth 1 is the baseline, own-resource upgrades start at depth 2, lines upgrade in place, abilities are kept. The doom timer line reaches outside Whispers, so it is a real bonus.
- ✅ **Design intent (2026-12-20):** Aoqaa is the highly complex god, so more choices and more things to manage are fine. A bare preview was rejected because information with no lever changes nothing. Glimpse the Future turns Whispers into extra picks: the pull is a **bonus pick** (you still choose at that level), and Whispers are the price. There is **no rarity ceiling and no other penalty** beyond the boon leaving the offer.
- ✅ **Rolling:** the next offer is rolled and stored **when you pay**, with its boons and Grades locked, so taking a pact or deepening afterwards cannot reroll it and there is no exploit. Sekmeth's reroll at that level makes a fresh roll. A pulled unique boon leaves the pool, and a thin offer refills from lower rarities (the existing fall-back rule, §4).
- ✅ **Glimpse flow (built 2026-12-22):** paying opens a **paused screen** (like a level-up, so a level-up cannot steal the moment) showing the locked offer. You click a boon to take it now, or press **Keep for the level-up**, which leaves the offer locked and unchanged. Taking is optional. A taken boon is a **bonus pick** (your level-up picks are untouched). **One Glimpse per level-up:** while an offer is locked the Whispers button is disabled until the next level-up uses it, and the screen cannot be reopened. The next level-up opens the locked offer as it stands (minus a taken boon).
- 🟡 **Look (2026-12-22, not built):** the Glimpse screen should look different from a normal level-up, as if you were reading the future: a **faint blue wobble in the background** while you pick. Accent color is Aoqaa's blue (#5b6fd6). Keep it faint and calm; it must not hurt readability of the boons.
- ✅ **Time-to-take (decided 2026-12-22, not built):** the paid seconds **shorten the run, and so reduce the Souls it earns** (Souls grow with run length, §4). Keeping the offer, or never taking, costs no time. You cannot take a boon if its cost is at or above the time left. It works like Hold the Hour in reverse: both change the run's end (`endTick`), and the freeze pushes it back where taking pulls it forward. Why: Whisper income can outgrow any Whisper price, and a cost in time cannot, and it is a real trade (tempo and Souls for power) that suits Omens.
- ✅ **Hold the Hour (built):** it freezes the timer by pushing the run's end back, not by pausing game time, so the frozen seconds still count for Souls. The 60 s cooldown starts at activation (so 45 s after the freeze ends).
- ✅ **Listener +10%** is `listenerChance +0.1` per Listener (base 0.1, so 20% each at depth 3). **Fourth Omen** is an `offerSize` ability. The doom timer line is +30 s at depth 2 and +60 s at depth 3.
- 🟡 **Why these abilities:** Glimpse the Future is information with a lever, Fourth Omen is control (more choice, no randomness), and Hold the Hour is timer manipulation priced in Whispers. The old stand-in (+30/+60/+90 s timer) is replaced.
- 🟡 **Synergies:** a Glimpse shows what you would reroll with Sekmeth. Fourth Omen makes Vyzemir's and Garrak's best boons likelier to appear.
- 🟡 **Risk:** Glimpse can chain (every level you can pull from the next offer), so the ×1.5 cost growth and the Whisper income are the only brakes. Check this with the sim once it can model it. Hold the Hour turns Whispers into extra run length and so into Souls (§4), capped at 3 freezes of 15 s (+45 s) per run. Fourth Omen is strong, and the sim must handle picks from 4 boons. Numbers are placeholders.

#### Vyzemir's depth bonuses (✅ built 2026-12-22, numbers 🟡)
Vyzemir is the Low-complexity god of **hoarding**: the more Bone you sit on, the stronger you are, so the decision is **spend it or keep it**. Bone is always available (§2c), so his Bone bonuses are real from depth 1 (the baseline rule applies to the gods' own *exclusive* resources). His boons already cover Bone per click and Diggers (§4), so the abilities add the hoarding loop.

| Depth | Stats (new lines marked) | Ability |
|---|---|---|
| 1 (free) | Bone per click **×1.5** | **Hoard:** +1% Bone per click for every 25 Bone you hold, up to **+25%**. |
| 2 | Bone per click **×2** (upgraded). **New:** Digger output **×1.5** | **Haggle:** Diggers cost **20% less**. Hoard's cap rises to **+40%**. |
| 3 | Bone per click **×3** (upgraded), Digger output **×2** (upgraded) | **Tithe:** you gain **0.5% of your held Bone per second** (interest). Hoard's cap rises to **+50%**. |

- ✅ Same rules as the other gods: lines upgrade in place, abilities are kept. Hoard improves with depth, which is one way an ability can grow (a later depth restating an ability replaces it in place).
- ✅ **Built rules (2026-12-22):** Hoard counts **whole 25-Bone steps** (24 Bone = +0%, 25 = +1%) and is a **separate ×(1 + bonus)** on Bone per click, so ×3 at depth 3 with a full Hoard is ×4.5. Haggle (×0.8 Digger cost) rounds up per Digger, so the price runs 8, 10, 11, ... Tithe pays every tick (0.5% ÷ 10 of held Bone), so it compounds slightly within a second, and the Bone it pays gives XP like any gathered Bone. Hoard's current bonus shows under "Per click" in the Bone block.
- 🟡 **Why Hoard and Tithe:** Greed is "hoarding and multipliers", and it adds tension with the other gods' Bone sinks: Sekmeth's gambles, Garrak's Burn Bone and Diggers all lower the hoard. He stays Low complexity because there are no new buttons, just one passive rule to read.
- 🟡 **Strongest early, bounded late:** Bone per click ×3 plus Hoard's +50% is about ×4.5, the same as the old ×1.5, ×1.5, ×2 table. Hoard's caps and Tithe's small rate keep it from running away. Tithe is the snowball risk (a 1,000 Bone hoard gives 5 Bone/s). Check with `npm run sim` (the sim never deepens by default) and playtests. Numbers are placeholders.

- ✅ **Vyzemir stays among the strongest early gods.** He is an Economy god, so being strong is fine. The other gods must be made strong **in their own way** (power from their ability, not raw numbers). If playtests show the gap is too wide, check whether the others are too weak before nerfing him.
- 🟡 **Role principle (2026-12-22):** **Economy gods (Vyzemir, Garrak) lead solo. Support and Utility gods (Sekmeth, Aoqaa) are weaker solo and are meant to be the second pact**, making any partner stronger. Two cautions: pact capacity is 1 in run 2 and 2 from run 3 (a second god competes with deepening the first), and a solo support god in run 2 is just weak. So (a) the sim needs **pair scenarios** (for example Vyzemir + Aoqaa, Garrak + Sekmeth) to show that a support god adds more than a second Economy god would, and (b) Garrak still gets a ceiling (about Vyzemir's range, not 2× the target). No XP debuff: trim the cause (early Ember) instead. Support and Utility abilities should help *any* build; stat lines that help only the god's own resource do not count as support.
- ✅ All four gods are built to the depth tables above (numbers are placeholders). `npm run sim` plays each god's abilities (not Hold the Hour, and it takes the first boon, so boon value is not measured); its findings and the open balance points are in `docs/CHOICES.md`.
- ✅ **Ability state** (cooldowns, pity streak, locked Glimpse offer, Hold the Hour use) lives in the saved run state, reset each run, never in module variables. A depth is `{ stats, abilities, requires }`; a stat line is keyed by stat and kind, so `add` and `mult` on one stat are two lines.

### Active Pacts panel (✅ concept)
- ✅ The run screen has a section listing the **active pacts** (one portrait per possible pact, see Pact Capacity): god portrait and name in its accent color, and **depth pips (filled for the current depth, out of 3)**. Clicking a pact's portrait opens the **Gods tab** on that god's **Pact** sub-tab. The portrait tooltip shows only the god's name and depth.
- ✅ **Pact offer cards** show the god's name (in its accent color), domain, favored resource, role tag, complexity and the depth-1 bonus. Ability text is a **one-line summary** on boons and in lists, and the **full text** only on the Gods tab's Pact sub-tab.
- ✅ The god's details live on the Gods tab, in four sub-tabs: **General** (portrait, flavor, complexity and playstyle labels, boons taken this run), **Pact** (the depth bonus list, then the Deepen button with its requirements checklist), **Devotion** (the Devotion Rank ladder and milestone progress) and **Talents** (the permanent perk tree, see above).
- 🔮 The Gods tab is the natural home for later features: dialogue, pact downsides, oath-breaking and deicide.
- ✅ Choosing a god on the Gods tab does not pause the timer, like every other tab.

### God complexity and playstyle labels (✅ concept, values 🟡)
Each god gets a **complexity rating** and **role tags** (the old made-up qualifiers are scrapped, 2026-12-22), in the style of Spirit Island's spirit descriptions. They help players choose pacts and make progressive god rollout easy to order (simplest first).

| God | Complexity | Role |
|---|---|---|
| Sekmeth (Luck) | Moderate | Support |
| Vyzemir (Greed) | Low | Economy |
| Garrak Ogul (Wrath) | Low | Economy |
| Aoqaa (Omens) | High | Utility |

- 🟡 **Roles:** **Economy** raises your own income and is strong solo. **Support** makes the whole run better whatever the partner (odds, boon quality). **Utility** bends the run's rules (information, offers, time). One role per god for now; ❓ a second tag per god is allowed if one proves too coarse.
- ✅ Sekmeth is given in run 1 as the tutorial guide **by story, not by complexity**, so his rating no longer orders the rollout. Rollout order of the other gods is open.

- Shown on the hub's god list and when choosing a pact.
- 🔮 Later gods are introduced roughly in order of complexity.
