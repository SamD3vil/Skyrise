# Choices where the concept doc is silent

> Decisions made in code where `docs/design/` has no answer, and why. **Grep by keyword; don't read whole.** Add an entry only for something a reader can't learn from the code itself (a rule, a rationale, a gap). Where-things-live notes belong in JSDoc, not here.
> Status: **new** = not yet reviewed by the planning session (promote into `docs/design/` or overrule it, then delete the entry). **accepted** = the design owner is fine with it.
> Consolidated 2026-12-19: every entry the design docs now cover was deleted. What is left is a stopgap and an open tuning question.

## Stopgaps (until The Pantheon, the hub and Souls spending exist)
- **accepted** "Begin again" starts run 2+ with the same 5-minute timer and all rarities. The design says run 2 is 10 minutes after buying The Pantheon.

## XP curve tuning (open)
- Values and measured level-up counts are in `economy.md` §2e. The open question is the long gaps at the end of the 10-minute run (about 110-145 s against a 60-90 s target). Eased growth at higher levels would fix it. **Not added, waiting for a decision.**
- Try values with `npm run sim -- --base=N --growth=X` (`--diggers=N` sets how many Diggers the model buys). The assumptions are in the `scripts/sim.js` header. The sim player does not value Ember or Whispers, so Garrak's and Aoqaa's cards are untested by it.
