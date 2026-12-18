// @ts-check
// Pact ranks and Devotion. Pure functions over the state; no DOM.
import { GODS } from '../data/gods.js';
import { RESOURCES } from '../data/resources.js';
import { MILESTONES } from '../data/devotion.js';
import { MAX_PACT_RANK, DEEPEN_COSTS, RANK_REQUIREMENTS } from '../data/pacts.js';

/** @typedef {import('./state.js').GameState} GameState */

/** Devotion rank = milestones earned with this god. @param {GameState} s @param {string} godId */
export function devotionRank(s, godId) {
  return (s.meta.devotion[godId] ?? []).length;
}

/** Milestones still missing before `rank` can be bought. @param {GameState} s @param {string} godId @param {number} rank */
export function missingMilestones(s, godId, rank) {
  const have = s.meta.devotion[godId] ?? [];
  return (RANK_REQUIREMENTS[rank] ?? []).filter((id) => !have.includes(id));
}

/** Highest pact rank unlocked: each rank needs all its milestones, and the ranks below it. @param {GameState} s @param {string} godId */
export function maxPactRank(s, godId) {
  let rank = 1;
  while (rank < MAX_PACT_RANK && missingMilestones(s, godId, rank + 1).length === 0) rank++;
  return rank;
}

/** @param {GameState} s @param {string} godId */
export const pactRank = (s, godId) => s.run.ranks[godId] ?? 0;

/**
 * Everything the Manage screen needs about deepening. `reasons` lists every blocker
 * (empty = can deepen). @param {GameState} s @param {string} godId
 */
export function deepenStatus(s, godId) {
  const god = GODS.find((g) => g.id === godId);
  const rank = pactRank(s, godId);
  const resource = RESOURCES.find((r) => r.id === god?.favoredResource);
  const nextRank = rank + 1;
  const atMax = rank >= MAX_PACT_RANK;
  const cost = atMax ? 0 : DEEPEN_COSTS[/** @type {2 | 3} */ (nextRank)];
  const have = resource ? s.run.resources[resource.id] : 0;
  /** @type {string[]} */ const reasons = [];
  if (rank === 0) reasons.push('No pact with this god');
  else if (atMax) reasons.push('Max rank');
  else {
    if (!resource?.gatherable) reasons.push('Resource not available yet');
    if (rank >= maxPactRank(s, godId)) reasons.push(`Requires: ${missingMilestones(s, godId, nextRank).map((id) => MILESTONES.find((m) => m.id === id)?.name ?? id).join(', ')}`);
    if (resource?.gatherable && have < cost) reasons.push('Not enough resource');
  }
  return { rank, nextRank, cost, resource: resource?.id ?? '', have, maxRank: maxPactRank(s, godId), reasons, canDeepen: reasons.length === 0 };
}

/** Pay the favored resource (never XP) and raise the rank. @param {GameState} s @param {string} godId @returns {boolean} */
export function deepenPact(s, godId) {
  const st = deepenStatus(s, godId);
  if (!st.canDeepen) return false;
  s.run.resources[st.resource] -= st.cost;
  s.run.ranks[godId] = st.nextRank;
  awardMilestones(s, 'deepen', [godId]);
  return true;
}

/**
 * Award the milestones triggered by `event`. A 'run_end' also counts the finished run for each
 * god. Newly earned ones are returned and recorded in `run.newMilestones` (shown in the UI).
 * @param {GameState} s @param {'pact' | 'run_end' | 'deepen'} event @param {string[]} [godIds] default: this run's pacts
 * @returns {{ god: string, id: string }[]}
 */
export function awardMilestones(s, event, godIds = s.run.pacts) {
  /** @type {{ god: string, id: string }[]} */ const earned = [];
  for (const god of godIds) {
    if (event === 'run_end') s.meta.godRuns[god] = (s.meta.godRuns[god] ?? 0) + 1;
    const have = (s.meta.devotion[god] ??= []);
    for (const m of MILESTONES) {
      if (m.event === event && !have.includes(m.id) && m.check({ s, godId: god })) {
        have.push(m.id);
        earned.push({ god, id: m.id });
      }
    }
  }
  s.run.newMilestones.push(...earned);
  return earned;
}
