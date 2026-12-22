import { describe, it, expect } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { stat, tick, clickBone, buyFollower, followerCostMult, hoardBonus, activeModifiers } from '../src/core/game.js';
import { unitCost, bulkCost, maxAffordable } from '../src/core/congregation.js';
import { FOLLOWERS } from '../src/data/congregation.js';
import { GODS } from '../src/data/gods.js';
import { depthSheetAt } from '../src/core/pacts.js';
import { TICK_RATE } from '../src/core/constants.js';

const digger = FOLLOWERS.find((f) => f.id === 'digger');
const vyz = GODS.find((g) => g.id === 'vyzemir');

function run(depth, bone = 0) {
  const s = createInitialState(7);
  s.run.introDone = true; s.run.diggerIntroDone = true; s.run.pactOffersMade = 5; s.run.congregation = true;
  s.run.pacts = ['vyzemir']; s.run.depths = { vyzemir: depth };
  s.run.resources.bone = bone;
  return s;
}

describe('Vyzemir depth stat lines', () => {
  it('Bone per click: ×1.5, ×2, ×3; Digger output arrives at depth 2 (×1.5, then ×2)', () => {
    const line = (d, st) => depthSheetAt(vyz, d).stats.find((l) => l.stat === st)?.value;
    expect([1, 2, 3].map((d) => line(d, 'boneClick'))).toEqual([1.5, 2, 3]);
    expect([1, 2, 3].map((d) => line(d, 'diggerOutput'))).toEqual([undefined, 1.5, 2]);
    expect(stat(run(1), 'boneClick').value).toBe(1.5);
    expect(stat(run(3), 'diggerOutput').value).toBe(0.5 * 2);
  });
  it('abilities: Hoard from depth 1 (cap 25/40/50%), Haggle at 2, Tithe at 3', () => {
    const ids = (d) => depthSheetAt(vyz, d).abilities.map((a) => a.id);
    expect([1, 2, 3].map(ids)).toEqual([['hoard'], ['hoard', 'haggle'], ['hoard', 'haggle', 'tithe']]);
    expect([1, 2, 3].map((d) => depthSheetAt(vyz, d).abilities.find((a) => a.id === 'hoard').params.cap)).toEqual([0.25, 0.4, 0.5]);
  });
});

describe('Hoard', () => {
  it('+1% per whole 25 Bone held, so 24 Bone gives nothing', () => {
    expect(hoardBonus(run(1, 24)).bonus).toBe(0);
    expect(hoardBonus(run(1, 25)).bonus).toBeCloseTo(0.01);
    expect(hoardBonus(run(1, 260)).bonus).toBeCloseTo(0.10);
  });
  it('is capped by depth: 25%, 40%, 50%', () => {
    expect(hoardBonus(run(1, 1e6)).bonus).toBe(0.25);
    expect(hoardBonus(run(2, 1e6)).bonus).toBe(0.4);
    expect(hoardBonus(run(3, 1e6)).bonus).toBe(0.5);
    expect(hoardBonus(run(1, 625)).bonus).toBeCloseTo(0.25); // cap reached exactly at 625 Bone
  });
  it('multiplies Bone per click and shows in the breakdown', () => {
    const s = run(1, 500); // +20%
    expect(stat(s, 'boneClick').value).toBeCloseTo(1.5 * 1.2);
    expect(stat(s, 'boneClick').breakdown.map((m) => m.source.name)).toContain('Vyzemir, Hoard');
    expect(stat(run(3, 1e6), 'boneClick').value).toBeCloseTo(3 * 1.5); // ×3 and +50% is ×4.5
  });
  it('follows the Bone held: spending it lowers the bonus', () => {
    const s = run(1, 500);
    const before = stat(s, 'boneClick').value;
    s.run.resources.bone = 0;
    expect(stat(s, 'boneClick').value).toBeLessThan(before);
    expect(stat(s, 'boneClick').value).toBe(1.5);
  });
  it('a click pays the Hoard-boosted amount', () => {
    const s = run(1, 100); // +4%
    expect(clickBone(s)).toBeCloseTo(1.5 * 1.04);
  });
  it('does nothing without a Vyzemir pact', () => {
    const s = run(1, 1000);
    s.run.pacts = []; s.run.depths = {};
    expect(hoardBonus(s)).toBeNull();
    expect(stat(s, 'boneClick').value).toBe(1);
  });
});

describe('Haggle', () => {
  it('Diggers cost 20% less from depth 2, not at depth 1', () => {
    expect(followerCostMult(run(1), 'digger')).toBe(1);
    expect(followerCostMult(run(2), 'digger')).toBeCloseTo(0.8);
    expect(followerCostMult(run(3), 'digger')).toBeCloseTo(0.8);
    expect(followerCostMult(run(2), 'brazier')).toBe(1); // only Diggers
  });
  it('unit costs: 10 → 8, and growth is kept', () => {
    expect([0, 1, 2, 10].map((n) => unitCost(digger, n, 0.8))).toEqual([8, 10, 11, 33]);
    expect(unitCost(digger, 0, 1)).toBe(10); // default is unchanged
    expect(bulkCost(digger, 0, 3, 0.8)).toBe(8 + 10 + 11);
    expect(maxAffordable(digger, 0, 29, 0.8)).toBe(3);
  });
  it('buying charges the discounted price', () => {
    const s = run(2, 100);
    expect(buyFollower(s, 'digger', 1)).toBe(1);
    expect(s.run.resources.bone).toBe(92);
    const t = run(1, 100);
    buyFollower(t, 'digger', 1);
    expect(t.run.resources.bone).toBe(90);
  });
});

describe('Tithe', () => {
  it('pays 0.5% of held Bone per second, spread over the ticks', () => {
    const s = run(3, 1000);
    const before = s.run.resources.bone;
    tick(s);
    expect(s.run.resources.bone - before).toBeCloseTo((1000 * 0.005) / TICK_RATE, 6);
  });
  it('a full second pays about 5 Bone from a 1,000 Bone hoard (it compounds slightly)', () => {
    const s = run(3, 1000);
    for (let i = 0; i < TICK_RATE; i++) tick(s);
    expect(s.run.resources.bone).toBeGreaterThan(1004.9);
    expect(s.run.resources.bone).toBeLessThan(1005.2);
  });
  it('does not pay at depth 2 or with no Bone', () => {
    const d2 = run(2, 1000); tick(d2);
    expect(d2.run.resources.bone).toBe(1000);
    const empty = run(3, 0); tick(empty);
    expect(empty.run.resources.bone).toBe(0);
  });
  it('does not tick while paused', () => {
    const s = run(3, 1000);
    s.run.dialogue = { id: 'x' };
    tick(s);
    expect(s.run.resources.bone).toBe(1000);
  });
});

describe('modifier collection', () => {
  it('stays a plain serializable state', () => {
    const s = run(3, 700);
    activeModifiers(s);
    expect(JSON.parse(JSON.stringify(s.run))).toEqual(s.run);
  });
});
