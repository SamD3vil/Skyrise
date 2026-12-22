// @ts-check
// Save system: localStorage JSON envelope { version, savedAt, state } + migrations.

export const SAVE_KEY = 'skyrise.save';
export const SAVE_VERSION = 13;
const EXPORT_PREFIX = 'SKYRISE1:';

/**
 * Migrations[n] upgrades an envelope from version n to n+1. Add one whenever
 * the state shape changes, and bump SAVE_VERSION.
 * @type {Record<number, (envelope: any) => any>}
 */
export const MIGRATIONS = {
  // v1 → v2: pacts became a choice with a dialogue intro; add the new run fields.
  1: (e) => {
    const run = e.state.run;
    return { ...e, state: { ...e.state, run: { ...run, pactOffer: null, pactOffersMade: run.pacts.length ? 1 : 0, dialogue: null, clicks: 0, introDone: true } } };
  },
  // v2 → v3: pact ranks and Devotion. Existing pacts count as rank 1.
  2: (e) => {
    const { run, meta } = e.state;
    const ranks = Object.fromEntries(run.pacts.map((/** @type {string} */ id) => [id, 1]));
    return { ...e, state: { ...e.state, meta: { ...meta, devotion: {} }, run: { ...run, ranks, manage: null, newMilestones: [] } } };
  },
  // v3 → v4: count of finished runs per god (for "Complete 3 runs"). A god that already has
  // "complete_run" has finished at least one.
  // v4 → v5: Congregation (followers, rites). Run 1 saves get the digger intro at level 2.
  // v5 → v6: time of the last pop-up, for the time-based Digger intro.
  // v6 → v7: the Upgrades codex remembers every upgrade you have been offered (permanent).
  // v7 → v8: Ember (Stoke) and Whispers (spawn field).
  // v8 → v9: pact "rank" became pact "depth" (run.ranks → run.depths). The "deepen_rank2" milestone
  // became "deepen_depth2".
  // v9 → v10: the Souls tree (meta.soulNodes). Saves that already finished a run had all four gods and
  // two pact slots from run 2 on, so they keep that by owning The Pantheon and +1 Pact Capacity.
  // v10 → v11: Grades. A pick stores its Grade: run.upgrades went from id → count to id → [Grade 1, 2, 3 counts]
  // (old picks are Grade 1), and an open offer gets its card Grades (all 1).
  // v11 → v12: pact abilities keep their own state (run.abilityState). Depth data changed shape (stats and
  // abilities), but the save only stores depths, so nothing else moves.
  // v12 → v13: run.gathered (total gained per resource this run, for the "gather" milestones). A run saved
  // before this starts at 0, so it can only undercount.
  12: (e) => ({ ...e, state: { ...e.state, run: { ...e.state.run, gathered: {} } } }),
  11: (e) => ({ ...e, state: { ...e.state, run: { ...e.state.run, abilityState: {} } } }),
  10: (e) => {
    const { upgrades = {}, offer = null } = e.state.run;
    const next = Object.fromEntries(Object.entries(upgrades).map(([id, n]) => [id, [n]]));
    const offerGrades = offer ? Object.fromEntries(offer.map((/** @type {string} */ id) => [id, 1])) : null;
    return { ...e, state: { ...e.state, run: { ...e.state.run, upgrades: next, offerGrades } } };
  },
  9: (e) => {
    const meta = e.state.meta ?? {};
    return { ...e, state: { ...e.state, meta: { ...meta, soulNodes: (meta.runsCompleted ?? 0) >= 1 ? ['pantheon', 'capacity_1'] : [] } } };
  },
  8: (e) => {
    const { ranks, ...run } = e.state.run;
    const devotion = Object.fromEntries(Object.entries(e.state.meta?.devotion ?? {}).map(([g, ids]) => [g, /** @type {string[]} */ (ids).map((id) => (id === 'deepen_rank2' ? 'deepen_depth2' : id))]));
    return { ...e, state: { ...e.state, meta: { ...e.state.meta, devotion }, run: { ...run, depths: ranks ?? {} } } };
  },
  7: (e) => ({ ...e, state: { ...e.state, run: { ...e.state.run, stoke: { until: 0, readyAt: 0 }, whisper: { next: null, spawn: null } } } }),
  6: (e) => {
    const run = e.state.run;
    const seen = [...new Set([...Object.keys(run.upgrades ?? {}), ...(run.offer ?? [])])];
    return { ...e, state: { ...e.state, meta: { ...e.state.meta, seenUpgrades: seen } } };
  },
  5: (e) => ({ ...e, state: { ...e.state, run: { ...e.state.run, lastPopupTick: e.state.run.tick ?? 0 } } }),
  4: (e) => {
    const run = e.state.run;
    const later = run.number > 1;
    return { ...e, state: { ...e.state, run: { ...run, followers: {}, rites: {}, revealed: {}, congregation: later, diggerIntroDone: later, acc: { gamble: 0 } } } };
  },
  3: (e) => {
    const godRuns = Object.fromEntries(Object.entries(e.state.meta?.devotion ?? {}).filter(([, ids]) => /** @type {string[]} */ (ids).includes('complete_run')).map(([g]) => [g, 1]));
    return { ...e, state: { ...e.state, meta: { ...e.state.meta, godRuns } } };
  },
};

/**
 * @param {any} envelope
 * @param {Record<number, (e: any) => any>} [migrations]
 * @param {number} [target]
 */
export function migrate(envelope, migrations = MIGRATIONS, target = SAVE_VERSION) {
  if (!envelope || typeof envelope.version !== 'number') throw new Error('Not a Skyrise save');
  if (envelope.version > target) throw new Error('Save is from a newer version of the game');
  let e = envelope;
  while (e.version < target) {
    const step = migrations[e.version];
    if (!step) throw new Error(`No migration from save version ${e.version}`);
    e = { ...step(e), version: e.version + 1 };
  }
  return e;
}

/** @param {any} state */
export function toEnvelope(state) {
  return { version: SAVE_VERSION, savedAt: Date.now(), state };
}

/** @param {any} state @param {Pick<Storage, 'setItem'>} [storage] */
export function saveToStorage(state, storage = localStorage) {
  storage.setItem(SAVE_KEY, JSON.stringify(toEnvelope(state)));
}

/** @param {Pick<Storage, 'getItem'>} [storage] @returns {any | null} state or null */
export function loadFromStorage(storage = localStorage) {
  const raw = storage.getItem(SAVE_KEY);
  if (!raw) return null;
  return parseEnvelope(JSON.parse(raw));
}

/** @param {any} envelope */
function parseEnvelope(envelope) {
  const state = migrate(envelope).state;
  if (!state || !state.run || !state.meta || !state.rng) throw new Error('Save is missing data');
  return state;
}

/** @param {any} state */
export function exportString(state) {
  const bytes = new TextEncoder().encode(JSON.stringify(toEnvelope(state)));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return EXPORT_PREFIX + btoa(bin);
}

/** @param {string} text @returns {any} state */
export function importString(text) {
  const t = text.trim();
  if (!t.startsWith(EXPORT_PREFIX)) throw new Error('Not a Skyrise save string');
  const bin = atob(t.slice(EXPORT_PREFIX.length));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return parseEnvelope(JSON.parse(new TextDecoder().decode(bytes)));
}
