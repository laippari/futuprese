import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build -- --mode single` tuottaa yhden itsenäisen HTML-tiedoston
// (fontit ja koodi upotettuna), jonka voi avata ilman palvelinta.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === 'single' ? [viteSingleFile()] : [],
  resolve: {
    // Koko esitys käyttää WebGPU-renderöijän three.js-koostetta. Myös lisäosat, jotka tuovat
    // 'three'-paketin, ohjataan samaan koosteeseen, jotta luokkia on vain yksi kopio.
    alias: [{ find: /^three$/, replacement: 'three/webgpu' }],
  },
  build: {
    target: 'es2022',
    outDir: mode === 'single' ? 'dist-single' : 'dist',
    assetsInlineLimit: mode === 'single' ? 100000000 : 0,
    chunkSizeWarningLimit: 4000,
  },
}));
