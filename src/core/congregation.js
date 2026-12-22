// @ts-check
// Congregation shop rules: costs, buying, requirements and the half-cost reveal.
// Pure functions over the state; automation itself lives in game.js (it needs the stat pipeline).
import { FOLLOWERS, RITES } from '../data/congregation.js';

/** @typedef {import('./state.js').GameState} GameState */

/** @param {string} id */
export const followerDef = (id) => /** @type {import('../data/congregation.js').FollowerDef} */ (FOLLOWERS.find((f) => f.id === id));
/** @param {string} id */
export const riteDef = (id) => /** @type {import('../data/congregation.js').RiteDef} */ (RITES.find((r) => r.id === id));

/**
 * Cost of the next follower when `owned` are already bought. `mult` is the follower's cost stat
 * (game.followerCostMult, e.g. Haggle's ×0.8); the epsilon keeps float noise from adding 1.
 * @param {import('../data/congregation.js').FollowerDef} def @param {number} owned @param {number} [mult]
 */
export function unitCost(def, owned, mult = 1) {
  return Math.max(1, Math.ceil(def.baseCost * Math.pow(def.growth, owned) * mult - 1e-9));
}

/** Total cost of buying `n` more. @param {import('../data/congregation.js').FollowerDef} def @param {number} owned @param {number} n @param {number} [mult] */
export function bulkCost(def, owned, n, mult = 1) {
  let total = 0;
  for (let i = 0; i < n; i++) total += unitCost(def, owned + i, mult);
  return total;
}

/** How many more can be bought with `have` of the resource. @param {import('../data/congregation.js').FollowerDef} def @param {number} owned @param {number} have @param {number} [mult] */
export function maxAffordable(def, owned, have, mult = 1) {
  let n = 0;
  let spent = 0;
  for (;;) {
    const c = unitCost(def, owned + n, mult);
    if (spent + c > have) return n;
    spent += c;
    n++;
  }
}

/** @param {GameState} s @param {string} id */
export const followerCount = (s, id) => s.run.followers[id] ?? 0;

/**
 * Buy followers. `qty` is a number (1, 10) or 'max'. Buying x10 with less than 10 affordable buys
 * nothing, so a click never does something unexpected. Returns how many were bought. `mult` is the
 * follower's cost stat (game.buyFollower passes it).
 * @param {GameState} s @param {string} id @param {number | 'max'} qty @param {number} [mult]
 */
export function buyFollower(s, id, qty, mult = 1) {
  const def = followerDef(id);
  if (!def) return 0;
  const owned = followerCount(s, id);
  const have = s.run.resources[def.resource];
  const n = qty === 'max' ? maxAffordable(def, owned, have, mult) : qty;
  if (n < 1 || bulkCost(def, owned, n, mult) > have) return 0;
  s.run.resources[def.resource] -= bulkCost(def, owned, n, mult);
  s.run.followers[id] = owned + n;
  return n;
}

/**
 * @param {GameState} s @param {string} id
 * @returns {{ owned: boolean, requirementMet: boolean, canAfford: boolean, canBuy: boolean }}
 */
export function riteStatus(s, id) {
  const def = riteDef(id);
  const owned = !!s.run.rites[id];
  const requirementMet = !def.requires || followerCount(s, def.requires.follower) >= def.requires.count;
  const canAfford = s.run.resources[def.resource] >= def.cost;
  return { owned, requirementMet, canAfford, canBuy: !owned && requirementMet && canAfford };
}

/** One-time purchase per run. @param {GameState} s @param {string} id @returns {boolean} */
export function buyRite(s, id) {
  if (!riteStatus(s, id).canBuy) return false;
  s.run.resources[riteDef(id).resource] -= riteDef(id).cost;
  s.run.rites[id] = true;
  return true;
}

/**
 * A pact opens its resource's automation at once (§2c.1): the followers that cost that resource are shown
 * now, whatever the half-cost rule says. Bone's Digger is not tied to a pact, so it is not touched here.
 * @param {GameState} s @param {string} resource
 */
export function revealAutomation(s, resource) {
  if (resource === 'bone') return;
  for (const f of FOLLOWERS) if (f.resource === resource) s.run.revealed[f.id] = true;
}

/** Shop reveal rule (§2c.10): an entry appears once you have half its cost, and stays. @param {GameState} s @param {(id: string) => number} [costMult] */
export function revealEntries(s, costMult = () => 1) {
  const r = s.run;
  for (const f of FOLLOWERS) {
    if (!r.revealed[f.id] && r.resources[f.resource] >= unitCost(f, followerCount(s, f.id), costMult(f.id)) / 2) r.revealed[f.id] = true;
  }
  for (const rite of RITES) {
    if (!r.revealed[rite.id] && r.resources[rite.resource] >= rite.cost / 2) r.revealed[rite.id] = true;
  }
}
