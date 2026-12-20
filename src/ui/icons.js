// @ts-check
// Resource icons. Loads public/art/resources/<id>.webp when it exists; otherwise the
// span shows its placeholder (the resource's initial on its color, see main.css).
// If the image fails to load, the <img> removes itself and the letter shows through.

// import.meta.env.BASE_URL carries the Vite base path (e.g. '/Skyrise/' on GitHub Pages).
const BASE = `${import.meta.env.BASE_URL}art/resources`;

/** @param {string} id resource id, or 'souls' @param {string} [label] */
export function iconHtml(id, label = id) {
  return `<span class="res-icon" data-res="${id}" aria-hidden="true">${label[0].toUpperCase()}<img src="${BASE}/${id}.webp" alt="" onerror="this.remove()"></span>`;
}
