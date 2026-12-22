// @ts-check
// One god's detail view, used by the Gods tab:
// General (labels, flavor), Pact (depth bonuses + Deepen with its requirements checklist) and
// Devotion (the Devotion Rank ladder). Deepening is offered only for a god you have a pact with this run.
import { godTitle } from '../data/gods.js';
import { MILESTONES } from '../data/devotion.js';
import { MAX_PACT_DEPTH } from '../data/pacts.js';
import { MAX_DEVOTION_RANK } from '../data/devotion.js';
import { UPGRADES } from '../data/upgrades.js';
import { RARITIES } from '../data/rarities.js';
import * as game from '../core/game.js';
import { fmt, resName, setHtml, rarityIndex } from './shared.js';
import { iconHtml } from './icons.js';

/** @typedef {{ state: import('../core/state.js').GameState }} Ref */

/** Checklist lines for the next depth's requirements: a tick or cross each. @param {ReturnType<typeof game.deepenStatus>} st */
const checklistHtml = (st) => st.requirements.map((r) => `<li class="${r.ok ? 'ok' : 'no'}">${r.ok ? '✓' : '✗'} ${r.label}${r.type === 'resource' ? ` <span class="muted">(have ${fmt(r.have)})</span>` : r.type === 'level' ? ` <span class="muted">(now ${r.have})</span>` : r.type === 'devotion' ? ` <span class="muted">(now ${r.have})</span>` : ''}</li>`).join('');

/** Complexity as a number of filled segments, for the meter. */
const COMPLEXITY_LEVEL = /** @type {Record<string, number>} */ ({ Low: 1, Moderate: 2, High: 3 });

/** Complexity meter and its label, e.g. three segments with "High". Shared by the Gods tab and the god choice cards. @param {import('../data/gods.js').GodDef} g */
export function complexityHtml(g) {
  const level = COMPLEXITY_LEVEL[g.complexity] ?? 1;
  return `<span class="meter" title="${g.complexity}">${[1, 2, 3].map((n) => `<i class="${n <= level ? 'on' : ''}"></i>`).join('')}</span> ${g.complexity}`;
}

/** Playstyle qualifiers as pills. @param {import('../data/gods.js').GodDef} g */
export function playstyleHtml(g) {
  return g.qualifiers.map((q) => `<span class="chip">${q}</span>`).join(' ');
}

/** Favored resource with its icon. @param {import('../data/gods.js').GodDef} g */
export function favoredHtml(g) {
  return `${iconHtml(g.favoredResource, resName(g.favoredResource))} ${resName(g.favoredResource)}`;
}

/** Upgrades taken this run for one god, as [upgrade id, copies per Grade] pairs. @param {import('../core/state.js').GameState} s @param {string} godId */
export function takenUpgrades(s, godId) {
  return Object.entries(s.run.upgrades).filter(([uid]) => UPGRADES.find((u) => u.id === uid)?.god === godId);
}

/** General: description, playstyle, complexity rating (with a visual), and the upgrades taken this run. The portrait and name live beside the sub-tabs. @param {import('../data/gods.js').GodDef} g @param {import('../core/state.js').GameState} s */
export function godGeneralHtml(g, s) {
  const depth = game.pactDepth(s, g.id);
  const taken = takenUpgrades(s, g.id);
  const list = taken.length
    ? taken.map(([uid, n]) => { const u = /** @type {NonNullable<typeof UPGRADES[number]>} */ (UPGRADES.find((x) => x.id === uid)); return `<li style="color:${RARITIES[rarityIndex(u.rarity)].color}">${u.name}${n.map((c, i) => (c ? ` ${'●'.repeat(i + 1)}${'○'.repeat(2 - i)}${c > 1 ? ' ×' + c : ''}` : '')).join(',')}</li>`; }).join('')
    : '<li class="muted">None yet</li>';
  return `<div class="general"><div class="general-info">
      <div class="muted">${g.species}</div>
      <div class="flavor">${g.flavor}</div>
      <div class="facts">
        <div><span class="muted">Domain</span> ${godTitle(g)}</div>
        <div><span class="muted">Favored resource</span> ${favoredHtml(g)}</div>
        <div><span class="muted">Playstyle</span> ${playstyleHtml(g)}</div>
        <div><span class="muted">Complexity</span> ${complexityHtml(g)}</div>
        <div><span class="muted">This run</span> ${depth ? `Pact depth ${depth} of ${MAX_PACT_DEPTH}` : 'No pact'} · Devotion Rank ${game.devotionRank(s, g.id)} of ${MAX_DEVOTION_RANK}</div>
      </div></div>
    <div class="taken"><h3>Upgrades taken this run</h3><ul class="plain small">${list}</ul></div></div>`;
}

/**
 * Pact: one row per depth, showing only what that depth adds (reached depths lit, the rest dimmed), so
 * nothing repeats and no arrows point ahead. Deepening sits below in its own card: the next depth's
 * requirements checklist and one button.
 * @param {import('../data/gods.js').GodDef} g @param {import('../core/state.js').GameState} s
 */
export function godPactHtml(g, s) {
  const st = game.deepenStatus(s, g.id);
  const rows = Array.from({ length: MAX_PACT_DEPTH }, (_, i) => {
    const d = i + 1;
    const sheet = game.depthSheetAt(g, d);
    const before = d > 1 ? game.depthSheetAt(g, d - 1) : null;
    const lines = [
      // An upgrade of a stat from an earlier depth shows the change ("x1.5 → x2"), not a second bonus.
      ...sheet.stats.filter((l) => l.depth === d).map((l) => {
        const prev = before?.stats.find((p) => p.stat === l.stat && p.kind === l.kind);
        const change = prev && prev.text !== l.text ? `<span class="muted">${prev.text} →</span> ` : '';
        return `<li><span class="muted">${l.name}</span> ${change}<b>${l.text}</b></li>`;
      }),
      ...sheet.abilities.filter((a) => a.depth === d).map((a) => `<li><b>${a.name}</b> <span class="muted">${a.text}</span>${before?.abilities.some((b) => b.id === a.id) ? ' <span class="muted">(improved)</span>' : ''}</li>`),
    ];
    const state = d <= st.depth ? 'reached' : 'locked';
    const body = lines.length ? lines.join('') : `<li class="muted">${d === 1 ? 'Baseline: no bonus yet.' : 'No new bonus.'}</li>`;
    return `<li class="depth-row ${state}"><div class="depth-head"><b>Depth ${d}</b></div><ul class="plain depth-bonuses">${body}</ul></li>`;
  });
  const deepen = st.depth >= 1 && st.depth < MAX_PACT_DEPTH
    ? '<div class="deepen-card"><div class="deepen-head" data-next></div><ul class="plain checklist" data-reqs></ul><button data-deepen></button></div>'
    : `<p class="muted">${st.depth === 0 ? 'No pact with this god this run.' : 'Deepest pact reached.'}</p>`;
  // Everything active right now, merged as the game applies it (a stat upgraded at a later depth shows its final value once).
  const cur = game.depthSheetAt(g, st.depth);
  const curRows = [
    ...cur.stats.map((l) => `<li><span class="muted">${l.name}</span> <b>${l.text}</b></li>`),
    ...cur.abilities.map((a) => `<li><b>${a.name}</b> <span class="muted">${a.text}</span></li>`),
  ];
  const current = `<div class="current-bonuses"><div class="depth-head"><b>Current bonuses</b></div>${curRows.length ? `<ul class="plain depth-bonuses">${curRows.join('')}</ul>` : '<p class="muted">None yet.</p>'}</div>`;
  return `${current}<ul class="plain depth-ladder">${rows.join('')}</ul>${deepen}`;
}

/** Devotion: the rank ladder from 1 to 10; each rank shows the milestone that unlocks it. @param {import('../data/gods.js').GodDef} g @param {import('../core/state.js').GameState} s */
export function godDevotionHtml(g, s) {
  const earned = s.meta.devotion[g.id] ?? [];
  const rank = game.devotionRank(s, g.id);
  const rows = Array.from({ length: MAX_DEVOTION_RANK }, (_, i) => {
    const n = i + 1;
    const ms = MILESTONES.filter((m) => m.rank === n);
    const body = ms.length
      ? ms.map((m) => {
          const done = earned.includes(m.id);
          const pr = m.progress?.({ s, godId: g.id });
          return `<div class="ms-item ${done ? 'done' : ''}"><div class="ms-name">${done ? '✓' : '○'} ${m.name}</div><div class="ms-text">${m.text}${pr && !done ? ` (${pr.have}/${pr.need})` : ''}</div></div>`;
        }).join('')
      : '<span class="muted">Milestone not designed yet</span>';
    return `<li class="rank ${n <= rank ? 'done' : 'todo'}${n === rank ? ' next' : ''}"><span class="dot"></span><div class="tl-body"><div class="rank-head"><b>Rank ${n}</b></div>${body}</div></li>`;
  }).join('');
  return `<h3>Devotion Rank ${rank} of ${MAX_DEVOTION_RANK}</h3><p class="muted">Each rank is earned by a milestone. Higher ranks let you deepen the pact further.</p><ol class="timeline">${rows}</ol>`;
}

/** Hook the Deepen button inside `container`, if it has one. @param {HTMLElement} container @param {import('../data/gods.js').GodDef} g @param {Ref} ref */
export function wireDeepen(container, g, ref) {
  const dp = /** @type {HTMLElement | null} */ (container.querySelector('[data-deepen]'));
  if (dp) dp.onclick = () => game.deepenPact(ref.state, g.id);
}

/** Changes whenever the detail needs rebuilding. @param {import('../core/state.js').GameState} s @param {string} godId */
export function godDetailKey(s, godId) {
  return [godId, game.pactDepth(s, godId), game.devotionRank(s, godId), (s.meta.devotion[godId] ?? []).join('+'), s.meta.godRuns[godId] ?? 0, takenUpgrades(s, godId).join('+')].join(':');
}

/** Live parts: the requirements checklist and the Deepen button. @param {HTMLElement} container @param {import('../data/gods.js').GodDef} g @param {Ref} ref */
export function updateGodDetail(container, g, ref) {
  const d = /** @type {HTMLButtonElement | null} */ (container.querySelector('[data-deepen]'));
  if (!d) return;
  const st = game.deepenStatus(ref.state, g.id);
  setHtml(/** @type {HTMLElement} */ (container.querySelector('[data-next]')), `Requirements for depth ${st.nextDepth}`);
  setHtml(/** @type {HTMLElement} */ (container.querySelector('[data-reqs]')), checklistHtml(st));
  setHtml(d, `Deepen to depth ${st.nextDepth}`);
  d.disabled = !st.canDeepen;
}
