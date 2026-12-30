import { defineConfig } from 'vitest/config'
import { legacySim } from './tools/legacy-sim.ts'

export default defineConfig({
  base: './',
  plugins: [legacySim()],
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  test: { include: ['tests/**/*.test.ts'], testTimeout: 60_000 },
})
