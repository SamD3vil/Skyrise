import { describe, it, expect } from 'vitest';
import { computeStat, describeStat } from '../src/core/modifiers.js';
import { createInitialState } from '../src/core/state.js';
import { stat } from '../src/core/game.js';

const src = (name) => ({ type: 'upgrade', id: name, name });

describe('modifier pipeline', () => {
  it('returns the base value with no modifiers', () => {
    expect(computeStat(5, [], 'x').value).toBe(5);
  });
  it('is base × multipliers + bonuses', () => {
    const mods = [
      { stat: 'x', kind: 'mult', value: 2, source: src('a') },
      { stat: 'x', kind: 'mult', value: 1.5, source: src('b') },
      { stat: 'x', kind: 'add', value: 3, source: src('c') },
    ];
    const r = computeStat(10, mods, 'x');
    expect(r.multiplier).toBe(3);
    expect(r.bonus).toBe(3);
    expect(r.value).toBe(33); // 10 × 3 + 3: bonuses are not multiplied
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
    expect(stat(s, 'boneClick').value).toBe(1 * 1.5 + 2);
  });
});
