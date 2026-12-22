// @ts-check
// Grades (§4 "Grades"): a second axis on every god card. Rarity decides which card you get; Grade
// (1 to 3) decides how strong it is. A card's Grade is capped by its god's Pact Depth. Pure logic,
// no DOM: the card text is generated from the mods, so no card needs hand-written variants.
import { nextFloat } from './rng.js';
import { STATS } from '../data/stats.js';
import { MAX_PACT_DEPTH } from '../data/pacts.js';

/** Share of the card's *effect* at each Grade (🟡 starting values): Grade 2 ×1.25, Grade 3 ×1.5. */
export const GRADE_FACTORS = [1, 1.25, 1.5];

/**
 * Grade odds by Pact Depth. Locked Grades fold down to the next lower one (so depth 1 is always
 * Grade 1). Index = depth - 1; each row lists the chance of Grade 1, 2, 3.
 */
export const GRADE_ODDS = [
  [1],
  [0.6, 0.4],
  [0.6, 0.3, 0.1],
];

/** A multiplier is never scaled below this, so a strong ×0.25 card cannot flip a stat negative. */
const MIN_MULT = 0.05;

/** @param {number} n @param {number} [places] */
const round = (n, places = 4) => Math.round(n * 10 ** places) / 10 ** places;

/**
 * Roll the Grade of one pick for a god at `depth` (0 = no pact). Consumes one random number only
 * when there is a real choice, so depth 1 and unaligned boons leave the PRNG untouched.
 * @param {import('./rng.js').RngState} rng @param {number} depth @returns {number} 1 to 3
 */
export function rollGrade(rng, depth) {
  const odds = GRADE_ODDS[Math.min(Math.max(depth, 1), MAX_PACT_DEPTH) - 1];
  if (odds.length === 1) return 1;
  let r = nextFloat(rng);
  for (let i = 0; i < odds.length; i++) {
    r -= odds[i];
    if (r < 0) return i + 1;
  }
  return odds.length;
}

/**
 * A card's mods at a Grade. The Grade scales the effect, not the raw value: an add scales by the
 * factor, a mult scales its distance from ×1 (so ×2 at Grade 2 is ×2.25, not ×2.5).
 * @param {import('../data/upgrades.js').UpgradeMod[]} mods @param {number} grade
 * @returns {import('../data/upgrades.js').UpgradeMod[]}
 */
export function gradeMods(mods, grade) {
  const f = GRADE_FACTORS[Math.min(Math.max(grade, 1), GRADE_FACTORS.length) - 1];
  return mods.map((m) => ({
    ...m,
    value: m.kind === 'mult' ? round(Math.max(MIN_MULT, 1 + (m.value - 1) * f)) : round(m.value * f),
  }));
}

/** Total copies of a card taken this run, across Grades. @param {number[] | undefined} byGrade */
export const stackCount = (byGrade) => (byGrade ?? []).reduce((a, b) => a + b, 0);

/** Upgrade id → total copies owned (what stack limits check). @param {Record<string, number[]>} upgrades */
export function ownedCounts(upgrades) {
  return Object.fromEntries(Object.entries(upgrades).map(([id, n]) => [id, stackCount(n)]));
}

/** Add one pick at `grade`. @param {Record<string, number[]>} upgrades @param {string} id @param {number} grade */
export function addPick(upgrades, id, grade) {
  const counts = upgrades[id] ?? [];
  while (counts.length < grade) counts.push(0);
  counts[grade - 1]++;
  upgrades[id] = counts;
}

// ── Card text, generated from the mods ──

/** Card wording per stat: the label, a unit suffix, and whether the number is shown as a percent. @type {Record<string, { label: string, unit?: string }>} */
const WORDS = {
  boneClick: { label: 'Bone per click' },
  shimmerHit: { label: 'Shimmer hit chance' },
  shimmerCrit: { label: 'Shimmer crit chance' },
  shimmerCritAmount: { label: 'Shimmer crit amount' },
  diggerOutput: { label: 'Digger output' },
  diggerCost: { label: 'Digger cost' },
  autoGambleRate: { label: 'Auto-gambles per second' },
  emberRate: { label: 'passive Ember per second' },
  stokeFlat: { label: 'flat Stoke Ember' },
  brazierOutput: { label: 'Brazier output' },
  stokeMult: { label: 'Stoke Ember multiplier' },
  stokeSeconds: { label: 'Stoke duration', unit: ' s' },
  stokeCooldown: { label: 'Stoke cooldown' },
  whisperGain: { label: 'Whispers per catch' },
  whisperLifetime: { label: 'Whisper lifetime', unit: ' s' },
  listenerChance: { label: 'auto-catch chance per Listener' },
  xpGain: { label: 'XP gain' },
  timerSeconds: { label: 'doom timer', unit: ' s' },
};

/** Trimmed number, up to 3 decimals. @param {number} n */
const trim = (n) => String(round(n, 3));

/** One mod as a phrase, e.g. "+2% Shimmer hit chance" or "×1.25 Digger output". @param {import('../data/upgrades.js').UpgradeMod} m */
export function modPhrase(m) {
  const w = WORDS[m.stat] ?? { label: STATS[/** @type {keyof typeof STATS} */ (m.stat)]?.name ?? m.stat };
  if (m.kind === 'mult') return `×${trim(m.value)} ${w.label}`;
  const percent = !!STATS[/** @type {keyof typeof STATS} */ (m.stat)]?.percent;
  const n = percent ? `${trim(Math.abs(m.value) * 100)}%` : `${trim(Math.abs(m.value))}${w.unit ?? ''}`;
  return `${m.value < 0 ? '−' : '+'}${n} ${w.label}`;
}

/**
 * The effect line of a card at a Grade, built from its mods: positives first, then the drawbacks
 * ("but −5% Shimmer hit chance"). An optional `note` (flavor the mods cannot show) ends it.
 * @param {{ mods: import('../data/upgrades.js').UpgradeMod[], note?: string }} up @param {number} [grade]
 */
export function upgradeText(up, grade = 1) {
  const mods = gradeMods(up.mods, grade);
  const bad = (/** @type {import('../data/upgrades.js').UpgradeMod} */ m) => (m.kind === 'add' ? m.value < 0 : m.value < 1) && !STATS_SPEED.has(m.stat);
  const good = mods.filter((m) => !bad(m)).map(modPhrase);
  const cost = mods.filter(bad).map(modPhrase);
  let text = good.length > 1 ? `${good.slice(0, -1).join(', ')} and ${good[good.length - 1]}` : good[0] ?? '';
  if (cost.length) text += `${text ? ', but ' : ''}${cost.join(' and ')}`;
  return `${text}.${up.note ? ' ' + up.note : ''}`;
}

/** Stats where a multiplier below 1 is the good direction (a shorter cooldown). */
const STATS_SPEED = new Set(['stokeCooldown']);
