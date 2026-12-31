// @ts-check
// XP pacing simulation (npm run sim). Plays a "typical clicker" through the real core code
// (no DOM, seeded RNG, deterministic) and prints level-up times. It changes nothing in the game.
//
// ASSUMPTIONS (the player model):
//  - 3 Bone clicks per second, evenly spaced.
//  - 1 Shimmers gamble per second whenever Bone allows (Bone >= 1, plus a reserve of 10 Bone
//    until the first Digger is bought, so the Digger stays affordable). Only with Sekmeth's pact (Shimmers).
//  - Buys Diggers whenever affordable, up to DIGGERS (default 1; --diggers=N), once the
//    Congregation is unlocked. Costs go through game.buyFollower, so Haggle counts. No rites, no Auto-gamblers.
//  - Reads every dialogue instantly and always takes the FIRST boon card (see Reroll below).
//  - Run 1: 5 minutes, Sekmeth's pact (as in the tutorial). Run "10 min": run number 2, timer
//    forced to 600 s (The Pantheon is not built), Sekmeth then Vyzemir pacts (first offered wins,
//    otherwise the first card), all rarities allowed.
//  - Solo scenarios (run 2 on, one per god and length): one god only, forced into the first offer so every god is
//    measured on every seed; later god offers are declined. Run length is --lengths (default 5, 15, 30 minutes).
//  - Pair scenarios (run 2 on, Pact Capacity 2): two gods, the first forced into the opening offer and the second into the
//    level-5 offer, in both orders. Each line shows the pair against the better of its two solo runs. All abilities of both gods are
//    used as above. Garrak's Burn Bone burns every Bone it can spare, so beside Vyzemir it drains his hoard (the worst case for
//    Hoard and Tithe, the best for Garrak). Sekmeth's gamble also spends Bone. --pairs=0 skips pairs.
//  - Card values and --smart: every picked card gets a value (VALUE_BY_TIER below, a placeholder) times how well it fits the
//    "engine" god (the first Economy god of the run, else the first pact): 1 for the engine god's cards, 0.5 for the partner's,
//    0.3 for Unaligned boons. The mean value of the picks is always printed ("pick q"). With --smart the player takes the
//    best-valued card (ties: the first) instead of the first one, rerolls when no card is worth 2 or more, and takes the best
//    card of a glimpsed offer. Without it the legacy numbers hold. Support gods (Reroll, Glimpse, Fourth Omen, rarity weights)
//    only show up in pick quality, never in level-ups, unless --smart is on.
//  - --deepen: deepen every pact for free at levels 5 and 10 (upper bound for Grades and the depth bonuses).
//  - Several seeds (1..5); the first seed is printed in detail for the legacy scenarios.
//
// DEPTH ABILITIES (used in every scenario; reaction time is 1 s, abilities are used once per game second):
//  - Sekmeth, Reroll: rerolls the offer once per level-up when every card is Mortal (the weakest tier), else takes
//    the first card. A failed reroll (30% / 15%) loses the pick, as in the game.
//  - Vyzemir, Hoard / Haggle / Tithe: passive. A solo Vyzemir has nothing else to spend Bone on, so Bone is held
//    (Hoard counts it, Tithe pays on it).
//  - Garrak, Burn Bone: burns every 10 Bone it can spare (keeps the price of the next Digger while it still wants one). Stokes the moment it is
//    ready, buys a Brazier whenever it can (Stoke needs Ember income to burst), then Overstokes with spare Ember when the burst is about to end (<= 1 s left).
//    Wildfire is passive (it reads the burst).
//  - Aoqaa, Glimpse: catches every Whisper within a second of its spawn (no Listeners), Glimpses whenever the
//    Whispers allow, and takes the first card of the glimpsed offer at once. Hold the Hour is NOT used.
//
// FLAGS: --god=<id> one god only; --followers (also buy Auto-gamblers / Listeners); --lengths=5,15,30; --diggers=N; --deepen;
//   --ablate=tithe,wildfire,hoard,glimpse,reroll,burn,jackpot  turns abilities off, to measure what each adds;
//   --smart best-card picking (see above); --pairs=0 skips the pair scenarios;
//   --legacy=0 skips the two legacy scenarios; --base= / --growth= try other XP curves.
import { createInitialState, createRun } from '../src/core/state.js';
import * as game from '../src/core/game.js';
import { xpToNext } from '../src/core/xp.js';
import { followerDef, unitCost } from '../src/core/congregation.js';
import { STATS } from '../src/data/stats.js';
import { XP_CURVE } from '../src/data/xp.js';
import { GODS } from '../src/data/gods.js';
import { UPGRADES } from '../src/data/upgrades.js';
import { RARITIES } from '../src/data/rarities.js';
import { TICK_RATE } from '../src/core/constants.js';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const DIGGERS = Number(args.diggers ?? 1);
if (args.base) XP_CURVE.base = Number(args.base); // try other XP curves without editing the data
if (args.growth) XP_CURVE.growth = Number(args.growth);
const CLICKS_PER_SECOND = 3;
const GAMBLES_PER_SECOND = 1;
const SEEDS = [1, 2, 3, 4, 5];
// --deepen: best case for Grades (and the depth bonuses). Every pact jumps to depth 2 at level 5 and depth 3 at
// level 10, ignoring cost, Devotion and Pact Capacity, so it is an upper bound on how much deepening can speed a run up.
const DEEPEN = 'deepen' in args;
// --followers: also buy each god's own automation (Auto-gamblers with Shimmers, Listeners with spare Whispers) whenever affordable.
// Without it only Garrak automates (Braziers, which Stoke needs), so the comparison leans toward him.
const FOLLOWERS = 'followers' in args;
// --smart: pick the best card by value instead of the first one.
const SMART = 'smart' in args;
/** Placeholder value of a card by tier (Mortal, Enlightened, Mythic, Godly, Cataclysmic), from the rough power rules in data/upgrades.js. */
const VALUE_BY_TIER = [1, 3, 6, 12, 25];
const ECONOMY_GODS = ['vyzemir', 'garrak'];
const ABLATE = new Set(String(args.ablate ?? '').split(',').filter(Boolean));
const LENGTHS = String(args.lengths ?? '5,15,30').split(',').map(Number);
const GOD_IDS = args.god ? [String(args.god)] : GODS.map((g) => g.id);
// Ablations that live in the god data are switched off in memory here (the files are never touched).
for (const g of GODS) for (const d of g.depths) for (const a of d.abilities ?? []) {
  if (ABLATE.has('tithe') && a.id === 'tithe') a.params = { ...a.params, rate: 0 };
  if (ABLATE.has('wildfire') && a.id === 'wildfire') a.params = { ...a.params, mult: 1 };
  if (ABLATE.has('hoard') && a.id === 'hoard') a.params = { ...a.params, cap: 0 };
  if (ABLATE.has('jackpot') && a.id === 'jackpot') a.params = { ...a.params, chance: 0 };
}

/** @typedef {{ rerolls: number, rerollFails: number, burns: number, stokes: number, overstokes: number, catches: number, glimpses: number, picks: number, pickValue: number }} Uses */
const newUses = () => ({ rerolls: 0, rerollFails: 0, burns: 0, stokes: 0, overstokes: 0, catches: 0, glimpses: 0, picks: 0, pickValue: 0 });
/**
 * Value of a card for this run: tier value × fit with the engine god (1 own, 0.5 partner's, 0.3 Unaligned).
 * @param {string} id @param {string} engine
 */
const cardValue = (id, engine) => {
  const u = UPGRADES.find((x) => x.id === id);
  if (!u) return 0;
  const tier = VALUE_BY_TIER[RARITIES.findIndex((r) => r.id === u.rarity)] ?? 1;
  return tier * (u.god === engine ? 1 : u.god === 'unaligned' ? 0.3 : 0.5);
};
/** The god the run is built around: the first Economy god among the pacts, else the first pact. @param {import('../src/core/state.js').GameState} s */
const engineOf = (s) => s.run.pacts.find((g) => ECONOMY_GODS.includes(g)) ?? s.run.pacts[0] ?? '';
/** The card to take from an offer: the best value with --smart, else the first. @param {string[]} offer @param {import('../src/core/state.js').GameState} s */
const bestCard = (offer, s) => {
  if (!SMART) return offer[0];
  const e = engineOf(s);
  return offer.reduce((best, id) => (cardValue(id, e) > cardValue(best, e) ? id : best), offer[0]);
};
/** @param {string} id */
const rarityOf = (id) => UPGRADES.find((u) => u.id === id)?.rarity;

/** @param {number} ticks */
const stamp = (ticks) => {
  const s = ticks / TICK_RATE;
  return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
};
/** @param {number[]} xs */
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

/**
 * Close every open screen the way the model player does.
 * @param {import('../src/core/state.js').GameState} s
 * @param {{ pactPrefs: string[], solo?: string, pair?: string[] }} opts `solo`: the one god this run takes (forced into the first offer; later offers are declined). `pair`: [first, second], forced into the first and the second offer
 * @param {Uses} uses
 */
function resolveScreens(s, opts, uses) {
  for (let guard = 0; guard < 1000; guard++) {
    const r = s.run;
    if (r.ended) return;
    if (r.dialogue) game.advanceDialogue(s);
    else if (r.pactOffer) {
      const forced = opts.solo ? (r.pacts.length ? null : opts.solo) : opts.pair ? (opts.pair[r.pacts.length] ?? null) : undefined;
      if (forced === null) { game.declinePact(s); continue; }
      if (forced && !r.pactOffer.includes(forced)) r.pactOffer[0] = forced;
      const want = opts.pactPrefs.find((id) => r.pactOffer?.includes(id)) ?? r.pactOffer[0];
      game.pickPact(s, want);
    } else if (r.abilityState.glimpse?.open) { // Aoqaa's Glimpse screen: take the first card of the locked offer
      const locked = r.abilityState.glimpse.locked?.offer;
      const first = locked?.length ? bestCard(locked, s) : undefined;
      if (first && game.takeGlimpseCard(s, first)) { uses.picks++; uses.pickValue += cardValue(first, engineOf(s)); } else game.closeGlimpse(s);
    } else if (r.offer) {
      const rr = ABLATE.has('reroll') ? null : game.rerollStatus(s);
      const best = Math.max(...r.offer.map((id) => cardValue(id, engineOf(s))));
      const worthless = SMART ? best < 2 : r.offer.every((id) => rarityOf(id) === 'mortal');
      if (rr && !rr.used && worthless) { // nothing worth keeping: gamble on a reroll
        uses.rerolls++;
        if (game.rerollOffer(s) === 'failed') uses.rerollFails++;
        continue;
      }
      const pick = bestCard(r.offer, s);
      uses.picks++;
      uses.pickValue += cardValue(pick, engineOf(s));
      game.pickUpgrade(s, pick);
    } else return;
  }
  throw new Error('screens did not resolve');
}

/**
 * The once-a-second ability use of the model player (Garrak's and Aoqaa's; Sekmeth's Reroll is in the pick screen,
 * Vyzemir's abilities are passive).
 * @param {import('../src/core/state.js').GameState} s @param {Uses} uses
 */
function useAbilities(s, uses) {
  if (game.resourceAvailable(s, 'ember')) {
    if (game.stoke(s)) uses.stokes++;
    game.buyFollower(s, 'brazier', 1);
    const burstLeft = s.run.stoke.until - s.run.tick; // Overstoke only when the burst is about to end (a player would not re-light it every second)
    if (burstLeft <= TICK_RATE && game.canOverstoke(s) && game.overstoke(s)) uses.overstokes++;
    const owned = s.run.followers.digger ?? 0; // keep the next Digger's price (the Digger comes first, so burning cannot starve it)
    const reserve = s.run.congregation && owned < DIGGERS ? Math.ceil(unitCost(followerDef('digger'), owned, game.followerCostMult(s, 'digger'))) : 0;
    const p = game.burnBoneParams(s);
    if (p && !ABLATE.has('burn')) while (s.run.resources.bone >= p.bone + reserve && game.burnBone(s)) uses.burns++;
  }
  if (game.resourceAvailable(s, 'whispers')) {
    if (game.catchWhisper(s)) uses.catches++;
    if (!ABLATE.has('glimpse') && game.glimpse(s)) uses.glimpses++;
    // Listeners only with Whispers the next Glimpse cannot use this level-up (its offer is already locked, or there is no Glimpse)
    if (FOLLOWERS && (game.glimpseStatus(s)?.locked || !game.glimpseStatus(s))) game.buyFollower(s, 'listener', 1);
  }
  if (FOLLOWERS && game.resourceAvailable(s, 'shimmers')) game.buyFollower(s, 'autogambler', 1);
}

/**
 * @param {{ seed: number, runNumber: number, seconds: number, pactPrefs: string[], solo?: string, pair?: string[] }} opts
 */
function simulate(opts) {
  const { seed, runNumber, seconds } = opts;
  const uses = newUses();
  const s = createInitialState(seed);
  if (runNumber > 1) { s.run = createRun(runNumber); s.meta.soulNodes = ['pantheon', 'capacity_1']; } // the sim models a player who has bought both early nodes
  const savedBase = STATS.timerSeconds.base;
  STATS.timerSeconds.base = seconds;
  try {
    /** @type {{ level: number, tick: number }[]} */ const levels = [];
    let level = s.run.level;
    let clickAcc = 0;
    let gambleAcc = 0;
    if (runNumber > 1) game.advanceFlow(s); // later runs open with a pact offer
    resolveScreens(s, opts, uses);
    while (!s.run.ended) {
      resolveScreens(s, opts, uses);
      clickAcc += CLICKS_PER_SECOND / TICK_RATE;
      while (clickAcc >= 1 - 1e-9) { clickAcc -= 1; game.clickBone(s); resolveScreens(s, opts, uses); }
      gambleAcc += GAMBLES_PER_SECOND / TICK_RATE;
      const reserve = (s.run.followers.digger ?? 0) >= 1 ? 0 : 10;
      while (gambleAcc >= 1 - 1e-9) {
        gambleAcc -= 1;
        if (s.run.resources.bone >= 1 + reserve) game.gamble(s);
        resolveScreens(s, opts, uses);
        useAbilities(s, uses);
        resolveScreens(s, opts, uses);
      }
      if (s.run.congregation && (s.run.followers.digger ?? 0) < DIGGERS) game.buyFollower(s, 'digger', 1);
      if (DEEPEN) for (const id of s.run.pacts) s.run.depths[id] = Math.max(s.run.depths[id] ?? 1, s.run.level >= 10 ? 3 : s.run.level >= 5 ? 2 : 1);
      game.tick(s);
      resolveScreens(s, opts, uses);
      while (s.run.level > level) { level++; levels.push({ level, tick: s.run.tick }); }
    }
    return { levels, final: s, uses };
  } finally {
    STATS.timerSeconds.base = savedBase;
  }
}

const SCENARIOS = [
  { name: 'Run 1 (tutorial, 5 min, Sekmeth)', runNumber: 1, seconds: 300, pactPrefs: ['sekmeth'], target: '6-8 level-ups, first at ~12-15 s, early gaps ~15-20 s' },
  { name: '10-minute run (Sekmeth + Vyzemir)', runNumber: 2, seconds: 600, pactPrefs: ['sekmeth', 'vyzemir'], target: '10-14 level-ups, gaps growing to ~60-90 s late' },
];
/** §2e pacing targets by run length in minutes (level-ups). */
const LENGTH_TARGETS = { 5: '6-8', 15: '15-18', 30: '25-30' };

console.log(`Player model: ${CLICKS_PER_SECOND} Bone clicks/s, ${GAMBLES_PER_SECOND} gamble/s when Bone allows, ${DIGGERS} Digger(s)${FOLLOWERS ? ', Auto-gamblers + Listeners' : ''}, first boon card, instant dialogue, depth abilities used${DEEPEN ? ', pacts deepened for free at L5 / L10' : ''}${ABLATE.size ? `, ablated: ${[...ABLATE].join(', ')}` : ''}.`);
console.log(`XP curve: xpToNext(L) = round(${XP_CURVE.base} × ${XP_CURVE.growth}^(L-1)); cumulative XP to reach level 5: ${[1, 2, 3, 4].reduce((a, l) => a + xpToNext(l), 0)}, level 10: ${[1, 2, 3, 4, 5, 6, 7, 8, 9].reduce((a, l) => a + xpToNext(l), 0)}\n`);

if (args.legacy !== '0') {
  for (const sc of SCENARIOS) {
    console.log(`=== ${sc.name} === (target: ${sc.target})`);
    const results = SEEDS.map((seed) => simulate({ seed, runNumber: sc.runNumber, seconds: sc.seconds, pactPrefs: sc.pactPrefs }));
    const first = results[0];
    console.log(`seed ${SEEDS[0]}, level-up times (run clock, pauses excluded):`);
    console.log(first.levels.map((l) => `  L${String(l.level).padEnd(3)} ${stamp(l.tick)}`).join('\n') || '  (none)');
    const totals = results.map((r) => r.levels.length);
    const firstTimes = results.map((r) => (r.levels[0] ? r.levels[0].tick / TICK_RATE : Infinity));
    const finalLevels = results.map((r) => r.final.run.level);
    console.log(`level-ups per seed: ${totals.join(', ')} | min ${Math.min(...totals)}, max ${Math.max(...totals)}, mean ${mean(totals).toFixed(1)}`);
    console.log(`first level-up at: ${firstTimes.map((t) => t.toFixed(1) + ' s').join(', ')}`);
    console.log(`final level per seed: ${finalLevels.join(', ')}`);
    console.log(`run length per seed (timer extensions from boons): ${results.map((r) => stamp(r.final.run.tick)).join(', ')}\n`);
    console.log(`gaps between level-ups, seed ${SEEDS[0]}: ${first.levels.map((l, i) => ((l.tick - (first.levels[i - 1]?.tick ?? 0)) / TICK_RATE).toFixed(0)).join(' ')} s\n`);
  }
}

/** Mean card value of the picks over the seeds, and picks per run. @param {ReturnType<typeof simulate>[]} rs */
const pickQ = (rs) => `${(mean(rs.map((r) => r.uses.pickValue)) / Math.max(1, mean(rs.map((r) => r.uses.picks)))).toFixed(2)} x${mean(rs.map((r) => r.uses.picks)).toFixed(1)}`;
/** Solo results are cached so the pair lines can compare against them without re-running. @type {Map<string, ReturnType<typeof simulate>[]>} */
const soloCache = new Map();
/** @param {string} god @param {number} minutes */
const soloRuns = (god, minutes) => {
  const key = god + ':' + minutes;
  if (!soloCache.has(key)) soloCache.set(key, SEEDS.map((seed) => simulate({ seed, runNumber: 2, seconds: minutes * 60, pactPrefs: [god], solo: god })));
  return /** @type {ReturnType<typeof simulate>[]} */ (soloCache.get(key));
};

// Solo scenarios: one god per run, every length.
for (const minutes of LENGTHS) {
  console.log(`##### Solo runs, ${minutes} min, run 2 (§2e target ${LENGTH_TARGETS[/** @type {5 | 15 | 30} */ (minutes)] ?? 'n/a'} level-ups) #####`);
  for (const god of GOD_IDS) {
    const results = soloRuns(god, minutes);
    const totals = results.map((r) => r.levels.length);
    const firstT = results.map((r) => (r.levels[0] ? r.levels[0].tick / TICK_RATE : Infinity));
    const ends = results.map((r) => r.final.run.tick / TICK_RATE / 60);
    // Level-ups reached by each fifth of the nominal length, averaged over seeds.
    const marks = [0.2, 0.4, 0.6, 0.8, 1].map((f) => minutes * 60 * f * TICK_RATE);
    const byMark = marks.map((m) => mean(results.map((r) => r.levels.filter((l) => l.tick <= m).length)).toFixed(1));
    // Mean gap between the last 3 level-ups (the late-run feel), in seconds.
    const lateGaps = results.map((r) => { const L = r.levels; if (L.length < 4) return NaN; return (L[L.length - 1].tick - L[L.length - 4].tick) / 3 / TICK_RATE; }).filter((x) => !Number.isNaN(x));
    const u = results.map((r) => r.uses);
    const avg = (/** @type {keyof Uses} */ k) => mean(u.map((x) => x[k])).toFixed(1);
    const usage = god === 'sekmeth' ? `rerolls ${avg('rerolls')} (${avg('rerollFails')} failed)`
      : god === 'garrak' ? `burns ${avg('burns')}, stokes ${avg('stokes')}, overstokes ${avg('overstokes')}`
      : god === 'aoqaa' ? `whispers caught ${avg('catches')}, glimpses ${avg('glimpses')}`
      : 'passive';
    console.log(`${god.padEnd(8)} level-ups ${totals.join(',')} mean ${mean(totals).toFixed(1)} | first ${mean(firstT).toFixed(1)} s | by 20/40/60/80/100% of length: ${byMark.join(' / ')} | late gap ${lateGaps.length ? mean(lateGaps).toFixed(0) + ' s' : 'n/a'} | run ${mean(ends).toFixed(1)} min | pick q ${pickQ(results)} | ${usage}`);
  }
  console.log('');
}

// Pair scenarios: two gods in one run (Pact Capacity 2), both orders.
if (args.pairs !== '0') {
  const ids = GODS.map((g) => g.id);
  for (const minutes of LENGTHS) {
    console.log(`##### Pairs, ${minutes} min, run 2 (§2e target ${LENGTH_TARGETS[/** @type {5 | 15 | 30} */ (minutes)] ?? 'n/a'} level-ups); "vs best solo" is the pair minus the better of its two solo means #####`);
    for (const a of ids) for (const b of ids) {
      if (a === b || (args.god && a !== args.god && b !== args.god)) continue;
      const results = SEEDS.map((seed) => simulate({ seed, runNumber: 2, seconds: minutes * 60, pactPrefs: [a, b], pair: [a, b] }));
      const m = mean(results.map((r) => r.levels.length));
      const soloA = mean(soloRuns(a, minutes).map((r) => r.levels.length));
      const soloB = mean(soloRuns(b, minutes).map((r) => r.levels.length));
      const best = Math.max(soloA, soloB);
      const firstT = mean(results.map((r) => (r.levels[0] ? r.levels[0].tick / TICK_RATE : Infinity)));
      const ends = mean(results.map((r) => r.final.run.tick / TICK_RATE / 60));
      console.log(`${(a + ' then ' + b).padEnd(18)} level-ups ${m.toFixed(1).padStart(4)} | solo ${soloA.toFixed(1)} / ${soloB.toFixed(1)} | vs best solo ${(m - best >= 0 ? '+' : '') + (m - best).toFixed(1)} | first ${firstT.toFixed(1)} s | run ${ends.toFixed(1)} min | pick q ${pickQ(results)} (solo ${pickQ(soloRuns(a, minutes))} / ${pickQ(soloRuns(b, minutes))})`);
    }
    console.log('');
  }
}
