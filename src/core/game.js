// @ts-check
// Game rules. Pure functions over the state object: no DOM, no clock.
import { TICK_RATE } from './constants.js';
import { computeStat } from './modifiers.js';
import { applyXp } from './xp.js';
import { rollOffer, rollGodOffer } from './offers.js';
import { gradeMods, rollGrade, ownedCounts, addPick } from './grades.js';
import { shimmerOdds, rollShimmer, jackpotSplit } from './shimmers.js';
import { nextFloat } from './rng.js';
import { createRun } from './state.js';
import { STATS } from '../data/stats.js';
import { UPGRADES } from '../data/upgrades.js';
import { GODS } from '../data/gods.js';
import { RESOURCES } from '../data/resources.js';
import { DIALOGUES } from '../data/dialogue.js';
import { awardMilestones, freePactCapacity, depthSheetAt } from './pacts.js';
import { runHook, activeAbilities } from './abilities.js';
import { soulsAtTick, soulBonus, soulUnlockedGods } from './souls.js';
import { revealEntries, revealAutomation, riteDef, buyFollower as buyFollowerAt } from './congregation.js';
import './godAbilities.js'; // registers the pact abilities' behavior
export { hoardBonus } from './godAbilities.js';

export { buyRite, riteStatus } from './congregation.js';

/** The cost multiplier of a follower: its `<id>Cost` stat if it has one (Digger: Haggle), else 1. @param {GameState} s @param {string} id */
export function followerCostMult(s, id) {
  const key = `${id}Cost`;
  return key in STATS ? stat(s, /** @type {keyof typeof STATS} */ (key)).value : 1;
}

/** Buy followers at their current cost (see congregation.buyFollower). @param {GameState} s @param {string} id @param {number | 'max'} qty */
export const buyFollower = (s, id, qty) => buyFollowerAt(s, id, qty, followerCostMult(s, id));
export { depthSheet, depthSheetAt, depthLines, deepenPact, deepenStatus, deepenableGods, devotionRank, pactDepth, pactCapacity, pactCapacityUsed, freePactCapacity, BASE_PACT_CAPACITY } from './pacts.js';
export { buySoulNode, canBuySoulNode, soulNodeState } from './souls.js';
import { RARITIES, TUTORIAL_RARITIES } from '../data/rarities.js';
import { UNALIGNED } from '../data/gods.js';

/** @typedef {import('./state.js').GameState} GameState */

/** A god offer appears at the run's start and again every this many levels (while capacity is free). */
export const PACT_OFFER_INTERVAL = 5;
export const INTRO_CLICKS = 10; // gather actions before Sekmeth speaks in run 1
/** Run 1: Sekmeth introduces the first Digger this many seconds of game time in... */
export const DIGGER_INTRO_SECONDS = 75;
/** ...and not sooner than this many seconds after the last pick or dialogue closed. */
export const POPUP_COOLDOWN_SECONDS = 20;

/**
 * Gods that can be offered as pacts: Sekmeth, plus whatever the Souls tree has unlocked (The Pantheon).
 * Run 1 is Sekmeth only.
 * @param {GameState} s
 */
export function availableGods(s) {
  if (s.run.number === 1) return ['sekmeth'];
  const open = new Set(['sekmeth', ...soulUnlockedGods(s)]);
  return GODS.map((g) => g.id).filter((id) => open.has(id));
}

/** All active modifiers (pacts, upgrades, meta), each tagged with its source. @param {GameState} s */
export function activeModifiers(s) {
  /** @type {import('./modifiers.js').Modifier[]} */
  const out = [];
  for (const id of s.run.pacts) {
    const god = GODS.find((g) => g.id === id);
    // A stat line upgrades in place across depths (the depth sheet keeps the highest one); abilities act through hooks.
    for (const l of depthSheetAt(god, s.run.depths[id] ?? 1).stats) out.push({ stat: l.stat, kind: l.kind, value: l.value, source: { type: 'pact', id, name: `${god?.name}, depth ${l.depth}` } });
  }
  for (const id of Object.keys(s.run.rites)) {
    const rite = s.run.rites[id] ? riteDef(id) : undefined;
    for (const m of rite?.mods ?? []) out.push({ ...m, source: { type: 'rite', id, name: rite?.name ?? id } });
  }
  for (const [id, byGrade] of Object.entries(s.run.upgrades)) {
    const up = UPGRADES.find((u) => u.id === id);
    if (!up) continue;
    byGrade.forEach((count, i) => {
      const mods = gradeMods(up.mods, i + 1); // each pick keeps the Grade it was rolled at
      for (let n = 0; n < count; n++) for (const m of mods) out.push({ ...m, source: { type: 'upgrade', id, name: i ? `${up.name} (Grade ${i + 1})` : up.name } });
    });
  }
  // Pact abilities that scale a stat (Hoard, Haggle) add their modifiers through the onModifiers hook.
  out.push(...runHook(s, 'onModifiers', { mods: /** @type {import('./modifiers.js').Modifier[]} */ ([]) }).mods);
  // Souls tree nodes act through pactCapacity() and availableGods(); none grants stat modifiers yet.
  return out;
}

/** @param {GameState} s @param {keyof typeof STATS} stat */
export function stat(s, stat) {
  return computeStat(STATS[stat].base, activeModifiers(s), stat);
}

export const durationTicks = (/** @type {GameState} */ s) => Math.round(stat(s, 'timerSeconds').value * TICK_RATE);
/** The game tick at which the run ends: the doom timer's length plus the ticks Hold the Hour froze it for. @param {GameState} s */
export const endTick = (s) => durationTicks(s) + (s.run.abilityState.holdHour?.frozen ?? 0);
export const remainingSeconds = (/** @type {GameState} */ s) => Math.max(0, (endTick(s) - s.run.tick) / TICK_RATE);

/** Game time stops during dialogue and choice screens, and when the run is over. @param {GameState} s */
export function isPaused(s) {
  const r = s.run;
  return r.ended || r.offer !== null || r.pactOffer !== null || r.dialogue !== null || !!r.abilityState.glimpse?.open;
}

/** Advance game time by one tick. @param {GameState} s */
export function tick(s) {
  if (isPaused(s)) return;
  s.run.tick++;
  const hold = s.run.abilityState.holdHour;
  if (hold && s.run.tick <= hold.until) hold.frozen++; // Hold the Hour: the timer's end moves back by this tick
  runAutomation(s);
  runHook(s, 'onTick', { gain: (/** @type {string} */ id, /** @type {number} */ n) => gain(s, id, n) });
  revealEntries(s, (id) => followerCostMult(s, id));
  maybeDiggerIntro(s);
  if (s.run.tick >= endTick(s)) endRun(s);
}

/** End the run (timer hit zero, or the player ended it early). Souls = game minutes ÷ 5, rounded down (§4). @param {GameState} s */
export function endRun(s) {
  if (s.run.ended) return;
  s.run.ended = true;
  s.run.offer = null;
  s.run.pactOffer = null;
  s.run.dialogue = null;
  if (s.run.abilityState.glimpse) s.run.abilityState.glimpse.open = false;
  s.run.manage = null;
  s.run.pendingPicks = 0;
  s.run.soulsEarned = soulsAtTick(s.run.tick);
  s.meta.souls += s.run.soulsEarned;
  s.meta.runsCompleted++;
  awardMilestones(s, 'run_end'); // complete a run, run counters (§3)
}

/** @param {GameState} s */
export function startNewRun(s) {
  s.run = createRun(s.meta.runsCompleted + 1);
  advanceFlow(s); // later runs open with the first pact choice
}

/** Add a resource and award its XP (XP is never lost on spending, §2e). @param {GameState} s @param {string} id @param {number} amount */
export function gain(s, id, amount) {
  if (amount <= 0) return;
  s.run.resources[id] += amount;
  s.run.gathered[id] = (s.run.gathered[id] ?? 0) + amount;
  const xpEach = RESOURCES.find((r) => r.id === id)?.xp ?? 0;
  const levels = applyXp(s.run, amount * xpEach * stat(s, 'xpGain').value);
  if (levels) s.run.pendingPicks += levels;
  const favoring = GODS.find((g) => g.favoredResource === id);
  if (favoring) awardMilestones(s, 'gather', [favoring.id]); // mid-run: the god's "gather" milestone is due as soon as it is reached
  advanceFlow(s);
}

/** @param {GameState} s @returns {number} Bones gained, or 0 if the click was ignored */
export function clickBone(s) {
  if (isPaused(s)) return 0;
  const n = stat(s, 'boneClick').value;
  s.run.clicks++;
  gain(s, 'bone', n);
  return n;
}

/**
 * The real chance of each gamble outcome, for display. With Jackpot, the Super Crit takes its share out
 * of the crit chance (see jackpotSplit), so the four numbers sum to 100%. The same split drives the roll.
 * @param {GameState} s @returns {{ nothing: number, hit: number, crit: number, superCrit: number }}
 */
export function displayedOdds(s) {
  const odds = shimmerOdds(stat(s, 'shimmerHit').value, stat(s, 'shimmerCrit').value);
  return jackpotSplit(odds, jackpotOdds(s)?.chance ?? 0);
}

/**
 * Expected Shimmers per gamble, from displayedOdds: hit, plus crit and Super Crit returns.
 * @param {{ hit: number, crit: number, superCrit?: number }} odds @param {number} critAmount @param {number} jackpotMult
 */
export function expectedPerGamble(odds, critAmount, jackpotMult = 0) {
  return odds.hit + odds.crit * critAmount + (odds.superCrit ?? 0) * critAmount * jackpotMult;
}

/**
 * Jackpot (Sekmeth): the Super Crit chance and multiplier for gambles right now, or null without the
 * ability. The multiplier applies to a normal crit's return (shimmerCritAmount).
 * @param {GameState} s @returns {{ chance: number, mult: number } | null}
 */
export function jackpotOdds(s) {
  const a = activeAbilities(s).find((x) => x.ability.id === 'jackpot');
  return a ? { chance: a.ability.params?.chance ?? 0, mult: a.ability.params?.mult ?? 1 } : null;
}

/** One Shimmers gamble: consumes 1 Bone (caller checks), rolls with the seeded RNG, gains Shimmers. @param {GameState} s */
function rollGamble(s) {
  s.run.resources.bone -= 1;
  const ctx = runHook(s, 'onGambleRoll', { odds: shimmerOdds(stat(s, 'shimmerHit').value, stat(s, 'shimmerCrit').value), jackpot: null });
  const critAmount = stat(s, 'shimmerCritAmount').value;
  // Jackpot takes its chance out of the crit odds (jackpotSplit), so the same single roll covers it.
  // Without the ability the split is the plain odds and the roll is unchanged.
  const split = ctx.jackpot ? jackpotSplit(ctx.odds, ctx.jackpot.chance) : ctx.odds;
  const result = rollShimmer(s.rng, split, critAmount, critAmount * (ctx.jackpot?.mult ?? 0));
  gain(s, 'shimmers', result.amount);
  runHook(s, 'onGamble', { result });
  // Sekmeth's refund: a miss may give its Bone back (no XP: the Bone was not gathered). The roll is
  // skipped at 0% so games without the stat keep the same random sequence.
  const refund = stat(s, 'shimmerRefund').value;
  const refunded = result.kind === 'nothing' && refund > 0 && nextFloat(s.rng) < refund;
  if (refunded) s.run.resources.bone += 1;
  return { ...result, refunded };
}

/** Shimmers gamble by hand. @param {GameState} s @returns {{ kind: string, amount: number } | null} */
export function gamble(s) {
  if (isPaused(s) || !resourceAvailable(s, 'shimmers') || s.run.resources.bone < 1) return null;
  s.run.clicks++;
  const result = rollGamble(s);
  advanceFlow(s); // a miss gains nothing but still counts as a click
  return result;
}

/** Whispers spawn every 20 to 40 s (§2c.5). The auto-catch chance from Listeners is capped. */
export const WHISPER_MIN_SECONDS = 20;
export const WHISPER_MAX_SECONDS = 40;
export const LISTENER_CAP = 0.9;

/**
 * Is this resource in play this run? Bone always is. Every other resource opens when its god is pacted
 * (even mid-run, at a level-5 offer) and stays open for the rest of the run (§2c.1). The Pantheon opens
 * gods only, so it does not change this. Run 1 has Bone and Shimmers (Sekmeth is given).
 * @param {GameState} s @param {string} id
 */
export function resourceAvailable(s, id) {
  const r = RESOURCES.find((x) => x.id === id);
  if (!r || !r.gatherable) return false;
  return r.unlockedBy === null || s.run.pacts.includes(r.unlockedBy);
}

/** Is the Stoke burst running? @param {GameState} s */
export const stokeActive = (s) => s.run.tick < s.run.stoke.until;

/** Ember per second: the passive base plus Braziers, tripled while Stoke burns (§2c.4). @param {GameState} s */
export function emberPerSecond(s) {
  const base = stat(s, 'emberRate').value + (s.run.followers.brazier ?? 0) * stat(s, 'brazierOutput').value;
  return base * (stokeActive(s) ? stat(s, 'stokeMult').value : 1);
}

/** Seconds until Stoke can be used again (0 = ready). @param {GameState} s */
export const stokeCooldownLeft = (s) => Math.max(0, (s.run.stoke.readyAt - s.run.tick) / TICK_RATE);

/**
 * Light Stoke, then a cooldown. Normally a burst of extra Ember (×3 for a few seconds), and the cooldown
 * starts when the burst ends, so it never overlaps. With no Ember income at all (rate <= 0) a burst
 * would give nothing, so it gives a flat amount instead (the way into the first Brazier), and the
 * cooldown starts at the click.
 * @param {GameState} s @returns {{ flat: number } | null} null if it could not be used; `flat` is 0 for a burst
 */
export function stoke(s) {
  if (isPaused(s) || !resourceAvailable(s, 'ember') || s.run.tick < s.run.stoke.readyAt) return null;
  const cooldown = Math.round(stat(s, 'stokeCooldown').value * TICK_RATE);
  if (emberPerSecond(s) <= 0) {
    const flat = stat(s, 'stokeFlat').value;
    s.run.stoke.readyAt = s.run.tick + cooldown;
    gain(s, 'ember', flat);
    runHook(s, 'onStoke', { flat });
    return { flat };
  }
  s.run.stoke.until = s.run.tick + Math.round(stat(s, 'stokeSeconds').value * TICK_RATE);
  s.run.stoke.readyAt = s.run.stoke.until + cooldown;
  runHook(s, 'onStoke', { flat: 0 });
  return { flat: 0 };
}

/** A god ability's params as they stand now, or null without it. @param {GameState} s @param {string} id */
const abilityParams = (s, id) => activeAbilities(s).find((a) => a.ability.id === id)?.ability.params ?? null;

/** Burn Bone (Garrak, depth 1): its params ({ bone, ember }) while the ability is active, else null. @param {GameState} s */
export const burnBoneParams = (s) => (resourceAvailable(s, 'ember') ? abilityParams(s, 'burnBone') : null);

/**
 * Burn Bone: turn `bone` Bone into `ember` Ember at once. The Ember is gathered (it earns XP; the Bone spent does not lose any).
 * @param {GameState} s @returns {number} Ember gained, or 0 if it could not be used
 */
export function burnBone(s) {
  const p = burnBoneParams(s);
  if (!p || isPaused(s) || s.run.resources.bone < p.bone) return 0;
  s.run.resources.bone -= p.bone;
  gain(s, 'ember', p.ember);
  return p.ember;
}

/** Overstoke (Garrak, depth 2): the Ember cost while the ability is active (the button is always shown), else null. @param {GameState} s */
export function overstokeCost(s) {
  const p = abilityParams(s, 'overstoke');
  return p && resourceAvailable(s, 'ember') ? p.cost : null;
}

/** Can Overstoke be used now? Stoke must not be ready (use the plain Stoke then), there must be Ember income to burn, and the Ember must be there. A burst still running may be restarted, so Overstoke can keep you stoked. @param {GameState} s */
export function canOverstoke(s) {
  const cost = overstokeCost(s);
  return cost !== null && !isPaused(s) && s.run.tick < s.run.stoke.readyAt && emberPerSecond(s) > 0 && s.run.resources.ember >= cost;
}

/**
 * Overstoke: Stoke again before it is ready (during the burst or the cooldown) by paying Ember. Starts a fresh burst and restarts the cooldown.
 * @param {GameState} s @returns {boolean} false if it could not be used
 */
export function overstoke(s) {
  const cost = overstokeCost(s);
  if (cost === null || !canOverstoke(s)) return false;
  s.run.resources.ember -= cost;
  s.run.stoke.readyAt = s.run.tick; // ready now, so the normal Stoke path starts the burst and the new cooldown
  return stoke(s) !== null;
}

/** Chance that a Listener-heard Whisper is caught for you. @param {GameState} s */
export const listenerCatchChance = (s) => Math.min(LISTENER_CAP, (s.run.followers.listener ?? 0) * stat(s, 'listenerChance').value);

/** Catch the Whisper that is showing. @param {GameState} s @returns {number} Whispers gained, or 0 if there was none */
export function catchWhisper(s) {
  const w = s.run.whisper;
  if (isPaused(s) || !w.spawn || s.run.tick >= w.spawn.until) return 0;
  w.spawn = null;
  const n = stat(s, 'whisperGain').value;
  gain(s, 'whispers', n);
  return n;
}

/** Whisper spawning on its own timer, with the seeded RNG for timing and spot. @param {GameState} s */
function runWhispers(s) {
  const run = s.run;
  const w = run.whisper;
  if (w.spawn && run.tick >= w.spawn.until) w.spawn = null; // missed
  const interval = () => Math.round((WHISPER_MIN_SECONDS + nextFloat(s.rng) * (WHISPER_MAX_SECONDS - WHISPER_MIN_SECONDS)) * TICK_RATE);
  if (w.next === null) w.next = run.tick + interval();
  if (run.tick < w.next) return;
  w.next = run.tick + interval();
  w.spawn = { until: run.tick + Math.round(stat(s, 'whisperLifetime').value * TICK_RATE), x: nextFloat(s.rng), y: nextFloat(s.rng) };
  const chance = listenerCatchChance(s);
  if (chance > 0 && nextFloat(s.rng) < chance) catchWhisper(s); // a Listener heard it first
}

/**
 * Followers work once per game tick (so never while paused). Passive gains award XP like any gain.
 * Auto-gamblers use the normal odds and the seeded RNG, and idle (keeping their progress at one
 * gamble) while there is no Bone to spend. Ember and Whispers run from run 2 on.
 * @param {GameState} s
 */
function runAutomation(s) {
  const run = s.run;
  if (resourceAvailable(s, 'ember')) gain(s, 'ember', emberPerSecond(s) / TICK_RATE);
  if (resourceAvailable(s, 'whispers')) runWhispers(s);
  const diggers = run.followers.digger ?? 0;
  if (diggers > 0) gain(s, 'bone', (diggers * stat(s, 'diggerOutput').value) / TICK_RATE);
  const gamblers = run.followers.autogambler ?? 0;
  if (gamblers > 0) {
    run.acc.gamble += (gamblers * stat(s, 'autoGambleRate').value) / TICK_RATE;
    while (run.acc.gamble >= 1 - 1e-9) { // epsilon: 20 ticks of 0.05 must make exactly one gamble
      if (run.resources.bone < 1) { run.acc.gamble = 1; break; }
      run.acc.gamble = Math.max(0, run.acc.gamble - 1);
      rollGamble(s);
    }
  }
}

/**
 * Run 1: Sekmeth introduces the first Digger. Time-based (never tied to a level, early levels come
 * fast): after DIGGER_INTRO_SECONDS of game time AND POPUP_COOLDOWN_SECONDS since the last pick or
 * dialogue closed. Never while another screen is open (time is paused then, so it simply waits).
 * @param {GameState} s
 */
function maybeDiggerIntro(s) {
  const run = s.run;
  if (run.number !== 1 || run.diggerIntroDone || !run.pacts.length || isPaused(s)) return;
  if (run.tick < DIGGER_INTRO_SECONDS * TICK_RATE) return;
  if (run.tick - run.lastPopupTick < POPUP_COOLDOWN_SECONDS * TICK_RATE) return;
  run.diggerIntroDone = true;
  run.dialogue = { id: 'sekmeth_digger', line: 0 };
}

/**
 * Per-second rates for the UI, assuming the auto-gamblers have Bone to spend.
 * @param {GameState} s
 */
export function ratesPerSecond(s) {
  const diggers = (s.run.followers.digger ?? 0) * stat(s, 'diggerOutput').value;
  const gambles = (s.run.followers.autogambler ?? 0) * stat(s, 'autoGambleRate').value;
  const perGamble = expectedPerGamble(displayedOdds(s), stat(s, 'shimmerCritAmount').value, jackpotOdds(s)?.mult ?? 0);
  // Whispers: average one spawn per 30 s, of which Listeners catch their share (manual catches are not counted).
  const avgSpawnSeconds = (WHISPER_MIN_SECONDS + WHISPER_MAX_SECONDS) / 2;
  const whispers = (listenerCatchChance(s) * stat(s, 'whisperGain').value) / avgSpawnSeconds;
  return { boneMade: diggers, boneUsed: gambles, bone: diggers - gambles, shimmers: gambles * perGamble, ember: emberPerSecond(s), whispers };
}

/**
 * Decides what screen comes next, in priority order: run 1 intro dialogue, pact
 * choices (run start, level 5), then upgrade picks. Call after anything that can
 * trigger one. Does nothing while a screen is already open.
 * @param {GameState} s
 */
export function advanceFlow(s) {
  const run = s.run;
  if (isPaused(s)) return;
  if (!run.introDone) {
    if (run.clicks >= INTRO_CLICKS) {
      run.introDone = true;
      run.dialogue = { id: 'sekmeth_intro', line: 0 };
    }
    return;
  }
  // Offer n (n = pactOffersMade) is due at level PACT_OFFER_INTERVAL * n; offer 0 is due at the start.
  if (run.pactOffersMade === 0 || (run.number !== 1 && run.level >= PACT_OFFER_INTERVAL * run.pactOffersMade)) { // run 1: Sekmeth is given, no later offers
    // Skipping levels never stacks offers: the next one is due at the next multiple of the interval.
    run.pactOffersMade = Math.max(run.pactOffersMade + 1, Math.floor(run.level / PACT_OFFER_INTERVAL) + 1);
    const ids = availableGods(s).filter((id) => !run.pacts.includes(id));
    if (freePactCapacity(s) > 0 && ids.length) run.pactOffer = rollGodOffer(s.rng, ids, 3);
    return run.pactOffer ? undefined : advanceFlow(s); // nothing to offer: move on
  }
  openOfferIfNeeded(s);
}

/** Next line of the open dialogue; closing it continues the flow. @param {GameState} s */
export function advanceDialogue(s) {
  const d = s.run.dialogue;
  if (!d) return;
  d.line++;
  if (d.line >= DIALOGUES[d.id].lines.length) {
    s.run.dialogue = null;
    s.run.lastPopupTick = s.run.tick;
    if (d.id === 'sekmeth_digger') {
      s.run.congregation = true; // reveals the tab, with the first Digger on offer
      s.run.revealed.digger = true;
    }
    advanceFlow(s);
  }
}

/** @param {GameState} s @param {string} id @returns {boolean} */
export function pickPact(s, id) {
  if (!s.run.pactOffer || !s.run.pactOffer.includes(id) || freePactCapacity(s) < 1) return false;
  s.run.pacts.push(id);
  s.run.depths[id] = 1; // depth 1 is the free pact
  const res = RESOURCES.find((r) => r.unlockedBy === id);
  if (res) revealAutomation(s, res.id); // the pact opens its resource and that resource's automation (§2c.1)
  awardMilestones(s, 'pact', [id]); // first pact: earned immediately
  s.run.pactOffer = null;
  s.run.lastPopupTick = s.run.tick;
  advanceFlow(s);
  return true;
}

/**
 * Decline the open god offer: the capacity stays free (for deepening or the next offer). Not allowed
 * in run 1, where Sekmeth is given as part of the tutorial.
 * @param {GameState} s @returns {boolean}
 */
export function declinePact(s) {
  if (!s.run.pactOffer || s.run.number === 1) return false;
  s.run.pactOffer = null;
  s.run.lastPopupTick = s.run.tick;
  advanceFlow(s);
  return true;
}

/** @param {GameState} s */
function openOfferIfNeeded(s) {
  const run = s.run;
  if (run.offer || run.pendingPicks <= 0 || run.ended || run.pactOffersMade === 0) return; // wait for the first pact decision (declining all leaves Unaligned boons)
  const locked = run.abilityState.glimpse?.locked;
  if (locked) { // Aoqaa's Glimpse already rolled this level-up's offer: it opens as locked (minus any card taken)
    run.abilityState.glimpse.locked = null;
    run.offer = locked.offer;
    run.offerGrades = locked.grades;
  } else rollOfferNow(s);
  (run.abilityState.reroll ??= {}).used = false; // each level-up has its own reroll
}

/** Roll the cards, rarity, then Grade of an offer (hooks applied) without opening it. @param {GameState} s @returns {{ offer: string[], grades: Record<string, number> }} */
function rollOfferCards(s) {
  const offer = runHook(s, 'onLevelUpOffer', { offer: rollUpgradeOffer(s) }).offer;
  const grades = rollOfferGrades(s, offer);
  markSeen(s, offer);
  return { offer, grades };
}

/** Roll the cards, rarity, then Grade of the open offer (a fresh offer, or a reroll). @param {GameState} s */
function rollOfferNow(s) {
  const { offer, grades } = rollOfferCards(s);
  s.run.offer = offer;
  s.run.offerGrades = grades;
}

/** Cards per level-up offer: 3, or 4 with Aoqaa's Fourth Omen. @param {GameState} s */
export const offerSize = (s) => abilityParams(s, 'fourthOmen')?.cards ?? 3;

/**
 * Glimpse the Future (Aoqaa, depth 1): state of the ability, or null without it. `cost` is what the next
 * Glimpse takes (Whispers), `locked` the offer already rolled for the next level-up (or null).
 * @param {GameState} s @returns {{ cost: number, count: number, locked: { offer: string[], grades: Record<string, number> } | null, open: boolean, canGlimpse: boolean } | null}
 */
export function glimpseStatus(s) {
  const p = abilityParams(s, 'glimpse');
  if (!p || !resourceAvailable(s, 'whispers')) return null;
  const g = s.run.abilityState.glimpse ?? {};
  const count = g.count ?? 0;
  const cost = Math.ceil(p.cost * p.growth ** count - 1e-9); // 5, 8, 12, 17, ...
  const locked = g.locked ?? null;
  return { cost, count, locked, open: !!g.open, canGlimpse: !isPaused(s) && !locked && s.run.resources.whispers >= cost };
}

/**
 * Glimpse: pay Whispers to roll the NEXT level-up's offer now and lock it (cards and Grades). Uses the
 * seeded RNG, so the roll is saved. Taking a pact or deepening afterwards cannot reroll it.
 * @param {GameState} s @returns {boolean} false if it is not allowed
 */
export function glimpse(s) {
  const st = glimpseStatus(s);
  if (!st || !st.canGlimpse) return false;
  s.run.resources.whispers -= st.cost;
  const g = (s.run.abilityState.glimpse ??= {});
  g.count = st.count + 1;
  g.locked = rollOfferCards(s);
  g.open = true; // the choice screen pauses game time, like a level-up
  return true;
}

/** Close the Glimpse screen and keep the offer locked for the next level-up. @param {GameState} s @returns {boolean} */
export function closeGlimpse(s) {
  const g = s.run.abilityState.glimpse;
  if (!g?.open) return false;
  g.open = false;
  s.run.lastPopupTick = s.run.tick;
  return true;
}

/**
 * Take one card of the locked Glimpse offer now, as a bonus pick, from the open Glimpse screen (which then closes).
 * The card leaves the offer (the next level-up shows one card fewer). Stack limits were checked at the roll. @param {GameState} s @param {string} id @returns {boolean}
 */
export function takeGlimpseCard(s, id) {
  const locked = s.run.abilityState.glimpse?.locked;
  if (!s.run.abilityState.glimpse?.open || !locked || !locked.offer.includes(id)) return false;
  addPick(s.run.upgrades, id, locked.grades[id] ?? 1);
  locked.offer = locked.offer.filter((x) => x !== id);
  delete locked.grades[id];
  s.run.abilityState.glimpse.open = false;
  s.run.lastPopupTick = s.run.tick;
  return true;
}

/**
 * Hold the Hour (Aoqaa, depth 3): state of the ability, or null without it. Times are in seconds.
 * @param {GameState} s @returns {{ cost: number, uses: number, max: number, frozenLeft: number, cooldownLeft: number, canUse: boolean } | null}
 */
export function holdHourStatus(s) {
  const p = abilityParams(s, 'holdHour');
  if (!p || !resourceAvailable(s, 'whispers')) return null;
  const h = s.run.abilityState.holdHour ?? {};
  const uses = h.uses ?? 0;
  const frozenLeft = Math.max(0, ((h.until ?? 0) - s.run.tick) / TICK_RATE);
  const cooldownLeft = Math.max(0, ((h.readyAt ?? 0) - s.run.tick) / TICK_RATE);
  return { cost: p.cost, uses, max: p.max, frozenLeft, cooldownLeft, canUse: !isPaused(s) && uses < p.max && cooldownLeft === 0 && s.run.resources.whispers >= p.cost };
}

/**
 * Hold the Hour: pay Whispers to freeze the doom timer for a while (game time still passes, so the run
 * earns Souls for it). Limited by a cooldown and a per-run count.
 * @param {GameState} s @returns {boolean} false if it is not allowed
 */
export function holdHour(s) {
  const st = holdHourStatus(s);
  const p = abilityParams(s, 'holdHour');
  if (!st || !p || !st.canUse) return false;
  s.run.resources.whispers -= st.cost;
  const h = (s.run.abilityState.holdHour ??= {});
  h.uses = st.uses + 1;
  h.until = s.run.tick + Math.round(p.seconds * TICK_RATE);
  h.readyAt = s.run.tick + Math.round(p.cooldown * TICK_RATE);
  h.frozen ??= 0;
  return true;
}

/**
 * Sekmeth's Reroll state for the open offer: null without an open offer or the ability, else
 * { failChance, used, name }. The UI shows the risk on the button. @param {GameState} s
 */
export function rerollStatus(s) {
  const a = s.run.offer ? activeAbilities(s).find((x) => x.ability.id === 'reroll') : undefined;
  if (!a) return null;
  return { failChance: a.ability.params?.failChance ?? 0, used: !!s.run.abilityState.reroll?.used, name: a.ability.name };
}

/**
 * Reroll the open level-up offer, once per level-up. With the ability's fail chance (seeded RNG) the
 * reroll offers nothing and the pick is lost; otherwise rarity, card and Grade are all rolled again.
 * @param {GameState} s @returns {'failed' | 'rerolled' | null} null if it is not allowed
 */
export function rerollOffer(s) {
  const st = rerollStatus(s);
  if (!st || st.used) return null;
  s.run.abilityState.reroll.used = true;
  if (nextFloat(s.rng) < st.failChance) {
    s.run.offer = null;
    s.run.offerGrades = null;
    s.run.pendingPicks--;
    s.run.lastPopupTick = s.run.tick;
    advanceFlow(s);
    return 'failed';
  }
  rollOfferNow(s);
  return 'rerolled';
}

/** Remember upgrades you have been offered, for the Upgrades tab (permanent, across runs). @param {GameState} s @param {string[]} ids */
export function markSeen(s, ids) {
  for (const id of ids) if (!s.meta.seenUpgrades.includes(id)) s.meta.seenUpgrades.push(id);
}

/**
 * The 3 cards of a level-up pick: each rolls a rarity, then draws from your pacted gods' upgrades
 * (Mortal ones are repeatable, so there is always something to offer). "Unaligned" Mortal boons are
 * used only when the run has no pact at all.
 * @param {GameState} s @returns {string[]} upgrade ids
 */
export function rollUpgradeOffer(s) {
  const run = s.run;
  const pool = UPGRADES.filter((u) => (run.pacts.length ? run.pacts.includes(u.god) : u.god === UNALIGNED.id));
  const boost = stat(s, 'rarityWeight').value; // Sekmeth depth 3: every tier above Mortal
  const rarities = RARITIES.filter((r) => run.number > 1 || TUTORIAL_RARITIES.includes(r.id)).map((r) => (r.id === 'mortal' ? r : { ...r, weight: r.weight * boost }));
  return rollOffer(s.rng, pool, ownedCounts(run.upgrades), rarities, offerSize(s));
}

/**
 * Roll the Grade of each offered card (after the rarity and the card, §4 Grades). A god card's Grade is
 * capped by that god's Pact Depth; Unaligned boons have no god, so they are always Grade 1.
 * @param {GameState} s @param {string[]} ids @returns {Record<string, number>} upgrade id → Grade
 */
export function rollOfferGrades(s, ids) {
  return Object.fromEntries(ids.map((id) => {
    const god = UPGRADES.find((u) => u.id === id)?.god ?? '';
    return [id, s.run.pacts.includes(god) ? rollGrade(s.rng, s.run.depths[god] ?? 1) : 1];
  }));
}

/** @param {GameState} s @param {string} id @returns {boolean} */
export function pickUpgrade(s, id) {
  if (!s.run.offer || !s.run.offer.includes(id)) return false;
  addPick(s.run.upgrades, id, s.run.offerGrades?.[id] ?? 1);
  s.run.offer = null;
  s.run.offerGrades = null;
  s.run.pendingPicks--;
  s.run.lastPopupTick = s.run.tick;
  advanceFlow(s);
  return true;
}

/**
 * Debug only: open an upgrade pick right now, to test the rarer cards. `rarity` is a rarity
 * id (up to 3 cards of it) or 'all' (one card of each rarity). Prefers the cards real offers would
 * use (your pacted gods', or the Unaligned boons with no pact); a tier that pool lacks falls back to
 * any god's cards, so every rarity can be previewed. Ignores stack limits.
 * @param {GameState} s @param {string} rarity
 */
export function debugOffer(s, rarity) {
  if (isPaused(s)) return false;
  const active = UPGRADES.filter((u) => (s.run.pacts.length ? s.run.pacts.includes(u.god) : u.god === UNALIGNED.id));
  /** @param {string} id @param {number} n */
  const cardsOf = (id, n) => {
    const own = active.filter((u) => u.rarity === id);
    return (own.length ? own : UPGRADES.filter((u) => u.rarity === id)).slice(0, n);
  };
  const picks = rarity === 'all' ? RARITIES.flatMap((r) => cardsOf(r.id, 1)) : cardsOf(rarity, 3);
  const ids = picks.map((u) => u.id);
  if (!ids.length) return false;
  s.run.offer = ids;
  s.run.offerGrades = rollOfferGrades(s, ids);
  markSeen(s, ids);
  s.run.pendingPicks++;
  return true;
}

/** Locked gods show as silhouettes. Sekmeth in run 1; later runs add what the Souls tree unlocked. @param {GameState} s @param {string} godId */
export function isGodUnlocked(s, godId) {
  return availableGods(s).includes(godId);
}
