// @ts-check
// The hub (GAME_CONCEPT §4, "Hub and Souls tree screen"): shown between runs, after the run summary.
// It holds the Souls balance, the Souls tree, the god list and the "Begin next run" button.
// 🔮 Hub conversations (talking to the gods) come after v1; the god list is where they would hang.
import { SOUL_NODES } from '../data/souls.js';
import { GODS } from '../data/gods.js';
import * as game from '../core/game.js';
import { soulUnlockedGods } from '../core/souls.js';
import { portrait } from './portrait.js';
import { attachTooltip } from './tooltip.js';

/** Tree grid cell size and node size (px). The lines are drawn between node centers. */
const CELL_W = 280;
const CELL_H = 160;
const NODE_W = 190;
const NODE_H = 120;

/**
 * @param {HTMLElement} root the overlay element
 * @param {{ state: import('../core/state.js').GameState }} ref
 * @param {{ onBegin: () => void }} hooks
 */
export function createHub(root, ref, hooks) {
  root.innerHTML = `<div class="overlay-inner hub">
    <h2>The Hub</h2>
    <div class="hub-souls"><span class="muted">Souls</span> <b data-el="balance"></b></div>
    <section class="dialog-box"><h3>Souls tree</h3><div class="soul-tree" data-el="tree"></div></section>
    <section class="dialog-box"><h3>The gods</h3><div class="hub-gods" data-el="gods"></div></section>
    <button data-el="begin">Begin next run</button>
  </div>`;
  const q = (/** @type {string} */ n) => /** @type {HTMLElement} */ (root.querySelector(`[data-el="${n}"]`));
  q('begin').onclick = hooks.onBegin;

  /** @type {Record<string, HTMLButtonElement>} */ let nodeEls = {};
  let treeKey = '';
  let godsKey = '';

  function buildTree() {
    nodeEls = {};
    const cols = Math.max(...SOUL_NODES.map((n) => n.pos.col)) + 1;
    const rows = Math.max(...SOUL_NODES.map((n) => n.pos.row)) + 1;
    const w = (cols - 1) * CELL_W + NODE_W;
    const h = (rows - 1) * CELL_H + NODE_H;
    const center = (/** @type {import('../data/souls.js').SoulNode} */ n) => [n.pos.col * CELL_W + NODE_W / 2, n.pos.row * CELL_H + NODE_H / 2];
    const lines = SOUL_NODES.flatMap((n) => n.requires.map((r) => {
      const from = SOUL_NODES.find((x) => x.id === r);
      if (!from) return '';
      // Draw edge to edge, so no part of a line ever runs behind a node.
      const [cx1, cy1] = center(from);
      const [cx2, cy2] = center(n);
      const dx = cx2 - cx1;
      const dy = cy2 - cy1;
      const t = Math.min(NODE_W / 2 / Math.abs(dx), NODE_H / 2 / Math.abs(dy));
      const [x1, y1, x2, y2] = [cx1 + dx * t, cy1 + dy * t, cx2 - dx * t, cy2 - dy * t];
      return `<line data-from="${r}" data-to="${n.id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    })).join('');
    const tree = q('tree');
    tree.style.width = `${w}px`;
    tree.style.height = `${h}px`;
    tree.innerHTML = `<svg width="${w}" height="${h}">${lines}</svg>`;
    for (const n of SOUL_NODES) {
      const b = document.createElement('button');
      b.className = 'soul-node';
      b.style.cssText = `left:${n.pos.col * CELL_W}px;top:${n.pos.row * CELL_H}px;width:${NODE_W}px;height:${NODE_H}px`;
      b.innerHTML = `<span class="sn-name">${n.name}</span><span class="sn-text">${n.text}</span><span class="sn-cost"></span>`;
      b.onclick = () => { game.buySoulNode(ref.state, n.id); };
      attachTooltip(b, () => `<div class="tip-title">${n.name}</div><div>${n.text}</div>${n.requires.length ? `<div class="muted">Requires: ${n.requires.map((r) => SOUL_NODES.find((x) => x.id === r)?.name ?? r).join(', ')}</div>` : ''}`);
      nodeEls[n.id] = b;
      tree.append(b);
    }
  }

  /** Called every frame while the hub is open; cheap, rebuilds only when the content changes. */
  function render() {
    const s = ref.state;
    q('balance').textContent = String(s.meta.souls);
    if (!treeKey) { treeKey = 'built'; buildTree(); }
    for (const n of SOUL_NODES) {
      const b = nodeEls[n.id];
      const st = game.soulNodeState(s, n.id);
      const afford = s.meta.souls >= n.cost;
      b.classList.toggle('bought', st === 'bought');
      b.classList.toggle('available', st === 'available' && afford);
      b.classList.toggle('short', st === 'available' && !afford);
      b.classList.toggle('locked', st === 'locked');
      b.disabled = st !== 'available' || !afford;
      /** @type {HTMLElement} */ (b.querySelector('.sn-cost')).textContent = st === 'bought' ? 'Bought' : `${n.cost} Soul${n.cost === 1 ? '' : 's'}`;
    }
    for (const line of root.querySelectorAll('svg line')) {
      const l = /** @type {SVGLineElement} */ (line);
      l.classList.toggle('on', game.soulNodeState(s, /** @type {string} */ (l.dataset.from)) === 'bought');
    }
    // God list: what the next run can offer (Sekmeth always, the rest through The Pantheon).
    const open = new Set(['sekmeth', ...soulUnlockedGods(s)]);
    const key = GODS.map((g) => `${open.has(g.id) ? 1 : 0}${(s.meta.devotion[g.id] ?? []).length ? game.devotionRank(s, g.id) : 0}`).join('|');
    if (key !== godsKey) {
      godsKey = key;
      q('gods').replaceChildren(...GODS.map((g) => {
        const isOpen = open.has(g.id);
        const tile = document.createElement('div');
        tile.className = `god-tile static${isOpen ? '' : ' locked'}`;
        tile.style.setProperty('--god', g.accent);
        tile.append(portrait(g, `big${isOpen ? '' : ' silhouette'}`));
        tile.insertAdjacentHTML('beforeend', `<span class="tile-name">${isOpen ? g.name : '???'}</span>${isOpen ? `<span class="tile-pact">${(s.meta.devotion[g.id] ?? []).length ? `Devotion rank ${game.devotionRank(s, g.id)}` : ''}</span>` : ''}`);
        return tile;
      }));
    }
  }
  return { render };
}
