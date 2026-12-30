import { describe, it, expect } from 'vitest';
import { createInitialState, createRun } from '../src/core/state.js';
import { stat, activeModifiers, endRun, startNewRun, pickPact, isPaused, tick, gain } from '../src/core/game.js';
import { deepenStatus, deepenPact, deepenableGods, devotionRank, awardMilestones } from '../src/core/pacts.js';
import { GODS } from '../src/data/gods.js';
import { MILESTONES } from '../src/data/devotion.js';
import { xpToNext } from '../src/core/xp.js';
import { migrate, SAVE_VERSION } from '../src/core/save.js';

/** Run state with a pact at depth 1, past the intro. */
function withPact(god = 'sekmeth') {
  const s = createInitialState(1);
  s.run.introDone = true;
  s.run.diggerIntroDone = true;
  s.run.pactOffersMade = 2;
  s.run.pacts = [god];
  s.run.depths = { [god]: 1 };
  s.run.number = 2; s.meta.soulNodes = ['pantheon', 'capacity_1']; // capacity 2: room to deepen once
  return s;
}
const fullDevotion = (s, god) => { s.meta.devotion[god] = MILESTONES.map((m) => m.id); };
/** Everything depth 2 needs: Devotion Rank 2 and run level 5 (deepening costs no resource). */
const readyForDepth2 = (s, god = 'sekmeth') => { s.meta.devotion[god] = ['first_pact', 'complete_3_runs']; s.run.level = 5; };

describe('pact depth bonuses', () => {
  it('depth 1 is the baseline for the own resource: Sekmeth has no stat line, Vyzemir has real Bone bonuses', () => {
    const s = withPact();
    expect(stat(s, 'shimmerHit').value).toBeCloseTo(0.45);
    expect(activeModifiers(s)).toEqual([]);
    const v = withPact('vyzemir');
    expect(stat(v, 'boneClick').value).toBeCloseTo(1.5);
    expect(activeModifiers(v).map((m) => m.source.name)).toEqual(['Vyzemir, depth 1']);
  });
  it('a stat line upgrades in place: depth 3 replaces depth 2, it does not stack', () => {
    const s = withPact();
    s.run.depths.sekmeth = 2;
    expect(stat(s, 'shimmerHit').value).toBeCloseTo(0.55);
    s.run.depths.sekmeth = 3;
    expect(stat(s, 'shimmerHit').value).toBeCloseTo(0.65); // +20%, not +10% and +20%
    expect(stat(s, 'shimmerCrit').value).toBeCloseTo(0.1); // kept at +5%, not doubled
    expect(stat(s, 'shimmerCritAmount').value).toBe(4); // a line added at depth 3
    expect(stat(s, 'shimmerHit').breakdown.map((m) => m.source.name)).toEqual(['Sekmeth, depth 3']);
  });
  it('multiplier lines upgrade in place too, and a depth may add new lines (Vyzemir)', () => {
    const s = withPact('vyzemir');
    s.run.depths.vyzemir = 2;
    expect(stat(s, 'boneClick').value).toBeCloseTo(2);
    expect(stat(s, 'diggerOutput').value).toBeCloseTo(0.75);
    s.run.depths.vyzemir = 3;
    expect(stat(s, 'boneClick').value).toBeCloseTo(3);
    expect(stat(s, 'diggerOutput').value).toBeCloseTo(1);
  });
  it('pact picks start at depth 1', () => {
    const s = createInitialState(2);
    s.run.introDone = true;
    s.run.pactOffer = ['sekmeth'];
    pickPact(s, 'sekmeth');
    expect(s.run.depths).toEqual({ sekmeth: 1 });
  });
});

describe('deepening', () => {
  it('costs no resource and no XP, and needs the level', () => {
    const s = withPact();
    readyForDepth2(s);
    s.run.xp = 5;
    s.run.resources.shimmers = 100;
    expect(deepenPact(s, 'sekmeth')).toBe(true);
    expect(s.run.depths.sekmeth).toBe(2);
    expect(s.run.resources.shimmers).toBe(100);
    expect(s.run.xp).toBe(5);
    expect(deepenStatus(s, 'sekmeth').nextDepth).toBe(3);
  });
  it('depth 2 checklist: Devotion Rank, run level, capacity, each ticked on its own', () => {
    const s = withPact();
    let st = deepenStatus(s, 'sekmeth');
    expect(st.requirements.map((r) => [r.type, r.ok])).toEqual([['devotion', false], ['level', false], ['capacity', true]]);
    expect(st.requirements.map((r) => r.label)).toEqual(['Devotion Rank 2', 'Level 5', '1 Pact Capacity']);
    expect(st.reasons).toEqual(['Devotion Rank 2', 'Level 5']);
    s.meta.devotion.sekmeth = ['first_pact', 'complete_3_runs'];
    expect(deepenStatus(s, 'sekmeth').requirements.map((r) => r.ok)).toEqual([true, false, true]);
    s.run.level = 5;
    expect(deepenStatus(s, 'sekmeth').requirements.map((r) => r.ok)).toEqual([true, true, true]);
    st = deepenStatus(s, 'sekmeth');
    expect(st.reasons).toEqual([]);
    expect(st.canDeepen).toBe(true);
  });
  it('level is a hard gate: Devotion Rank alone is not enough', () => {
    const s = withPact();
    readyForDepth2(s);
    s.run.level = 4;
    expect(deepenStatus(s, 'sekmeth').reasons).toEqual(['Level 5']);
    expect(deepenPact(s, 'sekmeth')).toBe(false);
    expect(s.run.depths.sekmeth).toBe(1);
  });
  it('requirements are owned by the god depth data (a new one is checked too)', () => {
    const god = GODS.find((g) => g.id === 'sekmeth');
    const saved = god.depths[1].requires;
    god.depths[1].requires = [{ type: 'level', level: 2 }];
    const s = withPact();
    expect(deepenStatus(s, 'sekmeth').reasons).toEqual(['Level 2']);
    s.run.level = 2;
    expect(deepenPact(s, 'sekmeth')).toBe(true);
    god.depths[1].requires = saved;
  });
  it('depth 3 needs Devotion Rank 4, level 10 and capacity; max depth and no pact give their own reason', () => {
    const s = withPact();
    s.run.depths.sekmeth = 2;
    expect(deepenStatus(s, 'sekmeth').requirements.map((r) => r.label)).toEqual(['Devotion Rank 4', 'Level 10', '1 Pact Capacity']);
    s.run.depths.sekmeth = 3;
    expect(deepenStatus(s, 'sekmeth').reasons).toEqual(['Max depth']);
    expect(deepenStatus(s, 'vyzemir').reasons).toEqual(['No pact with this god']);
  });
  it('Garrak and Aoqaa deepen on the same requirements, with no resource cost', () => {
    for (const god of ['garrak', 'aoqaa']) {
      const s = withPact(god);
      readyForDepth2(s, god);
      expect(deepenPact(s, god)).toBe(true);
      expect(s.run.depths[god]).toBe(2);
    }
  });
});

describe('deepenable gods (the Decline button hint on a god offer)', () => {
  it('lists only held gods whose requirements are all met', () => {
    const s = withPact();
    expect(deepenableGods(s)).toEqual([]);
    readyForDepth2(s);
    expect(deepenableGods(s)).toEqual(['sekmeth']);
    s.run.level = 4;
    expect(deepenableGods(s)).toEqual([]);
  });
});

describe('Devotion Rank', () => {
  it('starts at 1 and climbs one rank per milestone, in order', () => {
    const s = createInitialState(1);
    expect(devotionRank(s, 'sekmeth')).toBe(1);
    s.meta.devotion.sekmeth = ['first_pact'];
    expect(devotionRank(s, 'sekmeth')).toBe(1);
    s.meta.devotion.sekmeth.push('complete_3_runs');
    expect(devotionRank(s, 'sekmeth')).toBe(2);
    s.meta.devotion.sekmeth.push('deepen_depth2');
    expect(devotionRank(s, 'sekmeth')).toBe(3);
  });
  it('a later milestone does not skip an unearned one', () => {
    const s = createInitialState(1);
    s.meta.devotion.sekmeth = ['deepen_depth2'];
    expect(devotionRank(s, 'sekmeth')).toBe(1);
  });
  it('is permanent: it survives a new run, while pact depth resets', () => {
    const s = withPact();
    readyForDepth2(s);
    deepenPact(s, 'sekmeth');
    endRun(s);
    const rank = devotionRank(s, 'sekmeth');
    startNewRun(s);
    expect(devotionRank(s, 'sekmeth')).toBe(rank);
    expect(s.run.depths).toEqual({});
  });
  it('Depth 2 reached is earned by deepening, and gives Rank 3', () => {
    const s = withPact();
    readyForDepth2(s);
    expect(devotionRank(s, 'sekmeth')).toBe(2);
    deepenPact(s, 'sekmeth');
    expect(s.meta.devotion.sekmeth).toEqual(['first_pact', 'complete_3_runs', 'deepen_depth2']);
    expect(devotionRank(s, 'sekmeth')).toBe(3);
  });
  it('one finished run is not enough: Rank 2 (and so depth 2) needs 3 runs', () => {
    const s = createInitialState(2);
    s.run.introDone = true;
    s.run.pactOffer = ['sekmeth'];
    pickPact(s, 'sekmeth');
    expect(devotionRank(s, 'sekmeth')).toBe(1);
    endRun(s);
    expect(devotionRank(s, 'sekmeth')).toBe(1);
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
    expect(devotionRank(s, 'sekmeth')).toBe(1); // too low for depth 2: tutorial run stays at depth 1
  });
  it('a run is counted at run end (early end counts) and does not repeat', () => {
    const s = createInitialState(2);
    s.run.introDone = true;
    s.run.pactOffer = ['sekmeth'];
    pickPact(s, 'sekmeth');
    endRun(s);
    expect(s.meta.devotion.sekmeth).toEqual(['first_pact']);
    expect(s.meta.godRuns.sekmeth).toBe(1);
    startNewRun(s);
    expect(s.meta.devotion.sekmeth).toHaveLength(1); // permanent
    expect(s.run.depths).toEqual({}); // depths reset each run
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

describe('save migrations v2 → v4', () => {
  it('v2 → v3 adds Devotion, pact ranks (now run.depths after v8 → v9) and manage state', () => {
    const out = migrate({ version: 2, state: { rng: { s: 1 }, meta: { souls: 2, runsCompleted: 1 }, run: { pacts: ['sekmeth', 'aoqaa'] } } });
    expect(out.version).toBe(SAVE_VERSION);
    expect(out.state.run).toMatchObject({ depths: { sekmeth: 1, aoqaa: 1 }, manage: null, newMilestones: [] });
    expect(out.state.meta).toMatchObject({ souls: 2, runsCompleted: 1, devotion: {}, godRuns: {} });
  });
  it('v3 → v4 counts one finished run for gods that have Complete a run', () => {
    const out = migrate({ version: 3, state: { meta: { devotion: { sekmeth: ['first_pact', 'complete_run'], vyzemir: ['first_pact'] } }, run: {} } });
    expect(out.state.meta.godRuns).toEqual({ sekmeth: 1 });
  });
  it('v8 → v9 renames run.ranks to run.depths and deepen_rank2 to deepen_depth2', () => {
    const out = migrate({ version: 8, state: { meta: { devotion: { sekmeth: ['first_pact', 'complete_run', 'deepen_rank2'], vyzemir: [] } }, run: { ranks: { sekmeth: 2 }, pacts: ['sekmeth'] } } });
    expect(out.version).toBe(SAVE_VERSION);
    expect(out.state.run.depths).toEqual({ sekmeth: 2 });
    expect(out.state.run).not.toHaveProperty('ranks');
    expect(out.state.meta.devotion).toEqual({ sekmeth: ['first_pact', 'complete_run', 'deepen_depth2'], vyzemir: [] });
  });
});
