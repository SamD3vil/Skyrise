import { describe, it, expect } from 'vitest';
import { UPGRADES } from '../src/data/upgrades.js';
import { STATS } from '../src/data/stats.js';
import { RARITIES } from '../src/data/rarities.js';

const sig = (u) => u.mods.map((m) => `${m.stat}:${m.kind}`).sort().join('+');
const gods = ['sekmeth', 'vyzemir', 'garrak', 'aoqaa'];

describe('upgrade content rules', () => {
  it('ids are unique and every mod targets a real stat', () => {
    expect(new Set(UPGRADES.map((u) => u.id)).size).toBe(UPGRADES.length);
    for (const u of UPGRADES) {
      expect(RARITIES.some((r) => r.id === u.rarity)).toBe(true);
      expect(u.mods.length).toBeGreaterThan(0);
      for (const m of u.mods) expect(STATS[m.stat], `${u.id}: ${m.stat}`).toBeDefined();
    }
  });
  it('inside one god no two cards share the same stat/kind set, so none is just a bigger copy', () => {
    for (const god of gods) {
      const sigs = UPGRADES.filter((u) => u.god === god).map(sig);
      expect(sigs.filter((s, i) => sigs.indexOf(s) !== i), god).toEqual([]);
    }
  });
  it('every god has a full ladder: 5+ Mortal, 4+ Enlightened, 3+ Mythic, 2+ Godly, 1+ Cataclysmic', () => {
    const need = { mortal: 5, enlightened: 4, mythic: 3, godly: 2, cataclysmic: 1 };
    for (const god of gods) {
      for (const [rarity, n] of Object.entries(need)) {
        expect(UPGRADES.filter((u) => u.god === god && u.rarity === rarity).length, `${god} ${rarity}`).toBeGreaterThanOrEqual(n);
      }
    }
  });
});
