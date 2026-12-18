// @ts-check
/**
 * XP curve (GAME_CONCEPT §2e): xpToNext(L) = round(base × growth^(L-1)).
 * An object (not two constants) so the pacing sim can try other values with --base= and --growth=.
 * Tuned with `npm run sim` (see docs/CHOICES.md): run 1 lands 7-8 level-ups, the first at about 13-15 s.
 */
export const XP_CURVE = { base: 65, growth: 1.45 };
