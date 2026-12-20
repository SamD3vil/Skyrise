// @ts-check
import { costReq, devotionReq, levelReq, capacityReq } from './pacts.js';
/**
 * Accent colors: GAME_CONCEPT §7b. Used only for the god's tag, speaker name and portrait lighting
 * (rarity owns card borders and glow). Vyzemir's fallback if it clashes with Godly gold: #a8692f.
 * Art lives in public/art/gods/<id>/ (see ui/portrait.js).
 *
 * `depths[i]` is what pact depth i+1 grants. Every depth has a passive bonus (depth 1 is the free
 * pact) and bonuses stack, so depth 3 keeps depths 1 and 2. `requires` (depths 2+) lists what deepening
 * to it needs (data/pacts.js). Values are placeholders (§3 "Pact Depth");
 * Garrak Ogul's and Aoqaa's are stand-ins until Ember and Whispers exist.
 * @typedef {{ stat: string, kind: 'add' | 'mult', value: number }} ModDef
 * @typedef {{ text: string, mods: ModDef[], requires?: import('./pacts.js').Requirement[] }} DepthDef
 * @typedef {{ id: string, name: string, domain: string, species: string, complexity: string, qualifiers: string[], favoredResource: string, accent: string, flavor: string, portrait?: string, depths: DepthDef[] }} GodDef
 */

/** Display-only "god" for boons: not a pact option, so it is not in GODS. Neutral color, no icon or art. @type {GodDef} */
export const UNALIGNED = { id: 'unaligned', name: 'Unaligned', domain: '', species: '', complexity: '', qualifiers: [], favoredResource: '', accent: '#8a8590', flavor: '', depths: [] };

/** @type {GodDef[]} */
export const GODS = [
  {
    id: 'sekmeth', name: 'Sekmeth', domain: 'Luck', species: 'Trickster snake', complexity: 'Low', qualifiers: ['Gambler', 'Variance', 'Support'], favoredResource: 'shimmers', accent: '#4fbf86', flavor: 'A grin in the dark that always knows the odds, and never quite tells you.',
    depths: [
      { text: '+10% Shimmer hit chance', mods: [{ stat: 'shimmerHit', kind: 'add', value: 0.1 }] },
      { text: '+5% Shimmer crit chance', mods: [{ stat: 'shimmerCrit', kind: 'add', value: 0.05 }], requires: [costReq(100), devotionReq(2), levelReq(5), capacityReq()] },
      { text: '+2 Shimmer crit amount', mods: [{ stat: 'shimmerCritAmount', kind: 'add', value: 2 }], requires: [costReq(400), devotionReq(4), levelReq(10), capacityReq()] },
    ],
  },
  {
    id: 'vyzemir', name: 'Vyzemir', domain: 'Greed', species: 'Dragon', complexity: 'Low', qualifiers: ['Economy', 'Snowball'], favoredResource: 'bone', accent: '#b98a3e', flavor: 'The dragon who hoards the world’s gold, and every promise made over it.',
    depths: [
      { text: '×1.5 Bone per click', mods: [{ stat: 'boneClick', kind: 'mult', value: 1.5 }] },
      { text: '×1.5 Bone per click', mods: [{ stat: 'boneClick', kind: 'mult', value: 1.5 }], requires: [costReq(100), devotionReq(2), levelReq(5), capacityReq()] },
      { text: '×2 Bone per click', mods: [{ stat: 'boneClick', kind: 'mult', value: 2 }], requires: [costReq(400), devotionReq(4), levelReq(10), capacityReq()] },
    ],
  },
  {
    id: 'garrak', name: 'Garrak Ogul', domain: 'Wrath', species: 'Lava crocodile', complexity: 'Moderate', qualifiers: ['Burst', 'Risk/reward'], favoredResource: 'ember', accent: '#e8782c', flavor: 'A river of molten fury wearing the shape of a crocodile.',
    depths: [
      { text: '×1.25 XP gain', mods: [{ stat: 'xpGain', kind: 'mult', value: 1.25 }] },
      { text: '×1.25 XP gain', mods: [{ stat: 'xpGain', kind: 'mult', value: 1.25 }], requires: [costReq(100), devotionReq(2), levelReq(5), capacityReq()] },
      { text: '×1.5 XP gain', mods: [{ stat: 'xpGain', kind: 'mult', value: 1.5 }], requires: [costReq(400), devotionReq(4), levelReq(10), capacityReq()] },
    ],
  },
  {
    id: 'aoqaa', name: 'Aoqaa', domain: 'Omens', species: 'Flying whale', complexity: 'High', qualifiers: ['Planning', 'Information', 'Control'], favoredResource: 'whispers', accent: '#5b6fd6', flavor: 'A great whale drifting between the stars, singing what has not yet happened.',
    depths: [
      { text: '+30 s doom timer', mods: [{ stat: 'timerSeconds', kind: 'add', value: 30 }] },
      { text: '+60 s doom timer', mods: [{ stat: 'timerSeconds', kind: 'add', value: 60 }], requires: [costReq(100), devotionReq(2), levelReq(5), capacityReq()] },
      { text: '+90 s doom timer', mods: [{ stat: 'timerSeconds', kind: 'add', value: 90 }], requires: [costReq(400), devotionReq(4), levelReq(10), capacityReq()] },
    ],
  },
];
