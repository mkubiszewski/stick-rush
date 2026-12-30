import { defineConfig } from 'vitest/config'
import { legacySim } from './tools/legacy-sim.ts'
import { legacyStory } from './tools/legacy-story.ts'
import { release } from './tools/release.ts'

export default defineConfig({
  base: './',
  plugins: [legacySim(), legacyStory(), release()],
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  test: { include: ['tests/**/*.test.ts'], testTimeout: 60_000 },
})
