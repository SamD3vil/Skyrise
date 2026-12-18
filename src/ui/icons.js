// @ts-check
// Resource icons. PLACEHOLDER: a small colored square with the initial.
// When art exists, render an <img> from /art/resources/<id>.webp here (colors are in main.css).

/** @param {string} id resource id, or 'souls' @param {string} [label] */
export function iconHtml(id, label = id) {
  return `<span class="res-icon" data-res="${id}" aria-hidden="true">${label[0].toUpperCase()}</span>`;
}
