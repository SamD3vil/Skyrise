// @ts-check
// XP curve from GAME_CONCEPT §2e: xpToNext(L) = round(base × growth^(L−1)), values in data/xp.js.
import { XP_CURVE } from '../data/xp.js';

/** @param {number} level */
export function xpToNext(level) {
  return Math.round(XP_CURVE.base * Math.pow(XP_CURVE.growth, level - 1));
}

/**
 * Add XP, carrying overflow across level-ups. Mutates `progress`.
 * @param {{ xp: number, level: number }} progress
 * @param {number} amount
 * @returns {number} levels gained
 */
export function applyXp(progress, amount) {
  progress.xp += amount;
  let gained = 0;
  while (progress.xp >= xpToNext(progress.level)) {
    progress.xp -= xpToNext(progress.level);
    progress.level++;
    gained++;
  }
  return gained;
}
