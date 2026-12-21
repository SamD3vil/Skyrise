import { describe, it, expect } from 'vitest';
import { GRADE_FACTORS, GRADE_ODDS, rollGrade, gradeMods, upgradeText, addPick, ownedCounts } from '../src/core/grades.js';
import { UPGRADES } from '../src/data/upgrades.js';
import { makeRng } from '../src/core/rng.js';
import { createInitialState } from '../src/core/state.js';
import { activeModifiers, stat, rollOfferGrades, pickUpgrade, rollUpgradeOffer } from '../src/core/game.js';
import { migrate, SAVE_VERSION } from '../src/core/save.js';

const byId = (id) => UPGRADES.find((u) => u.id === id);

describe('Grade odds', () => {
  it('each row sums to 1 and a depth only rolls Grades up to itself', () => {
    GRADE_ODDS.forEach((row, i) => { expect(row).toHaveLength(i + 1); expect(row.reduce((a, b) => a + b, 0)).toBeCloseTo(1); });
  });
  it('depth 1 is always Grade 1 and leaves the PRNG alone', () => {
    const rng = makeRng(1);
    const before = JSON.stringify(rng);
    for (let i = 0; i < 50; i++) expect(rollGrade(rng, 1)).toBe(1);
    expect(JSON.stringify(rng)).toBe(before);
  });
  it('depth 3 rolls about 60 / 30 / 10 and depth 2 never gives Grade 3', () => {
    const rng = makeRng(7);
    const n = 20000;
    const c3 = [0, 0, 0];
    for (let i = 0; i < n; i++) c3[rollGrade(rng, 3) - 1]++;
    expect(c3[0] / n).toBeCloseTo(0.6, 1); expect(c3[1] / n).toBeCloseTo(0.3, 1); expect(c3[2] / n).toBeCloseTo(0.1, 1);
    for (let i = 0; i < 2000; i++) expect(rollGrade(rng, 2)).toBeLessThan(3);
  });
});

describe('Grade magnitude', () => {
  it('scales the effect: adds by the factor, a mult by its distance from ×1', () => {
    expect(gradeMods([{ stat: 'boneClick', kind: 'add', value: 2 }], 2)[0].value).toBeCloseTo(2 * GRADE_FACTORS[1]);
    expect(gradeMods([{ stat: 'boneClick', kind: 'mult', value: 2 }], 2)[0].value).toBeCloseTo(2.25);
    expect(gradeMods([{ stat: 'boneClick', kind: 'mult', value: 2 }], 3)[0].value).toBeCloseTo(2.5);
    expect(gradeMods([{ stat: 'boneClick', kind: 'add', value: 3 }], 1)[0].value).toBe(3);
  });
  it('a strong ×0.25 mult never flips negative at Grade 3', () => {
    expect(gradeMods(byId('pyroclasm').mods, 3)[0].value).toBeGreaterThan(0);
  });
  it('a pick keeps the Grade it was rolled at in the modifier pipeline', () => {
    const s = createInitialState(1);
    s.run.pacts = ['vyzemir']; s.run.depths.vyzemir = 1;
    const { base, multiplier } = stat(s, 'boneClick'); // the pact's mult, which now scales the adds too
    addPick(s.run.upgrades, 'nimble_fingers', 1);
    addPick(s.run.upgrades, 'nimble_fingers', 3);
    expect(stat(s, 'boneClick').value).toBeCloseTo((base + 1 + 1.5) * multiplier);
    expect(s.run.upgrades.nimble_fingers).toEqual([1, 0, 1]);
    expect(ownedCounts(s.run.upgrades).nimble_fingers).toBe(2);
    expect(activeModifiers(s).filter((m) => m.source.id === 'nimble_fingers')).toHaveLength(2);
  });
});

describe('Grade picks', () => {
  it('offered Grades are capped by pact depth and Unaligned boons stay Grade 1', () => {
    const s = createInitialState(3);
    s.run.pacts = ['sekmeth']; s.run.depths.sekmeth = 2;
    for (let i = 0; i < 200; i++) {
      const g = rollOfferGrades(s, ['loaded_coin', 'scraps_of_favor']);
      expect(g.loaded_coin).toBeLessThanOrEqual(2);
      expect(g.scraps_of_favor).toBe(1);
    }
  });
  it('picking stores the offered Grade', () => {
    const s = createInitialState(3);
    s.run.pacts = ['sekmeth']; s.run.depths.sekmeth = 3;
    s.run.offer = ['loaded_coin']; s.run.offerGrades = { loaded_coin: 3 }; s.run.pendingPicks = 1;
    pickUpgrade(s, 'loaded_coin');
    expect(s.run.upgrades.loaded_coin).toEqual([0, 0, 1]);
    expect(s.run.offerGrades).toBeNull();
  });
  it('offers still contain 3 distinct cards', () => {
    const s = createInitialState(5);
    s.run.pacts = ['sekmeth']; s.run.depths.sekmeth = 3;
    expect(new Set(rollUpgradeOffer(s)).size).toBe(3);
  });
});

describe('generated card text', () => {
  it('reads from the mods and changes with the Grade', () => {
    expect(upgradeText(byId('loaded_coin'), 1)).toBe('+2% Shimmer hit chance.');
    expect(upgradeText(byId('loaded_coin'), 2)).toBe('+2.5% Shimmer hit chance.');
    expect(upgradeText(byId('gilt_edge'), 1)).toBe('×1.25 Bone per click and ×1.25 Digger output.');
    expect(upgradeText(byId('all_in'), 1)).toBe('+4 Shimmer crit amount, but −15% Shimmer hit chance.');
    expect(upgradeText(byId('passing_omen'), 1)).toBe('+5 s doom timer.');
    expect(upgradeText(byId('quick_spark'), 1)).toBe('×0.97 Stoke cooldown.');
  });
  it('every card has text with no hand-written copy left in the data', () => {
    for (const u of UPGRADES) {
      expect('text' in u).toBe(false);
      for (const g of [1, 2, 3]) expect(upgradeText(u, g)).toMatch(/\S\.$|\.$/);
    }
  });
});

describe('save v10 → v11', () => {
  it('turns pick counts into Grade 1 counts and grades an open offer', () => {
    const out = migrate({ version: 10, state: { meta: {}, run: { upgrades: { nimble_fingers: 3 }, offer: ['loaded_coin'] } } });
    expect(out.version).toBe(SAVE_VERSION);
    expect(out.state.run.upgrades).toEqual({ nimble_fingers: [3] });
    expect(out.state.run.offerGrades).toEqual({ loaded_coin: 1 });
  });
  it('leaves offerGrades null with no open offer', () => {
    expect(migrate({ version: 10, state: { meta: {}, run: { upgrades: {}, offer: null } } }).state.run.offerGrades).toBeNull();
  });
});
