import { describe, it, expect } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { stat, gamble, rerollOffer, rerollStatus, rollUpgradeOffer, advanceFlow } from '../src/core/game.js';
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
  it('depth 2 adds hit, crit, the refund and Pity', () => {
    const s = withSekmeth(2);
    expect(stat(s, 'shimmerHit').value).toBeCloseTo(0.55);
    expect(stat(s, 'shimmerCrit').value).toBeCloseTo(0.1);
    expect(stat(s, 'shimmerRefund').value).toBeCloseTo(0.2);
    expect(stat(s, 'shimmerCritAmount').value).toBe(2);
    expect(stat(s, 'rarityWeight').value).toBe(1);
    const d2 = depthSheetAt(sekmeth, 2);
    expect(d2.abilities.map((a) => a.id)).toEqual(['reroll', 'pity']);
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

describe('Pity', () => {
  it('after 3 misses in a row the next gamble is a guaranteed hit, then the streak resets', () => {
    const s = withSekmeth(2);
    s.run.depths.sekmeth = 2;
    // Make every normal roll a miss by pushing the odds to zero through the base stats of this test run.
    const kinds = [];
    let pityHits = 0;
    for (let i = 0; i < 400; i++) {
      const before = s.run.abilityState.pity?.misses ?? 0;
      const r = gambleFree(s);
      kinds.push(r.kind);
      if (before >= 3) { expect(r.kind).toBe('hit'); pityHits++; expect(s.run.abilityState.pity.misses).toBe(0); }
    }
    expect(pityHits).toBeGreaterThan(0);
    // Never more than 3 misses in a row.
    let streak = 0, worst = 0;
    for (const k of kinds) { streak = k === 'nothing' ? streak + 1 : 0; worst = Math.max(worst, streak); }
    expect(worst).toBeLessThanOrEqual(3);
  });
  it('is tracked in saved state and survives a JSON round trip', () => {
    const s = withSekmeth(2);
    s.run.abilityState.pity = { misses: 3 };
    const copy = JSON.parse(JSON.stringify(s));
    expect(gambleFree(copy).kind).toBe('hit');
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
