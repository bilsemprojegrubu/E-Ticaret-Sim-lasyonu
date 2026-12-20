import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { readFileSync, writeFileSync } from 'node:fs';

// sw.js içindeki sürüm damgasını derleme anıyla değiştirir (her yayında önbellek yenilenir).
const swSurum = () => ({
  name: 'sw-surum',
  closeBundle() {
    try { const y = 'dist/sw.js'; writeFileSync(y, readFileSync(y, 'utf8').replace('__SURUM__', new Date().toISOString())); } catch { /* test ortamı */ }
  },
});

export default defineConfig({
  base: './',
  plugins: [react(), swSurum()],
  worker: { format: 'es' },
  build: { target: 'es2022', sourcemap: false },
  test: { include: ['tests/**/*.test.ts'], environment: 'node', testTimeout: 120000 },
});
