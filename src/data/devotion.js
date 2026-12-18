// @ts-check
/**
 * Devotion milestones: one-time achievements per god (§4), kept permanently.
 * A milestone is checked when its `event` happens for a god: 'pact' (a pact is made),
 * 'run_end' (a run with that pact ends, by timer or early), 'deepen' (a pact is deepened).
 * Which rank each milestone unlocks is in `RANK_REQUIREMENTS` (data/pacts.js).
 * `progress` is optional and only used to show "n / need" in the UI.
 * @typedef {{ s: import('../core/state.js').GameState, godId: string }} MilestoneCtx
 * @typedef {{ id: string, name: string, text: string, event: 'pact' | 'run_end' | 'deepen', check: (ctx: MilestoneCtx) => boolean, progress?: (ctx: MilestoneCtx) => { have: number, need: number } }} MilestoneDef
 */

/** @type {MilestoneDef[]} */
export const MILESTONES = [
  { id: 'first_pact', name: 'First pact', text: 'Make a pact with this god', event: 'pact', check: () => true },
  { id: 'complete_run', name: 'Complete a run', text: 'End a run with this god’s pact', event: 'run_end', check: () => true },
  { id: 'deepen_rank2', name: 'Deepen the pact', text: 'Deepen a pact with this god to rank 2', event: 'deepen', check: ({ s, godId }) => (s.run.ranks[godId] ?? 0) >= 2 },
  {
    id: 'complete_3_runs', name: 'Complete 3 runs', text: 'End 3 runs with this god’s pact', event: 'run_end',
    check: ({ s, godId }) => (s.meta.godRuns[godId] ?? 0) >= 3,
    progress: ({ s, godId }) => ({ have: Math.min(3, s.meta.godRuns[godId] ?? 0), need: 3 }),
  },
];
