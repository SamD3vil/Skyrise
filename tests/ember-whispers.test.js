import { describe, it, expect } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { tick, stat, stoke, stokeActive, emberPerSecond, catchWhisper, buyFollower, resourceAvailable, ratesPerSecond, gamble, pickPact, LISTENER_CAP, WHISPER_MIN_SECONDS, WHISPER_MAX_SECONDS } from '../src/core/game.js';
import { migrate, SAVE_VERSION } from '../src/core/save.js';
import { revealEntries } from '../src/core/congregation.js';
import { RESOURCES } from '../src/data/resources.js';
import { GODS } from '../src/data/gods.js';

/** Run 2: past every intro, with the three resource gods pacted so all four resources are open (no pick pop-ups interrupt the ticks). */
function run2(seed = 7) {
  const s = createInitialState(seed);
  s.run.number = 2;
  s.run.introDone = true;
  s.run.pactOffersMade = 2;
  s.run.pendingPicks = 0;
  s.run.pacts = ['sekmeth', 'garrak', 'aoqaa'];
  s.run.depths = { sekmeth: 1, garrak: 1, aoqaa: 1 };
  return s;
}
const ticks = (s, n) => { for (let i = 0; i < n; i++) tick(s); };
const noPopups = (s) => { s.run.xp = -1e9; return s; }; // keep level-ups from pausing the test

describe('availability', () => {
  it('Bone is always open; each other resource opens only with its god\'s pact', () => {
    const s = createInitialState(1);
    expect(['bone', 'ember', 'whispers', 'shimmers'].filter((r) => resourceAvailable(s, r))).toEqual(['bone']);
    s.run.pacts = ['garrak'];
    expect(['bone', 'ember', 'whispers', 'shimmers'].filter((r) => resourceAvailable(s, r))).toEqual(['bone', 'ember']);
    s.run.pacts = ['sekmeth', 'aoqaa'];
    expect(['bone', 'ember', 'whispers', 'shimmers'].filter((r) => resourceAvailable(s, r))).toEqual(['bone', 'whispers', 'shimmers']);
  });
  it('run 1 has Bone and Shimmers once Sekmeth is given', () => {
    const one = createInitialState(1);
    one.run.pacts = ['sekmeth'];
    expect(['bone', 'ember', 'whispers', 'shimmers'].filter((r) => resourceAvailable(one, r))).toEqual(['bone', 'shimmers']);
  });
  it('The Pantheon opens gods, not resources: a run 2 with no pact has Bone only', () => {
    const s = createInitialState(1);
    s.run.number = 2;
    s.meta.soulNodes = ['pantheon', 'capacity_1'];
    expect(['bone', 'ember', 'whispers', 'shimmers'].filter((r) => resourceAvailable(s, r))).toEqual(['bone']);
  });
  it('a pact shows its automation at once, without waiting for half the cost', () => {
    const s = createInitialState(1);
    s.run.number = 2; s.run.introDone = true; s.run.pactOffersMade = 2;
    s.meta.soulNodes = ['pantheon', 'capacity_1'];
    s.run.pactOffer = ['garrak', 'vyzemir'];
    expect(s.run.revealed.brazier).toBeUndefined();
    pickPact(s, 'garrak');
    expect(s.run.revealed.brazier).toBe(true);
    expect(s.run.revealed.autogambler).toBeUndefined(); // another resource's automation stays hidden
    s.run.pactOffer = ['vyzemir'];
    pickPact(s, 'vyzemir');
    expect(s.run.revealed.digger).toBeUndefined(); // Bone's Digger is not tied to a pact
  });
  it('each resource opens with the god who favors it (Bone with none)', () => {
    for (const r of RESOURCES) {
      if (r.unlockedBy === null) expect(r.id).toBe('bone');
      else expect(GODS.find((g) => g.id === r.unlockedBy)?.favoredResource).toBe(r.id);
    }
  });
  it('a pact taken mid-run opens its resource at once; a locked resource cannot be gambled', () => {
    const s = createInitialState(1);
    s.run.number = 2; s.run.introDone = true; s.run.pactOffersMade = 2;
    s.meta.soulNodes = ['pantheon', 'capacity_1'];
    s.run.resources.bone = 10;
    expect(gamble(s)).toBeNull(); // Shimmers locked: no gamble, no Bone spent
    expect(s.run.resources.bone).toBe(10);
    s.run.pactOffer = ['sekmeth', 'garrak'];
    expect(pickPact(s, 'sekmeth')).toBe(true);
    expect(resourceAvailable(s, 'shimmers')).toBe(true);
    expect(resourceAvailable(s, 'ember')).toBe(false);
    expect(gamble(s)).not.toBeNull();
    expect(s.run.resources.bone).toBeLessThan(10);
  });
  it('run 1 produces no Ember and spawns no Whispers', () => {
    const s = createInitialState(1);
    s.run.introDone = true; s.run.diggerIntroDone = true; s.run.pactOffersMade = 2;
    ticks(s, 600);
    expect(s.run.resources.ember).toBe(0);
    expect(s.run.whisper).toEqual({ next: null, spawn: null });
  });
});

describe('Ember', () => {
  it('starts with no passive income', () => {
    const s = noPopups(run2());
    expect(emberPerSecond(s)).toBe(0);
    ticks(s, 100);
    expect(s.run.resources.ember).toBe(0);
  });
  it('Braziers add 0.25/s each', () => {
    const s = run2();
    s.run.followers.brazier = 4;
    expect(emberPerSecond(s)).toBeCloseTo(1, 5);
  });
  it('with no income, Stoke gives a flat 5 Ember (and XP) and starts the cooldown, no burst', () => {
    const s = noPopups(run2());
    const xp = s.run.xp;
    expect(stoke(s)).toEqual({ flat: 5 });
    expect(s.run.resources.ember).toBe(5);
    expect(s.run.xp).toBeCloseTo(xp + 10 * stat(s, 'xpGain').value, 5); // 5 × 2 XP (× the test pacts' XP bonus)
    expect(stokeActive(s)).toBe(false);
    expect(stoke(s)).toBeNull(); // cooling
    ticks(s, 49);
    expect(stoke(s)).toBeNull();
    ticks(s, 1);
    expect(stoke(s)).toEqual({ flat: 5 });
  });
  it('the way in: four Stokes buy the first Brazier, then Stoke becomes the burst', () => {
    const s = noPopups(run2());
    for (let i = 0; i < 4; i++) { expect(stoke(s)).toEqual({ flat: 5 }); ticks(s, 100); }
    expect(buyFollower(s, 'brazier', 1)).toBe(1);
    expect(emberPerSecond(s)).toBeCloseTo(0.25, 5);
    expect(stoke(s)).toEqual({ flat: 0 });
    expect(stokeActive(s)).toBe(true);
    expect(emberPerSecond(s)).toBeCloseTo(0.75, 5);
  });
  it('the burst triples the whole rate for 5 s, then a 5 s cooldown starts when the burst ends', () => {
    const s = noPopups(run2());
    s.run.followers.brazier = 2; // 0.5/s
    expect(stoke(s)).toEqual({ flat: 0 });
    expect(emberPerSecond(s)).toBeCloseTo(1.5, 5);
    ticks(s, 30);
    expect(stokeActive(s)).toBe(true);
    expect(stoke(s)).toBeNull(); // still bursting, no re-stoke
    ticks(s, 20);
    expect(stokeActive(s)).toBe(false);
    expect(emberPerSecond(s)).toBeCloseTo(0.5, 5);
    expect(stoke(s)).toBeNull(); // burst just ended, cooling for 5 s
    ticks(s, 49);
    expect(stoke(s)).toBeNull();
    ticks(s, 1);
    expect(stoke(s)).toEqual({ flat: 0 }); // 10 s after the click, 5 s after the burst
  });
  it('Stoke is ignored in run 1', () => {
    expect(stoke(createInitialState(1))).toBeNull();
  });
  it('buying a Brazier costs Ember', () => {
    const s = run2();
    s.run.resources.ember = 20;
    expect(buyFollower(s, 'brazier', 1)).toBe(1);
    expect(s.run.resources.ember).toBe(0);
    expect(s.run.followers.brazier).toBe(1);
  });
});

describe('Whispers', () => {
  /** Tick until a Whisper shows; returns the ticks it took. */
  function untilSpawn(s, max = 600) {
    for (let i = 1; i <= max; i++) { tick(s); if (s.run.whisper.spawn) return i; }
    return -1;
  }
  it('first spawn lands 20 to 40 s in, at a spot inside the field', () => {
    const s = noPopups(run2());
    const t = untilSpawn(s, 500);
    expect(t).toBeGreaterThanOrEqual(WHISPER_MIN_SECONDS * 10);
    expect(t).toBeLessThanOrEqual(WHISPER_MAX_SECONDS * 10 + 1);
    const { x, y } = s.run.whisper.spawn;
    expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThan(1);
    expect(y).toBeGreaterThanOrEqual(0); expect(y).toBeLessThan(1);
  });
  it('catching gives 3 Whispers (and XP) and clears it', () => {
    const s = noPopups(run2());
    untilSpawn(s);
    const xp = s.run.xp;
    expect(catchWhisper(s)).toBe(3);
    expect(s.run.resources.whispers).toBe(3);
    expect(s.run.xp).toBeCloseTo(xp + 15 * stat(s, 'xpGain').value, 5); // 3 × 5 XP (× the test pacts' XP bonus)
    expect(s.run.whisper.spawn).toBeNull();
    expect(catchWhisper(s)).toBe(0);
  });
  it('an uncaught Whisper lasts 6 s and then fades', () => {
    const s = noPopups(run2());
    untilSpawn(s);
    ticks(s, 59);
    expect(s.run.whisper.spawn).not.toBeNull();
    ticks(s, 1);
    expect(s.run.whisper.spawn).toBeNull();
    expect(s.run.resources.whispers).toBe(0);
  });
  it('spawns keep coming, 20 to 40 s apart', () => {
    const s = noPopups(run2());
    const starts = [];
    let last = null;
    for (let i = 0; i < 2900; i++) {
      tick(s);
      const sp = s.run.whisper.spawn;
      if (sp && sp !== last) starts.push(s.run.tick);
      last = sp;
    }
    expect(starts.length).toBeGreaterThan(5);
    for (let i = 1; i < starts.length; i++) {
      expect(starts[i] - starts[i - 1]).toBeGreaterThanOrEqual(WHISPER_MIN_SECONDS * 10);
      expect(starts[i] - starts[i - 1]).toBeLessThanOrEqual(WHISPER_MAX_SECONDS * 10);
    }
  });
  it('Listeners auto-catch a share of spawns, capped', () => {
    // A run lasts 300 s, so add up 30 seeds: about 300 spawns each way.
    const total = (listeners) => {
      let caught = 0; let spawns = 0;
      for (let seed = 1; seed <= 30; seed++) {
        const s = noPopups(run2(seed));
        s.run.followers.listener = listeners;
        let next = null; // the schedule moves on each time one spawns (auto-caught ones vanish at once)
        for (let i = 0; i < 2900; i++) {
          tick(s);
          if (next !== null && s.run.whisper.next !== next) spawns++;
          next = s.run.whisper.next;
        }
        caught += s.run.resources.whispers / 3;
      }
      return { caught, spawns };
    };
    expect(total(0).caught).toBe(0);
    const half = total(5); // 50%
    const capped = total(50); // would be 500%, capped at 90%
    expect(LISTENER_CAP).toBe(0.9);
    expect(half.caught / half.spawns).toBeGreaterThan(0.35);
    expect(half.caught / half.spawns).toBeLessThan(0.65);
    expect(capped.caught / capped.spawns).toBeGreaterThan(0.8);
    expect(capped.caught / capped.spawns).toBeLessThan(1);
  });
  it('is deterministic for a seed', () => {
    const a = noPopups(run2(5)); const b = noPopups(run2(5));
    a.run.followers.listener = 3; b.run.followers.listener = 3;
    ticks(a, 3000); ticks(b, 3000);
    expect(a.run.resources.whispers).toBe(b.run.resources.whispers);
    expect(a.rng).toEqual(b.rng);
  });
  it('shows Listener income in the rates', () => {
    const s = run2();
    expect(ratesPerSecond(s).whispers).toBe(0);
    s.run.followers.listener = 5;
    expect(ratesPerSecond(s).whispers).toBeCloseTo((0.5 * 3) / 30, 5);
    expect(stat(s, 'listenerChance').value).toBeCloseTo(0.1, 5);
  });
});

describe('shop reveal and save', () => {
  it('Braziers and Listeners appear at half cost', () => {
    const s = run2();
    s.run.resources.ember = 10; s.run.resources.whispers = 2.5;
    revealEntries(s);
    expect(s.run.revealed).toMatchObject({ brazier: true, listener: true });
  });
  it('v7 saves gain Stoke and Whisper state', () => {
    const out = migrate({ version: 7, state: { run: { tick: 5 } } });
    expect(out.version).toBe(SAVE_VERSION);
    expect(out.state.run.stoke).toEqual({ until: 0, readyAt: 0 });
    expect(out.state.run.whisper).toEqual({ next: null, spawn: null });
  });
});
