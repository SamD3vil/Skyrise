import { describe, it, expect } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { visibleTabs } from '../src/ui/nav.js';

const ids = (s) => visibleTabs(s).map((t) => t.id);

describe('run 1 tab reveals', () => {
  it('a new run 1 shows only Resources', () => {
    const s = createInitialState(1);
    expect(ids(s)).toEqual(['resources']);
  });
  it('Gods appears once Sekmeth\'s intro opens; Upgrades waits for level 2', () => {
    const s = createInitialState(1);
    s.run.clicks = 3;
    s.run.introDone = true; // set by advanceFlow when the intro dialogue opens
    expect(ids(s)).toEqual(['resources', 'gods']);
    s.run.level = 2;
    expect(ids(s)).toEqual(['resources', 'upgrades', 'gods']);
  });
  it('a level 1 run never shows Upgrades, even after the intro', () => {
    const s = createInitialState(1);
    s.run.introDone = true;
    s.run.level = 1;
    expect(ids(s)).not.toContain('upgrades');
  });
});

describe('later runs show every tab from the start', () => {
  it('run 2 at level 1 with no intro shows all tabs but Congregation (its own rule)', () => {
    const s = createInitialState(1);
    s.run = { ...s.run, number: 2, level: 1, introDone: true, congregation: false };
    expect(ids(s)).toEqual(['resources', 'upgrades', 'gods']);
  });
});
