import { describe, it, expect } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { tick, stat, gain, pickUpgrade, DIGGER_INTRO_SECONDS, POPUP_COOLDOWN_SECONDS, isPaused, ratesPerSecond, buyFollower, buyRite, riteStatus, advanceDialogue, advanceFlow, startNewRun, endRun, isGodUnlocked, activeModifiers, clickBone } from '../src/core/game.js';
import { unitCost, bulkCost, maxAffordable, revealEntries } from '../src/core/congregation.js';
import { FOLLOWERS } from '../src/data/congregation.js';
import { migrate, SAVE_VERSION } from '../src/core/save.js';
import { visibleTabs, currentTab } from '../src/ui/nav.js';

const digger = FOLLOWERS.find((f) => f.id === 'digger');

/** Run 1, past all intro dialogue, with Sekmeth's pact. */
function play(seed = 5) {
  const s = createInitialState(seed);
  s.run.introDone = true;
  s.run.diggerIntroDone = true;
  s.run.pactOffersMade = 2;
  s.run.pacts = ['sekmeth'];
  s.run.depths = { sekmeth: 1 };
  s.run.congregation = true;
  return s;
}
const ticks = (s, n) => { for (let i = 0; i < n; i++) tick(s); };

describe('follower costs', () => {
  it('grow as ceil(base × 1.15^owned)', () => {
    expect([0, 1, 2, 3, 10].map((n) => unitCost(digger, n))).toEqual([10, 12, 14, 16, 41]);
  });
  it('bulk cost is the sum of each unit', () => {
    expect(bulkCost(digger, 0, 3)).toBe(10 + 12 + 14);
    expect(bulkCost(digger, 5, 0)).toBe(0);
  });
  it('max affordable', () => {
    expect(maxAffordable(digger, 0, 9)).toBe(0);
    expect(maxAffordable(digger, 0, 36)).toBe(3);
    expect(maxAffordable(digger, 0, 35)).toBe(2);
  });
});

describe('buying followers', () => {
  it('x1, x10 and max spend the right amount', () => {
    const s = play();
    s.run.resources.bone = 1000;
    expect(buyFollower(s, 'digger', 1)).toBe(1);
    expect(s.run.resources.bone).toBe(990);
    expect(buyFollower(s, 'digger', 10)).toBe(10);
    expect(s.run.followers.digger).toBe(11);
    expect(s.run.resources.bone).toBe(990 - bulkCost(digger, 1, 10));
    const n = buyFollower(s, 'digger', 'max');
    expect(n).toBeGreaterThan(0);
    expect(s.run.resources.bone).toBeLessThan(unitCost(digger, s.run.followers.digger));
  });
  it('x10 without enough resource buys nothing', () => {
    const s = play();
    s.run.resources.bone = 50;
    expect(buyFollower(s, 'digger', 10)).toBe(0);
    expect(s.run.resources.bone).toBe(50);
    expect(s.run.followers.digger ?? 0).toBe(0);
  });
  it('spending never costs XP', () => {
    const s = play();
    s.run.resources.bone = 10;
    s.run.xp = 4;
    buyFollower(s, 'digger', 1);
    expect(s.run.xp).toBe(4);
  });
});

describe('followers at work', () => {
  it('Diggers make 0.5 Bone/s each and award XP like any gain', () => {
    const s = play();
    s.run.followers.digger = 4;
    ticks(s, 10); // 1 second
    expect(s.run.resources.bone).toBeCloseTo(2);
    expect(s.run.xp).toBeCloseTo(2);
    expect(ratesPerSecond(s).bone).toBeCloseTo(2);
  });
  it('do nothing while game time is paused', () => {
    const s = play();
    s.run.followers.digger = 4;
    s.run.followers.autogambler = 2;
    s.run.resources.bone = 5;
    s.run.dialogue = { id: 'sekmeth_intro', line: 0 };
    ticks(s, 100);
    expect(s.run.resources.bone).toBe(5);
    expect(s.run.tick).toBe(0);
    s.run.dialogue = null;
    s.run.offer = ['nimble_fingers'];
    ticks(s, 100);
    expect(s.run.resources.bone).toBe(5);
  });
  it('an Auto-gambler gambles once per 2 s, consuming 1 Bone each', () => {
    const s = play();
    s.run.followers.autogambler = 1;
    s.run.resources.bone = 10;
    ticks(s, 19);
    expect(s.run.resources.bone).toBe(10);
    ticks(s, 1);
    expect(s.run.resources.bone).toBe(9);
    ticks(s, 20);
    expect(s.run.resources.bone).toBe(8);
  });
  it('uses the seeded RNG: same seed, same Shimmers; and it advances the RNG state', () => {
    const run = (seed) => { const s = play(seed); s.run.level = 200; s.run.followers.autogambler = 5; s.run.resources.bone = 5000; ticks(s, 1000); return s; };
    const a = run(7), b = run(7), c = run(8);
    expect(a.run.resources.shimmers).toBe(b.run.resources.shimmers);
    expect(a.rng.s).toBe(b.rng.s);
    expect(a.rng.s).not.toBe(play(7).rng.s);
    expect(a.run.resources.shimmers).toBeGreaterThan(0);
    expect(c.run.resources.shimmers).not.toBe(a.run.resources.shimmers);
  });
  it('idles with no Bone, never goes negative, and resumes when Bone arrives', () => {
    const s = play();
    s.run.followers.autogambler = 2;
    s.run.resources.bone = 0;
    ticks(s, 100);
    expect(s.run.resources.bone).toBe(0);
    expect(s.run.resources.shimmers).toBe(0);
    s.run.resources.bone = 1;
    ticks(s, 1); // progress was kept at one gamble, so it fires at once
    expect(s.run.resources.bone).toBe(0);
  });
  it('its Shimmers use the normal odds (about 0.55 per gamble)', () => {
    const s = play();
    s.run.pacts = []; // no pact bonus, base odds
    s.run.level = 200; // no level-up screens to pause the test
    s.run.followers.autogambler = 200;
    s.run.resources.bone = 1000000;
    ticks(s, 1000);
    const gambles = 1000000 - s.run.resources.bone;
    expect(gambles).toBeGreaterThan(9000);
    expect(s.run.resources.shimmers / gambles).toBeGreaterThan(0.5);
    expect(s.run.resources.shimmers / gambles).toBeLessThan(0.6);
  });
});

describe('rites', () => {
  it('Bone Charm: one-time, +1 per click, shows its source', () => {
    const s = play();
    s.run.resources.bone = 100;
    expect(buyRite(s, 'bone_charm')).toBe(true);
    expect(s.run.resources.bone).toBe(50);
    expect(buyRite(s, 'bone_charm')).toBe(false); // once per run
    expect(stat(s, 'boneClick').value).toBe(2);
    expect(activeModifiers(s).some((m) => m.source.type === 'rite' && m.source.name === 'Bone Charm')).toBe(true);
    expect(clickBone(s)).toBe(2);
  });
  it('Sharpened Spades needs 5 Diggers, then doubles their output', () => {
    const s = play();
    s.run.resources.bone = 1000;
    s.run.followers.digger = 4;
    expect(riteStatus(s, 'sharpened_spades')).toMatchObject({ requirementMet: false, canBuy: false });
    expect(buyRite(s, 'sharpened_spades')).toBe(false);
    s.run.followers.digger = 5;
    expect(buyRite(s, 'sharpened_spades')).toBe(true);
    expect(stat(s, 'diggerOutput').value).toBe(1);
    expect(ratesPerSecond(s).boneMade).toBe(5);
  });
  it('Weighted Bones needs 3 Auto-gamblers, then they gamble twice as fast', () => {
    const s = play();
    s.run.resources.shimmers = 25;
    s.run.followers.autogambler = 2;
    expect(buyRite(s, 'weighted_bones')).toBe(false);
    s.run.followers.autogambler = 3;
    expect(buyRite(s, 'weighted_bones')).toBe(true);
    expect(s.run.resources.shimmers).toBe(0);
    s.run.followers.autogambler = 1;
    s.run.resources.bone = 10;
    ticks(s, 20);
    expect(s.run.resources.bone).toBe(8); // 2 gambles in 2 s instead of 1
  });
  it('cannot be bought without enough resource', () => {
    const s = play();
    s.run.resources.bone = 49;
    expect(riteStatus(s, 'bone_charm').canAfford).toBe(false);
    expect(buyRite(s, 'bone_charm')).toBe(false);
  });
});

describe('shop reveal and reset', () => {
  it('entries appear at half their cost and stay', () => {
    const s = play();
    s.run.resources.bone = 4;
    revealEntries(s);
    expect(s.run.revealed.digger).toBeUndefined();
    s.run.resources.bone = 5;
    revealEntries(s);
    expect(s.run.revealed.digger).toBe(true);
    s.run.resources.bone = 0;
    revealEntries(s);
    expect(s.run.revealed.digger).toBe(true);
    expect(s.run.revealed.bone_charm).toBeUndefined();
  });
  it('followers and rites reset each run', () => {
    const s = play();
    s.run.followers.digger = 3;
    s.run.rites.bone_charm = true;
    endRun(s);
    startNewRun(s);
    expect(s.run.followers).toEqual({});
    expect(s.run.rites).toEqual({});
    expect(s.run.revealed).toEqual({});
    expect(s.run.congregation).toBe(true); // later runs have the tab from the start
  });
});

describe("Sekmeth's Digger intro (run 1)", () => {
  const intro = () => { const s = play(); s.run.level = 200; s.run.diggerIntroDone = false; s.run.congregation = false; return s; };
  const T = (sec) => sec * 10;

  it('is time-based: not at level 2, not before 75 s, then fires', () => {
    const s = intro();
    s.run.level = 1;
    gain(s, 'bone', 30); // several levels, but a level-up pick is not the trigger
    while (s.run.offer) pickUpgrade(s, s.run.offer[0]);
    s.run.lastPopupTick = 0;
    expect(s.run.dialogue).toBeNull();
    ticks(s, T(DIGGER_INTRO_SECONDS) - 1);
    expect(s.run.dialogue).toBeNull();
    ticks(s, 1);
    expect(s.run.dialogue?.id).toBe('sekmeth_digger');
  });
  it('waits until 20 s after the last pick or dialogue', () => {
    const s = intro();
    ticks(s, T(DIGGER_INTRO_SECONDS) - 1);
    s.run.lastPopupTick = s.run.tick; // a pick just closed
    ticks(s, T(POPUP_COOLDOWN_SECONDS) - 1);
    expect(s.run.dialogue).toBeNull();
    ticks(s, 1);
    expect(s.run.dialogue?.id).toBe('sekmeth_digger');
  });
  it('never opens over another screen, and fires once it has closed (after the cooldown)', () => {
    const s = intro();
    ticks(s, T(DIGGER_INTRO_SECONDS) - 1);
    s.run.lastPopupTick = s.run.tick;
    s.run.offer = ['nimble_fingers'];
    s.run.pendingPicks = 1;
    ticks(s, 500); // paused: game time does not pass, nothing fires
    expect(s.run.dialogue).toBeNull();
    pickUpgrade(s, 'nimble_fingers'); // closing it restarts the 20 s cooldown
    ticks(s, T(POPUP_COOLDOWN_SECONDS) - 1);
    expect(s.run.dialogue).toBeNull();
    ticks(s, 1);
    expect(s.run.dialogue?.id).toBe('sekmeth_digger');
  });
  it('needs a pact first', () => {
    const s = intro();
    s.run.pacts = [];
    ticks(s, T(200));
    expect(s.run.dialogue).toBeNull();
  });
  it('pauses time, and ending it reveals the Congregation tab with a Digger', () => {
    const s = intro();
    expect(visibleTabs(s).map((t) => t.id)).toEqual(['resources', 'upgrades', 'gods']);
    ticks(s, T(DIGGER_INTRO_SECONDS));
    expect(s.run.dialogue?.id).toBe('sekmeth_digger');
    expect(isPaused(s)).toBe(true);
    expect(s.run.congregation).toBe(false); // revealed when the dialogue ends
    while (s.run.dialogue) advanceDialogue(s);
    expect(s.run.congregation).toBe(true);
    expect(s.run.revealed.digger).toBe(true);
    expect(visibleTabs(s).map((t) => t.id)).toEqual(['resources', 'congregation', 'upgrades', 'gods']);
    expect(s.run.lastPopupTick).toBe(s.run.tick);
  });
  it('does not repeat, and does not fire in later runs', () => {
    const s = play();
    s.run.number = 2;
    s.run.diggerIntroDone = true;
    ticks(s, T(300));
    expect(s.run.dialogue).toBeNull();
  });
});

describe('tabs and the locked-god rule', () => {
  it('switching tabs never changes state or pauses game time', () => {
    const s = play();
    const before = JSON.stringify(s);
    for (const t of visibleTabs(s)) currentTab(s, t.id);
    expect(JSON.stringify(s)).toBe(before);
    expect(isPaused(s)).toBe(false);
    const t = s.run.tick;
    tick(s);
    expect(s.run.tick).toBe(t + 1);
  });
  it('falls back to the first tab when the chosen one is hidden', () => {
    const s = play();
    s.run.congregation = false;
    expect(currentTab(s, 'congregation')).toBe('resources');
  });
  it('only Sekmeth is unlocked in run 1 and until The Pantheon is bought; all four after', () => {
    const s = play();
    expect(['sekmeth', 'vyzemir', 'garrak', 'aoqaa'].filter((g) => isGodUnlocked(s, g))).toEqual(['sekmeth']);
    s.run.number = 2;
    expect(['sekmeth', 'vyzemir', 'garrak', 'aoqaa'].filter((g) => isGodUnlocked(s, g))).toEqual(['sekmeth']);
    s.meta.soulNodes = ['pantheon'];
    expect(['sekmeth', 'vyzemir', 'garrak', 'aoqaa'].every((g) => isGodUnlocked(s, g))).toBe(true);
  });
});

describe('save v5 → v6', () => {
  it('adds the last pop-up time', () => {
    expect(migrate({ version: 5, state: { run: { tick: 123 } } }).state.run.lastPopupTick).toBe(123);
  });
});

describe('save v4 → v5', () => {
  it('adds Congregation state; run 1 still gets the intro, later runs skip it', () => {
    const one = migrate({ version: 4, state: { run: { number: 1 }, meta: {} } });
    expect(one.version).toBe(SAVE_VERSION);
    expect(one.state.run).toMatchObject({ followers: {}, rites: {}, revealed: {}, congregation: false, diggerIntroDone: false, acc: { gamble: 0 } });
    const two = migrate({ version: 4, state: { run: { number: 3 }, meta: {} } });
    expect(two.state.run).toMatchObject({ congregation: true, diggerIntroDone: true });
  });
});

describe('save v6 → v7', () => {
  it('seeds the codex with what the saved run owns and was offered', () => {
    const out = migrate({ version: 6, state: { meta: {}, run: { upgrades: { nimble_fingers: 2 }, offer: ['loaded_coin', 'nimble_fingers'] } } });
    expect(out.version).toBe(SAVE_VERSION);
    expect(new Set(out.state.meta.seenUpgrades)).toEqual(new Set(['nimble_fingers', 'loaded_coin']));
  });
});
