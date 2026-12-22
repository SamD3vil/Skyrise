// @ts-check
import './styles/main.css';
import { createInitialState } from './core/state.js';
import { loadFromStorage, saveToStorage, SAVE_KEY } from './core/save.js';
import { startLoop } from './core/loop.js';
import * as game from './core/game.js';
import { createApp } from './ui/app.js';
import { createDebugPanel } from './ui/debug.js';

/** @type {{ state: import('./core/state.js').GameState }} */
const ref = { state: load() };
const runtime = { speed: 1 }; // debug time-speed multiplier; never saved

function load() {
  try {
    const saved = loadFromStorage();
    if (saved) return saved;
  } catch (e) {
    console.warn('Could not load save, starting fresh', e);
  }
  // Seeding from the wall clock only picks the PRNG seed; game time never uses it.
  return createInitialState(Date.now());
}

const save = () => saveToStorage(ref.state);
const root = /** @type {HTMLElement} */ (document.getElementById('app'));

const app = createApp(root, ref, {
  onSave: save,
  onDebug: () => debug?.toggle(),
  onImport: (state) => { ref.state = state; save(); },
});
// Dev builds only: outside them the panel is never created, so its ` key toggle does nothing either.
const debug = import.meta.env.DEV ? createDebugPanel(document.body, ref, runtime, {
  onReset: () => { if (confirm('Wipe the save and restart?')) { localStorage.removeItem(SAVE_KEY); ref.state = createInitialState(Date.now()); } },
}) : null;

startLoop({
  tick: () => game.tick(ref.state),
  render: app.render,
  isPaused: () => game.isPaused(ref.state) || app.isModalOpen(),
  getSpeed: () => runtime.speed,
});

setInterval(save, 10_000); // autosave (real time is fine here; it isn't game time)
window.addEventListener('beforeunload', save);
