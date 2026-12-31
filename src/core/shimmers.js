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
 * Jackpot (Sekmeth): the Super Crit takes its chance out of the crit chance, so the outcomes still sum to
 * 100%. Miss and Hit are unchanged; Crit shrinks by `chance`. Returns the real odds of each outcome.
 * @param {{ hit: number, crit: number }} odds @param {number} chance @returns {{ nothing: number, hit: number, crit: number, superCrit: number }}
 */
export function jackpotSplit(odds, chance) {
  const superCrit = Math.max(0, chance);
  const crit = Math.max(0, odds.crit - superCrit);
  const hit = odds.hit;
  return { nothing: Math.max(0, 1 - hit - crit - superCrit), hit, crit, superCrit };
}

/**
 * One gamble roll (the Bone cost is paid by the caller). One draw: the Super Crit range comes first,
 * then Crit, Hit and Miss. `superCrit` (default 0) is the Super Crit's share, `superAmount` its return.
 * @param {import('./rng.js').RngState} rng
 * @param {{ hit: number, crit: number, superCrit?: number }} odds
 * @param {number} critAmount
 * @param {number} [superAmount]
 * @returns {{ kind: 'nothing' | 'hit' | 'crit', amount: number, superCrit?: boolean }}
 */
export function rollShimmer(rng, odds, critAmount, superAmount = 0) {
  const x = nextFloat(rng);
  const sc = odds.superCrit ?? 0;
  if (x < sc) return { kind: 'crit', amount: superAmount, superCrit: true };
  const y = x - sc;
  if (y < odds.crit) return { kind: 'crit', amount: critAmount };
  if (y < odds.crit + odds.hit) return { kind: 'hit', amount: 1 };
  return { kind: 'nothing', amount: 0 };
}

/** Expected Shimmers per Bone spent. */
export function expectedShimmers(hit, crit, critAmount) {
  const o = shimmerOdds(hit, crit);
  return o.hit + o.crit * critAmount;
}
