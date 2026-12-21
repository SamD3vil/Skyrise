// @ts-check
// The Congregation tab: followers (repeatable) and rites (one-time per run).
import { FOLLOWERS, RITES } from '../data/congregation.js';
import * as game from '../core/game.js';
import { followerCount, unitCost, bulkCost, maxAffordable, riteDef } from '../core/congregation.js';
import { iconHtml } from './icons.js';
import { attachTooltip } from './tooltip.js';
import { floatText } from './floatText.js';
import { fmt, num, pct, resName } from './shared.js';
import { describeStat } from '../core/modifiers.js';
import { STATS } from '../data/stats.js';

/** @typedef {{ state: import('../core/state.js').GameState }} Ref */

/** Per-follower effect line, from live stats so pacts and upgrades show up. @param {Ref} ref @param {string} id */
function effectText(ref, id) {
  const s = ref.state;
  if (id === 'digger') {
    const each = game.stat(s, 'diggerOutput').value;
    return `+${num(each)} Bone/s each · total +${num(each * followerCount(s, id))}/s`;
  }
  if (id === 'brazier') {
    const each = game.stat(s, 'brazierOutput').value;
    return `+${num(each)} Ember/s each · total +${num(each * followerCount(s, id))}/s`;
  }
  if (id === 'listener') {
    const each = game.stat(s, 'listenerChance').value;
    return `+${pct(each)} chance to catch a Whisper each · total ${pct(game.listenerCatchChance(s))}`;
  }
  const rate = game.stat(s, 'autoGambleRate').value;
  return `1 gamble per ${num(1 / rate)} s each, 1 Bone per gamble · total ${num(rate * followerCount(s, id))}/s`;
}

/** @typedef {{ label: HTMLElement, cost: HTMLElement, have: HTMLElement, need: HTMLElement }} BuyParts */
/** @type {WeakMap<HTMLElement, BuyParts>} */
const buyParts = new WeakMap();

/**
 * Paints a buy button: its label and "have / cost" with the resource icon (dimmed when unaffordable).
 * Only text is updated after the first build. Rebuilding the HTML every tick would replace the icon
 * under the cursor, and a click on a removed element never fires.
 * @param {HTMLButtonElement} b @param {string} resource @param {string} label @param {number} have @param {number} cost
 */
function paintBuy(b, resource, label, have, cost) {
  let p = buyParts.get(b);
  if (!p || !b.contains(p.cost)) {
    b.innerHTML = `<span data-label></span><span class="cost"><span data-have></span> / <span data-need></span> ${iconHtml(resource, resName(resource))}</span>`;
    p = {
      label: /** @type {HTMLElement} */ (b.querySelector('[data-label]')),
      cost: /** @type {HTMLElement} */ (b.querySelector('.cost')),
      have: /** @type {HTMLElement} */ (b.querySelector('[data-have]')),
      need: /** @type {HTMLElement} */ (b.querySelector('[data-need]')),
    };
    buyParts.set(b, p);
  }
  p.label.textContent = label;
  p.have.textContent = fmt(have);
  p.need.textContent = fmt(cost);
  p.cost.classList.toggle('short', have < cost);
}

/** @param {HTMLElement} root @param {Ref} ref */
export function createCongregationTab(root, ref) {
  root.innerHTML = `<section class="panel"><h2>Followers</h2><div class="shop" data-el="followers"></div><div class="hint" data-el="followerhint"></div></section>
    <section class="panel"><h2>Rites</h2><div class="shop" data-el="rites"></div><div class="hint" data-el="ritehint"></div></section>`;
  const q = (/** @type {string} */ n) => /** @type {HTMLElement} */ (root.querySelector(`[data-el="${n}"]`));

  /** @type {Record<string, { row: HTMLElement, owned: HTMLElement, effect: HTMLElement, buttons: Record<string, HTMLButtonElement> }>} */
  const followerRows = {};
  /** @type {Record<string, { row: HTMLElement, button: HTMLButtonElement, req: HTMLElement }>} */
  const riteRows = {};

  // Every follower row is built once, in FOLLOWERS order, so the list never reorders. render() shows the revealed ones.
  for (const f of FOLLOWERS) {
    const row = document.createElement('div');
    row.className = 'shop-row';
    row.innerHTML = `<div class="shop-info"><div class="shop-name">${f.name} <span class="owned" data-owned></span></div><div class="muted">${f.text}</div><div class="hint" data-effect></div></div>
      <div class="buy"><button data-q="1"></button><button data-q="10"></button><button data-q="max"></button></div>`;
    const buttons = Object.fromEntries([...row.querySelectorAll('button')].map((b) => [/** @type {HTMLButtonElement} */ (b).dataset.q ?? '', /** @type {HTMLButtonElement} */ (b)]));
    for (const [qty, b] of Object.entries(buttons)) {
      b.onclick = (ev) => { if (game.buyFollower(ref.state, f.id, qty === 'max' ? 'max' : Number(qty))) floatText(ev, `+${f.name}`); };
    }
    attachTooltip(/** @type {HTMLElement} */ (row.querySelector('[data-effect]')), () => {
      const stat = /** @type {keyof typeof STATS} */ (f.stat);
      return `<div class="tip-title">${STATS[stat].name}</div><div style="white-space:pre-line">${describeStat(game.stat(ref.state, stat), STATS[stat].percent ? pct : num)}</div>`;
    });
    q('followers').append(row);
    followerRows[f.id] = { row, owned: /** @type {HTMLElement} */ (row.querySelector('[data-owned]')), effect: /** @type {HTMLElement} */ (row.querySelector('[data-effect]')), buttons };
  }

  // Every rite row is built once, in RITES order, so the list never reorders. render() shows the revealed ones.
  for (const r of RITES) {
    const row = document.createElement('div');
    row.className = 'shop-row';
    row.innerHTML = `<div class="shop-info"><div class="shop-name">${r.name}</div><div class="muted">${r.text}</div><div class="hint" data-req></div></div><div class="buy"><button></button></div>`;
    const button = /** @type {HTMLButtonElement} */ (row.querySelector('button'));
    button.onclick = (ev) => { if (game.buyRite(ref.state, r.id)) floatText(ev, r.name); };
    q('rites').append(row);
    riteRows[r.id] = { row, button, req: /** @type {HTMLElement} */ (row.querySelector('[data-req]')) };
  }

  function render() {
    const s = ref.state;
    let shown = 0;
    for (const f of FOLLOWERS) {
      const r = followerRows[f.id];
      const visible = !!(s.run.revealed[f.id] || followerCount(s, f.id) > 0);
      r.row.style.display = visible ? '' : 'none';
      if (!visible) continue;
      shown++;
      const owned = followerCount(s, f.id);
      const have = s.run.resources[f.resource];
      r.owned.textContent = `×${owned}`;
      r.effect.textContent = effectText(ref, f.id);
      const m = game.followerCostMult(s, f.id); // Haggle etc.
      const max = maxAffordable(f, owned, have, m);
      paintBuy(r.buttons['1'], f.resource, 'Buy ×1', have, bulkCost(f, owned, 1, m));
      paintBuy(r.buttons['10'], f.resource, 'Buy ×10', have, bulkCost(f, owned, 10, m));
      paintBuy(r.buttons.max, f.resource, `Max${max > 0 ? ` (${max})` : ''}`, have, bulkCost(f, owned, Math.max(1, max), m));
      r.buttons['1'].disabled = have < unitCost(f, owned, m);
      r.buttons['10'].disabled = have < bulkCost(f, owned, 10, m);
      r.buttons.max.disabled = max < 1;
    }
    let ritesShown = 0;
    for (const rite of RITES) {
      const r = riteRows[rite.id];
      const st = game.riteStatus(s, rite.id);
      const visible = !!(s.run.revealed[rite.id] || st.owned);
      r.row.style.display = visible ? '' : 'none';
      if (!visible) continue;
      ritesShown++;
      r.row.classList.toggle('owned-rite', st.owned);
      r.row.classList.toggle('locked-rite', !st.owned && !st.requirementMet);
      const req = riteDef(rite.id).requires;
      const reqText = req ? `Requires ${req.count} ${FOLLOWERS.find((f) => f.id === req.follower)?.name}s (${Math.min(req.count, followerCount(s, req.follower))}/${req.count})` : '';
      r.req.textContent = st.owned ? '' : reqText;
      if (st.owned) {
        if (r.button.textContent !== 'Owned ✓') r.button.textContent = 'Owned ✓';
      } else {
        paintBuy(r.button, rite.resource, 'Buy', s.run.resources[rite.resource], rite.cost);
      }
      r.button.disabled = !st.canBuy;
    }
    const noFollowers = shown === 0;
    q('followerhint').textContent = noFollowers ? 'Nothing yet. Gather a little more.' : 'Followers cost 15% more with each one you own. They work only while the doom timer runs.';
    q('ritehint').textContent = ritesShown === 0 ? 'Rites appear as you gather more. Each can be bought once per run.' : 'One-time per run. Everything here resets when the run ends.';
  }
  return { render };
}
