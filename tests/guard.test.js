import { describe, it, expect } from 'vitest';
import { createInputGuard, screenKey, MODAL_INPUT_DELAY_MS } from '../src/ui/guard.js';
import { createRun } from '../src/core/state.js';

function setup() {
  let t = 1000;
  const g = createInputGuard(MODAL_INPUT_DELAY_MS, () => t);
  return { g, advance: (ms) => { t += ms; } };
}

describe('input guard', () => {
  it('ignores input until the delay has passed', () => {
    const { g, advance } = setup();
    g.sync('offer:a');
    expect(g.ready()).toBe(false);
    advance(MODAL_INPUT_DELAY_MS - 1);
    expect(g.ready()).toBe(false);
    advance(1);
    expect(g.ready()).toBe(true);
  });
  it('restarts when a different screen replaces the current one', () => {
    const { g, advance } = setup();
    g.sync('vn:x:2');
    advance(MODAL_INPUT_DELAY_MS);
    expect(g.ready()).toBe(true);
    g.sync('pact:1:a'); // e.g. last dialogue line dismissed, pact picker opens
    expect(g.ready()).toBe(false);
  });
  it('syncing the same screen again does not restart it', () => {
    const { g, advance } = setup();
    g.sync('a');
    advance(400);
    g.sync('a');
    advance(300);
    expect(g.ready()).toBe(true);
  });
  it('is never ready with no screen open', () => {
    const { g, advance } = setup();
    g.sync(null);
    advance(5000);
    expect(g.ready()).toBe(false);
  });
});

describe('screenKey', () => {
  it('is null in normal play and distinct per screen and dialogue line', () => {
    const run = createRun(1);
    expect(screenKey(run)).toBeNull();
    run.dialogue = { id: 'sekmeth_intro', line: 0 };
    const a = screenKey(run);
    run.dialogue.line = 1;
    expect(screenKey(run)).not.toBe(a);
    run.dialogue = null;
    run.pactOffer = ['sekmeth'];
    expect(screenKey(run)).toMatch(/^pact:/);
    run.pactOffer = null;
    run.offer = ['x'];
    expect(screenKey(run)).toMatch(/^offer:/);
    run.offer = null;
    run.ended = true;
    expect(screenKey(run)).toBe('over');
  });
});
