import { defineConfig } from 'vite';

// Relative addresses, so the built game works from any folder on a web server
// (GitHub Pages serves it from /elio-letter-game/).
export default defineConfig({ base: './' });
