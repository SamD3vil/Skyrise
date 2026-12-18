// @ts-check
/**
 * @typedef {{ id: string, name: string, xp: number, gathering: string, favoredBy: string, tutorial: boolean, gatherable: boolean }} ResourceDef
 */

/** XP per unit gained: GAME_CONCEPT §2c / §2e. `tutorial` = available in run 1; `gatherable` = can be gathered at all (all four are built now). @type {ResourceDef[]} */
export const RESOURCES = [
  { id: 'bone', name: 'Bone', xp: 1, gathering: 'Clicked by hand', favoredBy: 'vyzemir', tutorial: true, gatherable: true },
  { id: 'ember', name: 'Ember', xp: 2, gathering: 'Passive', favoredBy: 'garrak', tutorial: false, gatherable: true },
  { id: 'whispers', name: 'Whispers', xp: 5, gathering: 'Caught at random', favoredBy: 'aoqaa', tutorial: false, gatherable: true },
  { id: 'shimmers', name: 'Shimmers', xp: 3, gathering: 'Gambled (1 Bone per click)', favoredBy: 'sekmeth', tutorial: true, gatherable: true },
];
