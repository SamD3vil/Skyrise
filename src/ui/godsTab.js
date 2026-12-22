// @ts-check
// The Gods tab: a grid of god portraits (locked gods are silhouettes with "???") and, below it,
// a full-width detail panel with its own tabs: General, Pact, Devotion.
import { GODS } from '../data/gods.js';
import * as game from '../core/game.js';
import { portrait } from './portrait.js';
import { godDetailKey, godGeneralHtml, godPactHtml, godDevotionHtml, wireDeepen, updateGodDetail } from './godDetail.js';
import { hideTooltip } from './tooltip.js';

const SUBTABS = [
  { id: 'general', label: 'General' },
  { id: 'pact', label: 'Pact' },
  { id: 'devotion', label: 'Devotion' },
];

/** @param {HTMLElement} root @param {{ state: import('../core/state.js').GameState }} ref */
export function createGodsTab(root, ref) {
  root.innerHTML = `<section class="panel"><h2>The gods</h2><div class="gods-grid" data-el="grid"></div></section>
    <section class="panel god-detail" data-el="detail">
      <div class="detail-side" data-el="side"></div>
      <div class="detail-main"><div class="subtabs" data-el="subtabs"></div><div class="god-body" data-el="body"></div></div>
    </section>`;
  const q = (/** @type {string} */ n) => /** @type {HTMLElement} */ (root.querySelector(`[data-el="${n}"]`));
  let selected = 'sekmeth';
  let subtab = 'general';
  let gridKey = '';
  let bodyKey = '';
  let sideKey = '';
  /** @type {Record<string, HTMLElement>} */ let tiles = {};
  /** @type {Record<string, HTMLButtonElement>} */ const subButtons = {};
  for (const t of SUBTABS) {
    const b = document.createElement('button');
    b.textContent = t.label;
    b.onclick = () => { subtab = t.id; };
    subButtons[t.id] = b;
    q('subtabs').append(b);
  }

  function render() {
    const s = ref.state;
    const unlocked = GODS.filter((g) => game.isGodUnlocked(s, g.id)).map((g) => g.id);
    if (!unlocked.includes(selected)) selected = unlocked[0] ?? '';
    // Selecting a god must not rebuild the tiles (that reloads the portraits), only move the highlight.
    const key = `${unlocked.join(',')}|${s.run.pacts.join(',')}`;
    if (key !== gridKey) {
      gridKey = key;
      tiles = {};
      q('grid').replaceChildren(...GODS.map((g) => {
        const open = unlocked.includes(g.id);
        const tile = document.createElement('button');
        tile.className = `god-tile${open ? '' : ' locked'}`;
        tiles[g.id] = tile;
        tile.style.setProperty('--god', g.accent);
        tile.append(portrait(g, `big${open ? '' : ' silhouette'}`));
        tile.insertAdjacentHTML('beforeend', `<span class="tile-name">${open ? g.name : '???'}</span>${open && s.run.pacts.includes(g.id) ? '<span class="tile-pact">Pact</span>' : ''}`);
        tile.disabled = !open;
        tile.onclick = () => { selected = g.id; };
        return tile;
      }));
    }
    for (const [id, tile] of Object.entries(tiles)) tile.classList.toggle('selected', id === selected);
    for (const [id, b] of Object.entries(subButtons)) b.classList.toggle('active', id === subtab);
    const god = GODS.find((g) => g.id === selected);
    q('detail').style.display = god ? '' : 'none';
    if (!god) return;
    // The portrait and name stay put while you switch sub-tabs; they only change with the god.
    if (sideKey !== god.id) {
      sideKey = god.id;
      q('side').replaceChildren(portrait(god, 'xl'));
      q('side').insertAdjacentHTML('beforeend', `<div class="side-name" style="color:${god.accent}">${god.name}</div>`);
    }
    const bkey = `${godDetailKey(s, god.id)}|${subtab}`;
    if (bkey !== bodyKey) {
      bodyKey = bkey;
      hideTooltip();
      const body = q('body');
      body.innerHTML = subtab === 'general' ? godGeneralHtml(god, s) : subtab === 'pact' ? godPactHtml(god, s) : godDevotionHtml(god, s);
      wireDeepen(body, god, ref);
    }
    updateGodDetail(q('body'), god, ref);
  }
  /** Select a god from outside the tab (a pact portrait), optionally opening one of its sub-tabs. @param {string} id @param {string} [sub] */
  function select(id, sub) {
    selected = id;
    if (sub) subtab = sub;
  }
  return { render, select };
}
