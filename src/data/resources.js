// @ts-check
/**
 * @typedef {{ id: string, name: string, xp: number, gathering: string, favoredBy: string, unlockedBy: string | null, gatherable: boolean }} ResourceDef
 */

/**
 * XP per unit gained: GAME_CONCEPT §2c / §2e. `unlockedBy` = the god whose pact opens this resource for the
 * rest of the run (§2c.1); `null` = always available (Bone). `gatherable` = can be gathered at all. @type {ResourceDef[]}
 */
export const RESOURCES = [
  { id: 'bone', name: 'Bone', xp: 1, gathering: 'Clicked by hand', favoredBy: 'vyzemir', unlockedBy: null, gatherable: true },
  { id: 'ember', name: 'Ember', xp: 2, gathering: 'Passive', favoredBy: 'garrak', unlockedBy: 'garrak', gatherable: true },
  { id: 'whispers', name: 'Whispers', xp: 5, gathering: 'Caught at random', favoredBy: 'aoqaa', unlockedBy: 'aoqaa', gatherable: true },
  { id: 'shimmers', name: 'Shimmers', xp: 3, gathering: 'Gambled (1 Bone per click)', favoredBy: 'sekmeth', unlockedBy: 'sekmeth', gatherable: true },
];
