import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build -- --mode single` tuottaa yhden itsenäisen HTML-tiedoston
// (fontit ja koodi upotettuna), jonka voi avata ilman palvelinta.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === 'single' ? [viteSingleFile()] : [],
  build: {
    outDir: mode === 'single' ? 'dist-single' : 'dist',
    assetsInlineLimit: mode === 'single' ? 100000000 : 0,
    chunkSizeWarningLimit: 2000,
  },
}));
