import { describe, it, expect } from 'vitest';
import { xpToNext, applyXp } from '../src/core/xp.js';
import { XP_CURVE } from '../src/data/xp.js';

describe('XP curve', () => {
  it('is round(base × growth^(L-1)) with the data constants', () => {
    for (const l of [1, 2, 5, 10, 20]) expect(xpToNext(l)).toBe(Math.round(XP_CURVE.base * Math.pow(XP_CURVE.growth, l - 1)));
    expect(xpToNext(1)).toBe(XP_CURVE.base);
  });
  it('pins the current tuned values (base 65, growth 1.45)', () => {
    expect(XP_CURVE).toEqual({ base: 65, growth: 1.45 });
    expect([1, 2, 3, 4, 5, 6, 7, 10].map(xpToNext)).toEqual([65, 94, 137, 198, 287, 417, 604, 1842]);
  });
  it('the original proposal (base 40, growth 1.5) matches the doc table', () => {
    const saved = { ...XP_CURVE };
    Object.assign(XP_CURVE, { base: 40, growth: 1.5 });
    expect([1, 3, 5, 7, 10].map(xpToNext)).toEqual([40, 90, 203, 456, 1538]);
    Object.assign(XP_CURVE, saved);
  });
  it('is strictly increasing', () => {
    for (let l = 1; l < 40; l++) expect(xpToNext(l + 1)).toBeGreaterThan(xpToNext(l));
  });
  it('levels up and carries overflow', () => {
    const p = { xp: 0, level: 1 };
    const l1 = xpToNext(1), l2 = xpToNext(2), l3 = xpToNext(3);
    expect(applyXp(p, l1 - 1)).toBe(0);
    expect(applyXp(p, 1)).toBe(1);
    expect(p).toEqual({ xp: 0, level: 2 });
    expect(applyXp(p, l2 + l3 + 5)).toBe(2);
    expect(p).toEqual({ xp: 5, level: 4 });
  });
});
