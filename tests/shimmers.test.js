import { describe, it, expect } from 'vitest';
import { makeRng, nextFloat } from '../src/core/rng.js';
import { shimmerOdds, rollShimmer, expectedShimmers } from '../src/core/shimmers.js';
import { createInitialState } from '../src/core/state.js';
import { gamble } from '../src/core/game.js';

describe('Shimmers gamble', () => {
  it('base odds are 50 / 45 / 5 with 0.55 Shimmers per Bone', () => {
    const o = shimmerOdds(0.45, 0.05);
    expect(o.nothing).toBeCloseTo(0.5);
    expect(expectedShimmers(0.45, 0.05, 2)).toBeCloseTo(0.55);
  });
  it('never lets hit + crit exceed 100%', () => {
    const o = shimmerOdds(0.9, 0.3);
    expect(o.hit + o.crit + o.nothing).toBeCloseTo(1);
    expect(o.nothing).toBeGreaterThanOrEqual(0);
  });
  it('clamps extreme inputs so rolls always stay valid (hit + crit never above 100%)', () => {
    for (const [hit, crit] of [[0.9, 0.3], [1.5, 0.5], [0.5, 2], [-1, 0.2], [0.7, -0.4]]) {
      const o = shimmerOdds(hit, crit);
      expect(o.hit).toBeGreaterThanOrEqual(0);
      expect(o.crit).toBeGreaterThanOrEqual(0);
      expect(o.nothing).toBeGreaterThanOrEqual(0);
      expect(o.hit + o.crit).toBeLessThanOrEqual(1 + 1e-12);
      expect(o.hit + o.crit + o.nothing).toBeCloseTo(1);
    }
    // 90% hit + 30% crit: crit wins its 30%, hit gets the remaining 70%, nothing never happens
    const o = shimmerOdds(0.9, 0.3);
    expect(o.crit).toBeCloseTo(0.3);
    expect(o.hit).toBeCloseTo(0.7);
    expect(o.nothing).toBeCloseTo(0);
    const rng = makeRng(3);
    for (let i = 0; i < 2000; i++) expect(rollShimmer(rng, shimmerOdds(0.9, 0.3), 2).kind).not.toBe('nothing'); // nothing is ~1e-17 at most
  });
  it('rolls match the odds over many samples', () => {
    const rng = makeRng(42);
    const odds = shimmerOdds(0.45, 0.05);
    const counts = { nothing: 0, hit: 0, crit: 0 };
    const n = 100000;
    for (let i = 0; i < n; i++) counts[rollShimmer(rng, odds, 2).kind]++;
    expect(counts.nothing / n).toBeCloseTo(0.5, 1);
    expect(counts.hit / n).toBeCloseTo(0.45, 1);
    expect(counts.crit / n).toBeCloseTo(0.05, 1);
  });
  it('crit gives the crit amount', () => {
    expect(rollShimmer({ s: 0 }, { hit: 0, crit: 1 }, 3)).toEqual({ kind: 'crit', amount: 3 });
  });
  it('gamble consumes exactly 1 Bone and needs one', () => {
    const s = createInitialState(7);
    expect(gamble(s)).toBeNull();
    s.run.pacts = ['sekmeth']; // Shimmers open with Sekmeth's pact
    s.run.resources.bone = 3;
    gamble(s);
    expect(s.run.resources.bone).toBe(2);
  });
  it('is seeded: same seed, same sequence', () => {
    const a = makeRng(5), b = makeRng(5);
    expect([nextFloat(a), nextFloat(a)]).toEqual([nextFloat(b), nextFloat(b)]);
  });
});
