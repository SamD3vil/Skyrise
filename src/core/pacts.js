// @ts-check
// Pact Depth (in-run) and Devotion Rank (permanent). Pure functions over the state; no DOM.
// Depth reads Devotion Rank, never the reverse (§3).
import { GODS } from '../data/gods.js';
import { RESOURCES } from '../data/resources.js';
import { MILESTONES, MAX_DEVOTION_RANK } from '../data/devotion.js';
import { MAX_PACT_DEPTH } from '../data/pacts.js';
import { soulBonus } from './souls.js';

/** Pact Capacity with no Souls upgrades, from run 2 on (see pactCapacity). */
export const BASE_PACT_CAPACITY = 1;

/**
 * Pact Capacity (§3): the cap on total Pact Depth across all pacts. This is the ONE place the cap is
 * derived. Run 1: 0 until Sekmeth is encountered (his intro opens, which sets `introDone`), then 1.
 * Run 2 on: BASE_PACT_CAPACITY plus the Souls tree's "+1 Pact Capacity" node (run 2: 1, run 3+: 2 once bought).
 * @param {import('./state.js').GameState} s
 */
export function pactCapacity(s) {
  if (s.run.number !== 1) return BASE_PACT_CAPACITY + soulBonus(s, 'pactCapacity');
  return s.run.introDone ? 1 : 0;
}

/** Capacity used: the sum of Pact Depth over this run's pacts. @param {import('./state.js').GameState} s */
export const pactCapacityUsed = (s) => s.run.pacts.reduce((n, id) => n + (s.run.depths[id] ?? 1), 0);

/** Capacity still free (never negative). @param {import('./state.js').GameState} s */
export const freePactCapacity = (s) => Math.max(0, pactCapacity(s) - pactCapacityUsed(s));

/** @typedef {import('./state.js').GameState} GameState */
/** @typedef {import('../data/pacts.js').Requirement} Requirement */

/**
 * Devotion Rank (1 to 10): the highest rank whose milestones, and those of every rank below it,
 * are all earned. Ranks with no milestone defined yet cannot be reached (§4: list still open).
 * @param {GameState} s @param {string} godId
 */
export function devotionRank(s, godId) {
  const have = s.meta.devotion[godId] ?? [];
  let rank = 1;
  while (rank < MAX_DEVOTION_RANK) {
    const next = MILESTONES.filter((m) => m.rank === rank + 1);
    if (!next.length || !next.every((m) => have.includes(m.id))) break;
    rank++;
  }
  return rank;
}

/** This god's pact depth this run (0 = no pact). @param {GameState} s @param {string} godId */
export const pactDepth = (s, godId) => s.run.depths[godId] ?? 0;

/**
 * One requirement, checked: its label, whether it is met, and the numbers behind it.
 * @param {GameState} s @param {string} godId @param {Requirement} req
 * @returns {{ label: string, ok: boolean, have: number, need: number }}
 */
export function checkRequirement(s, godId, req) {
  const god = GODS.find((g) => g.id === godId);
  switch (req.type) {
    case 'resource': {
      const res = RESOURCES.find((r) => r.id === god?.favoredResource);
      const have = res ? Math.floor(s.run.resources[res.id] ?? 0) : 0;
      return { label: `${req.amount} ${res?.name ?? 'resource'}`, ok: !!res?.gatherable && have >= req.amount, have, need: req.amount };
    }
    case 'devotion': {
      const have = devotionRank(s, godId);
      return { label: `Devotion Rank ${req.rank}`, ok: have >= req.rank, have, need: req.rank };
    }
    case 'capacity': {
      const have = freePactCapacity(s);
      return { label: '1 Pact Capacity', ok: have >= 1, have, need: 1 };
    }
    case 'level':
      return { label: `Level ${req.level}`, ok: s.run.level >= req.level, have: s.run.level, need: req.level };
  }
}

/**
 * Everything the Pact sub-tab needs about deepening. `requirements` is the checklist (one entry
 * per requirement of the next depth, in data order); `reasons` lists the labels not yet met, or
 * why deepening is impossible (empty = can deepen). @param {GameState} s @param {string} godId
 */
export function deepenStatus(s, godId) {
  const god = GODS.find((g) => g.id === godId);
  const depth = pactDepth(s, godId);
  const nextDepth = depth + 1;
  const atMax = depth >= MAX_PACT_DEPTH;
  const reqs = depth === 0 || atMax ? [] : god?.depths[depth]?.requires ?? [];
  const requirements = reqs.map((r) => ({ ...checkRequirement(s, godId, r), type: r.type }));
  /** @type {string[]} */ const reasons = [];
  if (depth === 0) reasons.push('No pact with this god');
  else if (atMax) reasons.push('Max depth');
  else for (const r of requirements) if (!r.ok) reasons.push(r.label);
  const cost = /** @type {Requirement | undefined} */ (reqs.find((r) => r.type === 'resource'));
  return { depth, nextDepth, requirements, resource: god?.favoredResource ?? '', cost: cost?.type === 'resource' ? cost.amount : 0, reasons, canDeepen: reasons.length === 0 };
}

/** Pay the resource cost (never XP) and raise the depth. @param {GameState} s @param {string} godId @returns {boolean} */
export function deepenPact(s, godId) {
  const st = deepenStatus(s, godId);
  if (!st.canDeepen) return false;
  s.run.resources[st.resource] -= st.cost;
  s.run.depths[godId] = st.nextDepth;
  awardMilestones(s, 'deepen', [godId]);
  return true;
}

/**
 * Award the milestones triggered by `event`. A 'run_end' also counts the finished run for each
 * god. Newly earned ones are returned and recorded in `run.newMilestones` (shown in the UI).
 * @param {GameState} s @param {'pact' | 'run_end' | 'deepen'} event @param {string[]} [godIds] default: this run's pacts
 * @returns {{ god: string, id: string }[]}
 */
export function awardMilestones(s, event, godIds = s.run.pacts) {
  /** @type {{ god: string, id: string }[]} */ const earned = [];
  for (const god of godIds) {
    if (event === 'run_end') s.meta.godRuns[god] = (s.meta.godRuns[god] ?? 0) + 1;
    const have = (s.meta.devotion[god] ??= []);
    for (const m of MILESTONES) {
      if (m.event === event && !have.includes(m.id) && m.check({ s, godId: god })) {
        have.push(m.id);
        earned.push({ god, id: m.id });
      }
    }
  }
  s.run.newMilestones.push(...earned);
  return earned;
}
