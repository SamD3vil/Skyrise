// @ts-check
// Input guard for modal/choice screens: ignore input for a short time after a
// screen opens, so a stray click from rapid gathering can't pick a card or skip a line.

/** How long (ms of real time) a freshly opened screen ignores input. Tune here. */
export const MODAL_INPUT_DELAY_MS = 700;

/**
 * Identifies the screen currently shown, or null for none. A new key means a new
 * screen (including the next dialogue line, or a different screen replacing this one).
 * @param {import('../core/state.js').Run} run
 * @returns {string | null}
 */
export function screenKey(run) {
  if (run.dialogue) return `vn:${run.dialogue.id}:${run.dialogue.line}`;
  if (run.pactOffer) return `pact:${run.pactOffersMade}:${run.pactOffer.join(',')}`;
  if (run.offer) return `offer:${run.offer.join(',')}`;
  if (run.abilityState.glimpse?.open) return `glimpse:${run.abilityState.glimpse.count}`;
  if (run.ended) return 'over';
  return null;
}

/**
 * @param {number} [delayMs]
 * @param {() => number} [now] real-time clock (UI only; game time is tick-driven)
 */
export function createInputGuard(delayMs = MODAL_INPUT_DELAY_MS, now = () => performance.now()) {
  /** @type {string | null} */ let key = null;
  let openedAt = 0;
  return {
    /** Tell the guard which screen is showing; restarts the delay when it changes. @param {string | null} k */
    sync(k) {
      if (k !== key) { key = k; openedAt = now(); }
    },
    /** True when a screen is open and its delay has passed, so input may register. */
    ready() {
      return key !== null && now() - openedAt >= delayMs;
    },
  };
}
