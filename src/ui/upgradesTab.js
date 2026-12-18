// @ts-check
// The Upgrades tab: an informational codex of every upgrade. Ones you have never been offered
// stay hidden ("???"); what you have taken this run shows its stack count.
import { GODS } from '../data/gods.js';
import { UPGRADES, stackLimit } from '../data/upgrades.js';
import { RARITIES } from '../data/rarities.js';
import * as game from '../core/game.js';
import { rarityIndex } from './shared.js';

/** @param {HTMLElement} root @param {{ state: import('../core/state.js').GameState }} ref */
export function createUpgradesTab(root, ref) {
  root.innerHTML = `<section class="panel"><div class="row"><h2>Upgrades</h2><span class="hint" data-el="count"></span></div><div class="hint">Everything you have been offered, across runs. The rest stays hidden until it turns up.</div></section>
    <section class="panel"><h2>Your upgrades this run</h2><div class="upg-grid" data-el="mine"></div></section><div data-el="groups"></div>`;
  const q = (/** @type {string} */ n) => /** @type {HTMLElement} */ (root.querySelector(`[data-el="${n}"]`));
  let shownKey = '';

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
    // Your current upgrades, highest rarity first.
    const mine = Object.entries(owned)
      .map(([id, n]) => ({ u: /** @type {NonNullable<typeof UPGRADES[number]>} */ (UPGRADES.find((x) => x.id === id)), n }))
      .filter((o) => o.u && o.n > 0)
      .sort((a, b) => rarityIndex(b.u.rarity) - rarityIndex(a.u.rarity) || a.u.name.localeCompare(b.u.name));
    q('mine').replaceChildren(...(mine.length ? mine.map(({ u, n }) => {
      const rar = RARITIES[rarityIndex(u.rarity)];
      const god = u.god === 'unaligned' ? 'Unaligned' : (GODS.find((g) => g.id === u.god)?.name ?? u.god);
      const card = document.createElement('div');
      card.className = 'upg-card mine';
      card.style.setProperty('--rarity', rar.color);
      card.innerHTML = `<div class="upg-head"><span class="upg-name">${u.name}</span><span class="upg-n">×${n}</span></div><div class="upg-rarity">${rar.name} · ${god}</div><div>${u.text}</div>`;
      return card;
    }) : [Object.assign(document.createElement('div'), { className: 'muted', textContent: 'None yet.' })]));
    q('count').textContent = `Discovered ${real.filter((u) => seen.has(u.id)).length} / ${real.length}`;
    q('groups').replaceChildren(...GODS.map((g) => {
      const list = real.filter((u) => u.god === g.id).sort((a, b) => rarityIndex(a.rarity) - rarityIndex(b.rarity) || a.name.localeCompare(b.name));
      const known = game.isGodUnlocked(s, g.id) || list.some((u) => seen.has(u.id));
      const sec = document.createElement('section');
      sec.className = 'panel';
      sec.innerHTML = `<h2 style="color:${known ? g.accent : 'var(--muted)'}">${known ? g.name : '???'}</h2><div class="upg-grid"></div>`;
      const grid = /** @type {HTMLElement} */ (sec.querySelector('.upg-grid'));
      for (const u of list) {
        const rar = RARITIES[rarityIndex(u.rarity)];
        const card = document.createElement('div');
        card.className = `upg-card${seen.has(u.id) ? '' : ' unseen'}`;
        if (seen.has(u.id)) {
          card.style.setProperty('--rarity', rar.color);
          card.innerHTML = `<div class="upg-head"><span class="upg-name">${u.name}</span></div>
            <div class="upg-rarity">${rar.name} · ${limitText(stackLimit(u))}</div><div>${u.text}</div>`;
        } else {
          card.innerHTML = '<div class="upg-head"><span class="upg-name">???</span></div>';
        }
        grid.append(card);
      }
      return sec;
    }));
  }
  return { render };
}
