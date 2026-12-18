// @ts-check
/** Pact depth rules (GAME_CONCEPT §3 "Pact ranks"). Costs are in the god's favored resource. */
export const MAX_PACT_RANK = 3;
/** Cost to deepen a pact TO this rank (rank 1 is the free pact). */
export const DEEPEN_COSTS = { 2: 100, 3: 400 };
/**
 * Devotion milestones (ids from data/devotion.js) that must ALL be earned before a rank
 * can be bought. Placeholder for rank 3; the full milestone list is still open in the doc.
 * @type {Record<number, string[]>}
 */
export const RANK_REQUIREMENTS = {
  2: ['first_pact', 'complete_run'],
  3: ['deepen_rank2', 'complete_3_runs'],
};
