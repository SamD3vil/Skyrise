import { describe, it, expect } from 'vitest';
import { portraitCandidates, iconCandidates } from '../src/ui/portrait.js';
import { GODS } from '../src/data/gods.js';

describe('god art paths', () => {
  it('tries webp then svg for the expression, then neutral', () => {
    expect(portraitCandidates('sekmeth', 'sly')).toEqual([
      '/art/gods/sekmeth/portrait-sly.webp', '/art/gods/sekmeth/portrait-sly.svg',
      '/art/gods/sekmeth/portrait-neutral.webp', '/art/gods/sekmeth/portrait-neutral.svg',
    ]);
  });
  it('does not repeat neutral', () => {
    expect(portraitCandidates('aoqaa')).toHaveLength(2);
  });
  it('icons: webp then svg', () => {
    expect(iconCandidates('garrak')).toEqual(['/art/gods/garrak/icon.webp', '/art/gods/garrak/icon.svg']);
  });
  it('uses the approved accents', () => {
    expect(Object.fromEntries(GODS.map((g) => [g.id, g.accent]))).toEqual({ sekmeth: '#4fbf86', vyzemir: '#b98a3e', garrak: '#e8782c', aoqaa: '#5b6fd6' });
  });
});
