// @ts-check
/** Game ticks per second of game time. */
export const TICK_RATE = 10;
/** Real milliseconds per tick at speed 1. */
export const TICK_MS = 1000 / TICK_RATE;
/** Longest real delta (ms) one frame may feed the loop; tames tab throttling. */
export const MAX_DELTA_MS = 250;
/** Safety valve for very high debug speeds. */
export const MAX_TICKS_PER_FRAME = 500;
