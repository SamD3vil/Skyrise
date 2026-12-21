# Choices where the concept doc is silent

> Decisions made in code where `docs/design/` has no answer, and why. **Grep by keyword; don't read whole.** Add an entry only for something a reader can't learn from the code itself (a rule, a rationale, a gap). Where-things-live notes belong in JSDoc, not here.
> Status: **new** = not yet reviewed by the planning session (promote into `docs/design/` or overrule it, then delete the entry). **accepted** = the design owner is fine with it.
> Consolidated 2026-12-19: every entry the design docs now cover was deleted. What is left is a stopgap and an open tuning question.

## Stopgaps
- **accepted** Run 2+ still uses the same 5-minute timer and all rarities (no timer-extension nodes exist yet). The hub, Souls tree, The Pantheon and +1 Pact Capacity are built.

## Hub and Souls tree
- **new** The hub is UI state, not saved: the run-end summary shows, "Continue" opens the hub, "Begin next run" starts the run. Reloading mid-hub shows the summary again; Souls and bought nodes are already in the save.
- **new** Save v9 → v10: saves that had finished a run keep the old behavior (all four gods, two pact slots) by being given The Pantheon and +1 Pact Capacity for free, so no one loses what they had.
- **new** Pact Capacity (cap on total Pact Depth) is derived in one place, `pactCapacity()` in `src/core/pacts.js`: run 1 is 0 then 1 after Sekmeth's intro, run 2 on is 1 + the bought "+1 Pact Capacity" node (run 2: 1, run 3+: 2). The Souls tree and hub already existed, so no stand-in was needed; it reads the real nodes. `scripts/sim.js` assumes both nodes are bought.

## XP curve tuning (open)
- Values and measured level-up counts are in `economy.md` §2e. The open question is the long gaps at the end of a 10-minute run (a later run length) (about 110-145 s against a 60-90 s target). Eased growth at higher levels would fix it. **Not added, waiting for a decision.**
- Try values with `npm run sim -- --base=N --growth=X` (`--diggers=N` sets how many Diggers the model buys). The assumptions are in the `scripts/sim.js` header. The sim player does not value Ember or Whispers, so Garrak's and Aoqaa's cards are untested by it.

- **new** Devotion Rank = 1 + the number of consecutive ranks whose milestone is earned. Each milestone carries a `rank` (first pact 1, complete 3 runs 2, depth 2 reached 3), set by the user on 2026-12-19; "Complete a run" was dropped. So Rank 2 (and depth 2) needs 3 finished runs. Ranks 4 to 10 have no milestone yet and show "not designed yet", so depth 3 (needs Rank 4) cannot be bought until more milestones exist.
- **new** "Depth 2 reached" is a Devotion milestone (rank 3) at the user's request. §3 says Pact Depth never feeds Devotion Rank; the doc needs updating in the planning session.

## Stat math (open, for the design session)
- **new** A ×N mult scales only the base, not other cards' flat adds (`computeStat` in `src/core/modifiers.js`; `upgrades-rarities.md` §Stat math). Playtest feel (2026-12-20): an Enlightened ×1.5 card (Sleight of Hand) was worth less than a Mortal +1 (Nimble Fingers) at 1 base Bone per click. With base 1 and one +1, Sleight gives 1 × 1.5 + 1 = 2.5, a gain of +0.5, while Nimble gives +1. A mult only grows with the base, so it looks weak early on. Options to weigh: mults apply to base plus adds, mults apply after adds only in certain stats, or rarity values are rebalanced. Not changed; the rule is decided in the docs, so the planning session must overrule it.

## Run variety (open, for the design session)
- **new** Concern from playtest (2026-12-20): runs with different gods feel too alike. The Resources tab (the main tab) looks the same every run: the player gathers the same resources and buys the same things, so the god chosen changes the numbers more than the play. Not changed; the planning session should decide whether gods need their own resources, buy options or loop, and check this against `gods-pacts.md` before any code change.

## Pact Capacity
- **new** Run 1 makes only the first god offer (Sekmeth is given) and cannot decline it; later offers (level 5, 10, ...) and declining apply from run 2. Offer n is due at level 5 * n; if levels are skipped the offers do not stack.
- **new** An offer is made only with free capacity and a god left; otherwise it is skipped silently and the next is due 5 levels later. Level-up upgrades wait only for the first pact decision, so declining every offer gives the Unaligned boons.
- **new** Pact Capacity shows as "used / cap" under Souls in the resources column (hidden while the cap is 0); portraits show held gods plus one "?" per free capacity.

## Grades (§4 Grades, Upgrades tab in congregation-ui.md)
- **new** A card's Grade is rolled when the offer opens (so the pips show on the card you pick) and stored as `run.offerGrades`. Only god cards roll: depth 1 and Unaligned boons use no random number at all, so run 1 plays exactly as before.
- **new** `run.upgrades` is now id → copies per Grade (`[g1, g2, g3]`). Stack limits count the total across Grades. Each copy keeps its own Grade in the modifier pipeline (tooltips list "Name (Grade 2)").
- **new** Card text is generated from the mods (`upgradeText` in `src/core/grades.js`), so `text` is gone from `src/data/upgrades.js`. Flavor the mods cannot show (Fate Unspooled "can no longer miss", Pyroclasm "nearly always burning") is a hand-written `note`. Text is mult-first then adds, and drawbacks come last ("but −15% ...").
- **new** A mult is clamped to at least ×0.05 after Grade scaling, so Pyroclasm's ×0.25 Stoke cooldown cannot go negative at Grade 3 (0.25 → ×0.05, an almost permanent Stoke).
- **new** Codex pips are a viewer: a seen card shows all three Grades, and the Grade you last looked at is remembered for the session. "Your upgrades this run" shows one card per (card, Grade) with its pips and "Owned ×n".
- Pacing (`npm run sim`): unchanged without deepening (the sim never deepens). With `npm run sim -- --deepen` (free depth 2 at L5, depth 3 at L10, an upper bound) the 10-minute run is 9.6 → mean 12.2 level-ups either way: Grades add no measurable pace on top of the depth bonuses, so the snowball risk is not visible at this player model.
- **open (for the next design session)** Playtest (2026-12-20): Vyzemir is clearly the strongest god early on. Grades compound his flat Bone-per-click and Digger bonuses, so deepening him may widen the gap. No change made. `npm run sim` can't show it yet (the player model takes the first card and doesn't play a god's own loop), so any fix needs a sim model or a playtest to judge.
