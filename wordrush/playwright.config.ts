import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.WORDRUSH_E2E_BASE_URL;
if (!baseURL) throw new Error('Set WORDRUSH_E2E_BASE_URL to the dedicated WordRush E2E environment URL.');
if (baseURL.includes('scribble-word-game-ketan-soni.vercel.app') || baseURL.includes('scribble-word-game.vercel.app')) {
  throw new Error('E2E tests must not target the production WordRush site. Use a dedicated staging deployment.');
}
if (process.env.SUPABASE_URL?.includes('nrerykjxhiamsisekfys')) {
  throw new Error('E2E tests must not target the production WordRush Supabase project. Use a dedicated staging project.');
}

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  timeout: 240_000,
  expect: { timeout: 15_000 },
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000
  },
  projects: [
    { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'] } }
  ]
});
