import { defineConfig } from '@playwright/test'

const soft = { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }
export default defineConfig({
  testDir: 'tests/e2e', timeout: 150_000, workers: process.env.CI ? 2 : 3, fullyParallel: true, retries: 0, reporter: 'line',
  use: { baseURL: 'http://localhost:4173', locale: 'pl-PL', trace: 'retain-on-failure', launchOptions: soft },
  projects: [
    { name: 'desktop', use: { viewport: { width: 640, height: 360 } } },
    { name: 'phone', use: { viewport: { width: 740, height: 360 }, hasTouch: true, isMobile: true }, grep: /@phone/ },
  ],
  webServer: { command: 'npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: true },
})
