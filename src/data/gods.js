// @ts-check
import { costReq, devotionReq, levelReq, capacityReq, addLine, multLine } from './pacts.js';
/**
 * Accent colors: GAME_CONCEPT §7b. Used only for the god's tag, speaker name and portrait lighting
 * (rarity owns card borders and glow). Vyzemir's fallback if it clashes with Godly gold: #a8692f.
 * Art lives in public/art/gods/<id>/ (see ui/portrait.js).
 *
 * `depths[i]` is what pact depth i+1 grants: stat lines (upgrade in place) and abilities (cumulative);
 * the shape and rules are in data/pacts.js. Values are placeholders (§3 "Pact Depth"). All four gods have
 * abilities (behavior in core/godAbilities.js; Reroll, Burn Bone, Overstoke, Glimpse, Fourth Omen and Hold the Hour in core/game.js).
 * @typedef {import('./pacts.js').DepthDef} DepthDef
 * `sex` only changes the title shown in the UI: "God of X" or, for female gods, "Goddess of X" (see godTitle).
 * @typedef {{ id: string, name: string, sex: 'male' | 'female', domain: string, species: string, complexity: string, qualifiers: string[], favoredResource: string, accent: string, flavor: string, portrait?: string, depths: DepthDef[] }} GodDef
 */

/** The god's title line for the UI: "God of Luck", or "Goddess of Luck" for a female god. @param {GodDef} g @returns {string} */
export const godTitle = (g) => `${g.sex === 'female' ? 'Goddess' : 'God'} of ${g.domain}`;

/** Vyzemir's Hoard: +1% Bone per click per 25 Bone held, up to `cap` (it rises with depth). @param {number} cap @returns {import('./pacts.js').AbilityDef} */
const hoard = (cap) => ({ id: 'hoard', name: 'Hoard', text: `+1% Bone per click for every 25 Bone you hold, up to +${Math.round(cap * 100)}%.`, summary: `Bone held increase Bone per click`, params: { per: 25, step: 0.01, cap } });

/** Sekmeth's Reroll: once per level-up, reroll the offered cards; `fail` of rerolls offer nothing and lose the pick. @param {string} name @param {number} fail @param {string} summary @returns {import('./pacts.js').AbilityDef} */
const reroll = (name, fail, summary) => ({ id: 'reroll', name, text: `Once per level-up, reroll the offered cards. ${Math.round(fail * 100)}% of rerolls fail and offer nothing, so you lose that pick.`, summary, params: { failChance: fail } });

/** Garrak's Overstoke: Stoke while it is cooling down by paying Ember; the cooldown restarts. @type {import('./pacts.js').AbilityDef} */
const overstoke = { id: 'overstoke', name: 'Overstoke', text: 'You may Stoke while it is cooling down, by paying 25 Ember. The cooldown then restarts.', summary: 'Can Stoke while cooling down', params: { cost: 25 } };

/** Aoqaa's Glimpse the Future: pay Whispers to roll and lock the next level-up's offer and take one card now. The cost is `cost` × `growth` per Glimpse already used this run. @type {import('./pacts.js').AbilityDef} */
const glimpse = { id: 'glimpse', name: 'Glimpse the Future', text: 'Pay Whispers to see the next level-up\'s offer and take one of its cards now. That card leaves the offer. The cost starts at 5 Whispers and grows ×1.5 with every Glimpse this run.', summary: 'Take an upgrade from the next level', params: { cost: 5, growth: 1.5 } };

/** Aoqaa's Fourth Omen: level-up offers have 4 cards. @type {import('./pacts.js').AbilityDef} */
const fourthOmen = { id: 'fourthOmen', name: 'Fourth Omen', text: 'Level-up offers have 4 cards instead of 3.', summary: 'Level-up offers have 4 cards', params: { cards: 4 } };

/** Aoqaa's Hold the Hour: pay Whispers to freeze the doom timer; a cooldown and a per-run limit. @type {import('./pacts.js').AbilityDef} */
const holdHour = { id: 'holdHour', name: 'Hold the Hour', text: 'Spend 10 Whispers to freeze the doom timer for 15 s (60 s cooldown, at most 3 per run).', summary: 'Freeze the doom timer', params: { cost: 10, seconds: 15, cooldown: 60, max: 3 } };

/** Display-only "god" for boons: not a pact option, so it is not in GODS. Neutral color, no icon or art. @type {GodDef} */
export const UNALIGNED = { id: 'unaligned', name: 'Unaligned', sex: 'male', domain: '', species: '', complexity: '', qualifiers: [], favoredResource: '', accent: '#8a8590', flavor: '', depths: [] };

/** @type {GodDef[]} */
export const GODS = [
  {
    id: 'sekmeth', name: 'Sekmeth', sex: 'female', domain: 'Luck', species: 'Trickster snake', complexity: 'Low', qualifiers: ['Gambler', 'Variance', 'Support'], favoredResource: 'shimmers', accent: '#4fbf86', flavor: 'A grin in the dark that always knows the odds, and never quite tells you.',
    depths: [
      { stats: [], abilities: [reroll('Reroll', 0.3, 'Chance to reroll upgrades on level up')] },
      { stats: [addLine('shimmerHit', 0.1), addLine('shimmerCrit', 0.05), addLine('shimmerRefund', 0.2)], abilities: [{ id: 'pity', name: 'Pity', text: 'After 3 misses in a row, the next gamble is a guaranteed hit.', summary: 'Guaranteed hit after 3 misses in a row', params: { misses: 3 } }], requires: [costReq(100), devotionReq(2), levelReq(5), capacityReq()] },
      { stats: [addLine('shimmerHit', 0.2), addLine('shimmerCrit', 0.05), addLine('shimmerCritAmount', 2), addLine('shimmerRefund', 0.3), multLine('rarityWeight', 1.5)], abilities: [reroll('Steadier Reroll', 0.15, 'Reroll upgrades on level up, failing less often')], requires: [costReq(400), devotionReq(4), levelReq(10), capacityReq()] },
    ],
  },
  {
    id: 'vyzemir', name: 'Vyzemir', sex: 'male', domain: 'Greed', species: 'Dragon', complexity: 'Low', qualifiers: ['Economy', 'Snowball'], favoredResource: 'bone', accent: '#b98a3e', flavor: 'The dragon who hoards the world’s gold, and every promise made over it.',
    depths: [
      { stats: [multLine('boneClick', 1.5)], abilities: [hoard(0.25)] },
      { stats: [multLine('boneClick', 2), multLine('diggerOutput', 1.5)], abilities: [hoard(0.4), { id: 'haggle', name: 'Haggle', text: 'Diggers cost 20% less.', summary: 'Diggers cost 20% less', params: { discount: 0.2 } }], requires: [costReq(100), devotionReq(2), levelReq(5), capacityReq()] },
      { stats: [multLine('boneClick', 3), multLine('diggerOutput', 2)], abilities: [hoard(0.5), { id: 'tithe', name: 'Tithe', text: 'Gain 0.5% of your held Bone per second.', summary: 'Gain 0.5% of held Bone per second', params: { rate: 0.005 } }], requires: [costReq(400), devotionReq(4), levelReq(10), capacityReq()] },
    ],
  },
  {
    id: 'garrak', name: 'Garrak Ogul', sex: 'male', domain: 'Wrath', species: 'Lava crocodile', complexity: 'Moderate', qualifiers: ['Burst', 'Risk/reward'], favoredResource: 'ember', accent: '#e8782c', flavor: 'A river of molten fury wearing the shape of a crocodile.',
    depths: [
      { stats: [], abilities: [{ id: 'burnBone', name: 'Burn Bone', text: 'A button that turns 10 Bone into 5 Ember at once.', summary: 'Turn 10 Bone into 5 Ember', params: { bone: 10, ember: 5 } }] },
      { stats: [multLine('brazierOutput', 1.15), addLine('stokeMult', 1)], abilities: [overstoke], requires: [costReq(100), devotionReq(2), levelReq(5), capacityReq()] },
      { stats: [multLine('brazierOutput', 1.3), addLine('stokeMult', 1), addLine('stokeSeconds', 3), addLine('emberRate', 0.5)], abilities: [{ id: 'wildfire', name: 'Wildfire', text: 'While a Stoke burst is on, Bone per second from Diggers is ×2.', summary: 'Diggers make ×2 Bone during Stoke bursts', params: { mult: 2 } }], requires: [costReq(400), devotionReq(4), levelReq(10), capacityReq()] },
    ],
  },
  {
    id: 'aoqaa', name: 'Aoqaa', sex: 'male', domain: 'Omens', species: 'Flying whale', complexity: 'High', qualifiers: ['Planning', 'Information', 'Control'], favoredResource: 'whispers', accent: '#5b6fd6', flavor: 'A great whale drifting between the stars, singing what has not yet happened.',
    depths: [
      { stats: [], abilities: [glimpse] },
      { stats: [addLine('whisperGain', 1), addLine('whisperLifetime', 2), addLine('timerSeconds', 30)], abilities: [fourthOmen], requires: [costReq(100), devotionReq(2), levelReq(5), capacityReq()] },
      { stats: [addLine('whisperGain', 2), addLine('whisperLifetime', 3), addLine('timerSeconds', 60), addLine('listenerChance', 0.1)], abilities: [holdHour], requires: [costReq(400), devotionReq(4), levelReq(10), capacityReq()] },
    ],
  },
];
