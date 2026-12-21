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
 * Card text is not stored: it is generated from `mods` at a Grade (src/core/grades.js), so only `note`
 * (flavor the mods cannot show) is written by hand.
 * @typedef {{ stat: string, kind: 'add' | 'mult', value: number }} UpgradeMod
 * @typedef {{ id: string, name: string, god: string, rarity: string, note?: string, max?: number, mods: UpgradeMod[] }} UpgradeDef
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
  { id: 'nimble_fingers', name: 'Nimble Fingers', god: 'sekmeth', rarity: 'mortal', mods: [add('boneClick', 1)] },
  { id: 'loaded_coin', name: 'Loaded Coin', god: 'sekmeth', rarity: 'mortal', mods: [add('shimmerHit', 0.02)] },
  { id: 'marked_card', name: 'Marked Card', god: 'sekmeth', rarity: 'mortal', mods: [add('shimmerCrit', 0.01)] },
  { id: 'loose_change', name: 'Loose Change', god: 'sekmeth', rarity: 'mortal', mods: [add('shimmerCritAmount', 0.25)] },
  { id: 'rigged_table', name: 'Rigged Table', god: 'sekmeth', rarity: 'mortal', mods: [mult('autoGambleRate', 1.05)] },
  { id: 'sleight_of_hand', name: 'Sleight of Hand', god: 'sekmeth', rarity: 'enlightened', mods: [mult('boneClick', 1.5)] },
  { id: 'crooked_dice', name: 'Crooked Dice', god: 'sekmeth', rarity: 'enlightened', max: 2, mods: [add('shimmerHit', 0.06), add('shimmerCrit', 0.01)] },
  { id: 'snake_eyes', name: 'Snake Eyes', god: 'sekmeth', rarity: 'enlightened', max: 2, mods: [add('shimmerCrit', 0.03), add('shimmerCritAmount', 0.5)] },
  { id: 'weighted_pockets', name: 'Weighted Pockets', god: 'sekmeth', rarity: 'enlightened', mods: [mult('shimmerCritAmount', 1.5)] },
  { id: 'croupier', name: 'Croupier', god: 'sekmeth', rarity: 'enlightened', mods: [add('autoGambleRate', 0.25)] },
  { id: 'double_or_nothing', name: 'Double or Nothing', god: 'sekmeth', rarity: 'mythic', mods: [add('shimmerCrit', 0.12), add('shimmerCritAmount', 1), add('shimmerHit', -0.05)] },
  { id: 'all_in', name: 'All In', god: 'sekmeth', rarity: 'mythic', mods: [add('shimmerCritAmount', 4), add('shimmerHit', -0.15)] },
  { id: 'house_edge', name: 'House Edge', god: 'sekmeth', rarity: 'mythic', mods: [mult('autoGambleRate', 2), add('shimmerHit', 0.05)] },
  { id: 'tricksters_blessing', name: "Trickster's Blessing", god: 'sekmeth', rarity: 'godly', mods: [mult('xpGain', 2)] },
  { id: 'jackpot_dreams', name: 'Jackpot Dreams', god: 'sekmeth', rarity: 'godly', mods: [mult('shimmerCritAmount', 2), add('shimmerCritAmount', 4)] },
  { id: 'fate_unspooled', name: 'Fate Unspooled', god: 'sekmeth', rarity: 'cataclysmic', note: 'Gambles can no longer miss.', mods: [add('shimmerHit', 0.6), add('shimmerCrit', 0.15), mult('autoGambleRate', 1.5)] },

  // ── Vyzemir (Greed): Bone per click and Digger output. ──
  { id: 'hoard_nibble', name: 'Hoard Nibble', god: 'vyzemir', rarity: 'mortal', mods: [add('boneClick', 0.5)] },
  { id: 'gilded_knuckles', name: 'Gilded Knuckles', god: 'vyzemir', rarity: 'mortal', mods: [mult('boneClick', 1.05)] },
  { id: 'tarnished_tithe', name: 'Tarnished Tithe', god: 'vyzemir', rarity: 'mortal', mods: [mult('diggerOutput', 1.05)] },
  { id: 'claw_sharpening', name: 'Claw Sharpening', god: 'vyzemir', rarity: 'mortal', mods: [add('diggerOutput', 0.05)] },
  { id: 'patient_wyrm', name: 'Patient Wyrm', god: 'vyzemir', rarity: 'mortal', mods: [add('timerSeconds', 5)] },
  { id: 'deep_pockets', name: 'Deep Pockets', god: 'vyzemir', rarity: 'enlightened', mods: [mult('boneClick', 1.3), add('boneClick', 1)] },
  { id: 'dragons_tax', name: "Dragon's Tax", god: 'vyzemir', rarity: 'enlightened', mods: [mult('diggerOutput', 1.3), add('diggerOutput', 0.1)] },
  { id: 'tribute_of_scales', name: 'Tribute of Scales', god: 'vyzemir', rarity: 'enlightened', mods: [add('boneClick', 2), add('diggerOutput', 0.15)] },
  { id: 'gilt_edge', name: 'Gilt Edge', god: 'vyzemir', rarity: 'enlightened', mods: [mult('boneClick', 1.25), mult('diggerOutput', 1.25)] },
  { id: 'hoarders_instinct', name: "Hoarder's Instinct", god: 'vyzemir', rarity: 'mythic', mods: [mult('boneClick', 2), mult('xpGain', 1.2)] },
  { id: 'gold_fever', name: 'Gold Fever', god: 'vyzemir', rarity: 'mythic', mods: [mult('diggerOutput', 2), mult('xpGain', 1.2)] },
  { id: 'wyrms_lair', name: "Wyrm's Lair", god: 'vyzemir', rarity: 'mythic', mods: [mult('boneClick', 1.5), mult('diggerOutput', 1.5), add('timerSeconds', 30)] },
  { id: 'avarice', name: 'Avarice', god: 'vyzemir', rarity: 'godly', mods: [mult('boneClick', 2.5), add('diggerOutput', 0.5)] },
  { id: 'wyrms_vault', name: "Wyrm's Vault", god: 'vyzemir', rarity: 'godly', mods: [mult('diggerOutput', 2.5), add('boneClick', 3)] },
  { id: 'the_hoard_wakes', name: 'The Hoard Wakes', god: 'vyzemir', rarity: 'cataclysmic', mods: [mult('boneClick', 4), mult('diggerOutput', 4), mult('xpGain', 1.5)] },

  // ── Garrak Ogul (Wrath): passive Ember, Braziers and the Stoke burst. ──
  { id: 'cinder', name: 'Cinder', god: 'garrak', rarity: 'mortal', mods: [add('emberRate', 0.25)] },
  { id: 'coal_bed', name: 'Coal Bed', god: 'garrak', rarity: 'mortal', mods: [mult('brazierOutput', 1.05)] },
  { id: 'quick_spark', name: 'Quick Spark', god: 'garrak', rarity: 'mortal', mods: [mult('stokeCooldown', 0.97)] },
  { id: 'long_burn', name: 'Long Burn', god: 'garrak', rarity: 'mortal', mods: [add('stokeSeconds', 0.5)] },
  { id: 'pocket_cinders', name: 'Pocket Cinders', god: 'garrak', rarity: 'mortal', mods: [add('stokeFlat', 2)] },
  { id: 'bellows', name: 'Bellows', god: 'garrak', rarity: 'enlightened', mods: [add('stokeMult', 1)] },
  { id: 'flashfire', name: 'Flashfire', god: 'garrak', rarity: 'enlightened', mods: [mult('stokeCooldown', 0.8), add('stokeSeconds', 1)] },
  { id: 'kindling', name: 'Kindling', god: 'garrak', rarity: 'enlightened', mods: [add('emberRate', 0.5), add('brazierOutput', 0.05)] },
  { id: 'red_hot_iron', name: 'Red-Hot Iron', god: 'garrak', rarity: 'enlightened', mods: [mult('brazierOutput', 1.4), add('brazierOutput', 0.05)] },
  { id: 'furnace_heart', name: 'Furnace Heart', god: 'garrak', rarity: 'mythic', mods: [mult('brazierOutput', 2), add('emberRate', 1)] },
  { id: 'roaring_blaze', name: 'Roaring Blaze', god: 'garrak', rarity: 'mythic', mods: [add('stokeSeconds', 5), add('stokeMult', 1), mult('stokeCooldown', 0.8)] },
  { id: 'molten_core', name: 'Molten Core', god: 'garrak', rarity: 'mythic', mods: [add('emberRate', 2), add('stokeMult', 1)] },
  { id: 'eruption', name: 'Eruption', god: 'garrak', rarity: 'godly', mods: [add('stokeMult', 5), add('stokeFlat', 20)] },
  { id: 'endless_pyre', name: 'Endless Pyre', god: 'garrak', rarity: 'godly', mods: [mult('brazierOutput', 2.5), add('brazierOutput', 0.25), add('emberRate', 3)] },
  { id: 'pyroclasm', name: 'Pyroclasm', god: 'garrak', rarity: 'cataclysmic', note: 'The Stoke is nearly always burning.', mods: [mult('stokeCooldown', 0.25), mult('stokeMult', 1.5), mult('brazierOutput', 1.5)] },

  // ── Aoqaa (Omens): Whispers, Listeners and the doom timer. ──
  { id: 'faint_portent', name: 'Faint Portent', god: 'aoqaa', rarity: 'mortal', mods: [add('whisperGain', 0.5)] },
  { id: 'lingering_echo', name: 'Lingering Echo', god: 'aoqaa', rarity: 'mortal', mods: [add('whisperLifetime', 0.5)] },
  { id: 'open_ear', name: 'Open Ear', god: 'aoqaa', rarity: 'mortal', mods: [add('listenerChance', 0.02)] },
  { id: 'passing_omen', name: 'Passing Omen', god: 'aoqaa', rarity: 'mortal', mods: [add('timerSeconds', 5)] },
  { id: 'whalesong_echo', name: 'Whalesong Echo', god: 'aoqaa', rarity: 'mortal', mods: [mult('whisperGain', 1.05)] },
  { id: 'whale_song', name: 'Whale Song', god: 'aoqaa', rarity: 'enlightened', mods: [add('whisperGain', 1.5), add('whisperLifetime', 1)] },
  { id: 'long_vigil', name: 'Long Vigil', god: 'aoqaa', rarity: 'enlightened', mods: [mult('whisperLifetime', 1.3), add('listenerChance', 0.02)] },
  { id: 'attentive_ear', name: 'Attentive Ear', god: 'aoqaa', rarity: 'enlightened', mods: [add('listenerChance', 0.05), add('timerSeconds', 15)] },
  { id: 'stolen_hour', name: 'Stolen Hour', god: 'aoqaa', rarity: 'enlightened', mods: [add('timerSeconds', 30), add('whisperLifetime', 1)] },
  { id: 'glimpse_of_dusk', name: 'Glimpse of Dusk', god: 'aoqaa', rarity: 'mythic', mods: [add('timerSeconds', 60), mult('whisperGain', 1.25)] },
  { id: 'held_breath', name: 'Held Breath', god: 'aoqaa', rarity: 'mythic', mods: [mult('whisperLifetime', 2), add('whisperGain', 1)] },
  { id: 'deep_listening', name: 'Deep Listening', god: 'aoqaa', rarity: 'mythic', mods: [add('listenerChance', 0.15), mult('whisperGain', 1.25)] },
  { id: 'choir_of_the_deep', name: 'Choir of the Deep', god: 'aoqaa', rarity: 'godly', mods: [mult('whisperGain', 2.5), mult('whisperLifetime', 1.5)] },
  { id: 'edge_of_time', name: 'Edge of Time', god: 'aoqaa', rarity: 'godly', mods: [add('timerSeconds', 180), add('listenerChance', 0.1), add('whisperGain', 1)] },
  { id: 'the_future_is_written', name: 'The Future Is Written', god: 'aoqaa', rarity: 'cataclysmic', mods: [mult('whisperGain', 3), mult('whisperLifetime', 2), add('listenerChance', 0.15)] },

  // ── Unaligned boons: only offered when the run has no pact at all. ──
  { id: 'scraps_of_favor', name: 'Scraps of Favor', god: 'unaligned', rarity: 'mortal', mods: [mult('xpGain', 1.05)] },
  { id: 'steady_hands', name: 'Steady Hands', god: 'unaligned', rarity: 'mortal', mods: [mult('boneClick', 1.05)] },
  { id: 'fortunes_crumbs', name: 'Fortune’s Crumbs', god: 'unaligned', rarity: 'mortal', mods: [add('shimmerHit', 0.01)] },
];
