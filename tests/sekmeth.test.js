import { describe, it, expect } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { stat, gamble, rerollOffer, rerollStatus, rollUpgradeOffer, advanceFlow, expectedPerGamble, displayedOdds } from '../src/core/game.js';
import { depthSheetAt } from '../src/core/pacts.js';
import { GODS } from '../src/data/gods.js';
import { RARITIES } from '../src/data/rarities.js';
import { UPGRADES } from '../src/data/upgrades.js';

const sekmeth = GODS.find((g) => g.id === 'sekmeth');

/** A run 2 state with Sekmeth at `depth`, past the intro, with Bone to gamble. */
function withSekmeth(depth, seed = 7) {
  const s = createInitialState(seed);
  s.run.number = 2; s.run.introDone = true; s.run.diggerIntroDone = true; s.run.pactOffersMade = 2;
  s.run.pacts = ['sekmeth']; s.run.depths = { sekmeth: depth };
  s.run.resources.bone = 1000;
  return s;
}

/** Gamble with level-up offers cleared (they pause the game and are not under test here). */
const gambleFree = (s) => { s.run.offer = null; s.run.pendingPicks = 0; s.run.resources.bone = Math.max(s.run.resources.bone, 10); return gamble(s); };

describe("Sekmeth's depth sheet", () => {
  it('depth 1 has Reroll (30% fail) and no stat line', () => {
    const d1 = depthSheetAt(sekmeth, 1);
    expect(d1.stats).toEqual([]);
    expect(d1.abilities.map((a) => a.id)).toEqual(['reroll']);
  });
  it('depth 2 adds hit, crit, the refund and Jackpot', () => {
    const s = withSekmeth(2);
    expect(stat(s, 'shimmerHit').value).toBeCloseTo(0.55);
    expect(stat(s, 'shimmerCrit').value).toBeCloseTo(0.1);
    expect(stat(s, 'shimmerRefund').value).toBeCloseTo(0.2);
    expect(stat(s, 'shimmerCritAmount').value).toBe(2);
    expect(stat(s, 'rarityWeight').value).toBe(1);
    const d2 = depthSheetAt(sekmeth, 2);
    expect(d2.abilities.map((a) => a.id)).toEqual(['reroll', 'jackpot']);
    expect(d2.abilities[0].params.failChance).toBe(0.3);
  });
  it('depth 3 upgrades in place: hit +20%, refund 30%, crit amount +2, weights ×1.5, Steadier Reroll 15%', () => {
    const s = withSekmeth(3);
    expect(stat(s, 'shimmerHit').value).toBeCloseTo(0.65);
    expect(stat(s, 'shimmerCrit').value).toBeCloseTo(0.1);
    expect(stat(s, 'shimmerCritAmount').value).toBe(4);
    expect(stat(s, 'shimmerRefund').value).toBeCloseTo(0.3);
    expect(stat(s, 'rarityWeight').value).toBeCloseTo(1.5);
    const rr = depthSheetAt(sekmeth, 3).abilities.filter((a) => a.id === 'reroll');
    expect(rr).toHaveLength(1);
    expect(rr[0].name).toBe('Steadier Reroll');
    expect(rr[0].params.failChance).toBe(0.15);
  });
});

describe('Jackpot', () => {
  it('is not held at depth 1', () => {
    const s = withSekmeth(1, 3);
    for (let i = 0; i < 2000; i++) expect(gambleFree(s).superCrit).toBeFalsy();
    expect(stat(s, 'shimmerCritAmount').value).toBe(2);
  });
  it('fires on about 1% of gambles at depth 2, paying 10 times a normal crit (20 Shimmers)', () => {
    const s = withSekmeth(2, 21);
    let supers = 0;
    for (let i = 0; i < 6000; i++) {
      const shimmers = s.run.resources.shimmers;
      const r = gambleFree(s);
      if (r.superCrit) {
        supers++;
        expect(r.kind).toBe('crit');
        expect(r.amount).toBe(20);
        expect(s.run.resources.shimmers - shimmers).toBe(20);
      }
    }
    expect(supers / 6000).toBeGreaterThan(0.004);
    expect(supers / 6000).toBeLessThan(0.02);
  });
  it('depth 3 pays 40 (crit amount 4 times 10)', () => {
    const s = withSekmeth(3, 8);
    let found = null;
    for (let i = 0; i < 8000 && !found; i++) { const r = gambleFree(s); if (r.superCrit) found = r; }
    expect(found).not.toBeNull();
    expect(found.amount).toBe(40);
  });
  it('keeps no state of its own (its saved scratch object stays empty)', () => {
    const s = withSekmeth(2, 4);
    for (let i = 0; i < 50; i++) gambleFree(s);
    expect(s.run.abilityState.jackpot ?? {}).toEqual({});
  });
  it('the displayed odds sum to 100% and match the real rolls', () => {
    const s = withSekmeth(2, 9);
    const o = displayedOdds(s);
    expect(o.nothing + o.hit + o.crit + o.superCrit).toBeCloseTo(1, 10);
    expect(o.superCrit).toBeCloseTo(0.01);
    const n = 20000, counts = { nothing: 0, hit: 0, crit: 0, super: 0 };
    for (let i = 0; i < n; i++) {
      const r = gambleFree(s);
      counts[r.superCrit ? 'super' : r.kind]++;
    }
    expect(counts.nothing / n).toBeCloseTo(o.nothing, 1);
    expect(counts.hit / n).toBeCloseTo(o.hit, 1);
    expect(counts.crit / n).toBeCloseTo(o.crit, 1);
    expect(counts.super / n).toBeCloseTo(o.superCrit, 1);
  });
  it('without the ability the displayed odds are the plain odds', () => {
    const o = displayedOdds(withSekmeth(1, 9));
    // Base Shimmers at depth 1: 45% hit, 5% crit, the rest a miss.
    expect(o.hit).toBeCloseTo(0.45);
    expect(o.crit).toBeCloseTo(0.05);
    expect(o.nothing).toBeCloseTo(0.5);
    expect(o.superCrit).toBe(0);
  });
  it('the expected Shimmers per gamble include the Super Crit', () => {
    // Plain odds at depth 2: hit 55%, crit 10% for 2.
    expect(expectedPerGamble({ hit: 0.55, crit: 0.1 }, 2)).toBeCloseTo(0.75);
    // With Jackpot the 1% comes out of the crit: crit 9% for 2, Super Crit 1% for 20.
    expect(expectedPerGamble({ hit: 0.55, crit: 0.09, superCrit: 0.01 }, 2, 10)).toBeCloseTo(0.55 + 0.18 + 0.2);
  });
  it('the Super Crit comes out of Crit: Hit is unchanged, Crit drops by the Jackpot chance', () => {
    const d2 = displayedOdds(withSekmeth(2, 9)); // hit 55%, crit 10% before Jackpot
    expect(d2.hit).toBeCloseTo(0.55);
    expect(d2.crit).toBeCloseTo(0.09);
    expect(d2.superCrit).toBeCloseTo(0.01);
    expect(d2.nothing).toBeCloseTo(0.35);
    const d3 = displayedOdds(withSekmeth(3, 9)); // hit 65%, crit 10% before Jackpot
    expect(d3.hit).toBeCloseTo(0.65);
    expect(d3.crit).toBeCloseTo(0.09);
  });
});

describe('Bone refund on a miss', () => {
  it('refunds Bone on some misses at depth 2, never at depth 1, and never on a hit', () => {
    for (const [depth, expectRefunds] of [[1, false], [2, true]]) {
      const s = withSekmeth(depth, 11);
      let refunds = 0, misses = 0;
      for (let i = 0; i < 600; i++) {
        const bone = s.run.resources.bone;
        const r = gambleFree(s);
        if (r.kind === 'nothing') { misses++; if (r.refunded) { refunds++; expect(s.run.resources.bone).toBe(bone); } else expect(s.run.resources.bone).toBe(bone - 1); }
        else expect(r.refunded).toBe(false);
      }
      expect(refunds > 0).toBe(expectRefunds);
      if (expectRefunds) expect(refunds / misses).toBeGreaterThan(0.1); // about 20%
    }
  });
});

describe('Rarity weights (depth 3)', () => {
  it('raises Enlightened and higher by 50% and leaves Mortal alone', () => {
    const count = (depth) => {
      const s = withSekmeth(depth, 5);
      let high = 0, total = 0;
      for (let i = 0; i < 1500; i++) {
        for (const id of rollUpgradeOffer(s)) { total++; if (UPGRADES.find((u) => u.id === id).rarity !== 'mortal') high++; }
      }
      return high / total;
    };
    expect(count(3)).toBeGreaterThan(count(2) * 1.1);
    expect(RARITIES[0].weight).toBe(60); // the data itself is not mutated
  });
});

/** Open a level-up offer for the state. */
function openOffer(s) {
  s.run.pendingPicks = 1;
  advanceFlow(s);
  expect(s.run.offer).not.toBeNull();
}

describe('Reroll', () => {
  it('is not available without a pact or without an open offer', () => {
    const s = withSekmeth(0);
    openOffer(s);
    expect(rerollStatus(s)).toBeNull();
    expect(rerollOffer(s)).toBeNull();
    const t = withSekmeth(1);
    expect(rerollStatus(t)).toBeNull();
  });
  it('shows the fail chance, works once per level-up, and rolls cards and Grades again', () => {
    let rerolled = 0, failed = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const s = withSekmeth(1, seed);
      openOffer(s);
      expect(rerollStatus(s)).toMatchObject({ failChance: 0.3, used: false });
      const result = rerollOffer(s);
      if (result === 'failed') {
        failed++;
        expect(s.run.offer).toBeNull();
        expect(s.run.pendingPicks).toBe(0); // the pick is lost
        expect(s.run.offerGrades).toBeNull();
      } else {
        rerolled++;
        expect(result).toBe('rerolled');
        expect(s.run.offer).toHaveLength(3);
        expect(Object.keys(s.run.offerGrades).sort()).toEqual([...s.run.offer].sort());
        expect(rerollStatus(s).used).toBe(true);
        expect(rerollOffer(s)).toBeNull(); // only once
        expect(s.run.pendingPicks).toBe(1); // the pick is still there
      }
    }
    expect(failed / 200).toBeGreaterThan(0.18);
    expect(failed / 200).toBeLessThan(0.42);
    expect(rerolled).toBeGreaterThan(0);
  });
  it('the next level-up gets its own reroll', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const s = withSekmeth(1, seed);
      s.run.pendingPicks = 2;
      advanceFlow(s);
      if (rerollOffer(s) === 'rerolled') {
        const id = s.run.offer[0];
        s.run.offer = null; s.run.offerGrades = null; s.run.pendingPicks = 1; // as pickUpgrade would
        advanceFlow(s);
        expect(rerollStatus(s).used).toBe(false);
        return;
      }
    }
    throw new Error('no successful reroll in 50 seeds');
  });
  it('Steadier Reroll (depth 3) fails less often', () => {
    let failed = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const s = withSekmeth(3, seed);
      openOffer(s);
      expect(rerollStatus(s).failChance).toBe(0.15);
      if (rerollOffer(s) === 'failed') failed++;
    }
    expect(failed / 300).toBeGreaterThan(0.08);
    expect(failed / 300).toBeLessThan(0.24);
  });
  it('uses the seeded PRNG: same seed, same outcome, and the RNG state moves and is saved', () => {
    const run = (seed) => { const s = withSekmeth(1, seed); openOffer(s); const before = JSON.stringify(s.rng); const r = rerollOffer(s); return { r, offer: s.run.offer, moved: JSON.stringify(s.rng) !== before, saved: JSON.parse(JSON.stringify(s)).rng }; };
    const a = run(3), b = run(3);
    expect(a.r).toBe(b.r);
    expect(a.offer).toEqual(b.offer);
    expect(a.moved).toBe(true);
    expect(a.saved).toEqual(b.saved);
  });
});
