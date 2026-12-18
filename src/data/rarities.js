// @ts-check
/** Colors and weights: GAME_CONCEPT §4. Weight is a percentage per card. `border` differs per tier so color is not the only cue. */
export const RARITIES = [
  { id: 'mortal', name: 'Mortal', color: '#9a9690', weight: 60, border: 'solid' },
  { id: 'enlightened', name: 'Enlightened', color: '#4fa3b8', weight: 28, border: 'double' },
  { id: 'mythic', name: 'Mythic', color: '#9a5fd1', weight: 9, border: 'dashed' },
  { id: 'godly', name: 'Godly', color: '#e3b341', weight: 2.5, border: 'ridge' },
  { id: 'cataclysmic', name: 'Cataclysmic', color: '#d9392b', weight: 0.5, border: 'groove' },
];

/** Run 1 (tutorial) only offers the first two tiers (§4, rarity gating 🟡). */
export const TUTORIAL_RARITIES = ['mortal', 'enlightened'];
