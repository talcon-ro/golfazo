import { defineConfig } from 'vite';

// El juego se sirve desde https://<usuario>.github.io/golfazo/
// (otra carpeta: BASE=/otra/ npm run build)
export default defineConfig({
  base: process.env.BASE ?? '/golfazo/',
  build: { target: 'es2022', chunkSizeWarningLimit: 900, rolldownOptions: { output: { chunkFileNames: 'assets/j-[name]-[hash].js' } } },
  worker: { format: 'es' }
});
