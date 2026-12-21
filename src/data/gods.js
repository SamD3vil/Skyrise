// @ts-check
import { costReq, devotionReq, levelReq, capacityReq, addLine, multLine } from './pacts.js';
/**
 * Accent colors: GAME_CONCEPT §7b. Used only for the god's tag, speaker name and portrait lighting
 * (rarity owns card borders and glow). Vyzemir's fallback if it clashes with Godly gold: #a8692f.
 * Art lives in public/art/gods/<id>/ (see ui/portrait.js).
 *
 * `depths[i]` is what pact depth i+1 grants: stat lines (upgrade in place) and abilities (cumulative);
 * the shape and rules are in data/pacts.js. Values are placeholders (§3 "Pact Depth"). Only Vyzemir has
 * abilities so far (behavior in core/godAbilities.js); the other gods' `abilities` are empty and Garrak
 * Ogul's and Aoqaa's stats are stand-ins.
 * @typedef {import('./pacts.js').DepthDef} DepthDef
 * @typedef {{ id: string, name: string, domain: string, species: string, complexity: string, qualifiers: string[], favoredResource: string, accent: string, flavor: string, portrait?: string, depths: DepthDef[] }} GodDef
 */

/** Vyzemir's Hoard: +1% Bone per click per 25 Bone held, up to `cap` (it rises with depth). @param {number} cap @returns {import('./pacts.js').AbilityDef} */
const hoard = (cap) => ({ id: 'hoard', name: 'Hoard', text: `+1% Bone per click for every 25 Bone you hold, up to +${Math.round(cap * 100)}%.`, params: { per: 25, step: 0.01, cap } });

/** Display-only "god" for boons: not a pact option, so it is not in GODS. Neutral color, no icon or art. @type {GodDef} */
export const UNALIGNED = { id: 'unaligned', name: 'Unaligned', domain: '', species: '', complexity: '', qualifiers: [], favoredResource: '', accent: '#8a8590', flavor: '', depths: [] };

/** @type {GodDef[]} */
export const GODS = [
  {
    id: 'sekmeth', name: 'Sekmeth', domain: 'Luck', species: 'Trickster snake', complexity: 'Low', qualifiers: ['Gambler', 'Variance', 'Support'], favoredResource: 'shimmers', accent: '#4fbf86', flavor: 'A grin in the dark that always knows the odds, and never quite tells you.',
    depths: [
      { stats: [], abilities: [] },
      { stats: [addLine('shimmerHit', 0.1), addLine('shimmerCrit', 0.05)], abilities: [], requires: [costReq(100), devotionReq(2), levelReq(5), capacityReq()] },
      { stats: [addLine('shimmerHit', 0.2), addLine('shimmerCrit', 0.05), addLine('shimmerCritAmount', 2)], abilities: [], requires: [costReq(400), devotionReq(4), levelReq(10), capacityReq()] },
    ],
  },
  {
    id: 'vyzemir', name: 'Vyzemir', domain: 'Greed', species: 'Dragon', complexity: 'Low', qualifiers: ['Economy', 'Snowball'], favoredResource: 'bone', accent: '#b98a3e', flavor: 'The dragon who hoards the world’s gold, and every promise made over it.',
    depths: [
      { stats: [multLine('boneClick', 1.5)], abilities: [hoard(0.25)] },
      { stats: [multLine('boneClick', 2), multLine('diggerOutput', 1.5)], abilities: [hoard(0.4), { id: 'haggle', name: 'Haggle', text: 'Diggers cost 20% less.', params: { discount: 0.2 } }], requires: [costReq(100), devotionReq(2), levelReq(5), capacityReq()] },
      { stats: [multLine('boneClick', 3), multLine('diggerOutput', 2)], abilities: [hoard(0.5), { id: 'tithe', name: 'Tithe', text: 'Gain 0.5% of your held Bone per second.', params: { rate: 0.005 } }], requires: [costReq(400), devotionReq(4), levelReq(10), capacityReq()] },
    ],
  },
  {
    id: 'garrak', name: 'Garrak Ogul', domain: 'Wrath', species: 'Lava crocodile', complexity: 'Moderate', qualifiers: ['Burst', 'Risk/reward'], favoredResource: 'ember', accent: '#e8782c', flavor: 'A river of molten fury wearing the shape of a crocodile.',
    depths: [
      { stats: [multLine('xpGain', 1.25)], abilities: [] },
      { stats: [multLine('xpGain', 1.5)], abilities: [], requires: [costReq(100), devotionReq(2), levelReq(5), capacityReq()] },
      { stats: [multLine('xpGain', 2)], abilities: [], requires: [costReq(400), devotionReq(4), levelReq(10), capacityReq()] },
    ],
  },
  {
    id: 'aoqaa', name: 'Aoqaa', domain: 'Omens', species: 'Flying whale', complexity: 'High', qualifiers: ['Planning', 'Information', 'Control'], favoredResource: 'whispers', accent: '#5b6fd6', flavor: 'A great whale drifting between the stars, singing what has not yet happened.',
    depths: [
      { stats: [addLine('timerSeconds', 30)], abilities: [] },
      { stats: [addLine('timerSeconds', 60)], abilities: [], requires: [costReq(100), devotionReq(2), levelReq(5), capacityReq()] },
      { stats: [addLine('timerSeconds', 90)], abilities: [], requires: [costReq(400), devotionReq(4), levelReq(10), capacityReq()] },
    ],
  },
];
