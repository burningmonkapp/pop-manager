import { defineConfig } from 'vite';
import { resolve } from 'node:path';
// Three pages: the title, the church hall (level 1) and the label (year one). The recovered 0.4.1 build is copied to /041/ after the build.
export default defineConfig({
  build: { target: 'es2022', rollupOptions: { input: { main: resolve(__dirname, 'index.html'), hall: resolve(__dirname, 'hall/index.html'), label: resolve(__dirname, 'label/index.html') } } },
});
