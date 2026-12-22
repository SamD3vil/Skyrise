// @ts-check
// Behavior of the gods' pact abilities (§3 "Vyzemir's depth bonuses"). The data (name, text, params per
// depth) is in data/gods.js; each handler is registered under the ability's id (core/abilities.js). No DOM.
import { TICK_RATE } from './constants.js';
import { registerAbility, activeAbilities } from './abilities.js';

/** @typedef {import('./state.js').GameState} GameState */

/** Vyzemir's Hoard params as they stand at his current depth, or null without the ability. @param {GameState} s */
function hoardParams(s) {
  return activeAbilities(s).find((a) => a.ability.id === 'hoard')?.ability.params ?? null;
}

/**
 * Hoard (Vyzemir): +`step` Bone per click for every `per` Bone held, up to +`cap`. Counts whole
 * steps only (24 Bone is +0%, 25 is +1%). Returns { bonus, cap }, both as fractions, or null.
 * @param {GameState} s @returns {{ bonus: number, cap: number, per: number, step: number } | null}
 */
export function hoardBonus(s) {
  const p = hoardParams(s);
  if (!p) return null;
  const bonus = Math.min(p.cap, Math.floor(s.run.resources.bone / p.per) * p.step);
  return { bonus, cap: p.cap, per: p.per, step: p.step };
}

registerAbility('hoard', {
  onModifiers: ({ s, godId }, ctx) => {
    const h = hoardBonus(s);
    if (h && h.bonus > 0) ctx.mods.push({ stat: 'boneClick', kind: 'mult', value: 1 + h.bonus, source: { type: 'pact', id: godId, name: 'Vyzemir, Hoard' } });
  },
});

registerAbility('haggle', {
  onModifiers: ({ godId, params }, ctx) => {
    ctx.mods.push({ stat: 'diggerCost', kind: 'mult', value: 1 - params.discount, source: { type: 'pact', id: godId, name: 'Vyzemir, Haggle' } });
  },
});

// Pity (Sekmeth): after `misses` misses in a row the next gamble is a guaranteed hit. The streak is
// saved in this ability's own run state, and a pity hit resets it like any other hit.
registerAbility('pity', {
  onGambleRoll: ({ state, params }, ctx) => {
    if ((state.misses ?? 0) >= params.misses) ctx.odds = { nothing: 0, hit: 1, crit: 0 };
  },
  onGamble: ({ state }, ctx) => { state.misses = ctx.result.kind === 'nothing' ? (state.misses ?? 0) + 1 : 0; },
});

// Wildfire (Garrak): while a Stoke burst is on, Digger output is multiplied. Reads the burst's end tick
// directly (game.js imports this file, so it cannot import stokeActive).
registerAbility('wildfire', {
  onModifiers: ({ s, godId, params }, ctx) => {
    if (s.run.tick < s.run.stoke.until) ctx.mods.push({ stat: 'diggerOutput', kind: 'mult', value: params.mult, source: { type: 'pact', id: godId, name: 'Garrak Ogul, Wildfire' } });
  },
});

// Tithe: interest on the held Bone, paid every tick (rate is per second).
registerAbility('tithe', {
  onTick: ({ s, params }, ctx) => ctx.gain('bone', (s.run.resources.bone * params.rate) / TICK_RATE),
});
