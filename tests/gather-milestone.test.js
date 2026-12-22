import { describe, it, expect } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { gain, startNewRun, endRun } from '../src/core/game.js';
import { devotionRank, checkRequirement, deepenStatus } from '../src/core/pacts.js';
import { GODS } from '../src/data/gods.js';
import { MILESTONES } from '../src/data/devotion.js';
import { migrate, SAVE_VERSION } from '../src/core/save.js';

const gatherMs = MILESTONES.find((m) => m.id === 'gather_300');
const favoring = GODS.filter((g) => g.favoredResource);

describe('gather milestone (Devotion rank 4)', () => {
  it('is rank 4, counts the favored resource, and has a progress bar', () => {
    expect(gatherMs).toMatchObject({ rank: 4, event: 'gather' });
    expect(favoring.map((g) => g.favoredResource).sort()).toEqual(['bone', 'ember', 'shimmers', 'whispers']);
  });

  for (const god of favoring) {
    const res = god.favoredResource;
    it(`${god.name}: ${res} gathered in a run counts toward its milestone, with no pact needed`, () => {
      const s = createInitialState(1);
      gain(s, res, 299);
      expect(s.run.gathered[res]).toBe(299);
      expect(s.meta.devotion[god.id]?.includes('gather_300') ?? false).toBe(false);
      expect(gatherMs.progress({ s, godId: god.id })).toEqual({ have: 299, need: 300 });

      gain(s, res, 1);
      expect(s.meta.devotion[god.id]).toContain('gather_300');
      expect(s.run.newMilestones).toContainEqual({ god: god.id, id: 'gather_300' });
    });
  }

  it('spending does not reduce the gathered total', () => {
    const s = createInitialState(1);
    gain(s, 'bone', 300);
    s.run.resources.bone = 0; // as if spent on a deepen or a rite
    expect(s.run.gathered.bone).toBe(300);
    expect(s.meta.devotion.vyzemir).toContain('gather_300');
  });

  it('feeds only the god whose favored resource it is', () => {
    const s = createInitialState(1);
    gain(s, 'bone', 300); // Vyzemir's favored resource
    expect(s.meta.devotion.sekmeth ?? []).not.toContain('gather_300');
    expect(s.meta.devotion.garrak ?? []).not.toContain('gather_300');
  });

  it('resets each run: a new run starts from zero', () => {
    const s = createInitialState(1);
    gain(s, 'ember', 200);
    endRun(s);
    startNewRun(s);
    expect(s.run.gathered.ember).toBe(0);
    gain(s, 'ember', 200);
    expect(s.meta.devotion.garrak ?? []).not.toContain('gather_300');
  });

  it('progress is capped at the goal', () => {
    const s = createInitialState(1);
    gain(s, 'whispers', 500);
    expect(gatherMs.progress({ s, godId: 'aoqaa' })).toEqual({ have: 300, need: 300 });
  });

  it('unlocks rank 4 once ranks 1 to 3 are earned, which Pact Depth 3 needs', () => {
    const s = createInitialState(1);
    s.meta.devotion.sekmeth = ['first_pact', 'complete_3_runs', 'deepen_depth2'];
    expect(devotionRank(s, 'sekmeth')).toBe(3);
    expect(checkRequirement(s, 'sekmeth', { type: 'devotion', rank: 4 }).ok).toBe(false);
    gain(s, 'shimmers', 300);
    expect(devotionRank(s, 'sekmeth')).toBe(4);
    s.run.depths.sekmeth = 2;
    const dev = deepenStatus(s, 'sekmeth').requirements.find((r) => r.type === 'devotion');
    expect(dev).toMatchObject({ label: 'Devotion Rank 4', ok: true });
  });
});

describe('save v12 → v13', () => {
  it('adds an empty gathered table to old runs', () => {
    const out = migrate({ version: 12, state: { meta: {}, run: { pacts: [] } } });
    expect(out.version).toBe(SAVE_VERSION);
    expect(out.state.run.gathered).toEqual({});
  });
});
