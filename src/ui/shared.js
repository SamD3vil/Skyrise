// @ts-check
// Small formatting helpers shared by the UI modules.
import { GODS, UNALIGNED } from '../data/gods.js';
import { RESOURCES } from '../data/resources.js';
import { RARITIES } from '../data/rarities.js';
import { MAX_PACT_DEPTH } from '../data/pacts.js';
import { iconHtml } from './icons.js';

/** Abbreviate large numbers (1.2K), whole numbers otherwise (§2c.7). @param {number} n */
export function fmt(n) {
  if (n < 1000) return String(Math.floor(n));
  const units = ['K', 'M', 'B', 'T'];
  let i = -1;
  while (n >= 1000 && i < units.length - 1) { n /= 1000; i++; }
  return n.toFixed(1) + units[i];
}
/**
 * Set innerHTML only when it changed. Rewriting identical markup every frame replaces the child
 * elements, so a press that starts on one (a button's label or cost line) loses its click.
 * @param {HTMLElement} el @param {string} html
 */
export function setHtml(el, html) {
  if (/** @type {any} */ (el).__html !== html) {
    el.innerHTML = html;
    /** @type {any} */ (el).__html = html;
  }
}
export const pct = (/** @type {number} */ n) => `${Math.round(n * 1000) / 10}%`;
/** Up to 2 decimals, no trailing zeros. */
export const num = (/** @type {number} */ n) => String(Math.round(n * 100) / 100);
export const clock = (/** @type {number} */ sec) => `${Math.floor(Math.ceil(sec) / 60)}:${String(Math.ceil(sec) % 60).padStart(2, '0')}`;
export const rarityIndex = (/** @type {string} */ id) => RARITIES.findIndex((r) => r.id === id);
export const pips = (/** @type {number} */ depth) => `<span class="pips" title="Pact depth ${depth} of ${MAX_PACT_DEPTH}">${Array.from({ length: MAX_PACT_DEPTH }, (_, i) => `<i class="${i < depth ? 'on' : ''}"></i>`).join('')}</span>`;
export const resName = (/** @type {string} */ id) => RESOURCES.find((r) => r.id === id)?.name ?? id;
/** Icon placeholder plus name, as HTML. */
export const resLabel = (/** @type {string} */ id) => `${iconHtml(id, resName(id))} ${resName(id)}`;
export const godOf = (/** @type {string} */ id) => /** @type {import('../data/gods.js').GodDef} */ (GODS.find((g) => g.id === id) ?? UNALIGNED);
