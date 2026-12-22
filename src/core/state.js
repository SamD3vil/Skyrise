// @ts-check
import { makeRng } from './rng.js';
import { RESOURCES } from '../data/resources.js';

/**
 * @typedef {{
 *   number: number, tick: number, resources: Record<string, number>,
 *   xp: number, level: number, pendingPicks: number, offer: string[] | null, offerGrades: Record<string, number> | null,
 *   upgrades: Record<string, number[]>, pacts: string[], ended: boolean, soulsEarned: number,
 *   pactOffer: string[] | null, pactOffersMade: number, dialogue: { id: string, line: number } | null,
 *   clicks: number, introDone: boolean, depths: Record<string, number>, manage: string | null,
 *   newMilestones: { god: string, id: string }[], gathered: Record<string, number>,
 *   followers: Record<string, number>, rites: Record<string, boolean>, revealed: Record<string, boolean>,
 *   congregation: boolean, diggerIntroDone: boolean, lastPopupTick: number, acc: { gamble: number }, abilityState: Record<string, Record<string, any>>,
 *   stoke: { until: number, readyAt: number }, whisper: { next: number | null, spawn: { until: number, x: number, y: number } | null }
 * }} Run
 * @typedef {{ souls: number, runsCompleted: number, devotion: Record<string, string[]>, godRuns: Record<string, number>, seenUpgrades: string[], soulNodes: string[] }} Meta
 * @typedef {{ rng: import('./rng.js').RngState, meta: Meta, run: Run }} GameState
 */

/** Everything the game knows lives in this one plain, JSON-serialisable object. @param {number} runNumber @returns {Run} */
export function createRun(runNumber) {
  return {
    number: runNumber,
    tick: 0, // game time in ticks; the doom timer is derived from this
    resources: Object.fromEntries(RESOURCES.map((r) => [r.id, 0])),
    xp: 0,
    level: 1,
    pendingPicks: 0,
    offer: null, // upgrade ids while a pick is pending (pauses game time)
    offerGrades: null, // upgrade id → Grade (1 to 3) of each offered card, rolled when the offer opens
    upgrades: {}, // upgrade id → copies taken per Grade: [Grade 1, Grade 2, Grade 3]
    pacts: [], // chosen through pact offers (total depth is capped by Pact Capacity)
    pactOffer: null, // god ids while a pact choice is pending (pauses game time)
    pactOffersMade: 0, // god offers made so far: offer n is due at level 5 * n (offer 0 at the start; none after the first in run 1)
    dialogue: null, // { id, line } while a conversation is showing (pauses game time)
    clicks: 0, // gather actions this run; triggers the run 1 intro
    depths: {}, // god id → pact depth (1 to 3) for this run
    manage: null, // unused since the Manage modal was removed (pact portraits open the Gods tab); always null, kept so the save shape is unchanged
    newMilestones: [], // Devotion milestones earned when this run ended
    gathered: Object.fromEntries(RESOURCES.map((r) => [r.id, 0])), // total gained this run, never reduced by spending (Devotion "gather" milestones)
    followers: {}, // Congregation: follower id → owned
    rites: {}, // Congregation: rite id → bought this run
    revealed: {}, // shop entries shown so far (half-cost rule)
    congregation: runNumber > 1, // tab unlocked: run 1 unlocks it after Sekmeth's digger intro
    diggerIntroDone: runNumber > 1,
    lastPopupTick: 0, // run.tick when the last pick or dialogue closed (spaces out Sekmeth's intro)
    acc: { gamble: 0 }, // fractional progress of the auto-gamblers
    stoke: { until: 0, readyAt: 0 }, // Ember: tick the Stoke burst ends / tick it can be used again
    whisper: { next: null, spawn: null }, // Whispers: tick of the next spawn (null = unscheduled), and the live one (x, y in 0..1)
    abilityState: {}, // pact ability id → its own saved scratch state (core/abilities.js)
    introDone: runNumber > 1, // run 1 opens with Sekmeth's dialogue; later runs go straight to pacts
    ended: false,
    soulsEarned: 0,
  };
}

/** @param {number} seed @returns {GameState} */
export function createInitialState(seed) {
  return { rng: makeRng(seed), meta: { souls: 0, runsCompleted: 0, devotion: {}, godRuns: {}, seenUpgrades: [], soulNodes: [] }, run: createRun(1) };
}
