import { describe, it, expect } from 'vitest';
import { createInitialState, createRun } from '../src/core/state.js';
import { stat, activeModifiers, endRun, startNewRun, pickPact, openManage, closeManage, isPaused, tick, gain } from '../src/core/game.js';
import { deepenStatus, deepenPact, maxPactRank, devotionRank, awardMilestones } from '../src/core/pacts.js';
import { DEEPEN_COSTS } from '../src/data/pacts.js';
import { MILESTONES } from '../src/data/devotion.js';
import { xpToNext } from '../src/core/xp.js';
import { expectedShimmers } from '../src/core/shimmers.js';
import { migrate, SAVE_VERSION } from '../src/core/save.js';

/** Run state with a pact at rank 1, past the intro. */
function withPact(god = 'sekmeth') {
  const s = createInitialState(1);
  s.run.introDone = true;
  s.run.diggerIntroDone = true;
  s.run.pactOffersMade = 2;
  s.run.pacts = [god];
  s.run.ranks = { [god]: 1 };
  return s;
}
const fullDevotion = (s, god) => { s.meta.devotion[god] = MILESTONES.map((m) => m.id); };

describe('pact rank bonuses', () => {
  it('rank 1 applies immediately, labeled by source', () => {
    const s = withPact();
    expect(stat(s, 'shimmerHit').value).toBeCloseTo(0.55);
    expect(activeModifiers(s).map((m) => m.source.name)).toEqual(['Sekmeth, rank 1']);
  });
  it('ranks are cumulative', () => {
    const s = withPact();
    s.run.ranks.sekmeth = 3;
    expect(stat(s, 'shimmerHit').value).toBeCloseTo(0.55);
    expect(stat(s, 'shimmerCrit').value).toBeCloseTo(0.1);
    expect(stat(s, 'shimmerCritAmount').value).toBe(4);
    // ~0.95 Shimmers per Bone at rank 3
    expect(expectedShimmers(stat(s, 'shimmerHit').value, stat(s, 'shimmerCrit').value, 4)).toBeCloseTo(0.95);
    expect(stat(s, 'shimmerHit').breakdown.map((m) => m.source.name)).toEqual(['Sekmeth, rank 1']);
  });
  it('multiplier ranks multiply (Vyzemir)', () => {
    const s = withPact('vyzemir');
    s.run.ranks.vyzemir = 3;
    expect(stat(s, 'boneClick').value).toBeCloseTo(4.5);
  });
  it('pact picks start at rank 1', () => {
    const s = createInitialState(2);
    s.run.introDone = true;
    s.run.pactOffer = ['sekmeth'];
    pickPact(s, 'sekmeth');
    expect(s.run.ranks).toEqual({ sekmeth: 1 });
  });
});

describe('deepening', () => {
  it('costs the favored resource only, never XP', () => {
    const s = withPact();
    fullDevotion(s, 'sekmeth');
    s.run.resources.shimmers = 150;
    s.run.xp = 5;
    expect(deepenPact(s, 'sekmeth')).toBe(true);
    expect(s.run.ranks.sekmeth).toBe(2);
    expect(s.run.resources.shimmers).toBe(150 - DEEPEN_COSTS[2]);
    expect(s.run.xp).toBe(5);
    s.run.resources.shimmers = 400;
    deepenPact(s, 'sekmeth');
    expect(s.run.ranks.sekmeth).toBe(3);
    expect(s.run.resources.shimmers).toBe(0);
    expect(deepenStatus(s, 'sekmeth').reasons).toEqual(['Max rank']);
  });
  it('rank 2 needs First pact AND Complete a run; rank 3 needs Deepen AND Complete 3 runs', () => {
    const s = withPact();
    s.run.resources.shimmers = 1000;
    expect(maxPactRank(s, 'sekmeth')).toBe(1);
    expect(deepenStatus(s, 'sekmeth').reasons).toEqual(['Requires: First pact, Complete a run']);
    expect(deepenPact(s, 'sekmeth')).toBe(false);
    s.meta.devotion.sekmeth = ['first_pact'];
    expect(maxPactRank(s, 'sekmeth')).toBe(1); // one is not enough
    expect(deepenPact(s, 'sekmeth')).toBe(false);
    s.meta.devotion.sekmeth.push('complete_run');
    expect(maxPactRank(s, 'sekmeth')).toBe(2);
    expect(deepenPact(s, 'sekmeth')).toBe(true); // earns "Deepen the pact" itself
    expect(s.meta.devotion.sekmeth).toContain('deepen_rank2');
    expect(deepenStatus(s, 'sekmeth').reasons).toEqual(['Requires: Complete 3 runs']);
    expect(deepenPact(s, 'sekmeth')).toBe(false);
    s.meta.devotion.sekmeth.push('complete_3_runs');
    expect(maxPactRank(s, 'sekmeth')).toBe(3);
    expect(deepenPact(s, 'sekmeth')).toBe(true);
  });
  it('is blocked without enough resource, with a reason', () => {
    const s = withPact();
    fullDevotion(s, 'sekmeth');
    s.run.resources.shimmers = 99;
    expect(deepenStatus(s, 'sekmeth').reasons).toEqual(['Not enough resource']);
    expect(deepenPact(s, 'sekmeth')).toBe(false);
  });
  it('Garrak and Aoqaa can now be deepened with Ember and Whispers', () => {
    for (const [god, res] of [['garrak', 'ember'], ['aoqaa', 'whispers']]) {
      const s = withPact(god);
      fullDevotion(s, god);
      s.run.resources[res] = 9999;
      expect(deepenStatus(s, god).reasons).toEqual([]);
      expect(deepenPact(s, god)).toBe(true);
      expect(s.run.ranks[god]).toBe(2);
    }
  });
});

describe('Devotion milestones', () => {
  it('First pact is earned immediately when the pact is made', () => {
    const s = createInitialState(2);
    s.run.introDone = true;
    s.run.pactOffer = ['sekmeth'];
    pickPact(s, 'sekmeth');
    expect(s.meta.devotion.sekmeth).toEqual(['first_pact']);
    expect(s.run.newMilestones).toEqual([{ god: 'sekmeth', id: 'first_pact' }]);
    expect(maxPactRank(s, 'sekmeth')).toBe(1); // tutorial run stays at rank 1
  });
  it('Complete a run is earned at run end (early end counts), unlocking rank 2 for the next run', () => {
    const s = createInitialState(2);
    s.run.introDone = true;
    s.run.pactOffer = ['sekmeth'];
    pickPact(s, 'sekmeth');
    endRun(s);
    expect(s.meta.devotion.sekmeth).toEqual(['first_pact', 'complete_run']);
    expect(s.meta.godRuns.sekmeth).toBe(1);
    expect(maxPactRank(s, 'sekmeth')).toBe(2);
    startNewRun(s);
    expect(s.meta.devotion.sekmeth).toHaveLength(2); // permanent
    expect(s.run.ranks).toEqual({}); // ranks reset each run
  });
  it('Complete 3 runs counts runs per god, once per run', () => {
    const s = withPact('vyzemir');
    for (let i = 0; i < 3; i++) {
      s.run.pacts = ['vyzemir'];
      endRun(s);
      expect(s.meta.godRuns.vyzemir).toBe(i + 1);
      expect(s.meta.devotion.vyzemir.includes('complete_3_runs')).toBe(i === 2);
      endRun(s); // already ended: no double count
      s.run = createRun(i + 2);
    }
    expect(s.meta.godRuns.vyzemir).toBe(3);
  });
  it('only count gods pacted in that run', () => {
    const s = withPact('vyzemir');
    endRun(s);
    expect(Object.keys(s.meta.devotion)).toEqual(['vyzemir']);
    expect(awardMilestones(s, 'run_end', [])).toEqual([]);
  });
  it('are data-driven: a new entry is awarded too', () => {
    MILESTONES.push({ id: 'test', name: 'T', text: '', event: 'run_end', check: () => true });
    const s = withPact();
    endRun(s);
    expect(s.meta.devotion.sekmeth).toContain('test');
    MILESTONES.pop();
  });
});

describe('Manage screen state', () => {
  it('pauses game time and resumes on close', () => {
    const s = withPact();
    expect(openManage(s, 'sekmeth')).toBe(true);
    expect(isPaused(s)).toBe(true);
    const t = s.run.tick;
    tick(s);
    expect(s.run.tick).toBe(t);
    closeManage(s);
    tick(s);
    expect(s.run.tick).toBe(t + 1);
  });
  it('cannot open for a god without a pact, or over another screen; level-up waits for close', () => {
    const s = withPact();
    expect(openManage(s, 'aoqaa')).toBe(false);
    openManage(s, 'sekmeth');
    gain(s, 'bone', xpToNext(1));
    expect(s.run.offer).toBeNull();
    closeManage(s);
    expect(s.run.offer).not.toBeNull();
    expect(openManage(s, 'sekmeth')).toBe(false);
  });
});

describe('save migrations v2 → v4', () => {
  it('v2 → v3 adds Devotion, pact ranks and manage state', () => {
    const out = migrate({ version: 2, state: { rng: { s: 1 }, meta: { souls: 2, runsCompleted: 1 }, run: { pacts: ['sekmeth', 'aoqaa'] } } });
    expect(out.version).toBe(SAVE_VERSION);
    expect(out.state.run).toMatchObject({ ranks: { sekmeth: 1, aoqaa: 1 }, manage: null, newMilestones: [] });
    expect(out.state.meta).toMatchObject({ souls: 2, runsCompleted: 1, devotion: {}, godRuns: {} });
  });
  it('v3 → v4 counts one finished run for gods that have Complete a run', () => {
    const out = migrate({ version: 3, state: { meta: { devotion: { sekmeth: ['first_pact', 'complete_run'], vyzemir: ['first_pact'] } }, run: {} } });
    expect(out.state.meta.godRuns).toEqual({ sekmeth: 1 });
  });
});
