// @ts-check
/**
 * Placeholder upgrades. Adding content = adding an entry here.
 * Stack limits (§4 "Repeatable Mortal tier"): Mortal upgrades are repeatable with no limit, everything
 * above Mortal is unique (limit 1). An entry can set its own `max` to override either.
 * `mods` use the modifier pipeline: kind 'add' | 'mult'.
 * Boons are ordinary Mortal cards. God "unaligned" ones are only used when the run has no pact.
 * @typedef {{ id: string, name: string, god: string, rarity: string, text: string, max?: number, mods: { stat: string, kind: 'add' | 'mult', value: number }[] }} UpgradeDef
 */

/** How many times an upgrade can be taken in one run. @param {{ rarity: string, max?: number }} u */
export function stackLimit(u) {
  return u.max ?? (u.rarity === 'mortal' ? Infinity : 1);
}

/** @type {UpgradeDef[]} */
export const UPGRADES = [
  // Sekmeth (Luck): the only god in run 1.
  { id: 'nimble_fingers', name: 'Nimble Fingers', god: 'sekmeth', rarity: 'mortal', text: '+1 Bone per click.', mods: [{ stat: 'boneClick', kind: 'add', value: 1 }] },
  { id: 'loaded_coin', name: 'Loaded Coin', god: 'sekmeth', rarity: 'mortal', text: '+3% Shimmer hit chance.', mods: [{ stat: 'shimmerHit', kind: 'add', value: 0.03 }] },
  { id: 'sly_study', name: 'Sly Study', god: 'sekmeth', rarity: 'mortal', text: '+10% XP gain.', mods: [{ stat: 'xpGain', kind: 'mult', value: 1.1 }] },
  { id: 'borrowed_minutes', name: 'Borrowed Minutes', god: 'sekmeth', rarity: 'mortal', text: 'The doom timer lasts 15 s longer.', mods: [{ stat: 'timerSeconds', kind: 'add', value: 15 }] },
  { id: 'sleight_of_hand', name: 'Sleight of Hand', god: 'sekmeth', rarity: 'enlightened', text: '×1.5 Bone per click.', mods: [{ stat: 'boneClick', kind: 'mult', value: 1.5 }] },
  { id: 'snake_eyes', name: 'Snake Eyes', god: 'sekmeth', rarity: 'enlightened', max: 2, text: '+3% Shimmer crit chance.', mods: [{ stat: 'shimmerCrit', kind: 'add', value: 0.03 }] },
  { id: 'crooked_dice', name: 'Crooked Dice', god: 'sekmeth', rarity: 'enlightened', max: 2, text: '+6% Shimmer hit chance.', mods: [{ stat: 'shimmerHit', kind: 'add', value: 0.06 }] },
  { id: 'stolen_hour', name: 'Stolen Hour', god: 'sekmeth', rarity: 'enlightened', text: 'The doom timer lasts 30 s longer.', mods: [{ stat: 'timerSeconds', kind: 'add', value: 30 }] },
  { id: 'double_or_nothing', name: 'Double or Nothing', god: 'sekmeth', rarity: 'mythic', text: 'Shimmer crits give +1 more Shimmer.', mods: [{ stat: 'shimmerCritAmount', kind: 'add', value: 1 }] },
  { id: 'tricksters_blessing', name: "Trickster's Blessing", god: 'sekmeth', rarity: 'godly', text: '×1.5 XP gain.', mods: [{ stat: 'xpGain', kind: 'mult', value: 1.5 }] },
  { id: 'fate_unspooled', name: 'Fate Unspooled', god: 'sekmeth', rarity: 'cataclysmic', text: '+10% Shimmer hit and crit chance.', mods: [{ stat: 'shimmerHit', kind: 'add', value: 0.1 }, { stat: 'shimmerCrit', kind: 'add', value: 0.1 }] },
  // One placeholder per other god, so the pact filter has something to filter.
  { id: 'hoarders_instinct', name: "Hoarder's Instinct", god: 'vyzemir', rarity: 'mortal', text: '×1.2 Bone per click.', mods: [{ stat: 'boneClick', kind: 'mult', value: 1.2 }] },
  { id: 'rage_of_embers', name: 'Rage of Embers', god: 'garrak', rarity: 'mortal', text: '+10% XP gain.', mods: [{ stat: 'xpGain', kind: 'mult', value: 1.1 }] },
  { id: 'glimpse_of_dusk', name: 'Glimpse of Dusk', god: 'aoqaa', rarity: 'mortal', text: 'The doom timer lasts 15 s longer.', mods: [{ stat: 'timerSeconds', kind: 'add', value: 15 }] },
  // Mortal boons: small and repeatable, three per god so one pact can always fill a pick.
  { id: 'loose_change', name: 'Loose Change', god: 'sekmeth', rarity: 'mortal', text: '+1% Shimmer hit chance.', mods: [{ stat: 'shimmerHit', kind: 'add', value: 0.01 }] },
  { id: 'marked_card', name: 'Marked Card', god: 'sekmeth', rarity: 'mortal', text: '+0.5% Shimmer crit chance.', mods: [{ stat: 'shimmerCrit', kind: 'add', value: 0.005 }] },
  { id: 'silver_tongue', name: 'Silver Tongue', god: 'sekmeth', rarity: 'mortal', text: '×1.03 XP gain.', mods: [{ stat: 'xpGain', kind: 'mult', value: 1.03 }] },
  { id: 'gilded_knuckles', name: 'Gilded Knuckles', god: 'vyzemir', rarity: 'mortal', text: '×1.05 Bone per click.', mods: [{ stat: 'boneClick', kind: 'mult', value: 1.05 }] },
  { id: 'hoard_nibble', name: 'Hoard Nibble', god: 'vyzemir', rarity: 'mortal', text: '+0.5 Bone per click.', mods: [{ stat: 'boneClick', kind: 'add', value: 0.5 }] },
  { id: 'tithe_of_coin', name: 'Tithe of Coin', god: 'vyzemir', rarity: 'mortal', text: '×1.03 XP gain.', mods: [{ stat: 'xpGain', kind: 'mult', value: 1.03 }] },
  { id: 'ember_scorn', name: 'Ember Scorn', god: 'garrak', rarity: 'mortal', text: '×1.05 XP gain.', mods: [{ stat: 'xpGain', kind: 'mult', value: 1.05 }] },
  { id: 'smoldering_grudge', name: 'Smoldering Grudge', god: 'garrak', rarity: 'mortal', text: '×1.03 XP gain.', mods: [{ stat: 'xpGain', kind: 'mult', value: 1.03 }] },
  { id: 'clenched_jaw', name: 'Clenched Jaw', god: 'garrak', rarity: 'mortal', text: '×1.03 Bone per click.', mods: [{ stat: 'boneClick', kind: 'mult', value: 1.03 }] },
  { id: 'passing_omen', name: 'Passing Omen', god: 'aoqaa', rarity: 'mortal', text: 'The doom timer lasts 5 s longer.', mods: [{ stat: 'timerSeconds', kind: 'add', value: 5 }] },
  { id: 'whalesong_echo', name: 'Whalesong Echo', god: 'aoqaa', rarity: 'mortal', text: '×1.03 XP gain.', mods: [{ stat: 'xpGain', kind: 'mult', value: 1.03 }] },
  { id: 'faint_portent', name: 'Faint Portent', god: 'aoqaa', rarity: 'mortal', text: '+0.5% Shimmer hit chance.', mods: [{ stat: 'shimmerHit', kind: 'add', value: 0.005 }] },
  // Unaligned boons: only offered when the run has no pact at all.
  { id: 'scraps_of_favor', name: 'Scraps of Favor', god: 'unaligned', rarity: 'mortal', text: '×1.05 XP gain.', mods: [{ stat: 'xpGain', kind: 'mult', value: 1.05 }] },
  { id: 'steady_hands', name: 'Steady Hands', god: 'unaligned', rarity: 'mortal', text: '×1.05 Bone per click.', mods: [{ stat: 'boneClick', kind: 'mult', value: 1.05 }] },
  { id: 'fortunes_crumbs', name: 'Fortune’s Crumbs', god: 'unaligned', rarity: 'mortal', text: '+1% Shimmer hit chance.', mods: [{ stat: 'shimmerHit', kind: 'add', value: 0.01 }] },
];

