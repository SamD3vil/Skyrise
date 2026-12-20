// @ts-check
/**
 * Pact Depth rules (§3 "Pact Depth"). Depth is in-run; Devotion Rank is permanent (data/devotion.js).
 * Each god's `depths[i].requires` (data/gods.js) is the list of requirements to deepen TO depth i+1,
 * built from the constructors below. To add a requirement type, add a constructor here and a case in
 * `checkRequirement` (core/pacts.js). Placeholder numbers (🟡).
 * @typedef {{ type: 'resource', amount: number } | { type: 'devotion', rank: number } | { type: 'level', level: number } | { type: 'capacity' }} Requirement
 */
export const MAX_PACT_DEPTH = 3;
/** Pay this much of the god's favored resource. @param {number} amount @returns {Requirement} */
export const costReq = (amount) => ({ type: 'resource', amount });
/** The god's Devotion Rank must be at least this. @param {number} rank @returns {Requirement} */
export const devotionReq = (rank) => ({ type: 'devotion', rank });
/** The run must have reached this level. @param {number} level @returns {Requirement} */
export const levelReq = (level) => ({ type: 'level', level });
/** 1 Pact Capacity (§3): every deepening uses one. @returns {Requirement} */
export const capacityReq = () => ({ type: 'capacity' });
