import { defineConfig, devices } from '@playwright/test';

/**
 * Browser checks (architecture-tooling A5). They run against the production build served by
 * `vite preview`, at three viewports: desktop, phone portrait and phone landscape. The bundle must
 * be the test-hook build (`vite build --mode e2e`): `npm run e2e` builds it and runs everything; CI
 * shards run `npm run build:e2e` and then `playwright test --project <name> --shard <i>/<n>`.
 */
const PORT = 4173;
const CI = !!process.env.CI;

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  // One worker per CI job: each worker runs the whole game with software WebGL, and two of them on a
  // small runner starved each other (tests that take 20-30 s locally ran past 60 s). The desktop
  // project is split into more shards instead (.github/workflows/ci.yml).
  workers: CI ? 1 : undefined,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: CI ? [['list'], ['github']] : [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } } },
    {
      name: 'phone-portrait',
      use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 },
    },
    {
      name: 'phone-landscape',
      use: { ...devices['Pixel 7 landscape'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 3 },
    },
  ],
  webServer: {
    command: `npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !CI,
    timeout: 60_000,
  },
});
