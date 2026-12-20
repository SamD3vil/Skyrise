// @ts-check
// Souls (GAME_CONCEPT §4): run game-minutes ÷ 5, rounded down. Game time only, so
// pauses (dialogue, choice screens) never count. Pure helpers, no DOM.
import { TICK_RATE } from './constants.js';

/** Game seconds of run time per Soul. */
export const SOUL_SECONDS = 5 * 60;

/** Souls earned if the run ended at this tick. @param {number} tick */
export function soulsAtTick(tick) {
  return Math.floor(tick / TICK_RATE / SOUL_SECONDS);
}

/**
 * Live Soul projection.
 * `nextAtSeconds` is the run time (elapsed game seconds) at which the next Soul is
 * earned, or null if the timer ends first. @param {number} tick @param {number} durationTicks
 */
export function soulProjection(tick, durationTicks) {
  const now = soulsAtTick(tick);
  const atEnd = soulsAtTick(Math.max(tick, durationTicks));
  const nextAtSeconds = (now + 1) * SOUL_SECONDS;
  return {
    now,
    atEnd,
    nextAtSeconds: nextAtSeconds <= durationTicks / TICK_RATE ? nextAtSeconds : null,
    secondsUntilNext: Math.max(0, nextAtSeconds - tick / TICK_RATE),
  };
}

// ---- The Souls tree (§4): buying nodes with Souls between runs ----
import { SOUL_NODES } from '../data/souls.js';

/** @typedef {import('./state.js').GameState} GameState */

/** @param {string} id */
export const soulNode = (id) => SOUL_NODES.find((n) => n.id === id);

/** @param {GameState} s @param {string} id */
export const hasSoulNode = (s, id) => s.meta.soulNodes.includes(id);

/**
 * 'bought', 'available' (prerequisites met; may still be unaffordable), or 'locked' (a prerequisite is missing).
 * @param {GameState} s @param {string} id @returns {'bought' | 'available' | 'locked'}
 */
export function soulNodeState(s, id) {
  if (hasSoulNode(s, id)) return 'bought';
  const n = soulNode(id);
  return n && n.requires.every((r) => hasSoulNode(s, r)) ? 'available' : 'locked';
}

/** @param {GameState} s @param {string} id */
export const canBuySoulNode = (s, id) => soulNodeState(s, id) === 'available' && s.meta.souls >= (soulNode(id)?.cost ?? Infinity);

/** Spend Souls on a node. Returns false (and changes nothing) if it can't be bought. @param {GameState} s @param {string} id */
export function buySoulNode(s, id) {
  if (!canBuySoulNode(s, id)) return false;
  s.meta.souls -= /** @type {NonNullable<ReturnType<typeof soulNode>>} */ (soulNode(id)).cost;
  s.meta.soulNodes.push(id);
  return true;
}

/** Sum of an effect field over bought nodes. @param {GameState} s @param {'pactCapacity'} field */
export function soulBonus(s, field) {
  return SOUL_NODES.filter((n) => hasSoulNode(s, n.id)).reduce((t, n) => t + (n.effect[field] ?? 0), 0);
}

/** Gods unlocked by bought nodes. @param {GameState} s */
export function soulUnlockedGods(s) {
  return SOUL_NODES.filter((n) => hasSoulNode(s, n.id)).flatMap((n) => n.effect.unlockGods ?? []);
}
