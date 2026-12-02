import { defineConfig } from 'vite';
// The church hall slice lives at /hall/. The site root serves the recovered 0.4.1 build (legacy/0.4.1).
export default defineConfig({ base: '/hall/', build: { target: 'es2022', outDir: 'dist/hall', emptyOutDir: true } });
