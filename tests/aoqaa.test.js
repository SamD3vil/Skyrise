import { describe, it, expect } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { stat, tick, glimpse, glimpseStatus, takeGlimpseCard, closeGlimpse, isPaused, holdHour, holdHourStatus, endTick, remainingSeconds, durationTicks, offerSize, advanceFlow, rollUpgradeOffer, listenerCatchChance, rerollOffer } from '../src/core/game.js';
import { rollOffer } from '../src/core/offers.js';
import { ownedCounts } from '../src/core/grades.js';
import { GODS } from '../src/data/gods.js';
import { depthSheetAt } from '../src/core/pacts.js';
import { TICK_RATE } from '../src/core/constants.js';

const aoqaa = GODS.find((g) => g.id === 'aoqaa');

function run(depth, { whispers = 0, seed = 7 } = {}) {
  const s = createInitialState(seed);
  s.run.number = 2; s.run.introDone = true; s.run.diggerIntroDone = true; s.run.pactOffersMade = 5; s.run.congregation = true;
  s.run.pacts = ['aoqaa']; s.run.depths = { aoqaa: depth };
  s.run.xp = -1e9; // keep level-ups from pausing the test
  s.run.resources.whispers = whispers;
  return s;
}
const ticks = (s, n) => { for (let i = 0; i < n; i++) tick(s); };
const levelUp = (s) => { s.run.pendingPicks++; advanceFlow(s); };

describe('Aoqaa depth sheet', () => {
  const line = (d, st) => depthSheetAt(aoqaa, d).stats.find((l) => l.stat === st)?.value;
  it('depth 1 has no stat bonus, and the old doom-timer stand-in is gone', () => {
    expect(depthSheetAt(aoqaa, 1).stats).toEqual([]);
    expect(stat(run(1), 'timerSeconds').value).toBe(300);
    expect(stat(run(1), 'whisperGain').value).toBe(3);
  });
  it('stat lines upgrade in place', () => {
    expect([1, 2, 3].map((d) => line(d, 'whisperGain'))).toEqual([undefined, 1, 2]);
    expect([1, 2, 3].map((d) => line(d, 'whisperLifetime'))).toEqual([undefined, 2, 3]);
    expect([1, 2, 3].map((d) => line(d, 'timerSeconds'))).toEqual([undefined, 30, 60]);
    expect([1, 2, 3].map((d) => line(d, 'listenerChance'))).toEqual([undefined, undefined, 0.1]);
  });
  it('resulting stats', () => {
    expect([1, 2, 3].map((d) => stat(run(d), 'whisperGain').value)).toEqual([3, 4, 5]);
    expect([1, 2, 3].map((d) => stat(run(d), 'whisperLifetime').value)).toEqual([6, 8, 9]);
    expect([1, 2, 3].map((d) => stat(run(d), 'timerSeconds').value)).toEqual([300, 330, 360]);
    expect([1, 2, 3].map((d) => stat(run(d), 'listenerChance').value)).toEqual([0.1, 0.1, 0.2]);
    const s = run(3); s.run.followers.listener = 2;
    expect(listenerCatchChance(s)).toBeCloseTo(0.4);
  });
  it('abilities are kept: Glimpse, Fourth Omen, Hold the Hour', () => {
    const ids = (d) => depthSheetAt(aoqaa, d).abilities.map((a) => a.id);
    expect([1, 2, 3].map(ids)).toEqual([['glimpse'], ['glimpse', 'fourthOmen'], ['glimpse', 'fourthOmen', 'holdHour']]);
  });
});

describe('Fourth Omen', () => {
  it('offers have 3 cards, 4 from depth 2', () => {
    expect([1, 2, 3].map((d) => offerSize(run(d)))).toEqual([3, 4, 4]);
    expect(rollUpgradeOffer(run(1))).toHaveLength(3);
    const s = run(2);
    expect(rollUpgradeOffer(s)).toHaveLength(4);
    levelUp(s);
    expect(s.run.offer).toHaveLength(4);
    expect(new Set(s.run.offer).size).toBe(4);
  });
});

describe('Glimpse the Future', () => {
  it('cost starts at 5 and grows ×1.5 per Glimpse (5, 8, 12, 17, 26)', () => {
    const s = run(1, { whispers: 1e6 });
    const costs = [];
    for (let i = 0; i < 5; i++) {
      costs.push(glimpseStatus(s).cost);
      expect(glimpse(s)).toBe(true);
      s.run.abilityState.glimpse.locked = null; s.run.abilityState.glimpse.open = false; // the next level-up used it
    }
    expect(costs).toEqual([5, 8, 12, 17, 26]);
  });
  it('pays Whispers, locks the offer with Grades, and the next level-up opens exactly it', () => {
    const s = run(1, { whispers: 7 });
    expect(glimpse(s)).toBe(true);
    expect(s.run.resources.whispers).toBe(2);
    const { offer, grades } = s.run.abilityState.glimpse.locked;
    expect(offer).toHaveLength(3);
    expect(Object.keys(grades).sort()).toEqual([...offer].sort());
    s.run.depths.aoqaa = 3; // deepening afterwards cannot reroll it
    expect(closeGlimpse(s)).toBe(true); // keep it for the level-up
    levelUp(s);
    expect(s.run.offer).toEqual(offer);
    expect(s.run.offerGrades).toEqual(grades);
    expect(s.run.abilityState.glimpse.locked).toBeNull();
  });
  it('cannot glimpse twice for one level-up, without Whispers, or while paused', () => {
    const s = run(1, { whispers: 100 });
    expect(glimpse(s)).toBe(true);
    expect(glimpse(s)).toBe(false);
    expect(run(1, { whispers: 4 }).run.resources.whispers).toBe(4);
    expect(glimpse(run(1, { whispers: 4 }))).toBe(false);
    const p = run(1, { whispers: 100 }); p.run.dialogue = { id: 'x', line: 0 };
    expect(glimpse(p)).toBe(false);
  });
  it('is not available without Aoqaa', () => {
    const s = run(1, { whispers: 100 }); s.run.pacts = ['vyzemir']; s.run.depths = { vyzemir: 1 };
    expect(glimpseStatus(s)).toBeNull();
    expect(glimpse(s)).toBe(false);
  });
  it('taking a card now adds it, and it leaves the offer (one card fewer; 3 with Fourth Omen)', () => {
    for (const [depth, size] of [[1, 3], [2, 4]]) {
      const s = run(depth, { whispers: 50 });
      glimpse(s);
      const [take] = s.run.abilityState.glimpse.locked.offer;
      const grade = s.run.abilityState.glimpse.locked.grades[take];
      expect(takeGlimpseCard(s, take)).toBe(true);
      expect(s.run.abilityState.glimpse.open).toBe(false); // taking closes the screen
      expect(s.run.upgrades[take].reduce((a, b) => a + b, 0)).toBe(1);
      expect(s.run.upgrades[take][grade - 1]).toBe(1);
      expect(takeGlimpseCard(s, take)).toBe(false); // gone from the offer
      levelUp(s);
      expect(s.run.offer).toHaveLength(size - 1);
      expect(s.run.offer).not.toContain(take);
    }
  });
  it('opens a paused screen: game time stops until you take a card or keep the offer', () => {
    const s = run(1, { whispers: 50 });
    glimpse(s);
    expect(isPaused(s)).toBe(true);
    const t0 = s.run.tick;
    ticks(s, 50);
    expect(s.run.tick).toBe(t0);
    expect(closeGlimpse(s)).toBe(true);
    expect(isPaused(s)).toBe(false);
    expect(closeGlimpse(s)).toBe(false);
    expect(s.run.abilityState.glimpse.locked).not.toBeNull(); // still locked
    const whispers = s.run.resources.whispers;
    const [id] = s.run.abilityState.glimpse.locked.offer;
    expect(takeGlimpseCard(s, id)).toBe(false); // only from the open screen
    expect(glimpse(s)).toBe(false); // one per level-up: disabled until the offer is used
    expect(glimpseStatus(s).canGlimpse).toBe(false);
    expect(s.run.resources.whispers).toBe(whispers);
  });
  it('a pulled unique card leaves the pool', () => {
    const s = run(1, { whispers: 50 });
    s.run.abilityState.glimpse = { count: 0, open: true, locked: { offer: ['choir_of_the_deep', 'faint_portent'], grades: { choir_of_the_deep: 1, faint_portent: 1 } } };
    expect(takeGlimpseCard(s, 'choir_of_the_deep')).toBe(true);
    const godly = [{ id: 'godly', weight: 1 }];
    const pool = [{ id: 'choir_of_the_deep', rarity: 'godly' }];
    expect(rollOffer(s.rng, pool, ownedCounts(s.run.upgrades), godly, 1)).toEqual([]); // nothing eligible at any tier
  });
  it('uses the seeded RNG: same seed, same glimpse, and the state is saved', () => {
    const a = run(1, { whispers: 50, seed: 11 }); const b = run(1, { whispers: 50, seed: 11 });
    glimpse(a); glimpse(b);
    expect(a.run.abilityState.glimpse.locked).toEqual(b.run.abilityState.glimpse.locked);
    const before = JSON.stringify(run(1, { seed: 11 }).rng);
    expect(JSON.stringify(a.rng)).not.toBe(before); // the RNG advanced
    const saved = JSON.parse(JSON.stringify(a));
    expect(saved.rng).toEqual(a.rng);
    expect(saved.run.abilityState.glimpse.locked).toEqual(a.run.abilityState.glimpse.locked);
  });
  it('a Sekmeth reroll at that level makes a fresh roll', () => {
    let rerolled = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const s = run(1, { whispers: 50, seed });
      s.run.pacts = ['aoqaa', 'sekmeth']; s.run.depths = { aoqaa: 1, sekmeth: 1 };
      glimpse(s);
      closeGlimpse(s);
      levelUp(s);
      const locked = [...s.run.offer];
      if (rerollOffer(s) === 'rerolled') { rerolled++; expect(s.run.offer).toHaveLength(3); expect(s.run.offer).not.toEqual(locked); }
    }
    expect(rerolled).toBeGreaterThan(0);
  });
});

describe('Hold the Hour', () => {
  it('is only at depth 3', () => {
    expect(holdHourStatus(run(2))).toBeNull();
    expect(holdHourStatus(run(3))).toMatchObject({ cost: 10, max: 3, uses: 0 });
  });
  it('spends 10 Whispers and freezes the doom timer for 15 s while game time passes', () => {
    const s = run(3, { whispers: 100 });
    ticks(s, 100);
    const end0 = endTick(s);
    const left0 = remainingSeconds(s);
    expect(holdHour(s)).toBe(true);
    expect(s.run.resources.whispers).toBe(90);
    ticks(s, 15 * TICK_RATE);
    expect(remainingSeconds(s)).toBeCloseTo(left0, 5); // frozen
    expect(endTick(s)).toBe(end0 + 15 * TICK_RATE);
    ticks(s, TICK_RATE);
    expect(remainingSeconds(s)).toBeCloseTo(left0 - 1, 5); // running again
    expect(s.run.tick).toBe(100 + 16 * TICK_RATE); // game time (Souls) kept counting
  });
  it('has a 60 s cooldown and at most 3 per run', () => {
    const s = run(3, { whispers: 1000 });
    expect(holdHour(s)).toBe(true);
    ticks(s, 30 * TICK_RATE);
    expect(holdHour(s)).toBe(false); // still cooling
    expect(holdHourStatus(s).cooldownLeft).toBeCloseTo(30);
    ticks(s, 30 * TICK_RATE);
    expect(holdHour(s)).toBe(true);
    ticks(s, 60 * TICK_RATE);
    expect(holdHour(s)).toBe(true);
    ticks(s, 60 * TICK_RATE);
    expect(holdHour(s)).toBe(false); // 3 used
    expect(holdHourStatus(s)).toMatchObject({ uses: 3, canUse: false });
    expect(s.run.resources.whispers).toBe(970);
    expect(endTick(s)).toBe(durationTicks(s) + 45 * TICK_RATE);
  });
  it('needs 10 Whispers and is not usable while paused', () => {
    expect(holdHour(run(3, { whispers: 9 }))).toBe(false);
    const p = run(3, { whispers: 50 }); p.run.dialogue = { id: 'x', line: 0 };
    expect(holdHour(p)).toBe(false);
  });
  it('the run ends when the extended timer runs out, and Souls count the held time', () => {
    const s = run(3, { whispers: 50 });
    holdHour(s);
    const total = durationTicks(s) + 15 * TICK_RATE;
    ticks(s, total - 1);
    expect(s.run.ended).toBe(false);
    tick(s);
    expect(s.run.ended).toBe(true);
    expect(s.run.tick).toBe(total);
  });
});
