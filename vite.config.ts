import { defineConfig } from 'vite';

// El juego se sirve desde https://<usuario>.github.io/golpe-maestro-3d/
// (otra carpeta: BASE=/otra/ npm run build)
export default defineConfig({
  base: process.env.BASE ?? '/golpe-maestro-3d/',
  build: { target: 'es2022', chunkSizeWarningLimit: 900, rolldownOptions: { output: { chunkFileNames: 'assets/j-[name]-[hash].js' } } },
  worker: { format: 'es' }
});
