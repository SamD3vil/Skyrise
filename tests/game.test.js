import { describe, it, expect } from 'vitest';
import { deepenStatus } from '../src/core/pacts.js';
import { TickAccumulator } from '../src/core/loop.js';
import { createInitialState } from '../src/core/state.js';
import { tick, clickBone, pickUpgrade, durationTicks, endRun, isPaused, advanceDialogue, pickPact, startNewRun, gain, debugOffer, stat, rollUpgradeOffer, markSeen, pactCapacity, BASE_PACT_CAPACITY, pactCapacityUsed, freePactCapacity, declinePact } from '../src/core/game.js';
import { rollOffer } from '../src/core/offers.js';
import { makeRng } from '../src/core/rng.js';
import { RARITIES, TUTORIAL_RARITIES } from '../src/data/rarities.js';
import { xpToNext } from '../src/core/xp.js';
import { UPGRADES, stackLimit } from '../src/data/upgrades.js';

describe('tick accumulator', () => {
  it('emits fixed ticks and keeps the remainder', () => {
    const a = new TickAccumulator();
    expect(a.advance(150)).toBe(1);
    expect(a.advance(50)).toBe(1);
  });
  it('caps huge deltas', () => {
    expect(new TickAccumulator().advance(60000)).toBe(2); // capped at 250 ms
  });
  it('applies the speed multiplier', () => {
    expect(new TickAccumulator().advance(100, 10)).toBe(10);
  });
});

/** A run-1 state that is past the intro and has Sekmeth's pact. */
function withPact(seed = 3) {
  const s = createInitialState(seed);
  s.run.introDone = true;
  s.run.diggerIntroDone = true; // the level-2 Digger dialogue has its own tests
  s.run.pactOffersMade = 1;
  s.run.pacts = ['sekmeth'];
  return s;
}

describe('run', () => {
  it('tutorial lasts 5 minutes of ticks and then ends with 1 Soul', () => {
    const s = createInitialState(1);
    expect(durationTicks(s)).toBe(3000);
    for (let i = 0; i < 2999; i++) tick(s);
    expect(s.run.ended).toBe(false);
    tick(s);
    expect(s.run.ended).toBe(true);
    expect(s.meta.souls).toBe(1);
  });
  it('ending early gives fewer Souls (rounded down)', () => {
    const s = createInitialState(1);
    for (let i = 0; i < 100; i++) tick(s);
    endRun(s);
    expect(s.meta.souls).toBe(0);
  });
  it('level-up opens a pick that pauses game time', () => {
    const s = withPact();
    for (let i = 0; i < xpToNext(1); i++) clickBone(s); // 1 XP per Bone
    expect(s.run.level).toBe(2);
    expect(s.run.offer).toHaveLength(3);
    expect(isPaused(s)).toBe(true);
    const t = s.run.tick;
    tick(s);
    expect(s.run.tick).toBe(t);
    pickUpgrade(s, s.run.offer[0]);
    expect(s.run.offer).toBeNull();
    tick(s);
    expect(s.run.tick).toBe(t + 1);
  });
  it('tutorial offers only Mortal and Enlightened cards', () => {
    const s = createInitialState(9);
    const rarities = RARITIES.filter((r) => TUTORIAL_RARITIES.includes(r.id));
    const pool = UPGRADES.filter((u) => u.god === 'sekmeth');
    const rng = makeRng(1);
    for (let i = 0; i < 200; i++) {
      for (const id of rollOffer(rng, pool, {}, rarities)) {
        expect(TUTORIAL_RARITIES).toContain(UPGRADES.find((u) => u.id === id).rarity);
      }
    }
  });
});

describe('pact slot cap', () => {
  it('run 1 has no pact slots until Sekmeth is encountered, then one', () => {
    const s = createInitialState(1);
    expect(pactCapacity(s)).toBe(0);
    for (let i = 0; i < 10; i++) clickBone(s); // Sekmeth's intro opens (INTRO_CLICKS)
    expect(pactCapacity(s)).toBe(1);
    while (s.run.dialogue) advanceDialogue(s);
    expect(s.run.pactOffer).toEqual(['sekmeth']); // the one slot is offered
    pickPact(s, 'sekmeth');
    expect(pactCapacity(s)).toBe(1);
  });
  it('run 2 onward has BASE_PACT_CAPACITY slots from the start, plus Pact Capacity nodes', () => {
    const s = createInitialState(1);
    s.meta.runsCompleted = 1;
    startNewRun(s);
    expect(s.run.number).toBe(2);
    expect(pactCapacity(s)).toBe(BASE_PACT_CAPACITY);
    s.meta.soulNodes = ['pantheon', 'capacity_1'];
    expect(pactCapacity(s)).toBe(2);
    expect(BASE_PACT_CAPACITY).toBe(1);
  });
});

describe('debug offer', () => {
  it('with no pact it uses the Unaligned boons, and falls back to any god for tiers they lack', () => {
    const s = createInitialState(1);
    expect(debugOffer(s, 'mortal')).toBe(true);
    expect(s.run.offer).toHaveLength(3);
    expect(s.run.offer.every((id) => UPGRADES.find((u) => u.id === id).god === 'unaligned')).toBe(true);
    s.run.offer = null;
    expect(debugOffer(s, 'godly')).toBe(true);
    expect(s.run.offer).toHaveLength(3);
  });
  it('with a pact it uses that god\u2019s cards', () => {
    const s = withPact();
    s.run.pacts = ['vyzemir'];
    debugOffer(s, 'mortal');
    expect(s.run.offer.every((id) => UPGRADES.find((u) => u.id === id).god === 'vyzemir')).toBe(true);
  });
  it('opens a pick of the chosen rarity, or one of each', () => {
    const s = withPact();
    expect(debugOffer(s, 'godly')).toBe(true);
    expect(s.run.offer.map((id) => UPGRADES.find((u) => u.id === id).rarity)).toEqual(['godly', 'godly']);
    expect(isPaused(s)).toBe(true);
    expect(debugOffer(s, 'mortal')).toBe(false); // a screen is already open
    pickUpgrade(s, s.run.offer[0]);
    expect(s.run.pendingPicks).toBe(0);
    debugOffer(s, 'all');
    expect(s.run.offer).toHaveLength(5);
  });
});

describe('pacts and dialogue', () => {
  it('a new game has no pact; Sekmeth speaks after a few clicks and pauses time', () => {
    const s = createInitialState(1);
    expect(s.run.pacts).toEqual([]);
    for (let i = 0; i < 9; i++) clickBone(s);
    expect(s.run.dialogue).toBeNull();
    clickBone(s);
    expect(s.run.dialogue).toEqual({ id: 'sekmeth_intro', line: 0 });
    expect(isPaused(s)).toBe(true);
    expect(clickBone(s)).toBe(0);
  });
  it('finishing the dialogue offers a pact with only Sekmeth in run 1', () => {
    const s = createInitialState(1);
    for (let i = 0; i < 10; i++) clickBone(s);
    while (s.run.dialogue) advanceDialogue(s);
    expect(s.run.pactOffer).toEqual(['sekmeth']);
    expect(pickPact(s, 'vyzemir')).toBe(false);
    expect(pickPact(s, 'sekmeth')).toBe(true);
    expect(s.run.pacts).toEqual(['sekmeth']);
    expect(isPaused(s)).toBe(false);
  });
  it('run 1 makes no further god offers (Sekmeth is given)', () => {
    const s = withPact();
    gain(s, 'bone', 2000); // plenty of levels
    expect(s.run.level).toBeGreaterThanOrEqual(5);
    expect(s.run.pactOffer).toBeNull();
    expect(s.run.pactOffersMade).toBe(1);
    expect(s.run.offer).not.toBeNull();
  });
  it('later runs start with a 3-god pact offer, then a second at level 5', () => {
    const s = createInitialState(11);
    s.meta.soulNodes = ['pantheon', 'capacity_1'];
    endRun(s);
    startNewRun(s);
    expect(s.run.number).toBe(2);
    expect(s.run.pactOffer).toHaveLength(3);
    const first = s.run.pactOffer[0];
    pickPact(s, first);
    expect(s.run.pacts).toEqual([first]);
    expect(s.run.pactOffer).toBeNull();
    gain(s, 'bone', 1000); // reach level 5+
    expect(s.run.pactOffer).toHaveLength(3);
    expect(s.run.pactOffer).not.toContain(first);
    expect(s.run.offer).toBeNull(); // pact choice comes before the upgrade pick
    pickPact(s, s.run.pactOffer[0]);
    expect(s.run.pacts).toHaveLength(2);
    expect(s.run.offer).not.toBeNull();
  });
  it('god upgrades come only from pacted gods', () => {
    const s = createInitialState(5);
    s.run.pacts = ['vyzemir'];
    s.run.introDone = true; s.run.diggerIntroDone = true; s.run.pactOffersMade = 2;
    gain(s, 'bone', xpToNext(1));
    expect(s.run.offer.every((id) => UPGRADES.find((u) => u.id === id).god === 'vyzemir')).toBe(true);
  });
});

describe('offers: repeatable Mortal tier, unique higher tiers', () => {
  const byId = (id) => UPGRADES.find((u) => u.id === id);
  const withPacts = (...gods) => { const s = withPact(gods[0]); s.run.pacts = gods; return s; };
  const offers = (s, n, fn = () => {}) => Array.from({ length: n }, (_, seed) => { s.rng.s = seed; fn(s); return rollUpgradeOffer(s); });

  it('stack limits: Mortal unlimited, higher tiers 1, unless an entry sets its own max', () => {
    for (const u of UPGRADES) {
      if (u.max !== undefined) expect(stackLimit(u)).toBe(u.max);
      else expect(stackLimit(u)).toBe(u.rarity === 'mortal' ? Infinity : 1);
    }
    expect(stackLimit(byId('nimble_fingers'))).toBe(Infinity);
    expect(stackLimit(byId('sleight_of_hand'))).toBe(1);
  });
  it('every god has at least 3 Mortal cards, so one pact can always fill 3 distinct cards', () => {
    for (const god of ['sekmeth', 'vyzemir', 'garrak', 'aoqaa', 'unaligned']) {
      expect(UPGRADES.filter((u) => u.god === god && u.rarity === 'mortal').length).toBeGreaterThanOrEqual(3);
    }
  });
  it('Mortal stays in the pool no matter how many you own', () => {
    const s = withPact();
    for (const u of UPGRADES.filter((x) => x.rarity === 'mortal')) s.run.upgrades[u.id] = [50];
    const seen = new Set(offers(s, 100).flat());
    expect(seen.has('nimble_fingers')).toBe(true);
    expect(seen.has('rigged_table')).toBe(true);
  });
  it('higher tiers leave the pool once taken (or at their own max)', () => {
    const s = withPact();
    s.run.upgrades.sleight_of_hand = [1]; // unique
    s.run.upgrades.snake_eyes = [1]; // max 2: still offered
    const seen = new Set(offers(s, 400).flat());
    expect(seen.has('sleight_of_hand')).toBe(false);
    expect(seen.has('snake_eyes')).toBe(true);
    s.run.upgrades.snake_eyes = [2];
    expect(new Set(offers(s, 400).flat()).has('snake_eyes')).toBe(false);
  });
  it('a rarity with nothing eligible falls back down to Mortal', () => {
    const s = withPact();
    s.run.number = 2; // all rarities allowed
    for (const u of UPGRADES.filter((x) => x.rarity !== 'mortal')) s.run.upgrades[u.id] = [stackLimit(u)];
    for (const offer of offers(s, 200)) {
      expect(offer).toHaveLength(3);
      expect(offer.every((id) => byId(id).rarity === 'mortal')).toBe(true);
    }
  });
  it('always offers 3 distinct cards with at least one pact, for every god', () => {
    for (const god of ['sekmeth', 'vyzemir', 'garrak', 'aoqaa']) {
      for (const offer of offers(withPacts(god), 100)) {
        expect(offer).toHaveLength(3);
        expect(new Set(offer).size).toBe(3);
        expect(offer.every((id) => byId(id).god === god)).toBe(true);
      }
    }
  });
  it('draws only from pacted gods', () => {
    const seen = new Set(offers(withPacts('vyzemir', 'aoqaa'), 200).flat().map((id) => byId(id).god));
    expect([...seen].sort()).toEqual(['aoqaa', 'vyzemir']);
  });
  it('boons are ordinary Mortal cards in the normal draw (about 60% of cards)', () => {
    const s = withPact();
    s.run.number = 2;
    const cards = offers(s, 1500).flat().map((id) => byId(id));
    const mortal = cards.filter((u) => u.rarity === 'mortal').length / cards.length;
    expect(mortal).toBeGreaterThan(0.5);
    expect(mortal).toBeLessThan(0.75);
  });
  it('run 1 only offers Mortal and Enlightened; later runs can offer the rarer tiers', () => {
    const run1 = withPact();
    expect(new Set(offers(run1, 500).flat().map((id) => byId(id).rarity))).toEqual(new Set(['mortal', 'enlightened']));
    const run2 = withPact();
    run2.run.number = 2;
    const tiers = new Set(offers(run2, 1500).flat().map((id) => byId(id).rarity));
    expect(tiers.has('mythic')).toBe(true);
    expect(tiers.has('godly')).toBe(true);
  });
  it('Unaligned Mortal boons appear only when the run has no pact', () => {
    const none = createInitialState(1);
    for (const offer of offers(none, 50)) {
      expect(offer).toHaveLength(3);
      expect(offer.every((id) => byId(id).god === 'unaligned')).toBe(true);
    }
    for (const offer of offers(withPact(), 200)) expect(offer.some((id) => byId(id).god === 'unaligned')).toBe(false);
  });
  it('is deterministic for a seed, and the seed state advances', () => {
    const a = withPact(42), b = withPact(42);
    expect(rollUpgradeOffer(a)).toEqual(rollUpgradeOffer(b));
    expect(rollUpgradeOffer(a)).toEqual(rollUpgradeOffer(b));
    expect(a.rng.s).toBe(b.rng.s);
    expect(a.rng.s).not.toBe(withPact(42).rng.s);
  });
  it('picking a Mortal card repeatedly stacks it through the modifier pipeline', () => {
    const s = withPact();
    const rate0 = stat(s, 'autoGambleRate').value;
    for (let i = 0; i < 6; i++) {
      s.run.offer = ['loose_change', 'marked_card', 'rigged_table'];
      s.run.pendingPicks = 1;
      pickUpgrade(s, 'rigged_table');
    }
    expect(s.run.upgrades.rigged_table).toEqual([6]);
    expect(stat(s, 'autoGambleRate').value).toBeCloseTo(rate0 * Math.pow(1.05, 6));
  });
});

describe('Upgrades codex (seen upgrades)', () => {
  it('starts empty and records every card of an offer, whether or not it is picked', () => {
    const s = withPact();
    expect(s.meta.seenUpgrades).toEqual([]);
    gain(s, 'bone', xpToNext(1));
    expect(s.run.offer).toHaveLength(3);
    expect(new Set(s.meta.seenUpgrades)).toEqual(new Set(s.run.offer));
    const picked = s.run.offer[0];
    pickUpgrade(s, picked);
    expect(s.meta.seenUpgrades).toContain(picked);
  });
  it('has no duplicates, and survives into the next run', () => {
    const s = withPact();
    markSeen(s, ['nimble_fingers', 'nimble_fingers', 'loaded_coin']);
    markSeen(s, ['nimble_fingers']);
    expect(s.meta.seenUpgrades).toEqual(['nimble_fingers', 'loaded_coin']);
    endRun(s);
    startNewRun(s);
    expect(s.meta.seenUpgrades).toEqual(['nimble_fingers', 'loaded_coin']);
  });
  it('debug picks count as seen too', () => {
    const s = withPact();
    debugOffer(s, 'godly');
    expect(s.meta.seenUpgrades).toEqual(s.run.offer);
  });
});

describe('pact capacity offers', () => {
  /** Run 2 with the given cap (1 or 2), past the first offer decision. */
  function runWithCap(cap, seed = 21) {
    const s = createInitialState(seed);
    s.meta.soulNodes = cap === 2 ? ['pantheon', 'capacity_1'] : ['pantheon'];
    endRun(s);
    startNewRun(s);
    return s;
  }
  it('counts capacity as the sum of pact depths', () => {
    const s = runWithCap(2);
    expect(pactCapacityUsed(s)).toBe(0);
    pickPact(s, s.run.pactOffer[0]);
    expect(pactCapacityUsed(s)).toBe(1);
    s.run.depths[s.run.pacts[0]] = 2;
    expect(freePactCapacity(s)).toBe(0);
  });
  it('makes no offer when capacity is full, but keeps counting the offer slots', () => {
    const s = runWithCap(1);
    pickPact(s, s.run.pactOffer[0]);
    gain(s, 'bone', 1000);
    expect(s.run.pactOffer).toBeNull();
    expect(s.run.pactOffersMade).toBeGreaterThanOrEqual(2);
  });
  it('declining keeps capacity free and offers again 5 levels later', () => {
    const s = runWithCap(1);
    expect(declinePact(s)).toBe(true);
    expect(s.run.pacts).toEqual([]);
    expect(freePactCapacity(s)).toBe(1);
    expect(s.run.pactOffer).toBeNull();
    gain(s, 'bone', 1000);
    expect(s.run.level).toBeGreaterThanOrEqual(5);
    expect(s.run.pactOffer).toHaveLength(3);
  });
  it('cannot decline in run 1, or when nothing is on offer', () => {
    const s = createInitialState(1);
    for (let i = 0; i < 10; i++) clickBone(s);
    while (s.run.dialogue) advanceDialogue(s);
    expect(declinePact(s)).toBe(false);
    expect(s.run.pactOffer).toEqual(['sekmeth']);
    const t = runWithCap(1);
    declinePact(t);
    expect(declinePact(t)).toBe(false);
  });
  it('declining everything leaves the run Unaligned (upgrade offers still come)', () => {
    const s = runWithCap(1);
    declinePact(s);
    gain(s, 'bone', 200);
    expect(s.run.level).toBeGreaterThan(1);
    expect(s.run.level).toBeLessThan(5); // before the next god offer
    expect(s.run.offer).not.toBeNull();
  });
  it('deepening needs 1 free capacity', () => {
    const s = runWithCap(1);
    pickPact(s, 'sekmeth' === s.run.pactOffer[0] ? 'sekmeth' : s.run.pactOffer[0]);
    const id = s.run.pacts[0];
    const cap = deepenStatus(s, id).requirements.find((r) => r.type === 'capacity');
    expect(cap).toMatchObject({ ok: false, label: '1 Pact Capacity' });
    s.meta.soulNodes.push('capacity_1');
    expect(deepenStatus(s, id).requirements.find((r) => r.type === 'capacity')?.ok).toBe(true);
  });
});
