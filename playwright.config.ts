import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir:  './tests/e2e',
  timeout:  30_000,
  retries:  process.env.CI ? 2 : 0,
  reporter: [['html', { open: 'never' }]],
  use: {
    baseURL:           process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000',
    screenshot:        'only-on-failure',
    video:             'retain-on-failure',
    trace:             'on-first-retry',
    extraHTTPHeaders:  { 'x-test-mode': 'true' },
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command:   'npm run dev',
    url:       'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout:   60_000,
  },
})
