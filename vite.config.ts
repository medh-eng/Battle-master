import { defineConfig } from 'vite';
import pkg from './package.json';

// Served from https://medh-eng.github.io/Battle-master/ — relative base also works for the Android wrapper.
export default defineConfig({
  base: './',
  // the version shown in Settings (package.json; the Android build adds its own build number)
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 1200 },
  test: { include: ['tests/**/*.test.ts'] }
});
