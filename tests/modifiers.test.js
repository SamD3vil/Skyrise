import { describe, it, expect } from 'vitest';
import { computeStat, describeStat } from '../src/core/modifiers.js';
import { createInitialState } from '../src/core/state.js';
import { stat } from '../src/core/game.js';

const src = (name) => ({ type: 'upgrade', id: name, name });

describe('modifier pipeline', () => {
  it('returns the base value with no modifiers', () => {
    expect(computeStat(5, [], 'x').value).toBe(5);
  });
  it('is (base + adds) × multipliers', () => {
    const mods = [
      { stat: 'x', kind: 'mult', value: 2, source: src('a') },
      { stat: 'x', kind: 'mult', value: 1.5, source: src('b') },
      { stat: 'x', kind: 'add', value: 3, source: src('c') },
    ];
    const r = computeStat(10, mods, 'x');
    expect(r.multiplier).toBe(3);
    expect(r.bonus).toBe(3);
    expect(r.value).toBe(39); // (10 + 3) × 3: a mult scales the adds too
  });
  it('a ×N card multiplies the adds: base 1, Sleight of Hand ×1.5 with Nimble Fingers +1 is 3, not 2.5', () => {
    const mods = [
      { stat: 'x', kind: 'add', value: 1, source: src('Nimble Fingers') },
      { stat: 'x', kind: 'mult', value: 1.5, source: src('Sleight of Hand') },
    ];
    expect(computeStat(1, mods, 'x').value).toBe(3);
    // Order of the modifiers does not matter.
    expect(computeStat(1, [...mods].reverse(), 'x').value).toBe(3);
  });
  it('the mult floor (×0.05) and mults below 1 still apply to the whole sum', () => {
    const mods = [
      { stat: 'x', kind: 'add', value: 4, source: src('a') },
      { stat: 'x', kind: 'mult', value: 0.25, source: src('b') },
    ];
    expect(computeStat(6, mods, 'x').value).toBe(2.5); // (6 + 4) × 0.25
  });
  it('ignores modifiers for other stats and tracks sources', () => {
    const mods = [
      { stat: 'x', kind: 'add', value: 1, source: src('a') },
      { stat: 'y', kind: 'add', value: 9, source: src('b') },
    ];
    const r = computeStat(0, mods, 'x');
    expect(r.value).toBe(1);
    expect(r.breakdown.map((m) => m.source.name)).toEqual(['a']);
    expect(describeStat(r)).toContain('a');
  });
  it('stacks upgrades from game state', () => {
    const s = createInitialState(1);
    expect(stat(s, 'boneClick').value).toBe(1);
    s.run.upgrades = { nimble_fingers: [2], sleight_of_hand: [1] };
    expect(stat(s, 'boneClick').value).toBe((1 + 2) * 1.5); // (base 1 + 2 Nimble Fingers) × Sleight of Hand ×1.5
  });
});
