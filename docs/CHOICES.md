# Choices where the concept doc is silent

> Decisions made in code where `docs/design/` has no answer, and why. **Grep by keyword; don't read whole.** Add an entry only for something a reader can't learn from the code itself (a rule, a rationale, a gap). Where-things-live notes belong in JSDoc, not here.
> Status: **new** = not yet reviewed by the planning session (promote into `docs/design/` or overrule it, then delete the entry). **accepted** = the design owner is fine with it.

## Runs and rarities
- **accepted** "Begin again" starts run 2+ with the same 5-minute timer and all rarities, because The Pantheon, the hub and Soul spending are not built.
- **accepted** Run 1 offers only Mortal and Enlightened (rarity gating). RNG state is saved, so reloading cannot reroll gambles or offers.
- **new** "Unaligned" Mortal boons are only for a run with no pact. Nothing lets you decline pacts, so they are unreachable in play.
- **new** Run 1 has no automation until Sekmeth's Digger intro: 75 s of game time in, at least 20 s after the last pick, pact choice or dialogue, and never over another screen (`DIGGER_INTRO_SECONDS`, `POPUP_COOLDOWN_SECONDS` in `src/core/game.js`). It reveals the Congregation and puts the Digger on offer even before the half-cost rule.

## Pacts and Devotion
- **accepted** Milestones `first_pact` and `complete_run` go to every god pacted in a run when it ends, however it ends (timer, early end, debug skip).
- **new** Rank bonuses apply from the moment of the pact, so Sekmeth's rank 1 (+10% hit) already works in the tutorial.
- **new** Pact slot cap (`maxPacts` in `src/core/game.js`): run 1 shows 0 slots until Sekmeth's intro opens (`introDone`, the same "met Sekmeth" flag the Gods tab uses), then 1; run 2+ shows 2. This departs from GAME_CONCEPT §gods-pacts "2 slots" for run 1 only. "Encountered" is read as the intro opening, not the pact being picked.
- **new** Clicking a pact portrait opens the Gods tab with that god selected. There is no Manage modal, so nothing pauses. The "upgrades taken this run" list sits on the Gods tab's General sub-tab for now, until a better home is chosen.
- **new** Deepen blockers are listed together (e.g. "Resource not available yet · Devotion rank too low"). Ember and Whispers have `gatherable: false` until they can be gathered.
- **new** `meta.godRuns` counts finished runs per god, for the "Complete 3 runs" milestone (save v4; migrated from v3 using "Complete a run").
- **new** The Gods tab detail panel has General / Pact / Devotion sub-tabs. Devotion ranks are not built, so that tab just lists the milestones. Locked gods are "???" silhouettes (`isGodUnlocked`, a placeholder for The Pantheon).

## Congregation
- **new** Follower unit cost is `ceil(base × 1.15^owned)`; a bulk buy is the sum of its units. "Buy ×10" with fewer than 10 affordable buys nothing; "Max" buys as many as possible.
- **new** The Bone per-second figure is net of what Auto-gamblers consume (tooltip shows both). An idle Auto-gambler keeps its progress at one gamble, so it fires the moment Bone arrives.
- **new** Rites appear once you have half their cost and show their follower requirement.
- **new** `diggerOutput` and `autoGambleRate` are stats, so upgrades and pacts can modify followers later.

## Ember and Whispers
- **new** Both exist from run 2 on only (§2c.1); run 1 has no Ember income and no Whisper spawns. Ember and Whispers shop entries (Brazier, Listener) use the normal half-cost reveal.
- **new** Ember has no free passive income (`emberRate` base 0): it comes from Braziers only. While the rate is 0, Stoke gives a flat 5 Ember (`stokeFlat`) instead of a burst, which is the way to the first Brazier (about 4 clicks, 40 s). Once there is income, Stoke is the ×3 burst and it multiplies the *whole* rate (base plus Braziers). The 10 s cooldown starts at the click, so a 5 s burst leaves 5 s of cooldown after it. This departs from §2c.4's "passive base 0.5/s".
- **new** Whispers spawn 20 to 40 s apart (start to start, from the seeded RNG, first one 20 to 40 s into the run) and fade after 6 s. Listeners roll once when a Whisper appears; a success catches it at once (the spawn never shows). Auto-catch is capped at 90% (`LISTENER_CAP`). The Whispers per-second figure counts only Listener catches.
- **new** Garrak's and Aoqaa's rank bonuses are still the stand-ins (§3). Now that Ember and Whispers can be gathered, their rank 2 and 3 can be bought; the stand-in effects still need replacing by the planning session.
- **new** No Ember or Whisper rites exist yet (design lists only Braziers and Listeners).

## UI
- **new** "End run early" uses an in-game confirm (UI-only state, game time paused, Esc cancels).
- **new** The run screen shows Souls now, the run time of the next Soul and Souls at timer end (same formula as `endRun`, follows timer extensions).
- **new** Layout: a sticky top bar and a sticky right-hand Resources column on every tab, with a count and per-second rate per gatherable resource (negative net rate in red). Costs read "have / cost" and dim red when unaffordable.
- **new** The Upgrades tab (`src/ui/upgradesTab.js`) is a codex grouped by god and sorted by rarity. Anything never offered shows "???" (`meta.seenUpgrades`, permanent, save v7; it records every offered card, picked or not, debug picks included). Unaligned boons are not listed or counted.
- **new** A "Your upgrades this run" section (with ×n counts) sits above the codex.

## XP curve tuning (open)
- The proposed 40 / ×1.5 gave a first level-up at about 9 s and gaps that were too short early. The current base 65 / growth 1.45 gives run 1 7-8 level-ups, the first at 12.7-16 s, early gaps of 15-21 s.
- The 10-minute run lands 10-11 level-ups, with the last gaps (about 110-145 s) longer than the 60-90 s target, because the model player's income stops growing. One geometric pair can't fix both ends; eased growth at higher levels would. **Not added, waiting for a decision.**
- Try values with `npm run sim -- --base=N --growth=X` (`--diggers=N` sets how many Diggers the model buys). The assumptions are in the `scripts/sim.js` header.

## Upgrade design
- **new** Upgrade rework (2026-12-18): about 15 cards per god, each god on its own stats, no two cards of one god with the same (stat, kind) set (`tests/upgrades.test.js`). The "3 placeholder XP/Bone boons per god" in §4 are replaced. Cross-god overlap is allowed on purpose, to pad the pool.
- **new** Tuning: stat = base × mults + adds, so a ×N card only multiplies the base, not other cards’ adds. Pacing check after the rework: tutorial 6-8 level-ups, 10-minute run 9-10 (was 9-11; the sim player does not value Ember or Whispers, so those gods’ cards are untested by it).
- **new** Cataclysmic Fate Unspooled gives +60% hit; the odds clamp (`shimmerOdds`) caps hit at 1 minus crit, which is what makes "never miss" work.
