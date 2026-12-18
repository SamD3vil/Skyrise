import { describe, it, expect } from 'vitest';
import { migrate, exportString, importString, saveToStorage, loadFromStorage, SAVE_VERSION } from '../src/core/save.js';
import { createInitialState } from '../src/core/state.js';

describe('save migrations', () => {
  it('runs each step in order up to the target version', () => {
    const migrations = {
      1: (e) => ({ ...e, state: { ...e.state, a: 1 } }),
      2: (e) => ({ ...e, state: { ...e.state, b: e.state.a + 1 } }),
    };
    const out = migrate({ version: 1, state: {} }, migrations, 3);
    expect(out.version).toBe(3);
    expect(out.state).toEqual({ a: 1, b: 2 });
  });
  it('leaves a current save alone', () => {
    const e = { version: SAVE_VERSION, state: { x: 1 } };
    expect(migrate(e)).toEqual(e);
  });
  it('rejects newer, unknown and malformed saves', () => {
    expect(() => migrate({ version: 99, state: {} })).toThrow(/newer/);
    expect(() => migrate({ version: 1, state: {} }, {}, 2)).toThrow(/No migration/);
    expect(() => migrate({})).toThrow();
  });
});

describe('real migrations', () => {
  it('v1 → v2 adds the pact flow fields', () => {
    const old = { version: 1, state: { rng: { s: 1 }, meta: {}, run: { pacts: ['sekmeth'], level: 3 } } };
    const out = migrate(old);
    expect(out.version).toBe(SAVE_VERSION);
    expect(out.state.run).toMatchObject({ level: 3, pacts: ['sekmeth'], pactOffer: null, pactOffersMade: 1, dialogue: null, clicks: 0, introDone: true });
  });
});

describe('save round trips', () => {
  const state = createInitialState(123);
  state.run.resources.bone = 42;
  state.run.upgrades = { loaded_coin: 2 };
  it('export / import', () => {
    expect(importString(exportString(state))).toEqual(state);
    expect(() => importString('garbage')).toThrow();
  });
  it('localStorage', () => {
    const store = {};
    const storage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
    expect(loadFromStorage(storage)).toBeNull();
    saveToStorage(state, storage);
    expect(loadFromStorage(storage)).toEqual(state);
  });
});
