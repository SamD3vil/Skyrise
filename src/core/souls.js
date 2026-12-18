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
