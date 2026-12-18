// @ts-check
import { defineConfig } from 'vite';

// GitHub Pages serves this project at https://samd3vil.github.io/Skyrise/, so the
// build must prefix its asset URLs with /Skyrise/. Locally (dev server, preview)
// the app stays at the root. GITHUB_ACTIONS is set automatically in Actions runs.
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/Skyrise/' : '/',
});
