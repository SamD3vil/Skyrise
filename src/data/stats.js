// @ts-check
/** Base values of every stat the modifier pipeline can change. */
export const STATS = {
  boneClick: { name: 'Bone per click', base: 1 },
  shimmerHit: { name: 'Shimmer hit chance', base: 0.45, percent: true },
  shimmerCrit: { name: 'Shimmer crit chance', base: 0.05, percent: true },
  shimmerCritAmount: { name: 'Shimmer crit amount', base: 2 },
  shimmerRefund: { name: 'Bone refund on a miss', base: 0, percent: true }, // chance a missed gamble gives its Bone back (Sekmeth)
  rarityWeight: { name: 'Rarity weights (Enlightened and higher)', base: 1 }, // multiplies the offer weight of every tier above Mortal
  diggerOutput: { name: 'Digger output (Bone/s each)', base: 0.5 },
  diggerCost: { name: 'Digger cost', base: 1 }, // a multiplier on the Digger's Bone price (Vyzemir's Haggle)
  autoGambleRate: { name: 'Auto-gambles per second (each)', base: 0.5 },
  emberRate: { name: 'Passive Ember (per second)', base: 0 },
  stokeFlat: { name: 'Stoke flat Ember (when not gathering)', base: 5 },
  brazierOutput: { name: 'Brazier output (Ember/s each)', base: 0.25 },
  stokeMult: { name: 'Stoke Ember multiplier', base: 3 },
  stokeSeconds: { name: 'Stoke duration (s)', base: 5 },
  stokeCooldown: { name: 'Stoke cooldown (s)', base: 5 },
  whisperGain: { name: 'Whispers per catch', base: 3 },
  whisperLifetime: { name: 'Whisper lifetime (s)', base: 6 },
  listenerChance: { name: 'Auto-catch chance (each Listener)', base: 0.1, percent: true },
  xpGain: { name: 'XP gain', base: 1 },
  timerSeconds: { name: 'Doom timer (s)', base: 300 }, // run 1 = 5 minutes
};
