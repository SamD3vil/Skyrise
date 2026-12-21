// @ts-check
import { GODS } from './gods.js';
/**
 * Devotion milestones: one-time achievements per god (§4), kept permanently.
 * A milestone is checked when its `event` happens for a god: 'pact' (a pact is made) or
 * 'run_end' (a run with that pact ends, by timer or early) or 'deepen' (a pact is deepened).
 * `rank` is the Devotion Rank the milestone unlocks (§3): a god is at rank R when every milestone
 * up to R is earned, and ranks start at 1. 'Depth 2 reached' reads Pact Depth, which also reads Devotion
 * Rank (design decision 2026-12-19 in conversation; the doc's one-way rule said otherwise).
 * `progress` is optional and only used to show "n / need" in the UI.
 * 'gather' (fired by `gain()` in game.js) reads `run.gathered` for the god's favored resource. It does not
 * need a pact, and the total is never reduced by spending. The 300 is a placeholder (§4): tune it.
 * @typedef {{ s: import('../core/state.js').GameState, godId: string }} MilestoneCtx
 * @typedef {{ id: string, name: string, text: string, rank?: number, event: 'pact' | 'run_end' | 'deepen' | 'gather', check: (ctx: MilestoneCtx) => boolean, progress?: (ctx: MilestoneCtx) => { have: number, need: number } }} MilestoneDef
 */
export const MAX_DEVOTION_RANK = 10;

/** Gathered this run of a god's favored resource (the "gather" milestone reads it). @param {MilestoneCtx} ctx */
const gatheredFavored = ({ s, godId }) => s.run.gathered?.[GODS.find((g) => g.id === godId)?.favoredResource ?? ''] ?? 0;
const GATHER_GOAL = 300;

/** @type {MilestoneDef[]} */
export const MILESTONES = [
  { id: 'first_pact', name: 'First pact', text: 'Make a pact with this god', rank: 1, event: 'pact', check: () => true },
  {
    id: 'complete_3_runs', name: 'Complete 3 runs', text: 'End 3 runs with this god’s pact', rank: 2, event: 'run_end',
    check: ({ s, godId }) => (s.meta.godRuns[godId] ?? 0) >= 3,
    progress: ({ s, godId }) => ({ have: Math.min(3, s.meta.godRuns[godId] ?? 0), need: 3 }),
  },
  { id: 'deepen_depth2', name: 'Depth 2 reached', text: 'Deepen a pact with this god to depth 2', rank: 3, event: 'deepen', check: ({ s, godId }) => (s.run.depths[godId] ?? 0) >= 2 },
  {
    id: 'gather_300', name: 'Gather 300', text: `Gather ${GATHER_GOAL} of this god’s favored resource in a single run`, rank: 4, event: 'gather',
    check: (ctx) => gatheredFavored(ctx) >= GATHER_GOAL,
    progress: (ctx) => ({ have: Math.min(GATHER_GOAL, gatheredFavored(ctx)), need: GATHER_GOAL }),
  },
];
