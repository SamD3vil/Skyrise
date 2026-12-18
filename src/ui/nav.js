// @ts-check
// Left-side navigation. To add a tab, add an entry here and a panel in app.js.
// Tabs are UI-only state: switching never touches the game state and never pauses game time.

/**
 * @typedef {{ id: string, label: string, visible?: (s: import('../core/state.js').GameState) => boolean }} TabDef
 */

/** @type {TabDef[]} */
export const TABS = [
  { id: 'resources', label: 'Resources' },
  { id: 'congregation', label: 'Congregation', visible: (s) => s.run.congregation }, // revealed by Sekmeth's intro in run 1
  // Run 1 only: hidden until level 2. Later runs always show it.
  { id: 'upgrades', label: 'Upgrades', visible: (s) => s.run.number > 1 || s.run.level >= 2 },
  // Run 1 only: hidden until Sekmeth's intro starts (introDone is set when it opens). Later runs always show it.
  { id: 'gods', label: 'Gods', visible: (s) => s.run.number > 1 || s.run.introDone },
];

/** Tabs the player can see right now. @param {import('../core/state.js').GameState} s */
export function visibleTabs(s) {
  return TABS.filter((t) => !t.visible || t.visible(s));
}

/** The tab to show: the chosen one if it is visible, else the first. @param {import('../core/state.js').GameState} s @param {string} wanted */
export function currentTab(s, wanted) {
  const tabs = visibleTabs(s);
  return (tabs.find((t) => t.id === wanted) ?? tabs[0]).id;
}
