// @ts-check
import { nextFloat } from './rng.js';

/**
 * Normalise hit/crit chances so they never exceed 100% together.
 * @param {number} hit @param {number} crit
 */
export function shimmerOdds(hit, crit) {
  crit = Math.min(Math.max(crit, 0), 1);
  hit = Math.min(Math.max(hit, 0), 1 - crit);
  return { nothing: Math.max(0, 1 - hit - crit), hit, crit };
}

/**
 * One gamble roll (the Bone cost is paid by the caller).
 * @param {import('./rng.js').RngState} rng
 * @param {{ hit: number, crit: number }} odds
 * @param {number} critAmount
 * @returns {{ kind: 'nothing' | 'hit' | 'crit', amount: number }}
 */
export function rollShimmer(rng, odds, critAmount) {
  const x = nextFloat(rng);
  if (x < odds.crit) return { kind: 'crit', amount: critAmount };
  if (x < odds.crit + odds.hit) return { kind: 'hit', amount: 1 };
  return { kind: 'nothing', amount: 0 };
}

/** Expected Shimmers per Bone spent. */
export function expectedShimmers(hit, crit, critAmount) {
  const o = shimmerOdds(hit, crit);
  return o.hit + o.crit * critAmount;
}
