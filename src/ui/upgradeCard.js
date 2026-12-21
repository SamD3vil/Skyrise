// @ts-check
// One upgrade card, shared by the level-up choice and the Upgrades tab, so both show the same
// tier border, rarity label, name, effect text and god pill. Motion and glow are not built here:
// main.css applies them only under `.cards .card`, and the Upgrades tab never sits inside `.cards`.
import { UNALIGNED } from '../data/gods.js';
import { RARITIES } from '../data/rarities.js';
import { godIcon } from './portrait.js';
import { rarityIndex, godOf } from './shared.js';
import { upgradeText } from '../core/grades.js';
import { MAX_PACT_DEPTH } from '../data/pacts.js';

/**
 * Grade pips: the same circles as Pact Depth (shape, not color, carries the Grade). Filled up to `grade`.
 * @param {number} grade @param {boolean} [clickable] buttons instead of plain circles
 */
function gradePips(grade, clickable = false) {
  const tag = clickable ? 'button type="button"' : 'i';
  const close = clickable ? 'button' : 'i';
  return Array.from({ length: MAX_PACT_DEPTH }, (_, i) => `<${tag} class="${i < grade ? 'on' : ''}" ${clickable ? `data-grade="${i + 1}" aria-label="Grade ${i + 1}" aria-pressed="${i + 1 === grade}" title="Grade ${i + 1}"` : ''}></${close}>`).join('');
}

/**
 * @param {{ id: string, name: string, rarity: string, god: string, mods: import('../data/upgrades.js').UpgradeMod[], note?: string }} up
 * @param {{ stack?: string, grade?: number, onGrade?: (grade: number) => void }} [opts] `stack` adds a small line under the card (the Upgrades tab's owned count or stack limit).
 *   `grade` shows the card at that Grade with pips (god cards only; Unaligned boons have none). With `onGrade` the pips are clickable and switch the shown numbers.
 * @returns {HTMLDivElement}
 */
export function upgradeCard(up, opts = {}) {
  const rar = RARITIES[rarityIndex(up.rarity)];
  const god = godOf(up.god);
  const c = document.createElement('div');
  c.className = `card upgrade ${rar.id}`;
  c.style.setProperty('--rarity', rar.color);
  c.style.setProperty('--god', god.accent);
  c.style.borderStyle = rar.border; // a distinct border per tier, not color alone
  const hasGrade = god !== UNALIGNED && opts.grade !== undefined;
  let grade = opts.grade ?? 1;
  c.innerHTML = `<div class="name">${up.name}${hasGrade ? `<span class="grade-pips" aria-label="Grade">${gradePips(grade, !!opts.onGrade)}</span>` : ''}</div><div class="effect">${upgradeText(up, grade)}</div>${opts.stack ? `<div class="stack">${opts.stack}</div>` : '<div></div>'}`
    + `<div class="foot"><span class="rarity">${rar.name}</span><div class="god"><span>${god.name}</span></div></div>`;
  if (hasGrade && opts.onGrade) {
    const effect = /** @type {HTMLElement} */ (c.querySelector('.effect'));
    const box = /** @type {HTMLElement} */ (c.querySelector('.grade-pips'));
    box.addEventListener('click', (ev) => {
      const b = /** @type {HTMLElement | null} */ ((/** @type {HTMLElement} */ (ev.target)).closest('[data-grade]'));
      if (!b) return;
      ev.stopPropagation();
      grade = Number(b.dataset.grade);
      effect.textContent = upgradeText(up, grade);
      box.innerHTML = gradePips(grade, true);
      opts.onGrade?.(grade);
    });
  }
  if (god !== UNALIGNED) c.querySelector('.god')?.prepend(godIcon(god)); // boons have no god icon
  return c;
}
