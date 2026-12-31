// @ts-check
import { GODS, godTitle } from '../data/gods.js';
import { RESOURCES } from '../data/resources.js';
import { UPGRADES, stackLimit } from '../data/upgrades.js';
import { STATS } from '../data/stats.js';
import { DIALOGUES } from '../data/dialogue.js';
import { MILESTONES } from '../data/devotion.js';
import { describeStat } from '../core/modifiers.js';
import { xpToNext } from '../core/xp.js';
import { TICK_RATE } from '../core/constants.js';
import * as game from '../core/game.js';
import { exportString, importString } from '../core/save.js';
import { portrait } from './portrait.js';
import { upgradeCard } from './upgradeCard.js';
import { createInputGuard, screenKey } from './guard.js';
import { attachTooltip, hideTooltip } from './tooltip.js';
import { floatText } from './floatText.js';
import { soulProjection } from '../core/souls.js';
import { iconHtml } from './icons.js';
import { fmt, pct, num, clock, rarityIndex, pips, resName, resLabel, godOf } from './shared.js';
import { visibleTabs, currentTab } from './nav.js';
import { createCongregationTab } from './congregationTab.js';
import { createGodsTab } from './godsTab.js';
import { createUpgradesTab } from './upgradesTab.js';
import { createHub } from './hub.js';
import { complexityHtml, favoredHtml, roleHtml } from './godDetail.js';

/** How long the pick flourish plays before the choice is applied (ms). */
const PICK_FLOURISH_MS = 380;

/**
 * Build the DOM once; `render()` only updates text/widths from the state.
 * Overlays are rebuilt only when their content key changes.
 * @param {HTMLElement} root @param {{ state: import('../core/state.js').GameState }} ref
 * @param {{ onSave: () => void, onDebug: () => void, onImport: (s: any) => void }} hooks
 */
export function createApp(root, ref, hooks) {
  root.innerHTML = `
  <div class="game">
    <div class="topbar" data-el="topbar">
      <header>
        <h1>SKYRISE</h1>
        <div class="toolbar">
          <span class="muted" data-el="meta"></span>
          <button data-act="save">Save</button><button data-act="data">Export / Import</button>
          ${import.meta.env.DEV ? '<button data-act="debug">Debug</button>' : ''}<button data-act="end">End run early</button>
        </div>
      </header>
      <div class="strip panel" data-el="strip">
        <b class="lvl">Level <span data-el="level"></span></b>
        <div class="bar"><i data-el="xpbar"></i></div>
        <span class="hint" data-el="xptext"></span>
        <span class="hint" data-el="xpgain"></span>
      </div>
    </div>
    <div class="shell"><nav class="nav" data-el="nav"></nav><div class="content">
    <div class="layout" data-tab="resources">
      <main class="panel play">
        <div class="actions" data-el="resources"></div>
      </main>
    </div>
    <div class="tab" data-tab="congregation" data-el="tabcong"></div>
    <div class="tab" data-tab="upgrades" data-el="tabupg"></div>
    <div class="tab" data-tab="gods" data-el="tabgods"></div>
    </div>
    <aside class="resbar panel"><h2>Resources</h2><div class="strip-res" data-el="stripres"></div>
      <hr class="res-sep" data-el="soulssep">
      <div class="strip-item souls-item" data-el="soulsbox"><span class="who">${iconHtml('souls', 'Souls')}<span class="lbl">Souls</span></span><b data-el="souls"></b><span class="rate" data-el="soulsplus"></span><span class="next" data-el="soulsnext"></span></div>
      <div class="strip-item souls-item" data-el="capbox"><span class="who">${iconHtml('capacity', 'Pacts')}<span class="lbl">Pacts</span></span><b data-el="cap"></b></div>
    </aside>
    </div>
  </div>
  <div class="pact-slots" data-el="slots"></div>
  <div class="doom"><span class="label">Doom</span><div class="track"><div class="fill" data-el="doomfill"></div></div><span class="time" data-el="doomtime"></span></div>

  <div class="overlay vn" data-el="vn">
    <div class="vn-stage" data-el="vnstage"></div>
    <div class="vn-box"><div class="vn-name" data-el="vnname"></div><div class="vn-text" data-el="vntext"></div><div class="vn-next">click to continue ▸</div></div>
  </div>
  <div class="overlay" data-el="pact"><div class="overlay-inner"><h2 data-el="pacttitle"></h2><div class="cards" data-el="pactcards"></div><button data-act="declinepact" data-el="declinepact">Decline</button></div></div>
  <div class="overlay glimpse" data-el="glimpse"><div class="overlay-inner"><h2>Glimpse the Future: take a boon now</h2><div class="muted">The boon you take leaves the next level-up's offer.</div><div class="cards" data-el="glimpsecards"></div><button class="secondary" data-act="keepglimpse" data-el="keepglimpse">Keep for the level-up</button></div></div>
  <div class="overlay" data-el="offer"><div class="overlay-inner"><h2>Level up: choose a boon</h2><div class="cards" data-el="cards"></div><button data-act="reroll" data-el="reroll" hidden></button></div></div>
  <div class="overlay" data-el="confirm"><div class="overlay-inner dialog-box"><h2>End this run?</h2><p data-el="confirmtext"></p><div class="row"><button data-act="cancelend">Keep playing</button><button data-act="confirmend">End run</button></div></div></div>
  <div class="overlay" data-el="over"><div class="overlay-inner dialog-box"><h2>The sky falls</h2><p data-el="overtext"></p><div class="muted" data-el="overdevotion"></div><button data-act="tohub">Continue</button></div></div>
  <div class="overlay hub-overlay" data-el="hub"></div>
  <div class="overlay" data-el="data"><div class="overlay-inner dialog-box"><h2>Save data</h2>
    <textarea data-el="datatext" spellcheck="false"></textarea><div class="msg" data-el="datamsg"></div>
    <div class="row"><button data-act="doexport">Export current game</button><button data-act="doimport">Import from text</button><button data-act="closedata">Close</button></div></div></div>`;

  let activeTab = 'resources';
  // A tab pulses when it newly appears during this session (the Congregation intro reveals it, Upgrades
  // opens at level 2, Gods at the intro), not on every reload or in later runs. A wipe or an import swaps
  // in a new state object: the tabs it already shows count as known (no pulse), and a wipe starts from
  // Resources alone, so its tabs pulse when they appear.
  const everVisible = new Set(visibleTabs(ref.state).map((t) => t.id));
  let everState = ref.state;
  const pulsing = new Set();
  /** @type {Record<string, HTMLButtonElement>} */ let navButtons = {};

  function renderNav() {
    const s = ref.state;
    if (s !== everState) {
      everState = s;
      everVisible.clear();
      for (const t of visibleTabs(s)) everVisible.add(t.id);
      pulsing.clear();
    }
    const tabs = visibleTabs(s);
    const cur = currentTab(s, activeTab);
    for (const t of tabs) if (!everVisible.has(t.id)) { everVisible.add(t.id); pulsing.add(t.id); }
    rebuild('nav', tabs.map((t) => t.id).join(','), () => {
      navButtons = {};
      el('nav').replaceChildren(...tabs.map((t) => {
        const b = document.createElement('button');
        b.textContent = t.label;
        b.onclick = () => { activeTab = t.id; pulsing.delete(t.id); }; // UI only: never touches game state or pauses time
        navButtons[t.id] = b;
        return b;
      }));
    });
    for (const [id, b] of Object.entries(navButtons)) {
      b.classList.toggle('active', id === cur);
      b.classList.toggle('new', pulsing.has(id));
    }
    for (const panel of root.querySelectorAll('[data-tab]')) /** @type {HTMLElement} */ (panel).style.display = /** @type {HTMLElement} */ (panel).dataset.tab === cur ? '' : 'none';
    if (cur === 'congregation') congregationTab.render();
    if (cur === 'upgrades') upgradesTab.render();
    if (cur === 'gods') godsTab.render();
  }

  let seenMilestones = ref.state.run.newMilestones.length;
  const guard = createInputGuard();
  /** Sync with the state first, so a click landing before the next frame can't hit a screen that just opened. */
  const inputReady = () => { guard.sync(screenKey(ref.state.run)); return guard.ready(); };

  /** @param {string} n */ const el = (n) => /** @type {HTMLElement} */ (root.querySelector(`[data-el="${n}"]`));
  /** @param {string} n */ const btn = (n) => /** @type {HTMLElement} */ (root.querySelector(`[data-act="${n}"]`));
  const congregationTab = createCongregationTab(el('tabcong'), ref);
  const godsTab = createGodsTab(el('tabgods'), ref);
  const upgradesTab = createUpgradesTab(el('tabupg'), ref);
  // Keep the sticky side panels just below the sticky top bar, whatever its height.
  new ResizeObserver(() => root.style.setProperty('--topbar-h', `${el('topbar').offsetHeight}px`)).observe(el('topbar'));

  // Gathering blocks (created once). Each shows its resource's own stats.
  /** @type {Record<string, HTMLElement>} */ const amounts = {};
  /** @type {Record<string, HTMLButtonElement>} */ const actions = {};
  const xpOf = (/** @type {string} */ id) => /** @type {any} */ (RESOURCES.find((r) => r.id === id)).xp;
  /** Tooltip body listing a stat's base and each modifier source. @param {keyof typeof STATS} k @param {(n: number) => string} f */
  const statTip = (k, f) => () => `<div class="tip-title">${STATS[k].name}</div><div style="white-space:pre-line">${describeStat(game.stat(ref.state, k), f)}</div>`;

  /** @type {Record<string, HTMLElement>} */ const rateEls = {};
  /** The same numbers above the action buttons on the Resources tab. @type {Record<string, HTMLElement>} */ const blockAmounts = {};
  /** @type {Record<string, HTMLElement>} */ const blockRates = {};
  /** The always-visible resource strip: every resource unlocked this run, with count and per-second rate. */
  function renderStrip() {
    const run = ref.state.run;
    const ids = RESOURCES.filter((r) => game.resourceAvailable(ref.state, r.id)).map((r) => r.id);
    rebuild('strip', ids.join(','), () => {
      for (const k of Object.keys(amounts)) delete amounts[k];
      for (const k of Object.keys(rateEls)) delete rateEls[k];
      el('stripres').replaceChildren(...ids.map((id) => {
        const item = document.createElement('div');
        item.className = 'strip-item';
        item.innerHTML = `<span class="who">${iconHtml(id, resName(id))}<span class="lbl">${resName(id)}</span></span><b data-amt></b><span class="rate" data-rate></span>`;
        amounts[id] = /** @type {HTMLElement} */ (item.querySelector('[data-amt]'));
        rateEls[id] = /** @type {HTMLElement} */ (item.querySelector('[data-rate]'));
        attachTooltip(item, () => {
          const r = game.ratesPerSecond(ref.state);
          return id === 'bone'
            ? `<div class="tip-title">Bone per second</div><div>Diggers: +${num(r.boneMade)}</div><div>Auto-gamblers: −${num(r.boneUsed)}</div>`
            : id === 'shimmers'
              ? '<div class="tip-title">Shimmers per second</div><div>From Auto-gamblers, at the current odds, while they have Bone to spend.</div>'
              : id === 'ember'
                ? `<div class="tip-title">Ember per second</div><div>Passive and Braziers: ${num(r.ember / (game.stokeActive(ref.state) ? game.stat(ref.state, 'stokeMult').value : 1))}</div>${game.stokeActive(ref.state) ? `<div>Stoked: ×${num(game.stat(ref.state, 'stokeMult').value)}</div>` : ''}`
                : id === 'whispers'
                  ? '<div class="tip-title">Whispers per second</div><div>On average, from Listeners catching Whispers for you. Catching them by hand adds more.</div>'
                  : `<div class="tip-title">${resName(id)}</div>`;
        });
        return item;
      }));
    });
  }

  /** @param {string} id @param {string} label @param {string} extra */
  function block(id, label, extra) {
    const r = /** @type {NonNullable<typeof RESOURCES[number]>} */ (RESOURCES.find((x) => x.id === id));
    const box = document.createElement('div');
    box.className = 'action';
    box.innerHTML = `<div class="muted">${iconHtml(id, r.name)} ${r.name}</div><div class="big"><span data-bamt></span> <small class="rate" data-brate></small></div><button></button>${extra}<div class="hint">Each ${r.name.replace(/s$/, "")} gives ${r.xp} XP</div>`;
    const b = /** @type {HTMLButtonElement} */ (box.querySelector('button'));
    b.textContent = label;
    el('resources').append(box);
    actions[id] = b;
    blockAmounts[id] = /** @type {HTMLElement} */ (box.querySelector('[data-bamt]'));
    blockRates[id] = /** @type {HTMLElement} */ (box.querySelector('[data-brate]'));
    return { box, b };
  }

  attachTooltip(el('capbox'), () => `<div class="tip-title">Pact Capacity</div><div>The total Pact Depth you hold this run. A new god uses 1, and each deepening uses 1.</div>`);
  attachTooltip(el('soulsbox'), () => `<div class="tip-title">Souls</div><div>The number in brackets is what you would earn if the run ended now: one Soul per 5 minutes of run time.</div>`);

  const boneBlock = block('bone', 'Dig for Bone', '<div class="statline"><span>Per click</span><b data-bonestat></b></div><div class="statline" data-hoardrow style="display:none"><span>Hoard</span><b data-hoardstat></b></div>');
  const boneStat = /** @type {HTMLElement} */ (boneBlock.box.querySelector('[data-bonestat]'));
  const hoardRow = /** @type {HTMLElement} */ (boneBlock.box.querySelector('[data-hoardrow]'));
  const hoardStat = /** @type {HTMLElement} */ (boneBlock.box.querySelector('[data-hoardstat]'));
  attachTooltip(hoardRow, () => {
    const h = game.hoardBonus(ref.state);
    return h ? `<div class="tip-title">Hoard</div><div>Vyzemir: +${Math.round(h.step * 100)}% Bone per click for every ${h.per} Bone you hold, up to +${Math.round(h.cap * 100)}%. Spending Bone lowers it.</div>` : '';
  });
  attachTooltip(/** @type {HTMLElement} */ (boneStat.parentElement), statTip('boneClick', num));
  boneBlock.b.onclick = (ev) => {
    const n = game.clickBone(ref.state);
    if (n) floatText(ev, `+${fmt(n)}`);
  };

  const OUTCOMES = [
    { k: 'nothing', cls: 'miss', label: 'Miss', result: 'Bone lost' },
    { k: 'hit', cls: 'hit', label: 'Hit', result: '+1 Shimmer' },
    { k: 'crit', cls: 'crit', label: 'Crit', result: '' },
  ];
  const shimBlock = block('shimmers', 'Gamble 1 Bone', `
    <div class="oddsbar">${OUTCOMES.map((o) => `<i class="${o.cls}" data-bar="${o.k}"></i>`).join('')}<i class="super" data-bar="super" hidden></i></div>
    <ul class="odds">${OUTCOMES.map((o) => `<li class="${o.cls}" data-row="${o.k}"><span class="sw"></span><span class="lbl">${o.label}</span><b data-p></b><em data-r>${o.result}</em></li>`).join('')}<li class="super" data-row="super" hidden><span class="sw"></span><span class="lbl">S. Crit</span><b data-p></b><em data-r></em></li></ul>
    <div class="statline"><span>Expected</span><b data-expect></b></div>`);
  const oddsRow = (/** @type {string} */ k) => /** @type {HTMLElement} */ (shimBlock.box.querySelector(`[data-row="${k}"]`));
  attachTooltip(oddsRow('hit'), statTip('shimmerHit', pct));
  // Jackpot (Sekmeth) is a separate Super Crit roll on top of the crit chance. Its row is hidden without the ability.
  const superRow = /** @type {HTMLElement} */ (shimBlock.box.querySelector('[data-row="super"]'));
  const superBar = /** @type {HTMLElement} */ (shimBlock.box.querySelector('[data-bar="super"]'));
  attachTooltip(oddsRow('crit'), () => statTip('shimmerCrit', pct)() + statTip('shimmerCritAmount', num)());
  attachTooltip(superRow, () => {
    const j = game.jackpotOdds(ref.state);
    if (!j) return '';
    const amt = game.stat(ref.state, 'shimmerCritAmount').value * j.mult;
    return `<div class="tip-title">Super Crit (Jackpot)</div><div style="white-space:pre-line">Base ${pct(j.chance)}\n+${num(amt)} Shimmers</div>`;
  });
  shimBlock.b.onclick = (ev) => {
    const res = game.gamble(ref.state);
    if (!res) return;
    floatText(ev, res.kind === 'nothing' ? '0' : `+${res.amount}`, res.kind === 'nothing' ? 'miss' : res.kind === 'crit' ? 'crit' : 'hit');
  };

  // Ember: passive, plus Stoke for a timed burst (run 2 on).
  const emberBlock = block('ember', 'Stoke', '<div class="statline"><span>Passive</span><b data-emberstat></b></div><div class="hint">Stoke burns hotter for a few seconds, then needs to cool. With no Ember income, it gives a little Ember instead.</div>');
  const emberStat = /** @type {HTMLElement} */ (emberBlock.box.querySelector('[data-emberstat]'));
  attachTooltip(/** @type {HTMLElement} */ (emberStat.parentElement), () => statTip('emberRate', num)() + statTip('stokeMult', num)() + statTip('stokeFlat', num)());
  emberBlock.b.onclick = (ev) => {
    const r = game.stoke(ref.state);
    if (r) floatText(ev, r.flat ? `+${fmt(r.flat)}` : 'Stoked!', 'hit');
  };
  // Garrak's abilities: Burn Bone (depth 1) and Overstoke (depth 2) are extra buttons, shown only while active.
  const burnBtn = document.createElement('button');
  burnBtn.className = 'secondary';
  burnBtn.onclick = (ev) => {
    const n = game.burnBone(ref.state);
    if (n) floatText(ev, `+${fmt(n)}`, 'hit');
  };
  const overBtn = document.createElement('button');
  overBtn.className = 'secondary';
  overBtn.onclick = (ev) => {
    if (game.overstoke(ref.state)) floatText(ev, 'Overstoked!', 'hit');
  };
  emberBlock.b.after(burnBtn, overBtn);

  // Whispers: one appears at a random spot now and then, and fades unless caught (run 2 on).
  const whisperBlock = block('whispers', 'Catch the Whisper', '<div class="whisper-field" data-field></div><div class="statline"><span>Per catch</span><b data-whisperstat></b></div>');
  const whisperField = /** @type {HTMLElement} */ (whisperBlock.box.querySelector('[data-field]'));
  const whisperStat = /** @type {HTMLElement} */ (whisperBlock.box.querySelector('[data-whisperstat]'));
  attachTooltip(/** @type {HTMLElement} */ (whisperStat.parentElement), () => statTip('whisperGain', num)() + statTip('whisperLifetime', num)());
  /** @type {HTMLElement | null} */ let orb = null;
  /** @type {number | null} */ let orbKey = null;
  const catchIt = (/** @type {MouseEvent} */ ev) => {
    const n = game.catchWhisper(ref.state);
    if (n) floatText(ev, `+${fmt(n)}`, 'hit');
  };
  whisperBlock.b.onclick = catchIt;
  // Aoqaa's abilities: Glimpse the Future (depth 1) and Hold the Hour (depth 3) are extra buttons, shown only while active.
  const glimpseBtn = document.createElement('button');
  glimpseBtn.className = 'secondary';
  glimpseBtn.onclick = () => { game.glimpse(ref.state); }; // pays and opens the paused screen
  const holdBtn = document.createElement('button');
  holdBtn.className = 'secondary';
  holdBtn.onclick = (ev) => { if (game.holdHour(ref.state)) floatText(ev, 'Time held', 'hit'); };
  whisperBlock.b.after(glimpseBtn, holdBtn);

  // In-game confirm for ending early. UI-only state: while open, game time is paused via isModalOpen().
  let confirmOpen = false;
  const setConfirm = (/** @type {boolean} */ open) => { confirmOpen = open; el('confirm').classList.toggle('open', open); };
  btn('end').onclick = () => {
    const run = ref.state.run;
    if (run.ended || game.isPaused(ref.state)) return;
    const n = soulProjection(run.tick, game.endTick(ref.state)).now;
    el('confirmtext').textContent = `You will earn ${n} Soul${n === 1 ? '' : 's'} (a Soul every 5 minutes).`;
    setConfirm(true);
  };
  btn('reroll').onclick = (ev) => {
    if (!inputReady()) return;
    if (game.rerollOffer(ref.state) === 'failed') floatText(ev, 'Reroll failed', 'fail'); // the overlay closes, so say why
  };
  btn('keepglimpse').onclick = () => { if (inputReady()) game.closeGlimpse(ref.state); };
  btn('declinepact').onclick =() => { if (inputReady()) game.declinePact(ref.state); };
  btn('cancelend').onclick = () => setConfirm(false);
  btn('confirmend').onclick = () => { setConfirm(false); game.endRun(ref.state); };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && confirmOpen) setConfirm(false); });
  // Run-end flow (§4): summary → hub → "Begin next run". The hub is UI state: a reload during it
  // shows the summary again, and the Souls and bought nodes are already in the saved state.
  let hubOpen = false;
  const hub = createHub(el('hub'), ref, { onBegin: () => { hubOpen = false; hideTooltip(); game.startNewRun(ref.state); } });
  btn('tohub').onclick = () => { if (inputReady()) hubOpen = true; };
  if (import.meta.env.DEV) btn('debug').onclick = hooks.onDebug; // the Debug button only exists in dev builds
  btn('save').onclick = (ev) => { hooks.onSave(); floatText(ev, 'Saved'); };
  btn('data').onclick = () => { el('datamsg').textContent = ''; el('data').classList.add('open'); };
  btn('closedata').onclick = () => el('data').classList.remove('open');
  btn('doexport').onclick = () => { /** @type {HTMLTextAreaElement} */ (el('datatext')).value = exportString(ref.state); el('datamsg').textContent = 'Copy this text somewhere safe.'; };
  btn('doimport').onclick = () => {
    try {
      hooks.onImport(importString(/** @type {HTMLTextAreaElement} */ (el('datatext')).value));
      el('data').classList.remove('open');
    } catch (e) { el('datamsg').textContent = 'Import failed: ' + /** @type {Error} */ (e).message; }
  };
  el('vn').onclick = () => { if (inputReady()) game.advanceDialogue(ref.state); };

  /**
   * Pick feedback: the chosen card pops with a rarity-colored burst, the others fade, and the
   * pick is applied when the flourish ends. Game time is paused meanwhile, and further clicks are ignored.
   * @param {string} overlay @param {HTMLElement} card @param {() => void} commit
   */
  let picking = false;
  function flourish(overlay, card, commit) {
    if (picking) return;
    picking = true;
    el(overlay).classList.add('picking');
    card.classList.add('picked');
    setTimeout(() => {
      picking = false;
      el(overlay).classList.remove('picking');
      commit();
    }, PICK_FLOURISH_MS);
  }


  /** Rebuild an overlay's children only when its key changes. @type {Record<string, string>} */
  const shown = {};
  /** @param {string} name @param {string} key @param {() => void} build */
  function rebuild(name, key, build) {
    if (shown[name] === key) return;
    shown[name] = key;
    build();
  }

  /** A pact portrait jumps to the Gods tab's Pact sub-tab with that god selected. UI only: no game state, no pause. @param {string} id */
  function openGod(id) {
    godsTab.select(id, 'pact');
    activeTab = 'gods';
    render();
  }

  /** @type {HTMLElement[]} */ let slotEls = [];
  function renderSlots() {
    const run = ref.state.run;
    const free = game.freePactCapacity(ref.state);
    rebuild('slots', `${free}|` + run.pacts.map((id) => id + run.depths[id]).join(','), () => {
      hideTooltip();
      const slots = el('slots');
      slots.replaceChildren();
      slotEls = [];
      for (let i = 0; i < run.pacts.length + free; i++) {
        const wrap = document.createElement('div');
        wrap.className = 'slot-wrap';
        const slot = document.createElement('div');
        slot.className = 'slot';
        const id = run.pacts[i];
        if (id) {
          const g = godOf(id);
          slot.append(portrait(g, 'fill'));
          slot.insertAdjacentHTML('beforeend', `<div class="slot-info"><span class="slot-name" style="color:${g.accent}">${g.name}</span>${pips(run.depths[id] ?? 1)}</div>`);
          attachTooltip(slot, () => `<div class="tip-title" style="color:${g.accent}">${g.name}</div><div class="tip-sub">Depth ${game.pactDepth(ref.state, id)}</div>`);
          // The portrait itself opens that god on the Gods tab.
          slot.classList.add('clickable');
          slot.setAttribute('role', 'button');
          slot.tabIndex = 0;
          slot.onclick = () => openGod(id);
          slot.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGod(id); } };
          slotEls.push(slot);
          wrap.append(slot);
        } else {
          slot.classList.add('empty');
          slot.textContent = '?';
          slot.title = 'Pact Available';
          wrap.append(slot);
        }
        slots.append(wrap);
      }
    });
    for (const sl of slotEls) sl.classList.toggle('inactive', game.isPaused(ref.state));
  }

  function renderDialogue() {
    const d = ref.state.run.dialogue;
    el('vn').classList.toggle('open', !!d);
    if (!d) return;
    const script = DIALOGUES[d.id];
    const god = godOf(script.speaker);
    const line = script.lines[d.line];
    const text = typeof line === 'string' ? line : line.text;
    const expression = typeof line === 'string' ? 'neutral' : (line.expression ?? 'neutral');
    rebuild('vn', `${d.id}:${expression}`, () => {
      el('vnstage').replaceChildren(portrait(god, 'huge', expression));
      el('vnname').textContent = god.name;
      el('vnname').style.color = god.accent;
    });
    el('vntext').textContent = text;
  }

  /** What taking this god opens: its favored resource with its icon. Bone is already here, so it says so. @param {import('../data/gods.js').GodDef} g */
  const broughtHtml = (g) => (RESOURCES.find((r) => r.id === g.favoredResource)?.unlockedBy === null ? `${favoredHtml(g)}` : `${favoredHtml(g)}`);

  function renderPactOffer() {
    const run = ref.state.run;
    const offer = run.pactOffer;
    el('pact').classList.toggle('open', !!offer);
    rebuild('pact', offer ? `${run.pactOffersMade}:${offer.join(',')}` : '', () => {
      el('pacttitle').textContent = 'Choose a pact';
      const decline = el('declinepact');
      decline.hidden = run.number === 1; // run 1: Sekmeth is given
      // A held god that can deepen now: the Decline button says so (deepen later, from the Gods tab).
      const deepen = offer ? game.deepenableGods(ref.state) : [];
      decline.classList.toggle('deepen-warn', deepen.length > 0);
      decline.title = deepen.length ? `Deepen available: ${deepen.map((id) => godOf(id).name).join(', ')}. Decline, then deepen from the Gods tab.` : '';
      el('pactcards').replaceChildren(...(offer ?? []).map((id) => {
        const g = godOf(id);
        const c = document.createElement('div');
        c.className = 'card god-card';
        c.append(portrait(g, 'big'));
        c.insertAdjacentHTML('beforeend', `<div class="name" style="color:${g.accent}">${g.name}</div><div class="muted">${godTitle(g)}</div><div class="hint"><span class="muted">Favored Resource</span> ${broughtHtml(g)}</div><div class="hint">${roleHtml(g)}</div><div class="hint"><span class="muted">Complexity</span> ${complexityHtml(g)}</div><div class="bonus"><span class="muted">Pact bonus</span><br>${game.depthLines(g, 1).join('<br>') || 'Baseline pact'}</div>`);
        c.onclick = () => { if (inputReady()) { c.style.setProperty('--rarity', g.accent); flourish('pact', c, () => game.pickPact(ref.state, id)); } };
        return c;
      }));
    });
  }

  function renderUpgradeOffer() {
    const offer = ref.state.run.offer;
    el('offer').classList.toggle('open', !!offer);
    const rr = game.rerollStatus(ref.state); // Sekmeth's Reroll: the fail risk is on the button
    el('reroll').hidden = !rr;
    if (rr) {
      el('reroll').textContent = `${rr.name} (${Math.round(rr.failChance * 100)}% chance to fail and lose this pick)`;
      /** @type {HTMLButtonElement} */ (el('reroll')).disabled = rr.used;
    }
    rebuild('offer', offer ? offer.map((id) => id + (ref.state.run.offerGrades?.[id] ?? 1)).join(',') : '', () => {
      el('cards').replaceChildren(...(offer ?? []).map((id) => {
        const up = /** @type {NonNullable<typeof UPGRADES[number]>} */ (UPGRADES.find((u) => u.id === id));
        const c = upgradeCard(up, { grade: ref.state.run.offerGrades?.[id] ?? 1 });
        c.style.setProperty('--power', String(rarityIndex(up.rarity))); // 0 to 4: bigger burst for rarer cards
        c.onclick = () => { if (inputReady()) flourish('offer', c, () => game.pickUpgrade(ref.state, id)); };
        return c;
      }));
    });
  }

  function render() {
    const s = ref.state;
    const run = s.run;
    el('meta').textContent = `Run ${run.number}`;
    el('level').textContent = String(run.level);
    const need = xpToNext(run.level);
    el('xpbar').style.width = `${Math.min(100, (run.xp / need) * 100)}%`;
    el('xptext').textContent = `${fmt(run.xp)} / ${fmt(need)} XP`;
    renderStrip();
    for (const id in amounts) amounts[id].textContent = fmt(run.resources[id]);
    for (const id in blockAmounts) blockAmounts[id].textContent = fmt(run.resources[id]);
    const rates = game.ratesPerSecond(s);
    for (const [id, el2] of Object.entries(rateEls)) {
      const v = /** @type {Record<string, number>} */ (rates)[id] ?? 0;
      el2.textContent = run.congregation ? `${v >= 0 ? '+' : '−'}${num(Math.abs(v))}/s` : '';
      el2.classList.toggle('neg', run.congregation && v < 0); // net loss shows red
      if (blockRates[id]) {
        blockRates[id].textContent = el2.textContent;
        blockRates[id].classList.toggle('neg', run.congregation && v < 0);
      }
    }
    const paused = game.isPaused(s);
    actions.bone.disabled = paused;
    actions.shimmers.disabled = paused || run.resources.bone < 1;
    // Shimmers, Ember and Whispers stay hidden until their god's pact is taken (Bone is always here)
    for (const id of ['shimmers', 'ember', 'whispers']) blockAmounts[id].closest('.action')?.toggleAttribute('hidden', !game.resourceAvailable(s, id));
    const lit = game.stokeActive(s);
    const cool = game.stokeCooldownLeft(s);
    actions.ember.disabled = paused || cool > 0;
    actions.ember.textContent = lit ? `Stoked! ${clock((run.stoke.until - run.tick) / TICK_RATE)}` : cool > 0 ? `Cooling ${clock(cool)}` : 'Stoke';
    emberStat.textContent = `${num(rates.ember)}/s`;
    const burn = game.burnBoneParams(s);
    burnBtn.hidden = !burn;
    if (burn) { burnBtn.disabled = paused || run.resources.bone < burn.bone; burnBtn.textContent = `Burn Bone (${burn.bone} Bone → ${burn.ember} Ember)`; }
    const over = game.overstokeCost(s);
    overBtn.hidden = over === null;
    if (over !== null) { overBtn.disabled = !game.canOverstoke(s); overBtn.textContent = `Overstoke (${over} Ember)`; }
    whisperStat.textContent = `+${num(game.stat(s, 'whisperGain').value)} Whispers`;
    const gl = game.glimpseStatus(s);
    glimpseBtn.hidden = !gl;
    if (gl) {
      glimpseBtn.disabled = !gl.canGlimpse;
      glimpseBtn.textContent = gl.locked ? 'Recharging...' : `Glimpse the Future (${gl.cost} Whispers)`;
    }
    el('glimpse').classList.toggle('open', !!gl?.open);
    rebuild('glimpse', gl?.open && gl.locked ? gl.locked.offer.map((id) => id + (gl.locked?.grades[id] ?? 1)).join(',') : '', () => {
      el('glimpsecards').replaceChildren(...(gl?.open ? gl.locked?.offer ?? [] : []).map((id) => {
        const up = /** @type {NonNullable<typeof UPGRADES[number]>} */ (UPGRADES.find((u) => u.id === id));
        const c = upgradeCard(up, { grade: gl?.locked?.grades[id] ?? 1 });
        c.style.setProperty('--power', String(rarityIndex(up.rarity)));
        c.onclick = () => { if (inputReady()) flourish('glimpse', c, () => game.takeGlimpseCard(ref.state, id)); };
        return c;
      }));
    });
    const hh = game.holdHourStatus(s);
    holdBtn.hidden = !hh;
    if (hh) {
      holdBtn.disabled = !hh.canUse;
      holdBtn.textContent = hh.frozenLeft > 0 ? `Time held ${clock(hh.frozenLeft)}` : hh.uses >= hh.max ? 'Hold the Hour (used up)' : hh.cooldownLeft > 0 ? `Hold the Hour (ready in ${clock(hh.cooldownLeft)})` : `Hold the Hour (${hh.cost} Whispers, ${hh.max - hh.uses} left)`;
    }
    const spawn = run.whisper.spawn;
    actions.whispers.disabled = paused || !spawn;
    actions.whispers.textContent = spawn ? 'Catch the Whisper!' : 'Waiting for a Whisper…';
    if (!spawn && orb) { orb.remove(); orb = null; orbKey = null; }
    if (spawn && orbKey !== spawn.until) {
      orb?.remove();
      orbKey = spawn.until;
      orb = document.createElement('button');
      orb.className = 'whisper-orb';
      orb.setAttribute('aria-label', 'Whisper');
      orb.style.left = `${spawn.x * 90 + 5}%`;
      orb.style.top = `${spawn.y * 90 + 5}%`;
      orb.style.animationDuration = `${game.stat(s, 'whisperLifetime').value}s`;
      orb.onclick = catchIt;
      whisperField.append(orb);
    }
    orb?.classList.toggle('paused', paused);

    // Resource stats, updated in place (tooltips stay attached)
    const critAmt = game.stat(s, 'shimmerCritAmount').value;
    const odds = game.displayedOdds(s); // real chances, summing to 100% (Super Crit takes its share)
    boneStat.textContent = `+${num(game.stat(s, 'boneClick').value)}`;
    const hoard = game.hoardBonus(s);
    hoardRow.style.display = hoard ? '' : 'none';
    if (hoard) hoardStat.textContent = `+${Math.round(hoard.bonus * 100)}%${hoard.bonus >= hoard.cap ? ' (max)' : ` / ${Math.round(hoard.cap * 100)}%`}`;
    for (const o of OUTCOMES) {
      const p = odds[/** @type {'nothing' | 'hit' | 'crit'} */ (o.k)];
      oddsRow(o.k).querySelector('[data-p]')?.replaceChildren(pct(p));
      /** @type {HTMLElement} */ (shimBlock.box.querySelector(`[data-bar="${o.k}"]`)).style.width = `${p * 100}%`;
    }
    oddsRow('crit').querySelector('[data-r]')?.replaceChildren(`+${num(critAmt)} Shimmers`);
    const jackpot = game.jackpotOdds(s);
    superRow.hidden = !jackpot;
    superBar.hidden = !jackpot;
    superBar.style.width = `${odds.superCrit * 100}%`;
    if (jackpot) {
      superRow.querySelector('[data-p]')?.replaceChildren(pct(jackpot.chance));
      superRow.querySelector('[data-r]')?.replaceChildren(`+${num(critAmt * jackpot.mult)} Shimmers`);
    }
    /** @type {HTMLElement} */ (shimBlock.box.querySelector('[data-expect]')).textContent = `${num(game.expectedPerGamble(odds, critAmt, game.jackpotOdds(s)?.mult ?? 0))} Shimmers per Bone`;
    el('xpgain').textContent = `XP gain ×${num(game.stat(s, 'xpGain').value)}`;

    // Soul projection (game time only, so it follows pauses and timer extensions)
    const sp = soulProjection(run.tick, game.endTick(s));
    // Souls are hidden on run 1 (the tutorial run); the divider goes with them
    const soulsHidden = run.number === 1;
    el('soulsbox').toggleAttribute('hidden', soulsHidden);
    const capTotal = game.pactCapacity(s);
    el('capbox').toggleAttribute('hidden', capTotal === 0);
    el('soulssep').toggleAttribute('hidden', soulsHidden && capTotal === 0);
    el('cap').textContent = `${game.pactCapacityUsed(s)} / ${capTotal}`;
    el('souls').textContent = String(s.meta.souls);
    el('soulsplus').textContent = `(+${sp.now})`;
    // Shown even past the run's end: the timer is run time, so it still says when the next Soul would come
    el('soulsnext').textContent = `next Soul in ${clock(sp.secondsUntilNext)}`;

    // Doom timer
    const remaining = game.remainingSeconds(s);
    el('doomfill').style.width = `${(remaining / (game.durationTicks(s) / TICK_RATE)) * 100}%`;
    el('doomtime').textContent = clock(remaining);

    // Dim screens whose input guard is still active
    guard.sync(screenKey(run));
    const locked = !guard.ready();
    for (const n of ['vn', 'pact', 'offer', 'glimpse', 'over']) el(n).classList.toggle('locked', locked);

    // "Devotion earned" notice when a milestone completes (also mid-run)
    if (run.newMilestones.length > seenMilestones) {
      for (const m of run.newMilestones.slice(seenMilestones)) floatText(/** @type {any} */ ({ clientX: window.innerWidth / 2, clientY: 120 }), `Devotion: ${godOf(m.god).name}, ${MILESTONES.find((x) => x.id === m.id)?.name}`, 'devotion');
    }
    seenMilestones = run.newMilestones.length;

    renderNav();
    renderSlots();
    renderDialogue();
    renderPactOffer();
    renderUpgradeOffer();
    if (!run.ended) hubOpen = false;
    el('over').classList.toggle('open', run.ended && !hubOpen);
    el('hub').classList.toggle('open', run.ended && hubOpen);
    if (run.ended && hubOpen) hub.render();
    el('overdevotion').textContent = run.newMilestones.map((m) => `Devotion: ${godOf(m.god).name}, ${MILESTONES.find((x) => x.id === m.id)?.name}`).join('\n');
    if (run.ended) el('overtext').textContent = `The World Ender consumes the world. You survived ${clock(run.tick / TICK_RATE)} and earned ${run.soulsEarned} Soul${run.soulsEarned === 1 ? '' : 's'}.`;
  }
  return { render, isModalOpen: () => confirmOpen };
}
