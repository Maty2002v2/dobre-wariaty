import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  workers: 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:5173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'mobile-chromium',
      testIgnore: [
        '**/design-system.spec.ts',
        '**/portal.spec.ts',
        '**/home.spec.ts',
        '**/community.spec.ts',
        '**/community-refinement.spec.ts',
        '**/challenge-path.spec.ts',
      ],
      use: { ...devices['Pixel 5'], viewport: { width: 390, height: 844 } },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://127.0.0.1:5173/api/v1/health',
    reuseExistingServer: false,
    timeout: 60000,
  },
});
