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

## Pact Capacity
- **new** Run 1 makes only the first god offer (Sekmeth is given) and cannot decline it; later offers (level 5, 10, ...) and declining apply from run 2. Offer n is due at level 5 * n; if levels are skipped the offers do not stack.
- **new** An offer is made only with free capacity and a god left; otherwise it is skipped silently and the next is due 5 levels later. Level-up upgrades wait only for the first pact decision, so declining every offer gives the Unaligned boons.
- **new** Pact Capacity shows as "used / cap" under Souls in the resources column (hidden while the cap is 0); portraits show held gods plus one "?" per free capacity.
