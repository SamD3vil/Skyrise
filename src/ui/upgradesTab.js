// @ts-check
// The Upgrades tab: an informational codex of every upgrade. Ones you have never been offered
// stay hidden ("???"); what you have taken this run shows its stack count.
import { GODS } from '../data/gods.js';
import { UPGRADES, stackLimit } from '../data/upgrades.js';
import * as game from '../core/game.js';
import { rarityIndex } from './shared.js';
import { upgradeCard } from './upgradeCard.js';

/** @param {HTMLElement} root @param {{ state: import('../core/state.js').GameState }} ref */
export function createUpgradesTab(root, ref) {
  root.innerHTML = `<section class="panel"><div class="row"><h2>Upgrades</h2><span class="hint" data-el="count"></span></div><div class="hint">Everything you have been offered, across runs. The rest stays hidden until it turns up.</div></section>
    <section class="panel"><h2>Your upgrades this run</h2><div class="upg-grid" data-el="mine"></div></section><div data-el="groups"></div>`;
  const q = (/** @type {string} */ n) => /** @type {HTMLElement} */ (root.querySelector(`[data-el="${n}"]`));
  let shownKey = '';
  /** Grade each codex card was last viewed at (a viewer, not a record), kept across re-renders. @type {Map<string, number>} */
  const viewed = new Map();

  /** @param {number} limit */
  const limitText = (limit) => (limit === Infinity ? 'Repeatable' : limit === 1 ? 'Unique' : `Up to ${limit}`);

  function render() {
    const s = ref.state;
    const seen = new Set(s.meta.seenUpgrades);
    const owned = s.run.upgrades;
    const real = UPGRADES.filter((u) => u.god !== 'unaligned');
    const key = [s.meta.seenUpgrades.length, JSON.stringify(owned), GODS.map((g) => (game.isGodUnlocked(s, g.id) ? 1 : 0)).join('')].join('|');
    if (key === shownKey) return;
    shownKey = key;
    // Your current upgrades: one entry per card and Grade ("Cinder ●○○ ×2"), highest rarity first.
    const mine = Object.entries(owned).flatMap(([id, byGrade]) => {
      const u = UPGRADES.find((x) => x.id === id);
      return u ? byGrade.map((n, i) => ({ u, n, grade: i + 1 })).filter((o) => o.n > 0) : [];
    }).sort((a, b) => rarityIndex(b.u.rarity) - rarityIndex(a.u.rarity) || a.u.name.localeCompare(b.u.name) || a.grade - b.grade);
    q('mine').replaceChildren(...(mine.length ? mine.map(({ u, n, grade }) => upgradeCard(u, { stack: `Owned ×${n}`, grade })) : [Object.assign(document.createElement('div'), { className: 'muted', textContent: 'None yet.' })]));
    q('count').textContent = `Discovered ${real.filter((u) => seen.has(u.id)).length} / ${real.length}`;
    // A god with nothing discovered yet gets no section.
    q('groups').replaceChildren(...GODS.flatMap((g) => {
      const list = real.filter((u) => u.god === g.id).sort((a, b) => rarityIndex(a.rarity) - rarityIndex(b.rarity) || a.name.localeCompare(b.name));
      const known = game.isGodUnlocked(s, g.id) || list.some((u) => seen.has(u.id));
      if (!known) return [];
      const sec = document.createElement('section');
      sec.className = 'panel';
      sec.innerHTML = `<h2 style="color:${g.accent}">${g.name}</h2><div class="upg-grid"></div>`;
      const grid = /** @type {HTMLElement} */ (sec.querySelector('.upg-grid'));
      for (const u of list) {
        if (seen.has(u.id)) {
          // Opens at the highest Grade you hold this run, else the last one you looked at, else Grade 1.
          const held = (owned[u.id] ?? []).reduce((best, n, i) => (n > 0 ? i + 1 : best), 0);
          grid.append(upgradeCard(u, { stack: limitText(stackLimit(u)), grade: held || viewed.get(u.id) || 1, onGrade: (g) => viewed.set(u.id, g) }));
        } else {
          const hidden = document.createElement('div');
          hidden.className = 'upg-hidden';
          hidden.textContent = '???';
          grid.append(hidden);
        }
      }
      return [sec];
    }));
  }
  return { render };
}
