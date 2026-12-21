// @ts-check
// XP pacing simulation (npm run sim). Plays a "typical clicker" through the real core code
// (no DOM, seeded RNG, deterministic) and prints level-up times. It changes nothing in the game.
//
// ASSUMPTIONS (the player model):
//  - 3 Bone clicks per second, evenly spaced.
//  - 1 Shimmers gamble per second whenever Bone allows (Bone >= 1, plus a reserve of 10 Bone
//    until the first Digger is bought, so the Digger stays affordable).
//  - Buys Diggers whenever affordable, up to DIGGERS (default 1; --diggers=N), once the
//    Congregation is unlocked. No rites, no Auto-gamblers.
//  - Reads every dialogue instantly and always takes the FIRST upgrade card.
//  - Run 1: 5 minutes, Sekmeth's pact (as in the tutorial). Run "10 min": run number 2, timer
//    forced to 600 s (The Pantheon is not built), Sekmeth then Vyzemir pacts (first offered wins,
//    otherwise the first card), all rarities allowed.
//  - --deepen: deepen every pact for free at levels 5 and 10 (upper bound for Grades).
//  - Several seeds (1..5); the first seed is printed in detail.
import { createInitialState, createRun } from '../src/core/state.js';
import * as game from '../src/core/game.js';
import { buyFollower } from '../src/core/congregation.js';
import { xpToNext } from '../src/core/xp.js';
import { STATS } from '../src/data/stats.js';
import { XP_CURVE } from '../src/data/xp.js';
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

/** @param {number} ticks */
const stamp = (ticks) => {
  const s = ticks / TICK_RATE;
  return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
};

/** Close every open screen the way the model player does. @param {import('../src/core/state.js').GameState} s @param {string[]} pactPrefs */
function resolveScreens(s, pactPrefs) {
  for (let guard = 0; guard < 1000; guard++) {
    const r = s.run;
    if (r.ended) return;
    if (r.dialogue) game.advanceDialogue(s);
    else if (r.pactOffer) {
      const want = pactPrefs.find((id) => r.pactOffer?.includes(id)) ?? r.pactOffer[0];
      game.pickPact(s, want);
    } else if (r.offer) game.pickUpgrade(s, r.offer[0]);
    else return;
  }
  throw new Error('screens did not resolve');
}

/**
 * @param {{ seed: number, runNumber: number, seconds: number, pactPrefs: string[] }} opts
 */
function simulate({ seed, runNumber, seconds, pactPrefs }) {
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
    resolveScreens(s, pactPrefs);
    while (!s.run.ended) {
      resolveScreens(s, pactPrefs);
      clickAcc += CLICKS_PER_SECOND / TICK_RATE;
      while (clickAcc >= 1 - 1e-9) { clickAcc -= 1; game.clickBone(s); resolveScreens(s, pactPrefs); }
      gambleAcc += GAMBLES_PER_SECOND / TICK_RATE;
      const reserve = (s.run.followers.digger ?? 0) >= 1 ? 0 : 10;
      while (gambleAcc >= 1 - 1e-9) {
        gambleAcc -= 1;
        if (s.run.resources.bone >= 1 + reserve) game.gamble(s);
        resolveScreens(s, pactPrefs);
      }
      if (s.run.congregation && (s.run.followers.digger ?? 0) < DIGGERS) buyFollower(s, 'digger', 1);
      if (DEEPEN) for (const id of s.run.pacts) s.run.depths[id] = Math.max(s.run.depths[id] ?? 1, s.run.level >= 10 ? 3 : s.run.level >= 5 ? 2 : 1);
      game.tick(s);
      resolveScreens(s, pactPrefs);
      while (s.run.level > level) { level++; levels.push({ level, tick: s.run.tick }); }
    }
    return { levels, final: s };
  } finally {
    STATS.timerSeconds.base = savedBase;
  }
}

const SCENARIOS = [
  { name: 'Run 1 (tutorial, 5 min, Sekmeth)', runNumber: 1, seconds: 300, pactPrefs: ['sekmeth'], target: '6-8 level-ups, first at ~12-15 s, early gaps ~15-20 s' },
  { name: '10-minute run (Sekmeth + Vyzemir)', runNumber: 2, seconds: 600, pactPrefs: ['sekmeth', 'vyzemir'], target: '10-14 level-ups, gaps growing to ~60-90 s late' },
];

console.log(`Player model: ${CLICKS_PER_SECOND} Bone clicks/s, ${GAMBLES_PER_SECOND} gamble/s when Bone allows, ${DIGGERS} Digger(s), first upgrade card, instant dialogue${DEEPEN ? ", pacts deepened for free at L5 / L10" : ""}.`);
console.log(`XP curve: xpToNext(L) = round(${XP_CURVE.base} × ${XP_CURVE.growth}^(L-1)); cumulative XP to reach level 5: ${[1, 2, 3, 4].reduce((a, l) => a + xpToNext(l), 0)}, level 10: ${[1, 2, 3, 4, 5, 6, 7, 8, 9].reduce((a, l) => a + xpToNext(l), 0)}\n`);

for (const sc of SCENARIOS) {
  console.log(`=== ${sc.name} === (target: ${sc.target})`);
  const results = SEEDS.map((seed) => simulate({ seed, runNumber: sc.runNumber, seconds: sc.seconds, pactPrefs: sc.pactPrefs }));
  const first = results[0];
  console.log(`seed ${SEEDS[0]}, level-up times (run clock, pauses excluded):`);
  console.log(first.levels.map((l) => `  L${String(l.level).padEnd(3)} ${stamp(l.tick)}`).join('\n') || '  (none)');
  const totals = results.map((r) => r.levels.length);
  const firstTimes = results.map((r) => (r.levels[0] ? r.levels[0].tick / TICK_RATE : Infinity));
  const finalLevels = results.map((r) => r.final.run.level);
  console.log(`level-ups per seed: ${totals.join(', ')} | min ${Math.min(...totals)}, max ${Math.max(...totals)}, mean ${(totals.reduce((a, b) => a + b, 0) / totals.length).toFixed(1)}`);
  console.log(`first level-up at: ${firstTimes.map((t) => t.toFixed(1) + ' s').join(', ')}`);
  console.log(`final level per seed: ${finalLevels.join(', ')}`);
  console.log(`run length per seed (timer extensions from upgrades): ${results.map((r) => stamp(r.final.run.tick)).join(', ')}\n`);
  console.log(`gaps between level-ups, seed ${SEEDS[0]}: ${first.levels.map((l, i) => ((l.tick - (first.levels[i - 1]?.tick ?? 0)) / TICK_RATE).toFixed(0)).join(' ')} s\n`);
}
