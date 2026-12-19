// @ts-check
// One god's detail view, used by the Gods tab:
// portrait, labels, flavor, and a vertical timeline of rank bonuses and Devotion milestones.
// Deepening is offered only for a god you have a pact with this run.
import { MILESTONES } from '../data/devotion.js';
import { MAX_PACT_RANK, DEEPEN_COSTS, RANK_REQUIREMENTS } from '../data/pacts.js';
import { UPGRADES } from '../data/upgrades.js';
import { RARITIES } from '../data/rarities.js';
import * as game from '../core/game.js';
import { fmt, pips, resLabel, resName, setHtml, rarityIndex } from './shared.js';
import { iconHtml } from './icons.js';

/** @typedef {{ state: import('../core/state.js').GameState }} Ref */

/**
 * Vertical timeline: rank 1, then each rank's milestones leading up to that rank.
 * @param {import('../data/gods.js').GodDef} g @param {import('../core/state.js').GameState} s
 */
function timelineHtml(g, s) {
  const st = game.deepenStatus(s, g.id);
  const earned = s.meta.devotion[g.id] ?? [];
  /** @type {{ cls: string, html: string, done: boolean }[]} */ const items = [];
  for (let rank = 1; rank <= MAX_PACT_RANK; rank++) {
    if (rank > 1) {
      for (const id of RANK_REQUIREMENTS[rank] ?? []) {
        const m = /** @type {NonNullable<typeof MILESTONES[number]>} */ (MILESTONES.find((x) => x.id === id));
        const done = earned.includes(id);
        const pr = m.progress?.({ s, godId: g.id });
        items.push({ cls: `ms ${done ? 'done' : 'todo'}`, done, html: `<span class="ms-name">${done ? '✓' : '○'} ${m.name}</span> <span class="muted">${m.text}${pr && !done ? ` (${pr.have}/${pr.need})` : ''}</span>` });
      }
    }
    const owned = rank <= st.rank;
    const isNext = st.rank >= 1 && rank === st.nextRank && st.rank < MAX_PACT_RANK; // only for a pacted god
    const cost = rank === 1 ? 'free' : `${DEEPEN_COSTS[/** @type {2 | 3} */ (rank)]} ${resLabel(g.favoredResource)}`;
    const deepen = isNext ? '<div class="deepen"><button data-deepen></button><div class="hint" data-have></div><div class="why" data-why></div></div>' : '';
    items.push({ cls: `rank ${owned ? 'done' : 'todo'}${isNext ? ' next' : ''}`, done: owned, html: `<div class="rank-head"><b>Rank ${rank}</b><em>${cost}</em></div><div>${g.ranks[rank - 1].text}</div>${deepen}` });
  }
  return `<ol class="timeline">${items.map((it, i) => `<li class="${it.cls}${it.done && items[i + 1]?.done ? ' link' : ''}"><span class="dot"></span><div class="tl-body">${it.html}</div></li>`).join('')}</ol>`;
}

/** Complexity as a number of filled segments, for the meter. */
const COMPLEXITY_LEVEL = /** @type {Record<string, number>} */ ({ Low: 1, Moderate: 2, High: 3 });

/** Upgrades taken this run for one god, as [upgrade id, count] pairs. @param {import('../core/state.js').GameState} s @param {string} godId */
export function takenUpgrades(s, godId) {
  return Object.entries(s.run.upgrades).filter(([uid]) => UPGRADES.find((u) => u.id === uid)?.god === godId);
}

/** General: description, playstyle, complexity rating (with a visual), and the upgrades taken this run. The portrait and name live beside the sub-tabs. @param {import('../data/gods.js').GodDef} g @param {import('../core/state.js').GameState} s */
export function godGeneralHtml(g, s) {
  const level = COMPLEXITY_LEVEL[g.complexity] ?? 1;
  const rank = game.pactRank(s, g.id);
  const taken = takenUpgrades(s, g.id);
  const list = taken.length
    ? taken.map(([uid, n]) => { const u = /** @type {NonNullable<typeof UPGRADES[number]>} */ (UPGRADES.find((x) => x.id === uid)); return `<li style="color:${RARITIES[rarityIndex(u.rarity)].color}">${u.name}${n > 1 ? ' ×' + n : ''}</li>`; }).join('')
    : '<li class="muted">None yet</li>';
  return `<div class="general"><div class="general-info">
      <div class="muted">${g.domain} · ${g.species}</div>
      <div class="flavor">${g.flavor}</div>
      <div class="facts">
        <div><span class="muted">Complexity</span> <span class="meter" title="${g.complexity}">${[1, 2, 3].map((n) => `<i class="${n <= level ? 'on' : ''}"></i>`).join('')}</span> ${g.complexity}</div>
        <div><span class="muted">Playstyle</span> ${g.qualifiers.map((q) => `<span class="chip">${q}</span>`).join(' ')}</div>
        <div><span class="muted">Favored resource</span> ${iconHtml(g.favoredResource, resName(g.favoredResource))} ${resName(g.favoredResource)}</div>
        <div><span class="muted">This run</span> ${rank ? `Pact rank ${rank} of ${MAX_PACT_RANK}` : 'No pact'}</div>
      </div></div>
    <div class="taken"><h3>Upgrades taken this run</h3><ul class="plain small">${list}</ul></div></div>`;
}

/** Pact: the rank timeline (bonuses, the milestones that unlock each rank, Deepen). @param {import('../data/gods.js').GodDef} g @param {import('../core/state.js').GameState} s */
export function godPactHtml(g, s) {
  return `<h3>Pact ranks</h3>${timelineHtml(g, s)}`;
}

/** Devotion: ranks are not built yet; the milestones that exist are listed. @param {import('../data/gods.js').GodDef} g @param {import('../core/state.js').GameState} s */
export function godDevotionHtml(g, s) {
  const earned = s.meta.devotion[g.id] ?? [];
  const rows = MILESTONES.map((m) => {
    const done = earned.includes(m.id);
    const pr = m.progress?.({ s, godId: g.id });
    return `<li class="${done ? 'got' : 'muted'}">${done ? '✓' : '○'} <b>${m.name}</b> ${m.text}${pr && !done ? ` (${pr.have}/${pr.need})` : ''}</li>`;
  }).join('');
  return `<h3>Devotion</h3><p class="muted">Devotion ranks are not implemented yet. For now, the milestones below are what unlock deeper pact ranks.</p><h3>Milestones</h3><ul class="plain">${rows}</ul>`;
}

/** Hook the Deepen button inside `container`, if it has one. @param {HTMLElement} container @param {import('../data/gods.js').GodDef} g @param {Ref} ref */
export function wireDeepen(container, g, ref) {
  const dp = /** @type {HTMLElement | null} */ (container.querySelector('[data-deepen]'));
  if (dp) dp.onclick = () => game.deepenPact(ref.state, g.id);
}

/** Changes whenever the detail needs rebuilding. @param {import('../core/state.js').GameState} s @param {string} godId */
export function godDetailKey(s, godId) {
  return [godId, game.pactRank(s, godId), (s.meta.devotion[godId] ?? []).join('+'), s.meta.godRuns[godId] ?? 0, takenUpgrades(s, godId).join('+')].join(':');
}

/** Live parts: Deepen cost, resources on hand, why it is disabled. @param {HTMLElement} container @param {import('../data/gods.js').GodDef} g @param {Ref} ref */
export function updateGodDetail(container, g, ref) {
  const d = /** @type {HTMLButtonElement | null} */ (container.querySelector('[data-deepen]'));
  if (!d) return;
  const st = game.deepenStatus(ref.state, g.id);
  setHtml(d, `Deepen to rank ${st.nextRank} · ${st.cost} ${resLabel(g.favoredResource)}`);
  d.disabled = !st.canDeepen;
  setHtml(/** @type {HTMLElement} */ (container.querySelector('[data-have]')), `You have ${fmt(st.have)} ${resLabel(g.favoredResource)}`);
  /** @type {HTMLElement} */ (container.querySelector('[data-why]')).textContent = st.reasons.join(' · ');
}
