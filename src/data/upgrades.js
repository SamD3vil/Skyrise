// @ts-check
/**
 * Upgrades. Adding content = adding an entry here.
 * Stack limits (§4 "Repeatable Mortal tier"): Mortal upgrades are repeatable with no limit, everything
 * above Mortal is unique (limit 1). An entry can set its own `max` to override either.
 * `mods` use the modifier pipeline: kind 'add' | 'mult' (stat = base × mults + adds).
 * Boons are ordinary Mortal cards. God "unaligned" ones are only used when the run has no pact.
 *
 * Design rules (docs/CHOICES.md "Upgrade design"): each god's cards lean on that god's own stats
 * (Sekmeth: Shimmer odds and auto-gamblers; Vyzemir: Bone and Diggers; Garrak Ogul: Ember and Stoke;
 * Aoqaa: Whispers and the doom timer). Inside one god no two cards share the same set of
 * (stat, kind) pairs (tests/upgrades.test.js), so a card is never just "the same bonus, bigger".
 * Mortal cards are the single-stat atoms; higher tiers combine stats, switch add/mult or trade off.
 * Rough power by tier: Enlightened about one pact rank, Mythic about ×2, Godly about ×2.5 or two
 * stats at once, Cataclysmic changes how the god plays.
 * @typedef {{ stat: string, kind: 'add' | 'mult', value: number }} UpgradeMod
 * @typedef {{ id: string, name: string, god: string, rarity: string, text: string, max?: number, mods: UpgradeMod[] }} UpgradeDef
 */

/** How many times an upgrade can be taken in one run. @param {{ rarity: string, max?: number }} u */
export function stackLimit(u) {
  return u.max ?? (u.rarity === 'mortal' ? Infinity : 1);
}

/** @param {string} stat @param {number} value @returns {UpgradeMod} */
const add = (stat, value) => ({ stat, kind: 'add', value });
/** @param {string} stat @param {number} value @returns {UpgradeMod} */
const mult = (stat, value) => ({ stat, kind: 'mult', value });

/** @type {UpgradeDef[]} */
export const UPGRADES = [
  // ── Sekmeth (Luck): Shimmer odds, crit size, auto-gamblers. Run 1 only has Mortal and Enlightened. ──
  { id: 'nimble_fingers', name: 'Nimble Fingers', god: 'sekmeth', rarity: 'mortal', text: '+1 Bone per click.', mods: [add('boneClick', 1)] },
  { id: 'loaded_coin', name: 'Loaded Coin', god: 'sekmeth', rarity: 'mortal', text: '+2% Shimmer hit chance.', mods: [add('shimmerHit', 0.02)] },
  { id: 'marked_card', name: 'Marked Card', god: 'sekmeth', rarity: 'mortal', text: '+1% Shimmer crit chance.', mods: [add('shimmerCrit', 0.01)] },
  { id: 'loose_change', name: 'Loose Change', god: 'sekmeth', rarity: 'mortal', text: '+0.25 Shimmer crit amount.', mods: [add('shimmerCritAmount', 0.25)] },
  { id: 'rigged_table', name: 'Rigged Table', god: 'sekmeth', rarity: 'mortal', text: '×1.05 Auto-gambles per second.', mods: [mult('autoGambleRate', 1.05)] },
  { id: 'sleight_of_hand', name: 'Sleight of Hand', god: 'sekmeth', rarity: 'enlightened', text: '×1.5 Bone per click.', mods: [mult('boneClick', 1.5)] },
  { id: 'crooked_dice', name: 'Crooked Dice', god: 'sekmeth', rarity: 'enlightened', max: 2, text: '+6% Shimmer hit chance and +1% crit chance.', mods: [add('shimmerHit', 0.06), add('shimmerCrit', 0.01)] },
  { id: 'snake_eyes', name: 'Snake Eyes', god: 'sekmeth', rarity: 'enlightened', max: 2, text: '+3% Shimmer crit chance and +0.5 crit amount.', mods: [add('shimmerCrit', 0.03), add('shimmerCritAmount', 0.5)] },
  { id: 'weighted_pockets', name: 'Weighted Pockets', god: 'sekmeth', rarity: 'enlightened', text: '×1.5 Shimmer crit amount.', mods: [mult('shimmerCritAmount', 1.5)] },
  { id: 'croupier', name: 'Croupier', god: 'sekmeth', rarity: 'enlightened', text: '+0.25 Auto-gambles per second.', mods: [add('autoGambleRate', 0.25)] },
  { id: 'double_or_nothing', name: 'Double or Nothing', god: 'sekmeth', rarity: 'mythic', text: '+12% Shimmer crit chance and +1 crit amount, but −5% hit chance.', mods: [add('shimmerCrit', 0.12), add('shimmerCritAmount', 1), add('shimmerHit', -0.05)] },
  { id: 'all_in', name: 'All In', god: 'sekmeth', rarity: 'mythic', text: '+4 Shimmer crit amount, but −15% hit chance.', mods: [add('shimmerCritAmount', 4), add('shimmerHit', -0.15)] },
  { id: 'house_edge', name: 'House Edge', god: 'sekmeth', rarity: 'mythic', text: '×2 Auto-gambles per second and +5% Shimmer hit chance.', mods: [mult('autoGambleRate', 2), add('shimmerHit', 0.05)] },
  { id: 'tricksters_blessing', name: "Trickster's Blessing", god: 'sekmeth', rarity: 'godly', text: '×2 XP gain.', mods: [mult('xpGain', 2)] },
  { id: 'jackpot_dreams', name: 'Jackpot Dreams', god: 'sekmeth', rarity: 'godly', text: '×2 Shimmer crit amount, then +4 more.', mods: [mult('shimmerCritAmount', 2), add('shimmerCritAmount', 4)] },
  { id: 'fate_unspooled', name: 'Fate Unspooled', god: 'sekmeth', rarity: 'cataclysmic', text: 'Gambles can no longer miss. +15% Shimmer crit chance, ×1.5 Auto-gambles per second.', mods: [add('shimmerHit', 0.6), add('shimmerCrit', 0.15), mult('autoGambleRate', 1.5)] },

  // ── Vyzemir (Greed): Bone per click and Digger output. ──
  { id: 'hoard_nibble', name: 'Hoard Nibble', god: 'vyzemir', rarity: 'mortal', text: '+0.5 Bone per click.', mods: [add('boneClick', 0.5)] },
  { id: 'gilded_knuckles', name: 'Gilded Knuckles', god: 'vyzemir', rarity: 'mortal', text: '×1.05 Bone per click.', mods: [mult('boneClick', 1.05)] },
  { id: 'tarnished_tithe', name: 'Tarnished Tithe', god: 'vyzemir', rarity: 'mortal', text: '×1.05 Digger output.', mods: [mult('diggerOutput', 1.05)] },
  { id: 'claw_sharpening', name: 'Claw Sharpening', god: 'vyzemir', rarity: 'mortal', text: '+0.05 Digger output.', mods: [add('diggerOutput', 0.05)] },
  { id: 'patient_wyrm', name: 'Patient Wyrm', god: 'vyzemir', rarity: 'mortal', text: 'The doom timer lasts 5 s longer.', mods: [add('timerSeconds', 5)] },
  { id: 'deep_pockets', name: 'Deep Pockets', god: 'vyzemir', rarity: 'enlightened', text: '×1.3 Bone per click, then +1.', mods: [mult('boneClick', 1.3), add('boneClick', 1)] },
  { id: 'dragons_tax', name: "Dragon's Tax", god: 'vyzemir', rarity: 'enlightened', text: '×1.3 Digger output, then +0.1.', mods: [mult('diggerOutput', 1.3), add('diggerOutput', 0.1)] },
  { id: 'tribute_of_scales', name: 'Tribute of Scales', god: 'vyzemir', rarity: 'enlightened', text: '+2 Bone per click and +0.15 Digger output.', mods: [add('boneClick', 2), add('diggerOutput', 0.15)] },
  { id: 'gilt_edge', name: 'Gilt Edge', god: 'vyzemir', rarity: 'enlightened', text: '×1.25 Bone per click and Digger output.', mods: [mult('boneClick', 1.25), mult('diggerOutput', 1.25)] },
  { id: 'hoarders_instinct', name: "Hoarder's Instinct", god: 'vyzemir', rarity: 'mythic', text: '×2 Bone per click and ×1.2 XP gain.', mods: [mult('boneClick', 2), mult('xpGain', 1.2)] },
  { id: 'gold_fever', name: 'Gold Fever', god: 'vyzemir', rarity: 'mythic', text: '×2 Digger output and ×1.2 XP gain.', mods: [mult('diggerOutput', 2), mult('xpGain', 1.2)] },
  { id: 'wyrms_lair', name: "Wyrm's Lair", god: 'vyzemir', rarity: 'mythic', text: '×1.5 Bone per click and Digger output. The doom timer lasts 30 s longer.', mods: [mult('boneClick', 1.5), mult('diggerOutput', 1.5), add('timerSeconds', 30)] },
  { id: 'avarice', name: 'Avarice', god: 'vyzemir', rarity: 'godly', text: '×2.5 Bone per click and +0.5 Digger output.', mods: [mult('boneClick', 2.5), add('diggerOutput', 0.5)] },
  { id: 'wyrms_vault', name: "Wyrm's Vault", god: 'vyzemir', rarity: 'godly', text: '×2.5 Digger output and +3 Bone per click.', mods: [mult('diggerOutput', 2.5), add('boneClick', 3)] },
  { id: 'the_hoard_wakes', name: 'The Hoard Wakes', god: 'vyzemir', rarity: 'cataclysmic', text: '×4 Bone per click and Digger output, and ×1.5 XP gain.', mods: [mult('boneClick', 4), mult('diggerOutput', 4), mult('xpGain', 1.5)] },

  // ── Garrak Ogul (Wrath): passive Ember, Braziers and the Stoke burst. ──
  { id: 'cinder', name: 'Cinder', god: 'garrak', rarity: 'mortal', text: '+0.25 passive Ember per second.', mods: [add('emberRate', 0.25)] },
  { id: 'coal_bed', name: 'Coal Bed', god: 'garrak', rarity: 'mortal', text: '×1.05 Brazier output.', mods: [mult('brazierOutput', 1.05)] },
  { id: 'quick_spark', name: 'Quick Spark', god: 'garrak', rarity: 'mortal', text: 'Stoke cooldown ×0.97.', mods: [mult('stokeCooldown', 0.97)] },
  { id: 'long_burn', name: 'Long Burn', god: 'garrak', rarity: 'mortal', text: 'Stoke lasts 0.5 s longer.', mods: [add('stokeSeconds', 0.5)] },
  { id: 'pocket_cinders', name: 'Pocket Cinders', god: 'garrak', rarity: 'mortal', text: '+2 flat Ember when you Stoke with no Ember income.', mods: [add('stokeFlat', 2)] },
  { id: 'bellows', name: 'Bellows', god: 'garrak', rarity: 'enlightened', text: '+1 Stoke Ember multiplier.', mods: [add('stokeMult', 1)] },
  { id: 'flashfire', name: 'Flashfire', god: 'garrak', rarity: 'enlightened', text: 'Stoke cooldown ×0.8 and lasts 1 s longer.', mods: [mult('stokeCooldown', 0.8), add('stokeSeconds', 1)] },
  { id: 'kindling', name: 'Kindling', god: 'garrak', rarity: 'enlightened', text: '+0.5 passive Ember per second and +0.05 Brazier output.', mods: [add('emberRate', 0.5), add('brazierOutput', 0.05)] },
  { id: 'red_hot_iron', name: 'Red-Hot Iron', god: 'garrak', rarity: 'enlightened', text: '×1.4 Brazier output, then +0.05.', mods: [mult('brazierOutput', 1.4), add('brazierOutput', 0.05)] },
  { id: 'furnace_heart', name: 'Furnace Heart', god: 'garrak', rarity: 'mythic', text: '×2 Brazier output and +1 passive Ember per second.', mods: [mult('brazierOutput', 2), add('emberRate', 1)] },
  { id: 'roaring_blaze', name: 'Roaring Blaze', god: 'garrak', rarity: 'mythic', text: 'Stoke lasts 5 s longer, burns +1 hotter, and its cooldown is ×0.8.', mods: [add('stokeSeconds', 5), add('stokeMult', 1), mult('stokeCooldown', 0.8)] },
  { id: 'molten_core', name: 'Molten Core', god: 'garrak', rarity: 'mythic', text: '+2 passive Ember per second and +1 Stoke Ember multiplier.', mods: [add('emberRate', 2), add('stokeMult', 1)] },
  { id: 'eruption', name: 'Eruption', god: 'garrak', rarity: 'godly', text: '+5 Stoke Ember multiplier and +20 flat Stoke Ember.', mods: [add('stokeMult', 5), add('stokeFlat', 20)] },
  { id: 'endless_pyre', name: 'Endless Pyre', god: 'garrak', rarity: 'godly', text: '×2.5 Brazier output, +0.25 more, and +3 passive Ember per second.', mods: [mult('brazierOutput', 2.5), add('brazierOutput', 0.25), add('emberRate', 3)] },
  { id: 'pyroclasm', name: 'Pyroclasm', god: 'garrak', rarity: 'cataclysmic', text: 'Stoke cooldown ×0.25 (it is nearly always burning), Stoke Ember ×1.5, Brazier output ×1.5.', mods: [mult('stokeCooldown', 0.25), mult('stokeMult', 1.5), mult('brazierOutput', 1.5)] },

  // ── Aoqaa (Omens): Whispers, Listeners and the doom timer. ──
  { id: 'faint_portent', name: 'Faint Portent', god: 'aoqaa', rarity: 'mortal', text: '+0.5 Whispers per catch.', mods: [add('whisperGain', 0.5)] },
  { id: 'lingering_echo', name: 'Lingering Echo', god: 'aoqaa', rarity: 'mortal', text: 'Whispers linger 0.5 s longer.', mods: [add('whisperLifetime', 0.5)] },
  { id: 'open_ear', name: 'Open Ear', god: 'aoqaa', rarity: 'mortal', text: '+2% auto-catch chance per Listener.', mods: [add('listenerChance', 0.02)] },
  { id: 'passing_omen', name: 'Passing Omen', god: 'aoqaa', rarity: 'mortal', text: 'The doom timer lasts 5 s longer.', mods: [add('timerSeconds', 5)] },
  { id: 'whalesong_echo', name: 'Whalesong Echo', god: 'aoqaa', rarity: 'mortal', text: '×1.05 Whispers per catch.', mods: [mult('whisperGain', 1.05)] },
  { id: 'whale_song', name: 'Whale Song', god: 'aoqaa', rarity: 'enlightened', text: '+1.5 Whispers per catch, and they linger 1 s longer.', mods: [add('whisperGain', 1.5), add('whisperLifetime', 1)] },
  { id: 'long_vigil', name: 'Long Vigil', god: 'aoqaa', rarity: 'enlightened', text: 'Whispers linger ×1.3 as long, and +2% auto-catch chance per Listener.', mods: [mult('whisperLifetime', 1.3), add('listenerChance', 0.02)] },
  { id: 'attentive_ear', name: 'Attentive Ear', god: 'aoqaa', rarity: 'enlightened', text: '+5% auto-catch chance per Listener. The doom timer lasts 15 s longer.', mods: [add('listenerChance', 0.05), add('timerSeconds', 15)] },
  { id: 'stolen_hour', name: 'Stolen Hour', god: 'aoqaa', rarity: 'enlightened', text: 'The doom timer lasts 30 s longer, and Whispers linger 1 s longer.', mods: [add('timerSeconds', 30), add('whisperLifetime', 1)] },
  { id: 'glimpse_of_dusk', name: 'Glimpse of Dusk', god: 'aoqaa', rarity: 'mythic', text: 'The doom timer lasts 60 s longer. ×1.25 Whispers per catch.', mods: [add('timerSeconds', 60), mult('whisperGain', 1.25)] },
  { id: 'held_breath', name: 'Held Breath', god: 'aoqaa', rarity: 'mythic', text: 'Whispers linger ×2 as long, and +1 Whisper per catch.', mods: [mult('whisperLifetime', 2), add('whisperGain', 1)] },
  { id: 'deep_listening', name: 'Deep Listening', god: 'aoqaa', rarity: 'mythic', text: '+15% auto-catch chance per Listener and ×1.25 Whispers per catch.', mods: [add('listenerChance', 0.15), mult('whisperGain', 1.25)] },
  { id: 'choir_of_the_deep', name: 'Choir of the Deep', god: 'aoqaa', rarity: 'godly', text: '×2.5 Whispers per catch, and they linger ×1.5 as long.', mods: [mult('whisperGain', 2.5), mult('whisperLifetime', 1.5)] },
  { id: 'edge_of_time', name: 'Edge of Time', god: 'aoqaa', rarity: 'godly', text: 'The doom timer lasts 180 s longer. +10% auto-catch chance per Listener, +1 Whisper per catch.', mods: [add('timerSeconds', 180), add('listenerChance', 0.1), add('whisperGain', 1)] },
  { id: 'the_future_is_written', name: 'The Future Is Written', god: 'aoqaa', rarity: 'cataclysmic', text: '×3 Whispers per catch, they linger ×2 as long, and +15% auto-catch chance per Listener.', mods: [mult('whisperGain', 3), mult('whisperLifetime', 2), add('listenerChance', 0.15)] },

  // ── Unaligned boons: only offered when the run has no pact at all. ──
  { id: 'scraps_of_favor', name: 'Scraps of Favor', god: 'unaligned', rarity: 'mortal', text: '×1.05 XP gain.', mods: [mult('xpGain', 1.05)] },
  { id: 'steady_hands', name: 'Steady Hands', god: 'unaligned', rarity: 'mortal', text: '×1.05 Bone per click.', mods: [mult('boneClick', 1.05)] },
  { id: 'fortunes_crumbs', name: 'Fortune’s Crumbs', god: 'unaligned', rarity: 'mortal', text: '+1% Shimmer hit chance.', mods: [add('shimmerHit', 0.01)] },
];
