// @ts-check
// The Souls tree (GAME_CONCEPT §4, "Hub and Souls tree screen"): permanent upgrades bought with Souls
// in the hub between runs. Content is data; rules live in core/souls.js.
//
// `requires`: node ids that must be bought first (an unmet node is shown grayed out).
// `effect`: what the node does, read by core/game.js:
//   { unlockGods: string[] }  gods that can be offered as pacts from the next run on
//   { pactCapacity: number }  extra pact slots
// `pos`: grid cell for the tree screen (col, row), so the layout is data too.

/**
 * @typedef {{
 *   id: string, name: string, text: string, cost: number, requires: string[],
 *   effect: { unlockGods?: string[], pactCapacity?: number }, pos: { col: number, row: number }
 * }} SoulNode
 */

/** The introductory gods besides Sekmeth, who is always available (run 1 is the Sekmeth tutorial). */
export const PANTHEON_GODS = ['vyzemir', 'garrak', 'aoqaa'];

/** @type {SoulNode[]} */
export const SOUL_NODES = [
  {
    id: 'pantheon', name: 'The Pantheon', cost: 1, requires: [],
    text: 'Vyzemir, Garrak Ogul and Aoqaa answer your call. They can be offered as pacts from the next run.',
    effect: { unlockGods: PANTHEON_GODS }, pos: { col: 0, row: 0 },
  },
  {
    id: 'capacity_1', name: '+1 Pact Capacity', cost: 1, requires: ['pantheon'],
    text: 'Hold one more pact at a time.',
    effect: { pactCapacity: 1 }, pos: { col: 1, row: 0 },
  },
];
