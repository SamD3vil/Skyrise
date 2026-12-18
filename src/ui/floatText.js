// @ts-check

/**
 * Small text that rises and fades where the player clicked.
 * @param {MouseEvent} ev @param {string} text @param {string} [cls] extra class (color)
 */
export function floatText(ev, text, cls = '') {
  const f = document.createElement('span');
  f.className = `float ${cls}`.trim();
  f.textContent = text;
  let x = ev.clientX;
  let y = ev.clientY;
  if (!x && !y && ev.currentTarget instanceof HTMLElement) {
    // keyboard-triggered click: use the button's center
    const r = ev.currentTarget.getBoundingClientRect();
    x = r.left + r.width / 2;
    y = r.top;
  }
  f.style.left = `${x + (Math.random() - 0.5) * 24}px`; // cosmetic jitter only, not game RNG
  f.style.top = `${y - 8}px`;
  document.body.append(f);
  setTimeout(() => f.remove(), 900);
}
