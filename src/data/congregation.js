// @ts-check
/**
 * The Congregation shop (GAME_CONCEPT §2f). Everything here is a placeholder and resets each run.
 *
 * Followers are repeatable automation: unit cost = ceil(baseCost × growth^owned).
 * Rites are one-time purchases per run; `requires` gates them behind a number of followers.
 * Effects use the modifier pipeline (`mods`), so pacts and upgrades can modify them too.
 * @typedef {{ id: string, name: string, resource: string, baseCost: number, growth: number, text: string, stat: string }} FollowerDef
 * @typedef {{ id: string, name: string, resource: string, cost: number, text: string, requires?: { follower: string, count: number }, mods: { stat: string, kind: 'add' | 'mult', value: number }[] }} RiteDef
 */

/** @type {FollowerDef[]} */
export const FOLLOWERS = [
  { id: 'digger', name: 'Digger', resource: 'bone', baseCost: 10, growth: 1.15, text: 'Digs for Bone while you do other things.', stat: 'diggerOutput' },
  { id: 'autogambler', name: 'Auto-gambler', resource: 'shimmers', baseCost: 5, growth: 1.15, text: 'Gambles 1 Bone for Shimmers on a timer. Idles when out of Bones.', stat: 'autoGambleRate' },
  { id: 'brazier', name: 'Brazier', resource: 'ember', baseCost: 20, growth: 1.15, text: 'Burns steadily and raises your passive Ember.', stat: 'brazierOutput' },
  { id: 'listener', name: 'Listener', resource: 'whispers', baseCost: 5, growth: 1.15, text: 'Hears each Whisper as it appears, with a chance to catch it for you.', stat: 'listenerChance' },
];

/** @type {RiteDef[]} */
export const RITES = [
  { id: 'bone_charm', name: 'Bone Charm', resource: 'bone', cost: 50, text: '+1 Bone per click.', mods: [{ stat: 'boneClick', kind: 'add', value: 1 }] },
  { id: 'sharpened_spades', name: 'Sharpened Spades', resource: 'bone', cost: 100, requires: { follower: 'digger', count: 5 }, text: 'Diggers dig twice as much.', mods: [{ stat: 'diggerOutput', kind: 'mult', value: 2 }] },
  { id: 'weighted_bones', name: 'Weighted Bones', resource: 'shimmers', cost: 25, requires: { follower: 'autogambler', count: 3 }, text: 'Auto-gamblers gamble twice as fast.', mods: [{ stat: 'autoGambleRate', kind: 'mult', value: 2 }] },
];
