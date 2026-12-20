import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// The site deploys to GitHub Pages under this path. Keep it in sync with the
// "homepage" field in package.json.
export default defineConfig({
  base: '/animal-crossing-music/',
  build: {
    outDir: 'build',
  },
  plugins: [react()],
  server: {
    open: false,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-utils/setup.ts'],
  },
});
