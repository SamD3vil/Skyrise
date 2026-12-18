// @ts-check
import { TICK_MS, MAX_DELTA_MS, MAX_TICKS_PER_FRAME } from './constants.js';

/** Delta accumulator: turns real frame time into a whole number of fixed ticks. */
export class TickAccumulator {
  constructor() {
    this.acc = 0;
  }
  /**
   * @param {number} deltaMs real ms since the last frame
   * @param {number} speed game-time multiplier (debug)
   * @returns {number} ticks to run now
   */
  advance(deltaMs, speed = 1) {
    this.acc += Math.min(Math.max(deltaMs, 0), MAX_DELTA_MS) * speed;
    const ticks = Math.min(Math.floor(this.acc / TICK_MS), MAX_TICKS_PER_FRAME);
    this.acc -= ticks * TICK_MS;
    if (ticks === MAX_TICKS_PER_FRAME) this.acc = 0;
    return ticks;
  }
  reset() {
    this.acc = 0;
  }
}

/**
 * requestAnimationFrame loop driving fixed game ticks.
 * @param {{ tick: () => void, render: () => void, isPaused: () => boolean, getSpeed: () => number }} hooks
 */
export function startLoop(hooks) {
  const acc = new TickAccumulator();
  let last = performance.now();
  /** @param {number} now */
  function frame(now) {
    const delta = now - last;
    last = now;
    if (hooks.isPaused()) {
      acc.reset(); // paused game time never accumulates
    } else {
      const n = acc.advance(delta, hooks.getSpeed());
      for (let i = 0; i < n; i++) hooks.tick();
    }
    hooks.render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
