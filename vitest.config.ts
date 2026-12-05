import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'

// Tests cover plain logic (no DOM), so they skip the app's Vite plugins and
// only need the same `@` alias.
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
  },
})
