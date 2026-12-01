import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';

// BASE_PATH is set by the GitHub Pages workflow (e.g. "/typing-tempo/").
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [preact()],
  test: {
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
  },
});
