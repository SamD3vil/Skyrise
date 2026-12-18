// @ts-check
// One shared floating tooltip that follows the mouse. Content is trusted game data.

/** @type {HTMLDivElement | null} */
let tip = null;

function getTip() {
  if (!tip) {
    tip = document.createElement('div');
    tip.className = 'tooltip';
    document.body.append(tip);
  }
  return tip;
}

/** @param {MouseEvent} e */
function place(e) {
  const t = getTip();
  const x = Math.min(e.clientX + 16, window.innerWidth - t.offsetWidth - 8);
  const y = Math.min(e.clientY + 16, window.innerHeight - t.offsetHeight - 8);
  t.style.left = `${Math.max(8, x)}px`;
  t.style.top = `${Math.max(8, y)}px`;
}

/** Show `getHtml()` while hovering `el`. Evaluated on each hover, so it can show live values. @param {HTMLElement} el @param {() => string} getHtml */
export function attachTooltip(el, getHtml) {
  el.addEventListener('mouseenter', (e) => {
    const t = getTip();
    t.innerHTML = getHtml();
    t.style.display = 'block';
    place(e);
  });
  el.addEventListener('mousemove', place);
  el.addEventListener('mouseleave', hideTooltip);
}

export function hideTooltip() {
  if (tip) tip.style.display = 'none';
}
