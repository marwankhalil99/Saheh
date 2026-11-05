import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables before any test file is imported.
// This must happen at the top level so all subsequent imports see the env vars.
dotenv.config({ path: path.resolve(__dirname, '.env') });

export default defineConfig({
  // ─── Global Settings ──────────────────────────────────────────────────────────
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  outputDir: './test-results',

  // ─── Reporters ────────────────────────────────────────────────────────────────
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ],

  // ─── Shared Use Options (All Projects) ───────────────────────────────────────
  use: {
    // Global timeouts
    actionTimeout: parseInt(process.env.ACTION_TIMEOUT ?? '15000'),
    navigationTimeout: parseInt(process.env.NAVIGATION_TIMEOUT ?? '60000'),

    // Artifact strategy: lean on success, verbose on failure
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  // ─── Test Projects (Execution Targets) ───────────────────────────────────────
  projects: [
    {
      name: 'ui-chromium',
      testDir: './tests/ui',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env.BASE_URL ?? 'https://api-doctor-demo.runasp.net',
        headless: process.env.HEADLESS !== 'true',
      },
    },
    // {
    //   name: 'ui-firefox',
    //   testDir: './tests/ui',
    //   use: {
    //     ...devices['Desktop Firefox'],
    //     baseURL: process.env.BASE_URL ?? 'https://api-doctor-demo.runasp.net',
    //     headless: process.env.HEADLESS !== 'false',
    //   },
    // },
    // {
    //   name: 'ui-webkit',
    //   testDir: './tests/ui',
    //   use: {
    //     ...devices['Desktop Safari'],
    //     baseURL: process.env.BASE_URL ?? 'https://api-doctor-demo.runasp.net',
    //     headless: process.env.HEADLESS !== 'false',
    //   },
    // },
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: process.env.API_BASE_URL ?? 'https://api-doctor-demo.runasp.net',
      },
    },
  ],
});
