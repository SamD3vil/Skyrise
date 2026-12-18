// @ts-check
import { RESOURCES } from '../data/resources.js';
import { gain, durationTicks, debugOffer } from '../core/game.js';
import { RARITIES } from '../data/rarities.js';
import { GODS } from '../data/gods.js';
import { MILESTONES } from '../data/devotion.js';

const SPEEDS = [1, 2, 5, 10, 50];

/**
 * Debug panel: time-speed multiplier, grant resources, skip to the end of the timer.
 * Toggle with the ` key or the Debug button.
 * @param {HTMLElement} root @param {{ state: import('../core/state.js').GameState }} ref
 * @param {{ speed: number }} runtime @param {{ onReset: () => void }} hooks
 */
export function createDebugPanel(root, ref, runtime, hooks) {
  const el = document.createElement('div');
  el.className = 'debug';
  el.innerHTML = `<strong>Debug</strong>
    <div class="muted">Speed</div><div class="btns" data-speeds></div>
    <div class="muted">Grant +100</div><div class="btns" data-grants></div>
    <div class="muted">Upgrade pick</div><div class="btns" data-offers></div>
    <div class="btns"><button data-act="congregation">Unlock Congregation</button><button data-act="devotion">Max Devotion (all gods)</button><button data-act="nodevotion">Clear Devotion</button></div>
    <div class="btns"><button data-act="skip">Skip to end of timer</button><button data-act="reset">Wipe save</button></div>`;
  root.append(el);

  const speeds = /** @type {HTMLElement} */ (el.querySelector('[data-speeds]'));
  for (const s of SPEEDS) {
    const b = document.createElement('button');
    b.textContent = `${s}×`;
    b.onclick = () => {
      runtime.speed = s;
      for (const o of speeds.children) o.classList.toggle('on', o === b);
    };
    if (s === runtime.speed) b.classList.add('on');
    speeds.append(b);
  }
  const grants = /** @type {HTMLElement} */ (el.querySelector('[data-grants]'));
  for (const r of RESOURCES) {
    const b = document.createElement('button');
    b.textContent = r.name;
    b.onclick = () => gain(ref.state, r.id, 100);
    grants.append(b);
  }
  const offers = /** @type {HTMLElement} */ (el.querySelector('[data-offers]'));
  for (const r of [...RARITIES, { id: 'all', name: 'All', color: '#d8d3cc' }]) {
    const b = document.createElement('button');
    b.textContent = r.name;
    b.style.color = r.color;
    b.title = r.id === 'all' ? 'One card of each rarity' : `Offer ${r.name} cards`;
    b.onclick = () => debugOffer(ref.state, r.id);
    offers.append(b);
  }
  const act = (/** @type {string} */ n) => /** @type {HTMLElement} */ (el.querySelector(`[data-act="${n}"]`));
  act('skip').onclick = () => {
    const s = ref.state;
    if (s.run.ended) return;
    s.run.offer = s.run.pactOffer = s.run.dialogue = s.run.manage = null; // an open screen must not block the skip
    s.run.tick = durationTicks(s) - 1; // the next tick ends the run
  };
  act('congregation').onclick = () => { ref.state.run.congregation = true; };
  act('devotion').onclick = () => { for (const g of GODS) ref.state.meta.devotion[g.id] = MILESTONES.map((m) => m.id); };
  act('nodevotion').onclick = () => { ref.state.meta.devotion = {}; };
  act('reset').onclick = hooks.onReset;

  const toggle = () => el.classList.toggle('open');
  document.addEventListener('keydown', (e) => {
    if (e.key === '`') toggle();
  });
  return { toggle };
}
