// @ts-check
// Seedable PRNG (mulberry32). The generator state lives in a plain object
// ({ s }) so it is saved with the game: reloading cannot reroll a gamble.

/** @typedef {{ s: number }} RngState */

/** @param {number} seed @returns {RngState} */
export function makeRng(seed) {
  return { s: seed >>> 0 };
}

/** Next float in [0, 1). Mutates `rng`. @param {RngState} rng */
export function nextFloat(rng) {
  rng.s = (rng.s + 0x6d2b79f5) >>> 0;
  let t = rng.s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Random integer in [0, n). @param {RngState} rng @param {number} n */
export function nextInt(rng, n) {
  return Math.floor(nextFloat(rng) * n);
}

/**
 * Weighted pick. @template T
 * @param {RngState} rng @param {T[]} items @param {(item: T) => number} weightOf
 * @returns {T}
 */
export function pickWeighted(rng, items, weightOf) {
  const total = items.reduce((sum, it) => sum + weightOf(it), 0);
  let x = nextFloat(rng) * total;
  for (const it of items) {
    x -= weightOf(it);
    if (x < 0) return it;
  }
  return items[items.length - 1];
}
