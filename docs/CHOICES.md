# Choices where the concept doc is silent

> Decisions made in code where `docs/design/` has no answer, and why. **Grep by keyword; don't read whole.** Add an entry only for something a reader can't learn from the code itself (a rule, a rationale, a gap). Where-things-live notes belong in JSDoc, not here.
> Status: **new** = not yet reviewed by the planning session (promote into `docs/design/` or overrule it, then delete the entry). **accepted** = the design owner is fine with it.
> Consolidated 2026-12-20: decided entries moved into `docs/design/`. What is left is a stopgap, code that lags the docs, and open questions.

## Stopgaps
- **accepted** Run 2+ still uses the same 5-minute timer and all rarities (no timer-extension nodes exist yet). The hub, Souls tree, The Pantheon and +1 Pact Capacity are built.

## Code behind the docs
- **new** Rank 4 milestone "Gather 300" (`meta-progression.md` §4) is built in `src/data/devotion.js`, so Pact Depth 3 can be bought. Choices the doc is silent on:
  - "Gathered" is every gain of the resource in the run (clicks, gambles, Ember, Whispers, Diggers, debug), counted in `run.gathered` (save v13) and never reduced by spending.
  - The milestone needs no pact with the god, and is checked when the gain happens (event `gather`), not at run end.
  - The 300 is a placeholder from the doc, not tuned. It is one number for every god, and the resources come at very different rates: Bone is easy (Vyzemir, clicks and Diggers) while 300 Whispers (Aoqaa, caught at random) is hard. We may have to tweak the numbers, possibly per god. Tune with `npm run sim` and playtests.

## Decided in code (new)
- **new** Resource unlocks (`economy.md` §2c.1) are built: `resourceAvailable` is true for Bone, and for another resource only while its god is in `run.pacts` (`unlockedBy` in `src/data/resources.js`). No save fields change, so no version bump. The Pantheon opens gods only.
- **new** Run 1 Shimmers appear with Sekmeth's pact, after the 10-click intro, not from the first click. Before that the Resources tab shows Bone only.
- **new** A pact shows its resource's automation at once (Auto-gambler for Sekmeth, Brazier for Garrak, Listener for Aoqaa), as `economy.md` §2c.1 says. It does not wait for the half-cost reveal (§2c.10), which still governs the other entries and rites. Effect: in run 1 the Auto-gambler shows right after Sekmeth's pact, so run 1's shop is no longer hidden until half cost. ❓ Design may want run 1 quieter (§2c.10 gives that as its reason).
- **new** Vyzemir's pact opens no resource, because his favored resource is Bone, which is always here. The offer card says so ("already here").

## Open questions (for the design session)

### Run variety
- Direction chosen: per-god abilities with trade-offs at each depth, and a pact unlocking its favored resource (`gods-pacts.md`, `economy.md`). Decided: Bone is always available, other resources come from pacts (`economy.md` §2c). Still open: the bonus lists per god per depth, and fun opening loops for Ember and Whispers.

### Other gods may be too weak
- Vyzemir is meant to be strong (Low complexity). Check whether Sekmeth, Garrak and Aoqaa are weak, not whether he is too strong. `npm run sim` can't judge it (the player model takes the first card and doesn't play a god's own loop), so a fix needs a sim model or a playtest. Pacing with `--deepen`: 9.6 → 12.2 level-ups in 10 minutes, with or without Grades.

### XP curve gaps (deferred)
- Long gaps at the end of a 10-minute run (about 110-145 s against a 60-90 s target; values in `economy.md` §2e). Deferred until run length is settled. Try values with `npm run sim -- --base=N --growth=X`.

### Devotion ranks 5 to 10
- No milestones yet. Depth 3 needs rank 4 only.

### Pact depth framework (new)
- Depth data is `{ stats, abilities, requires }`. A stat line is keyed by stat + kind, so `add` and `mult` on one stat are two lines. A later depth restating an ability id replaces it (that is how an ability improves). Only the highest line's depth is used as the modifier source label ("Sekmeth, depth 3").
- Sekmeth and Vyzemir carry the stat lines from `gods-pacts.md` (the Shimmer refund and rarity-weight lines are skipped: no such stats yet). Garrak and Aoqaa keep their old stand-ins, now in place (XP ×1.25/×1.5/×2, timer +30/+60/+90 s). Abilities are built only for Vyzemir; the other gods' `abilities` are empty, so Sekmeth depth 1 still does nothing.
- **new** Vyzemir's abilities (§3): Hoard counts **whole 25-Bone steps** (24 Bone = +0%, 25 = +1%) and is a **separate ×(1 + bonus)** on Bone per click, so ×3 at depth 3 with a full Hoard is ×4.5, as the doc's table says. Haggle is a `diggerCost` stat (×0.8) and rounds up per Digger, so the price runs 8, 10, 11 … Tithe pays every tick (0.5% ÷ 10 of held Bone), so it compounds a little within a second, and the Bone it pays gives XP like any gathered Bone. Hoard's current bonus shows under "Per click" in the Bone block.
- Ability scratch state lives in `run.abilityState[abilityId]` (reset each run, saved), never in module variables.

### Pact deepening vs god choices (new)
- Deepening a pact is gated every 5 levels, and god choices also appear every 5 levels, on the same beat. A player waiting to deepen can forget and spend Pact Capacity on a new god instead. Minor, but a real trap.
- Options to weigh: move one cadence off the 5-level beat, show a "pact deepen pending" reminder on the choice screen, or offer the deepen alongside the god choice. Decide in the design session. Don't change the pact or choice logic until then.

### Sekmeth's depth bonuses (new)
- The design is silent on a few details. A **refunded miss gives the Bone back without XP** (the Bone was not gathered). The refund roll is skipped at 0% so other runs keep the same random sequence.
- **Pity** (3 misses in a row, a placeholder) guarantees a plain hit (no crit). A pity hit resets the miss streak like any hit. The streak is in `run.abilityState.pity`.
- **Reroll** is once per level-up; the "used" flag is `run.abilityState.reroll.used`, reset when a fresh offer opens, so no save migration was needed. A failed reroll closes the offer and spends the pick (`pendingPicks` drops by 1). The fail roll uses the seeded PRNG.
- **Rarity weights +50%** is the `rarityWeight` stat (×1.5), applied to every tier above Mortal in `rollUpgradeOffer`. Steadier Reroll reuses the `reroll` ability id, restated at depth 3, so it replaces Reroll in place.

### Aoqaa's depth bonuses (new)
- **Glimpse** pays, rolls and locks the offer (`run.abilityState.glimpse.locked`, saved) and **opens a paused screen** (`glimpse.open`, part of `isPaused`, like a level-up) so a level-up can't steal the moment. There you click a card to take it now (the screen closes), or press **Keep for the level-up**, which leaves the offer locked and unchanged. Taking is optional. While an offer is locked the Whispers button is disabled until the next level-up uses it (the screen cannot be reopened). Only **one Glimpse per level-up**, so chaining needs a level-up between. The next level-up opens the locked offer as it stands (minus a taken card). It is not rerolled by deepening or a pact, but Sekmeth's Reroll rolls fresh. Cost is `ceil(5 × 1.5^n)` (5, 8, 12, 17, 26). A taken card is a bonus pick (`pendingPicks` untouched) and cannot be taken while a screen is open.
- **Hold the Hour** freezes the timer by pushing the run's end back, not by pausing game time, so the frozen seconds still count for Souls (as the design says). State is `run.abilityState.holdHour` (`uses`, `readyAt`, `until`, `frozen`); `endTick(s)` = timer length + frozen ticks, and the soul projection and debug skip use it. The 60 s cooldown starts at activation (so 45 s after the freeze ends). No save migration: everything is in `abilityState`.
- **Listener +10%** is `listenerChance +0.1` per Listener (base 0.1, so 20% each at depth 3). **Fourth Omen** is the `fourthOmen` ability (`offerSize`). The old +30/+60/+90 s stand-in is gone; Aoqaa's timer line is +30 s / +60 s from depth 2.
- 🟡 **Idea, not built (2026-12-22): Banish the future.** Instead of "Keep for the level-up", the player could **Banish** the locked offer: it is thrown away and the next level-up rolls fresh choices, like a reroll with no fail chance. It would turn Glimpse into a paid reroll for the next level-up. Decide in a design session (it overlaps Sekmeth's Reroll).
- Not done: `npm run sim` does not model Glimpse, Fourth Omen or Hold the Hour.

### Listener rule rework and Glimpse cost (new, 2026-12-22, not built)
- **Chosen direction (not built):** each Listener rolls **independently** at each Whisper spawn, and every successful roll **catches it for a payout** of `whisperGain`. A catch does **not** remove the Whisper, so other Listeners and the player can still catch it. A player click after a Listener catch pays again, so Listeners add to the player's catches instead of taking them. This replaces the one combined roll and `w.spawn = null` in `catchWhisper` (`src/core/game.js`). It also replaces `economy.md` §11, which says a success catches the Whisper at once.
- **The 90% cap goes.** Expected catches per spawn are `n × p` (Listeners) plus the player's click, with no ceiling from the chance.
- **Issues to settle before building:**
  - **Income scales with Listener count.** With no ceiling, 20 Listeners at 10% average 2 extra catches per spawn, and Aoqaa's 60% Listeners average 1.2 each at just two Listeners. The Whispers-per-second formula in `game.js` must count multiple catches per spawn (it is `listenerCatchChance × whisperGain / avg spawn` today, which assumes at most one catch).
  - **A per-spawn limit is needed.** Without one, a large Listener count can break the economy. Possible limits: a maximum number of Listener payouts per Whisper, or a cap on the total Listener payout per spawn. Pick one number in the design session.
  - **Balance.** `npm run sim` does not model Listeners' payouts yet, so the Aoqaa numbers (listener chance cards, Whisper gain) are untuned until it does.
  - **Doc change.** `economy.md` §2 and §11, `gods-pacts.md` Aoqaa depth 3 ("Listener auto-catch +10%") and Aoqaa's Whisper cards all describe the old rule. They need updating in the planning session.
- **Glimpse cost rework (🟡 proposal, numbers not chosen).** Today the cost is `ceil(5 × 1.5^n)` per Glimpse this run, with no cap. `gods-pacts.md` §3 names that growth and the Whisper income as the only brakes on chaining. Once Listeners pay several times per spawn, Whisper income can grow far faster than the cost, so the ×1.5 brake stops working. Proposed rework: **tie the base cost to Whisper income** (for example, a share of the Whispers earned in the last minute, with the 5 as a floor) and keep the ×1.5 growth per use. The brake then scales with the run, not with how many Glimpses you have taken. The share and the window are placeholders, to be tuned with the sim once it can model Glimpse.
- Until this is decided, the code keeps the current Listener rule and the current Glimpse cost. Nothing here is built.

### Sekmeth depth 2: Jackpot instead of Pity? (new, for the next design session)
- Idea (not built): replace Pity at depth 2 with **Jackpot**, which adds a **1% chance of a Super Crit** paying **×10 a normal crit's return**. Pity at 3 misses is rare at depth 2 (about 4% of streaks), so it is a weak ability slot there.
- Numbers to check before deciding: a crit pays 2 at depth 2, so a Super Crit pays about 20. If the 1% is rolled on every gamble, that adds about +0.2 Shimmers per Bone, roughly +25% on the depth 2 yield of about 0.75, which is a lot for one ability. At depth 3 (crit amount 4) a Super Crit pays 40, so the yield rises more. It may need to be 0.5%, or to replace part of the crit chance rather than add to it.
- ❓ Open: does the 1% come out of the existing crit chance or sit on top (the hit-plus-crit clamp in `shimmerOdds` still holds either way)? Does Jackpot replace Pity, or does Pity stay at depth 1 or 2 alongside it? The extra variance also changes the gambler feel: rare, big, swingy, which suits Sekmeth's "probability you can lean on, at a price".
- Current state in code: Pity (3 misses) at depth 2, unchanged.

- **new** Garrak (depths 1-3 built). Overstoke is always shown and works any time Stoke is not ready, including during a running burst (so you can stay permanently stoked for 25 Ember per restart), but needs Ember income above 0 (never after a flat Stoke); it starts a normal burst plus a fresh cooldown. Burn Bone spends the Bone without losing XP and gathers its Ember like any gain (5 Ember = 10 XP). Wildfire is a x2 `diggerOutput` modifier while the burst runs. Numbers are the design placeholders.
- ❓ **Open (reported after playtest): Garrak's flat costs stop mattering.** Burn Bone (10 Bone → 5 Ember) helps the opening but is pointless about a minute in, and Overstoke's 25 Ember is negligible once Braziers run. Both costs are flat while income grows. Options noted, none built: (1) Burn Bone converts a share of held Bone (e.g. all of it at 2:1) so it scales with income; (2) costs grow, with Overstoke scaling with run level or per use this run (the design already says it could) and Burn Bone rising per use; (3) a stronger Burn Bone rate (e.g. 10 → 8 Ember) with a cooldown. Needs a design decision, and the design doc is untouched.

### Sim findings after the depth bonuses (new, 2026-12-22, for the next design session)
Nothing was tuned or changed in the design docs; these are measurements plus suggestions. `scripts/sim.js` now plays each god's depth abilities (flags and model are in its header): Sekmeth's Reroll (once per level-up, only when all cards are Mortal), Garrak's Burn Bone, Stoke, Braziers and Overstoke, Aoqaa's Whisper catching and Glimpse (takes the first card of the glimpsed offer), Vyzemir's passives (Hoard counts because the solo model holds its Bone). New solo scenarios give one god per run (forced into the first offer, later offers declined) at 5, 15 and 30 minutes, the three lengths with a §2e target. Commands: `npm run sim`, `npm run sim -- --deepen`, `--god=<id>`, `--followers` (also buy Auto-gamblers and Listeners), `--diggers=N`, `--ablate=tithe,wildfire,hoard,glimpse,reroll,burn`. Means of 5 seeds; `--deepen` is the upper bound (free, ignores cost, Devotion and capacity).

**Level-ups, mean of 5 seeds (target in §2e: 5 min 6-8, 15 min 15-18, 30 min 25-30)**

| God | Depth 1: 5 / 15 / 30 min | `--deepen`: 5 / 15 / 30 min | First level-up (depth 1) |
|---|---|---|---|
| Sekmeth | 7.6 / 11.2 / 13.6 | 7.2 / 11.2 / 13.4 | 14.6 s |
| Vyzemir | 10.8 / 16.0 / 19.2 | 15.8 / 27.8 / 40.4 | 13.4 s |
| Garrak | 15.0 / 21.0 / 24.2 | 20.0 / 25.0 / 27.4 | 10.0 s |
| Aoqaa | 6.0 / 9.0 / 10.6 | 6.2 / 9.0 / 11.0 | 19.4 s |

- Legacy scenarios still hold: run 1 lands 7.2 level-ups (6-8) with the first at 13-16 s, and the 10-minute Sekmeth + Vyzemir run lands 12.2 (10-14). With `--deepen` the 10-minute run jumps to 21.6 (13-31).
- `--followers` (Auto-gamblers, Listeners) only moves Sekmeth (depth 1: 9.8 / 14.2 / 16.6; deepened 10.4 / 17.0 / 20.8) and barely Aoqaa (11.2 at 30 min). Without it only Garrak automates (Braziers, which Stoke needs), so the default model flatters him.

**Which god is strongest early.** Garrak, not Vyzemir. At 5 minutes he does 15.0 level-ups against Vyzemir's 10.8 (20.0 against 15.8 deepened), and his first level-up comes at 10 s, before the 12-15 s target. Extra Diggers help Vyzemir but do not close the gap at depth 1 (5 Diggers: 11.8 / 16.8 / 20.4); only a deepened Vyzemir with about 20 Diggers matches Garrak at 5 minutes (20.6 against 20.0). Vyzemir wins from about 10-15 minutes on, and only deepened: his depth 3 (Tithe) is what makes him the late snowball, and at depth 1 he stays second at every length. Garrak's 5-minute count is about double the 6-8 target, so the opening is where he is out of line. Garrak also plateaus: with `--deepen` he gets 25.0 at 15 min but only 27.4 at 30 min (about 270 s per late level).

**Do Glimpse, Wildfire and Tithe snowball?**
- **Tithe: yes, without limit.** Deepened Vyzemir does 15.8 / 27.8 / 40.4 level-ups; without Tithe 14.6 / 20.6 / 23.2 (with 20 Diggers 20.6 / 30.4 / 43.0 against 18.8 / 22.4 / 25.0). Held Bone grows ×e^(0.005 t), the XP cost grows ×1.45 per level, so the gap settles at ln(1.45) / 0.005 ≈ 74 s per level forever (the sim shows 74 s from level ~20). That sits inside the 60-90 s late target, but it is reached early, so the counts overshoot (27.8 at 15 min against 15-18, 40.4 at 30 min against 25-30) and a longer run would keep climbing at one level per 74 s. The solo model spends no Bone, which is the best case for Tithe; Sekmeth's gambling or more Diggers would pull it down.
- **Hoard: small.** Removing it costs about 1.6 level-ups at 5 and at 30 minutes (15.8 → 14.2, 40.4 → 38.8).
- **Wildfire: no.** Removing it changes 0.0 to 0.2 level-ups at every length, with 1, 5 or 20 Diggers. Digger Bone is worth 1 XP per Bone while Garrak's Ember is worth 2 and Braziers dominate, so a ×2 on Digger output barely registers.
- **Burn Bone fades as the notes say:** +1.2 level-ups at 5 min (18.8 → 20.0 deepened), +0.4 at 15 min, +0.2 at 30 min. Overstoke is used 25 / 70 / 131 times per run (every burst, once Ember allows), so the permanent-stoke exploit is real but costs little.
- **Glimpse: no, and it is almost free.** It changes level-ups by 0.0 to 0.2 (the sim takes the first card, so card quality is not measured). It is limited to one per level-up (the offer locks) and its cost grows ×1.5 per use, while Whispers arrive about every 30 s, so a deepened run takes only 4.4 / 7.0 / 9.0 Glimpses at 5 / 15 / 30 minutes (cost reaches about 128 by the ninth). Spending Whispers never loses XP, so Glimpse costs the run nothing. The brake only fails if Whisper income jumps, which is the Listener rework in the entry above; re-run `--followers` once that is built, since the sim still counts one catch per Listener roll.
- **Reroll: neutral at best by level-ups.** With the Mortal-only rule it gives 0.6 level-ups fewer at 5 and 30 minutes and 0 at 15 (deepened 7.2 / 11.2 / 13.4 against 7.8 / 11.2 / 14.0 without it), because 30% / 15% of rerolls lose the pick and the sim cannot value a better card.

**Aoqaa is the weakest in level-ups at every length** (6.0 / 9.0 / 10.6): the first Whisper spawns 20-40 s in, so there is nothing to gather besides Bone (first level-up 19.4 s, against the 12-15 s target). His depth bonuses also add timer (+30 s, +60 s), so deepened runs last 6.4 / 17.6 / 33.7 minutes and the counts above are already flattered by it. Whether a "Planning / Control" god should lag in raw level-ups is a design call.

**Suggested changes (none made):**
1. **Tithe:** give it a ceiling so the 74 s steady state does not run away: count at most N Bone (or a rate that falls with the held amount), or pay a flat share of Bone per second instead of a share of held Bone. Pick N from how much Bone a 15-minute run should hold.
2. **Wildfire:** give it something that matters to XP, such as also multiplying Ember from Braziers or Bone per click during a burst. As a Digger multiplier it is a dead slot while Diggers stay at 0.5 Bone/s.
3. **Garrak's opening and plateau:** at 5 minutes he does about twice the target, then flattens after about level 25. Options: lower his early Ember income (Stoke flat or Brazier output), or smooth the late curve so his plateau is not a wall. Needs the design session.
4. **Aoqaa's start:** a Whisper at a fixed early time (for example within 10 s of the pact) would fix the 19.4 s first level-up. Separately decide whether he is allowed to be the slowest raw XP god.
5. **Targets vs. the model:** at depth 1 only Vyzemir reaches the 15-18 mid target (16.0) and nobody reaches 25-30 at 30 minutes except deepened Vyzemir and Garrak. That fits the old note that a one-Digger player stalls; decide whether the targets assume automation (then run with `--followers --diggers=N`) or the XP curve eases late.
6. **Depth 3 is out of reach early:** only two Souls nodes exist, so Pact Capacity is 2 in run 2 and a solo god tops out at depth 2 (depth 3 needs capacity 3, Devotion rank 4 and level 10). The `--deepen` depth 3 numbers (Tithe, Wildfire, Hold the Hour) describe a later build, not run 2.

**Model limits to keep in mind:** the player takes the first card (except Reroll), so card, Reroll and Glimpse value is not measured; gods are solo (a Sekmeth pair, and Vyzemir with Bone spent on gambling, would differ); Hold the Hour is not used; Listeners and Auto-gamblers only with `--followers`; abilities are used once per second; `--deepen` ignores cost, Devotion and capacity. Haggle now counts in the sim (it buys Diggers through `game.buyFollower`), and Sekmeth's Reroll now runs in the legacy scenarios, so their numbers moved slightly from the 7.4 / 12.4 level-up means the sim printed before.
