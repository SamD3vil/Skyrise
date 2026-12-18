import { describe, it, expect } from 'vitest';
import { soulsAtTick, soulProjection, SOUL_SECONDS } from '../src/core/souls.js';
import { createInitialState } from '../src/core/state.js';
import { tick, endRun, durationTicks } from '../src/core/game.js';

const T = (sec) => sec * 10; // ticks at 10/s

describe('Soul projection', () => {
  it('is floor(game minutes / 5)', () => {
    expect(SOUL_SECONDS).toBe(300);
    expect(soulsAtTick(T(299.9))).toBe(0);
    expect(soulsAtTick(T(300))).toBe(1);
    expect(soulsAtTick(T(1800))).toBe(6);
  });
  it('tutorial: 0 now, 1 at timer end, next Soul at 5:00', () => {
    const p = soulProjection(T(100), T(300));
    expect(p).toEqual({ now: 0, atEnd: 1, nextAtSeconds: 300, secondsUntilNext: 200 });
  });
  it('has no next Soul when the timer ends first', () => {
    const p = soulProjection(T(310), T(320));
    expect(p.now).toBe(1);
    expect(p.atEnd).toBe(1);
    expect(p.nextAtSeconds).toBeNull();
  });
  it('follows timer extensions', () => {
    expect(soulProjection(T(10), T(300)).atEnd).toBe(1);
    expect(soulProjection(T(10), T(600)).atEnd).toBe(2);
    expect(soulProjection(T(10), T(600)).nextAtSeconds).toBe(300);
  });
  it('matches what endRun actually awards, and ignores paused time', () => {
    const s = createInitialState(1);
    s.run.dialogue = { id: 'sekmeth_intro', line: 0 }; // paused: ticks do nothing
    for (let i = 0; i < 5000; i++) tick(s);
    expect(s.run.tick).toBe(0);
    s.run.dialogue = null;
    for (let i = 0; i < durationTicks(s) - 1; i++) tick(s);
    const projected = soulProjection(s.run.tick, durationTicks(s)).atEnd;
    tick(s);
    expect(s.run.ended).toBe(true);
    expect(s.run.soulsEarned).toBe(projected);
    expect(s.run.soulsEarned).toBe(1);
  });
  it('early end earns the Souls reached so far', () => {
    const s = createInitialState(1);
    for (let i = 0; i < 100; i++) tick(s);
    expect(soulProjection(s.run.tick, durationTicks(s)).now).toBe(0);
    endRun(s);
    expect(s.run.soulsEarned).toBe(0);
  });
});
