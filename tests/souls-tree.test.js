import { describe, it, expect } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { buySoulNode, canBuySoulNode, soulNodeState } from '../src/core/souls.js';
import { availableGods, pactCapacity, startNewRun, endRun, isGodUnlocked } from '../src/core/game.js';
import { migrate, SAVE_VERSION } from '../src/core/save.js';
import { SOUL_NODES } from '../src/data/souls.js';

/** A state that has finished the tutorial run with `souls` Souls. */
function afterTutorial(souls = 1) {
  const s = createInitialState(1);
  s.run.ended = true;
  s.meta.runsCompleted = 1;
  s.meta.souls = souls;
  return s;
}

describe('Souls tree', () => {
  it('every node requirement exists, and costs are positive', () => {
    for (const n of SOUL_NODES) {
      expect(n.cost).toBeGreaterThan(0);
      for (const r of n.requires) expect(SOUL_NODES.some((x) => x.id === r)).toBe(true);
    }
  });
  it('buying The Pantheon costs 1 Soul and is a one-time purchase', () => {
    const s = afterTutorial(1);
    expect(soulNodeState(s, 'pantheon')).toBe('available');
    expect(buySoulNode(s, 'pantheon')).toBe(true);
    expect(s.meta.souls).toBe(0);
    expect(soulNodeState(s, 'pantheon')).toBe('bought');
    s.meta.souls = 5;
    expect(buySoulNode(s, 'pantheon')).toBe(false);
    expect(s.meta.souls).toBe(5);
  });
  it('+1 Pact Capacity is locked until The Pantheon is bought', () => {
    const s = afterTutorial(2);
    expect(soulNodeState(s, 'capacity_1')).toBe('locked');
    expect(canBuySoulNode(s, 'capacity_1')).toBe(false);
    expect(buySoulNode(s, 'capacity_1')).toBe(false);
    expect(s.meta.souls).toBe(2);
    buySoulNode(s, 'pantheon');
    expect(buySoulNode(s, 'capacity_1')).toBe(true);
    expect(s.meta.souls).toBe(0);
  });
  it('cannot buy without enough Souls', () => {
    const s = afterTutorial(0);
    expect(buySoulNode(s, 'pantheon')).toBe(false);
    expect(s.meta.soulNodes).toEqual([]);
  });
  it('run 2 without The Pantheon: Sekmeth only, one pact slot', () => {
    const s = afterTutorial(1);
    startNewRun(s);
    expect(s.run.number).toBe(2);
    expect(availableGods(s)).toEqual(['sekmeth']);
    expect(isGodUnlocked(s, 'vyzemir')).toBe(false);
    expect(pactCapacity(s)).toBe(1);
  });
  it('The Pantheon opens the other three gods without adding a pact slot', () => {
    const s = afterTutorial(1);
    buySoulNode(s, 'pantheon');
    startNewRun(s);
    expect(availableGods(s)).toEqual(['sekmeth', 'vyzemir', 'garrak', 'aoqaa']);
    expect(pactCapacity(s)).toBe(1);
  });
  it('+1 Pact Capacity gives run 3 two slots', () => {
    const s = afterTutorial(2);
    buySoulNode(s, 'pantheon');
    buySoulNode(s, 'capacity_1');
    startNewRun(s);
    expect(pactCapacity(s)).toBe(2);
  });
  it('Souls earned at run end are added to the balance', () => {
    const s = createInitialState(1);
    s.run.tick = 5 * 60 * 10;
    endRun(s);
    expect(s.meta.souls).toBe(s.run.soulsEarned);
  });
});

describe('save v9 → v10', () => {
  it('adds soulNodes; a save that finished a run keeps the old four gods and two slots', () => {
    const fresh = migrate({ version: 9, state: { meta: { runsCompleted: 0 }, run: {} } });
    expect(fresh.version).toBe(SAVE_VERSION);
    expect(fresh.state.meta.soulNodes).toEqual([]);
    const old = migrate({ version: 9, state: { meta: { runsCompleted: 3 }, run: {} } });
    expect(old.state.meta.soulNodes).toEqual(['pantheon', 'capacity_1']);
  });
});
