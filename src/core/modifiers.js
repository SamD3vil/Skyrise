// @ts-check
// Modifier pipeline: stat = (base + all adds) × (all multipliers). A ×N card scales the base and every add.
// Modifiers come from pacts, upgrades and meta upgrades; each carries its source
// so tooltips can explain a number.

/**
 * @typedef {{ type: 'pact' | 'upgrade' | 'rite' | 'meta', id: string, name: string }} ModifierSource
 * @typedef {{ stat: string, kind: 'mult' | 'add', value: number, source: ModifierSource }} Modifier
 * @typedef {{ stat: string, base: number, multiplier: number, bonus: number, value: number, breakdown: Modifier[] }} StatResult
 */

/**
 * @param {number} base
 * @param {Modifier[]} modifiers all active modifiers (other stats are ignored)
 * @param {string} stat
 * @returns {StatResult}
 */
export function computeStat(base, modifiers, stat) {
  let multiplier = 1;
  let bonus = 0;
  const breakdown = [];
  for (const m of modifiers) {
    if (m.stat !== stat) continue;
    if (m.kind === 'mult') multiplier *= m.value;
    else bonus += m.value;
    breakdown.push(m);
  }
  return { stat, base, multiplier, bonus, value: (base + bonus) * multiplier, breakdown };
}

/** Human-readable tooltip lines for a stat result. @param {StatResult} r @param {(n: number) => string} [fmt] */
export function describeStat(r, fmt = (n) => String(round(n))) {
  const lines = [`Base ${fmt(r.base)}`];
  for (const m of r.breakdown) {
    lines.push(`${m.kind === 'mult' ? '×' + round(m.value) : (m.value >= 0 ? '+' : '') + fmt(m.value)}  ${m.source.name}`);
  }
  return lines.join('\n');
}

/** @param {number} n */
function round(n) {
  return Math.round(n * 1000) / 1000;
}
