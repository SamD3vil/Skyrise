// @ts-check
// Pact abilities (§3 Pact Depth): data plus a hook. The data (name, text, params) sits in a god's
// `depths[i].abilities` (data/pacts.js); the behavior is registered here under the same id. No DOM.
//
// A hook is a moment in the game. When it happens, the game calls `runHook(s, hook, ctx)`, which
// calls the handler of every ability the run's pacts currently grant (abilities are cumulative; an
// improved version replaces the older one, see depthSheetAt). `ctx` is a plain object the game builds
// for that moment: handlers read it and MUTATE it to change what happens (e.g. the odds of a gamble).
//
// Hooks (where each one fires, and what its ctx holds):
//   onTick          every unpaused game tick, after automation.            ctx: { gain(resourceId, amount) }
//   onModifiers     whenever the active modifiers are collected (stat()).  ctx: { mods: Modifier[] }, push to it.
//                   Must be cheap and must not change the state: it runs on every stat read.
//   onGambleRoll    before a Shimmers gamble rolls.                         ctx: { odds: { nothing, hit, crit }, jackpot: null | { chance, mult } }
//   onGamble        after a gamble rolled and paid.                         ctx: { result: { kind, amount } }
//   onLevelUpOffer  when a level-up upgrade offer has been rolled.          ctx: { offer: string[] }
//   onStoke         when Stoke was used.                                    ctx: { flat: number }
//
// To add an ability: put it in a god's depth data, then `registerAbility(id, { onGamble(h, ctx) {...} })`.
// To add a hook: add it to HOOKS, document it above, and call `runHook` at that moment in core/game.js.
//
// Handler argument `h`: { s, godId, depth, ability, params, state }. `state` is this ability's own
// persistent scratch object (run.abilityState[id], saved with the run, reset each run): keep counters
// there, never in module variables. Randomness must use s.rng; time is ticks.
import { GODS } from '../data/gods.js';
import { depthSheetAt } from './pacts.js';

/** @typedef {import('./state.js').GameState} GameState */
/** @typedef {{ s: GameState, godId: string, depth: number, ability: import('./pacts.js').AbilityEntry, params: Record<string, number>, state: Record<string, any> }} HookArgs */
/** @typedef {(h: HookArgs, ctx: any) => void} Handler */

export const HOOKS = /** @type {const} */ (['onTick', 'onModifiers', 'onGambleRoll', 'onGamble', 'onLevelUpOffer', 'onStoke']);
/** @typedef {typeof HOOKS[number]} HookName */

/** ability id → its handlers. @type {Record<string, Partial<Record<HookName, Handler>>>} */
export const ABILITY_HOOKS = {};

/** Register the behavior of an ability. @param {string} id @param {Partial<Record<HookName, Handler>>} hooks */
export function registerAbility(id, hooks) {
  for (const k of Object.keys(hooks)) if (!HOOKS.includes(/** @type {HookName} */ (k))) throw new Error(`Unknown hook "${k}" for ability "${id}"`);
  ABILITY_HOOKS[id] = hooks;
}

/** The abilities this run's pacts grant right now, in pact order. @param {GameState} s */
export function activeAbilities(s) {
  return s.run.pacts.flatMap((godId) => {
    const depth = s.run.depths[godId] ?? 1;
    return depthSheetAt(GODS.find((g) => g.id === godId), depth).abilities.map((ability) => ({ godId, depth, ability }));
  });
}

/**
 * Fire a hook: every active ability that handles it gets `ctx` (and may change it). Returns `ctx`.
 * @template T @param {GameState} s @param {HookName} hook @param {T} ctx @returns {T}
 */
export function runHook(s, hook, ctx) {
  for (const { godId, depth, ability } of activeAbilities(s)) {
    const fn = ABILITY_HOOKS[ability.id]?.[hook];
    if (!fn) continue;
    const state = (s.run.abilityState[ability.id] ??= {});
    fn({ s, godId, depth, ability, params: ability.params ?? {}, state }, ctx);
  }
  return ctx;
}
