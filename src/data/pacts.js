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

/**
 * Pact Depth content shape (§3 "Pact Depth"). A god's `depths[i]` (data/gods.js) is what depth i+1 grants:
 *  - `stats`: stat lines. A line is identified by stat + kind. A line that appears at several depths
 *    UPGRADES IN PLACE: the highest reached depth's value replaces the one below (never stacks).
 *    A depth may add new lines. Each line goes through the modifier pipeline, labeled "God, depth N".
 *  - `abilities`: cumulative. A depth may restate an ability id with new `params` to improve it (the
 *    highest reached restatement wins). The behavior lives in core/abilities.js as hooks registered under
 *    the same id; the data holds only name, text and numbers (`params`).
 *  - `requires`: what deepening TO this depth needs (depths 2+).
 * Depth 1 is the baseline: no stat line on the god's own exclusive resource, only an ability or an effect
 * reaching outside it (Bone, XP, offers, the timer). Own-resource stat lines start at depth 2.
 * @typedef {{ stat: string, kind: 'add' | 'mult', value: number }} StatLine
 * `text` is the full description (Gods tab). `summary` is the one-line version for pick cards and tooltips.
 * @typedef {{ id: string, name: string, text: string, summary: string, params?: Record<string, number> }} AbilityDef
 * @typedef {{ stats: StatLine[], abilities: AbilityDef[], requires?: Requirement[] }} DepthDef
 */
/** A stat line adding `value`. @param {string} stat @param {number} value @returns {StatLine} */
export const addLine = (stat, value) => ({ stat, kind: 'add', value });
/** A stat line multiplying by `value`. @param {string} stat @param {number} value @returns {StatLine} */
export const multLine = (stat, value) => ({ stat, kind: 'mult', value });
