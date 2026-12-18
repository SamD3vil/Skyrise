// @ts-check
// God art loader. Files: public/art/gods/<id>/portrait-<expression>.webp and icon.webp.
// Fallback chain: webp -> svg -> (missing expression: neutral) -> text.

// import.meta.env.BASE_URL carries the Vite base path (e.g. '/Skyrise/' on GitHub Pages).
const BASE = `${import.meta.env.BASE_URL}art/gods`;

/**
 * Candidate URLs for a portrait, best first. A missing expression falls back to neutral.
 * @param {string} godId @param {string} [expression]
 */
export function portraitCandidates(godId, expression = 'neutral') {
  const exprs = expression === 'neutral' ? ['neutral'] : [expression, 'neutral'];
  return exprs.flatMap((e) => ['webp', 'svg'].map((ext) => `${BASE}/${godId}/portrait-${e}.${ext}`));
}

/** @param {string} godId */
export function iconCandidates(godId) {
  return ['webp', 'svg'].map((ext) => `${BASE}/${godId}/icon.${ext}`);
}

/**
 * Point `img` at the first URL that loads. @param {HTMLImageElement} img @param {string[]} urls @param {() => void} onFail
 */
function loadFirst(img, urls, onFail) {
  let i = 0;
  img.onerror = () => {
    if (++i < urls.length) img.src = urls[i];
    else onFail();
  };
  img.src = urls[0];
}

/**
 * God portrait. Shows the image when one loads; otherwise a text placeholder
 * (the god's initial on its accent color). The image is decorative (alt="").
 * @param {import('../data/gods.js').GodDef} god @param {string} [cls] @param {string} [expression]
 */
export function portrait(god, cls = '', expression = 'neutral') {
  const el = document.createElement('div');
  el.className = `portrait ${cls}`.trim();
  el.style.setProperty('--god', god.accent);
  const img = document.createElement('img');
  img.alt = '';
  // Start in the art style (no frame) so a reloading image never flashes the placeholder frame;
  // only when every candidate fails do we switch to the text placeholder.
  el.classList.add('has-art');
  const text = () => { img.remove(); el.classList.remove('has-art'); el.textContent = god.name[0]; };
  loadFirst(img, portraitCandidates(god.id, expression), text);
  el.append(img);
  return el;
}

/** Small god icon for tags; renders nothing if no icon file exists. @param {import('../data/gods.js').GodDef} god */
export function godIcon(god) {
  const img = document.createElement('img');
  img.alt = '';
  img.className = 'god-icon';
  loadFirst(img, iconCandidates(god.id), () => img.remove());
  return img;
}
