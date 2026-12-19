// @ts-check
// One upgrade card, shared by the level-up choice and the Upgrades tab, so both show the same
// tier border, rarity label, name, effect text and god pill. Motion and glow are not built here:
// main.css applies them only under `.cards .card`, and the Upgrades tab never sits inside `.cards`.
import { UNALIGNED } from '../data/gods.js';
import { RARITIES } from '../data/rarities.js';
import { godIcon } from './portrait.js';
import { rarityIndex, godOf } from './shared.js';

/**
 * @param {{ id: string, name: string, text: string, rarity: string, god: string }} up
 * @param {{ stack?: string }} [opts] `stack` adds a small line under the card (the Upgrades tab's owned count or stack limit).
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
  c.innerHTML = `<div class="name">${up.name}</div><div>${up.text}</div>${opts.stack ? `<div class="stack">${opts.stack}</div>` : '<div></div>'}`
    + `<div class="foot"><span class="rarity">${rar.name}</span><div class="god"><span>${god.name}</span></div></div>`;
  if (god !== UNALIGNED) c.querySelector('.god')?.prepend(godIcon(god)); // boons have no god icon
  return c;
}
