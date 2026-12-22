import { describe, it, expect } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { stat, tick, stoke, stokeActive, emberPerSecond, burnBone, overstoke, overstokeCost, canOverstoke, buyFollower, ratesPerSecond, activeModifiers } from '../src/core/game.js';
import { GODS } from '../src/data/gods.js';
import { depthSheetAt } from '../src/core/pacts.js';
import { TICK_RATE } from '../src/core/constants.js';

const garrak = GODS.find((g) => g.id === 'garrak');

function run(depth, { bone = 0, ember = 0 } = {}) {
  const s = createInitialState(7);
  s.run.number = 2; s.run.introDone = true; s.run.diggerIntroDone = true; s.run.pactOffersMade = 5; s.run.congregation = true;
  s.run.pacts = ['garrak']; s.run.depths = { garrak: depth };
  s.run.xp = -1e9; // keep level-ups from pausing the test
  s.run.resources.bone = bone;
  s.run.resources.ember = ember;
  return s;
}
const ticks = (s, n) => { for (let i = 0; i < n; i++) tick(s); };

describe('Garrak depth sheet', () => {
  const line = (d, st) => depthSheetAt(garrak, d).stats.find((l) => l.stat === st)?.value;
  it('depth 1 has no stat bonus', () => {
    expect(depthSheetAt(garrak, 1).stats).toEqual([]);
    expect(stat(run(1), 'xpGain').value).toBe(1); // the old XP stand-in is gone
  });
  it('stat lines upgrade in place: Brazier ×1.15 then ×1.3, Stoke +1 kept, burst and passive at depth 3', () => {
    expect([1, 2, 3].map((d) => line(d, 'brazierOutput'))).toEqual([undefined, 1.15, 1.3]);
    expect([1, 2, 3].map((d) => line(d, 'stokeMult'))).toEqual([undefined, 1, 1]);
    expect([1, 2, 3].map((d) => line(d, 'stokeSeconds'))).toEqual([undefined, undefined, 3]);
    expect([1, 2, 3].map((d) => line(d, 'emberRate'))).toEqual([undefined, undefined, 0.5]);
  });
  it('resulting stats', () => {
    expect(stat(run(2), 'brazierOutput').value).toBeCloseTo(0.25 * 1.15);
    expect(stat(run(3), 'brazierOutput').value).toBeCloseTo(0.25 * 1.3);
    expect(stat(run(1), 'stokeMult').value).toBe(3);
    expect(stat(run(2), 'stokeMult').value).toBe(4);
    expect(stat(run(3), 'stokeMult').value).toBe(4);
    expect(stat(run(2), 'stokeSeconds').value).toBe(5);
    expect(stat(run(3), 'stokeSeconds').value).toBe(8);
    expect(stat(run(2), 'emberRate').value).toBe(0);
    expect(stat(run(3), 'emberRate').value).toBe(0.5);
  });
  it('abilities: Burn Bone at 1, Overstoke at 2, Wildfire at 3, all kept', () => {
    const ids = (d) => depthSheetAt(garrak, d).abilities.map((a) => a.id);
    expect([1, 2, 3].map(ids)).toEqual([['burnBone'], ['burnBone', 'overstoke'], ['burnBone', 'overstoke', 'wildfire']]);
  });
});

describe('Burn Bone', () => {
  it('turns 10 Bone into 5 Ember at once', () => {
    const s = run(1, { bone: 25 });
    expect(burnBone(s)).toBe(5);
    expect(s.run.resources.bone).toBe(15);
    expect(s.run.resources.ember).toBe(5);
  });
  it('needs 10 Bone', () => {
    const s = run(1, { bone: 9 });
    expect(burnBone(s)).toBe(0);
    expect(s.run.resources.bone).toBe(9);
    expect(s.run.resources.ember).toBe(0);
  });
  it('earns Ember XP (5 Ember at 2 XP each)', () => {
    const s = run(1, { bone: 10 });
    s.run.xp = 0;
    burnBone(s);
    expect(s.run.xp).toBeCloseTo(10);
  });
  it('is not available without Garrak, and not while paused', () => {
    const none = run(1, { bone: 50 });
    none.run.pacts = []; none.run.depths = {};
    expect(burnBone(none)).toBe(0);
    const paused = run(1, { bone: 50 });
    paused.run.dialogue = { id: 'x' };
    expect(burnBone(paused)).toBe(0);
  });
  it('is kept at deeper depths', () => {
    expect(burnBone(run(3, { bone: 10 }))).toBe(5);
  });
});

describe('Overstoke', () => {
  it('is not offered at depth 1, or when Stoke is ready, or with no Ember income', () => {
    const d1 = run(1, { ember: 100 });
    d1.run.followers.brazier = 2;
    stoke(d1);
    ticks(d1, TICK_RATE * 6); // burst over, cooling down
    expect(overstokeCost(d1)).toBeNull();
    expect(overstoke(d1)).toBe(false);

    const ready = run(2, { ember: 100 });
    ready.run.followers.brazier = 2;
    expect(overstokeCost(ready)).toBe(25); // the button is always there...
    expect(canOverstoke(ready)).toBe(false); // ...but Stoke is ready: just Stoke

    const noIncome = run(2, { ember: 100 });
    stoke(noIncome); // flat Stoke, cooldown starts
    expect(canOverstoke(noIncome)).toBe(false);
  });
  it('can restart a running burst, so you can stay permanently stoked', () => {
    const s = run(2, { ember: 500 });
    s.run.followers.brazier = 4;
    stoke(s);
    ticks(s, TICK_RATE * 3); // 2 s of the burst left
    expect(stokeActive(s)).toBe(true);
    expect(overstoke(s)).toBe(true);
    expect(s.run.stoke.until).toBe(s.run.tick + 5 * TICK_RATE);
    for (let i = 0; i < 4; i++) { ticks(s, TICK_RATE * 4); expect(stokeActive(s)).toBe(true); expect(overstoke(s)).toBe(true); }
  });
  it('costs 25 Ember during the cooldown, starts a burst and restarts the cooldown', () => {
    const s = run(2, { ember: 100 });
    s.run.followers.brazier = 4;
    stoke(s);
    ticks(s, TICK_RATE * 6); // 5 s burst has ended, 4 s of cooldown remain
    expect(stokeActive(s)).toBe(false);
    expect(overstokeCost(s)).toBe(25);
    const before = s.run.resources.ember;
    expect(stoke(s)).toBeNull(); // plain Stoke still cools down
    expect(overstoke(s)).toBe(true);
    expect(s.run.resources.ember).toBeCloseTo(before - 25);
    expect(stokeActive(s)).toBe(true);
    expect(s.run.stoke.until).toBe(s.run.tick + 5 * TICK_RATE);
    expect(s.run.stoke.readyAt).toBe(s.run.stoke.until + 5 * TICK_RATE); // cooldown restarted
  });
  it('is refused without 25 Ember, during a burst, or while paused', () => {
    const poor = run(2, { ember: 100 });
    poor.run.followers.brazier = 4;
    stoke(poor);
    ticks(poor, TICK_RATE * 6);
    poor.run.resources.ember = 24;
    expect(overstoke(poor)).toBe(false);
    expect(poor.run.resources.ember).toBe(24);

    const lit = run(2, { ember: 100 });
    lit.run.followers.brazier = 4;
    stoke(lit);
    lit.run.resources.ember = 10;
    expect(canOverstoke(lit)).toBe(false); // burst running, but not enough Ember
  });
});

describe('Wildfire', () => {
  it('doubles Digger output only while a Stoke burst is on, from depth 3', () => {
    const s = run(3, { ember: 100 });
    s.run.followers.digger = 4;
    s.run.followers.brazier = 2;
    expect(stat(s, 'diggerOutput').value).toBe(0.5);
    stoke(s);
    expect(stat(s, 'diggerOutput').value).toBe(1);
    expect(ratesPerSecond(s).boneMade).toBe(4);
    expect(stat(s, 'diggerOutput').breakdown.map((m) => m.source.name)).toContain('Garrak Ogul, Wildfire');
    ticks(s, TICK_RATE * 9); // 8 s burst at depth 3
    expect(stokeActive(s)).toBe(false);
    expect(stat(s, 'diggerOutput').value).toBe(0.5);
  });
  it('actually doubles the Bone made per tick during the burst', () => {
    const s = run(3, { ember: 100 });
    s.run.followers.digger = 4;
    s.run.followers.brazier = 2;
    const b0 = s.run.resources.bone;
    tick(s);
    const calm = s.run.resources.bone - b0;
    stoke(s);
    const b1 = s.run.resources.bone;
    tick(s);
    expect(s.run.resources.bone - b1).toBeCloseTo(calm * 2);
  });
  it('is not active at depth 2', () => {
    const s = run(2, { ember: 100 });
    s.run.followers.brazier = 2;
    stoke(s);
    expect(stat(s, 'diggerOutput').value).toBe(0.5);
  });
});

describe('depth 3 Ember', () => {
  it('passive +0.5/s makes the first Stoke a burst, not the flat one', () => {
    const s = run(3);
    expect(emberPerSecond(s)).toBe(0.5);
    expect(stoke(s)).toEqual({ flat: 0 });
    expect(emberPerSecond(s)).toBe(0.5 * 4);
  });
  it('Braziers add ×1.3 output on top of the passive rate', () => {
    const s = run(3);
    s.run.followers.brazier = 4;
    expect(emberPerSecond(s)).toBeCloseTo(0.5 + 4 * 0.25 * 1.3);
  });
});

describe('state', () => {
  it('stays a plain serializable state', () => {
    const s = run(3, { bone: 100, ember: 100 });
    s.run.followers.brazier = 2;
    stoke(s);
    activeModifiers(s);
    expect(JSON.parse(JSON.stringify(s.run))).toEqual(s.run);
  });
});
