import { describe, it, expect, afterEach } from 'vitest';
import { createInitialState } from '../src/core/state.js';
import { stat, gamble, stoke, tick, rollUpgradeOffer } from '../src/core/game.js';
import * as game from '../src/core/game.js';
import { depthSheetAt, formatStatValue } from '../src/core/pacts.js';
import { registerAbility, runHook, activeAbilities, ABILITY_HOOKS, HOOKS } from '../src/core/abilities.js';
import { GODS } from '../src/data/gods.js';
import { migrate, SAVE_VERSION } from '../src/core/save.js';
import { godPactHtml } from '../src/ui/godDetail.js';

const sek = () => GODS.find((g) => g.id === 'sekmeth');
const original = structuredClone(sek().depths);
afterEach(() => { sek().depths = structuredClone(original); for (const k of Object.keys(ABILITY_HOOKS)) delete ABILITY_HOOKS[k]; });

function withPact(depth = 1) {
  const s = createInitialState(7);
  s.run.introDone = true; s.run.diggerIntroDone = true; s.run.pactOffersMade = 2;
  s.run.pacts = ['sekmeth']; s.run.depths = { sekmeth: depth };
  s.run.resources.bone = 100;
  return s;
}

describe('depth sheet', () => {
  it('upgrades a stat line in place, adds new lines, and keeps abilities cumulative', () => {
    sek().depths = [
      { stats: [], abilities: [{ id: 'a', name: 'A', text: 'first' }] },
      { stats: [{ stat: 'shimmerHit', kind: 'add', value: 0.1 }], abilities: [{ id: 'b', name: 'B', text: 'second' }] },
      { stats: [{ stat: 'shimmerHit', kind: 'add', value: 0.2 }, { stat: 'shimmerCritAmount', kind: 'add', value: 2 }], abilities: [{ id: 'b', name: 'B', text: 'better', params: { n: 2 } }] },
    ];
    expect(depthSheetAt(sek(), 1)).toMatchObject({ stats: [], abilities: [{ id: 'a' }] });
    const d2 = depthSheetAt(sek(), 2);
    expect(d2.stats.map((l) => [l.stat, l.value, l.depth])).toEqual([['shimmerHit', 0.1, 2]]);
    expect(d2.abilities.map((a) => a.id)).toEqual(['a', 'b']);
    const d3 = depthSheetAt(sek(), 3);
    expect(d3.stats.map((l) => [l.stat, l.value, l.depth])).toEqual([['shimmerHit', 0.2, 3], ['shimmerCritAmount', 2, 3]]); // one hit line, not two
    expect(d3.abilities.map((a) => [a.id, a.text])).toEqual([['a', 'first'], ['b', 'better']]); // improved in place
    expect(depthSheetAt(sek(), 0)).toEqual({ stats: [], abilities: [] });
  });
  it('formats values: percent stats, flat adds, multipliers', () => {
    expect(formatStatValue({ stat: 'shimmerHit', kind: 'add', value: 0.1 })).toBe('+10%');
    expect(formatStatValue({ stat: 'shimmerCritAmount', kind: 'add', value: 2 })).toBe('+2');
    expect(formatStatValue({ stat: 'boneClick', kind: 'mult', value: 1.5 })).toBe('×1.5');
  });
  it('every shipped god has one DepthDef per depth, with stats and abilities arrays', () => {
    for (const g of GODS) {
      expect(g.depths).toHaveLength(3);
      for (const d of g.depths) { expect(Array.isArray(d.stats)).toBe(true); expect(Array.isArray(d.abilities)).toBe(true); }
      expect(g.depths[0].requires).toBeUndefined();
    }
  });
});

describe('ability hooks', () => {
  const grant = (depth = 1) => { sek().depths[0].abilities = [{ id: 'test', name: 'Test', text: 't', params: { x: 3 } }]; return withPact(depth); };
  it('registerAbility rejects an unknown hook', () => {
    expect(() => registerAbility('x', { onNothing() {} })).toThrow(/Unknown hook/);
    expect(HOOKS).toEqual(['onTick', 'onModifiers', 'onGambleRoll', 'onGamble', 'onLevelUpOffer', 'onStoke']);
  });
  it('only abilities the pact grants at its depth run, with their params', () => {
    const calls = [];
    registerAbility('test', { onTick: (h) => calls.push(h.params.x) });
    sek().depths[1].abilities = [{ id: 'test', name: 'Test', text: 't', params: { x: 9 } }]; // improved at depth 2
    const s = withPact(1);
    runHook(s, 'onTick', {});
    expect(calls).toEqual([]);
    sek().depths[0].abilities = [{ id: 'test', name: 'Test', text: 't', params: { x: 3 } }];
    runHook(s, 'onTick', {});
    s.run.depths.sekmeth = 2;
    runHook(s, 'onTick', {});
    expect(calls).toEqual([3, 9]);
    expect(activeAbilities(s).map((a) => a.ability.id)).toEqual(['test']);
  });
  it('no pact, no ability', () => {
    registerAbility('test', { onTick: () => { throw new Error('should not run'); } });
    const s = grant();
    s.run.pacts = [];
    expect(() => runHook(s, 'onTick', {})).not.toThrow();
  });
  it('onTick fires each unpaused tick, and not while paused', () => {
    let n = 0;
    registerAbility('test', { onTick: () => n++ });
    const s = grant();
    tick(s); tick(s);
    s.run.offer = ['x']; // choice screens pause game time
    tick(s);
    expect(n).toBe(2);
  });
  it('onGambleRoll can change the odds, onGamble sees the result', () => {
    let seen = null;
    registerAbility('test', { onGambleRoll: (h, ctx) => { ctx.odds = { nothing: 0, hit: 1, crit: 0 }; }, onGamble: (h, ctx) => { seen = ctx.result; } });
    const s = grant();
    for (let i = 0; i < 10; i++) expect(gamble(s)).toEqual({ kind: 'hit', amount: 1 });
    expect(seen).toEqual({ kind: 'hit', amount: 1 });
  });
  it('an ability keeps its own saved state (a pity counter)', () => {
    registerAbility('test', { onGamble: (h, ctx) => { h.state.misses = ctx.result.kind === 'nothing' ? (h.state.misses ?? 0) + 1 : 0; } });
    const s = grant();
    s.rng = { s: 1 };
    for (let i = 0; i < 20; i++) gamble(s);
    expect(s.run.abilityState.test.misses).toBeGreaterThanOrEqual(0);
    expect(JSON.parse(JSON.stringify(s.run.abilityState))).toEqual(s.run.abilityState); // plain, serializable
  });
  it('onLevelUpOffer can change the offer before it opens', () => {
    registerAbility('test', { onLevelUpOffer: (h, ctx) => { ctx.offer = ctx.offer.slice(0, 1); } });
    const s = grant();
    s.run.pendingPicks = 1;
    game.advanceFlow(s);
    expect(s.run.offer).toHaveLength(1);
    expect(rollUpgradeOffer(s)).toHaveLength(3); // the roll itself is unchanged
  });
  it('onStoke fires for both a burst and the flat Ember', () => {
    const flats = [];
    registerAbility('test', { onStoke: (h, ctx) => flats.push(ctx.flat) });
    const s = grant();
    s.run.pacts = ['sekmeth', 'garrak']; s.run.depths.garrak = 1;
    expect(stoke(s)).toEqual({ flat: 5 }); // no Ember income: flat
    expect(flats).toEqual([5]);
    s.run.tick = 1000;
    s.run.resources.ember = 0; s.run.followers.brazier = 2;
    stoke(s);
    expect(flats).toEqual([5, 0]);
  });
});

describe('Pact tab', () => {
  it('lists one line per stat with its current value, then the abilities', () => {
    sek().depths[1].abilities = [{ id: 'test', name: 'Test', text: 'does a thing' }];
    const s = withPact(3);
    const html = godPactHtml(sek(), s);
    expect(html.match(/<li class="got"><span class="muted">Shimmer hit chance/g)).toHaveLength(1);
    expect(html).toContain('<b>+20%</b>');
    expect(html).not.toContain('<b>+10%</b>');
    expect(html.indexOf('data-stats')).toBeLessThan(html.indexOf('data-abilities'));
    expect(html).toContain('<b>Test</b>');
  });
  it('shows what the next depth changes, and the baseline when depth 1 is empty', () => {
    const html = godPactHtml(sek(), withPact(1));
    expect(html).toContain('Baseline: no bonus yet.');
    expect(html).toContain('New: Shimmer hit chance <b>+10%</b>');
    const html2 = godPactHtml(sek(), withPact(2));
    expect(html2).toContain('→ +20% at depth 3');
  });
});

describe('save v11 → v12', () => {
  it('adds run.abilityState', () => {
    const out = migrate({ version: 11, state: { run: { pacts: ['sekmeth'] } } });
    expect(out.version).toBe(SAVE_VERSION);
    expect(out.state.run.abilityState).toEqual({});
  });
  it('a fresh run starts with empty ability state', () => {
    expect(createInitialState(1).run.abilityState).toEqual({});
    expect(stat(createInitialState(1), 'boneClick').value).toBe(1);
  });
});
