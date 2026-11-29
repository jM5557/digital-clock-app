import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build` → GitHub Pages build under /digital-clock-app/.
// `vite build --mode single` → one self-contained HTML file (used for previews).
export default defineConfig(({ mode }) => ({
  base: mode === 'single' ? './' : '/digital-clock-app/',
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  build: mode === 'single' ? { outDir: 'dist-single', assetsInlineLimit: 100_000_000 } : {},
}));
