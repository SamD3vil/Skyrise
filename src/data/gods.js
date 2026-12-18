// @ts-check
/**
 * Accent colors: GAME_CONCEPT §7b. Used only for the god's tag, speaker name and portrait lighting
 * (rarity owns card borders and glow). Vyzemir's fallback if it clashes with Godly gold: #a8692f.
 * Art lives in public/art/gods/<id>/ (see ui/portrait.js).
 *
 * `ranks[i]` is what pact rank i+1 grants. Every rank has a passive bonus (rank 1 is the free
 * pact) and bonuses stack, so rank 3 keeps ranks 1 and 2. Values are placeholders (§3 "Pact ranks");
 * Garrak Ogul's and Aoqaa's are stand-ins until Ember and Whispers exist.
 * @typedef {{ stat: string, kind: 'add' | 'mult', value: number }} ModDef
 * @typedef {{ text: string, mods: ModDef[] }} RankDef
 * @typedef {{ id: string, name: string, domain: string, species: string, complexity: string, qualifiers: string[], favoredResource: string, accent: string, flavor: string, portrait?: string, ranks: RankDef[] }} GodDef
 */

/** Display-only "god" for boons: not a pact option, so it is not in GODS. Neutral color, no icon or art. @type {GodDef} */
export const UNALIGNED = { id: 'unaligned', name: 'Unaligned', domain: '', species: '', complexity: '', qualifiers: [], favoredResource: '', accent: '#8a8590', flavor: '', ranks: [] };

/** @type {GodDef[]} */
export const GODS = [
  {
    id: 'sekmeth', name: 'Sekmeth', domain: 'Luck', species: 'Trickster snake', complexity: 'Low', qualifiers: ['Gambler', 'Variance', 'Support'], favoredResource: 'shimmers', accent: '#4fbf86', flavor: 'A grin in the dark that always knows the odds, and never quite tells you.',
    ranks: [
      { text: '+10% Shimmer hit chance', mods: [{ stat: 'shimmerHit', kind: 'add', value: 0.1 }] },
      { text: '+5% Shimmer crit chance', mods: [{ stat: 'shimmerCrit', kind: 'add', value: 0.05 }] },
      { text: '+2 Shimmer crit amount', mods: [{ stat: 'shimmerCritAmount', kind: 'add', value: 2 }] },
    ],
  },
  {
    id: 'vyzemir', name: 'Vyzemir', domain: 'Greed', species: 'Dragon', complexity: 'Low', qualifiers: ['Economy', 'Snowball'], favoredResource: 'bone', accent: '#b98a3e', flavor: 'The dragon who hoards the world’s gold, and every promise made over it.',
    ranks: [
      { text: '×1.5 Bone per click', mods: [{ stat: 'boneClick', kind: 'mult', value: 1.5 }] },
      { text: '×1.5 Bone per click', mods: [{ stat: 'boneClick', kind: 'mult', value: 1.5 }] },
      { text: '×2 Bone per click', mods: [{ stat: 'boneClick', kind: 'mult', value: 2 }] },
    ],
  },
  {
    id: 'garrak', name: 'Garrak Ogul', domain: 'Wrath', species: 'Lava crocodile', complexity: 'Moderate', qualifiers: ['Burst', 'Risk/reward'], favoredResource: 'ember', accent: '#e8782c', flavor: 'A river of molten fury wearing the shape of a crocodile.',
    ranks: [
      { text: '×1.25 XP gain', mods: [{ stat: 'xpGain', kind: 'mult', value: 1.25 }] },
      { text: '×1.25 XP gain', mods: [{ stat: 'xpGain', kind: 'mult', value: 1.25 }] },
      { text: '×1.5 XP gain', mods: [{ stat: 'xpGain', kind: 'mult', value: 1.5 }] },
    ],
  },
  {
    id: 'aoqaa', name: 'Aoqaa', domain: 'Omens', species: 'Flying whale', complexity: 'High', qualifiers: ['Planning', 'Information', 'Control'], favoredResource: 'whispers', accent: '#5b6fd6', flavor: 'A great whale drifting between the stars, singing what has not yet happened.',
    ranks: [
      { text: '+30 s doom timer', mods: [{ stat: 'timerSeconds', kind: 'add', value: 30 }] },
      { text: '+60 s doom timer', mods: [{ stat: 'timerSeconds', kind: 'add', value: 60 }] },
      { text: '+90 s doom timer', mods: [{ stat: 'timerSeconds', kind: 'add', value: 90 }] },
    ],
  },
];
