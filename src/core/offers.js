// @ts-check
import { nextInt, pickWeighted } from './rng.js';
import { stackLimit } from '../data/upgrades.js';

/**
 * Pick up to `count` distinct gods at random. @param {import('./rng.js').RngState} rng @param {string[]} ids @param {number} [count]
 */
export function rollGodOffer(rng, ids, count = 3) {
  const left = [...ids];
  const out = [];
  while (out.length < count && left.length) out.push(left.splice(nextInt(rng, left.length), 1)[0]);
  return out;
}

/**
 * Roll `count` distinct upgrade cards. Each card rolls its rarity first (by weight, per card, §4),
 * then draws a random eligible upgrade of that rarity: under its stack limit and not already in this
 * offer. If none is eligible, the card falls back one tier at a time, down to Mortal.
 * @param {import('./rng.js').RngState} rng
 * @param {{ id: string, rarity: string, max?: number }[]} pool upgrades already filtered by god/pact
 * @param {Record<string, number>} owned upgrade id → stacks owned
 * @param {{ id: string, weight: number }[]} rarities rarities allowed this run, lowest tier first
 * @param {number} [count]
 * @returns {string[]} upgrade ids
 */
export function rollOffer(rng, pool, owned, rarities, count = 3) {
  /** @type {string[]} */ const picks = [];
  for (let i = 0; i < count; i++) {
    const rolled = pickWeighted(rng, rarities, (r) => r.weight);
    for (let tier = rarities.indexOf(rolled); tier >= 0; tier--) {
      const options = pool.filter((u) => u.rarity === rarities[tier].id && !picks.includes(u.id) && (owned[u.id] ?? 0) < stackLimit(u));
      if (options.length) {
        picks.push(options[nextInt(rng, options.length)].id);
        break;
      }
    }
  }
  return picks;
}
