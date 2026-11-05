import * as dotenv from 'dotenv';
import * as path from 'path';

// Load .env variables into process.env.
// This call is a safety net for environments where playwright.config.ts did not run first
// (e.g., when importing Config from standalone scripts or non-Playwright entry points).
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

/**
 * Immutable, strongly-typed framework configuration.
 * All environment variables are accessed exclusively through this object.
 *
 * Rules:
 * - NEVER call `process.env.XYZ` directly outside this file.
 * - Add new environment variables here with sensible defaults.
 * - The `as const` assertion makes every property readonly at the TypeScript level.
 */
export const Config = {
  /** Active environment name (local | staging | demo | production) */
  env: process.env.ENV ?? 'local',

  /** Base URL for UI browser tests (strips trailing slash) */
  baseUrl: (process.env.BASE_URL ?? 'https://doctor-demo.runasp.net').replace(/\/+$/, ''),

  /** Base URL for API (REST) tests (strips trailing slash) */
  apiBaseUrl: (process.env.API_BASE_URL ?? 'https://api-doctor-demo.runasp.net').replace(/\/+$/, ''),

  /** API key injected into X-Api-Key header on every request */
  apiKey: process.env.API_KEY ?? '',

  /** Timeout values in milliseconds */
  timeout: {
    default: parseInt(process.env.DEFAULT_TIMEOUT ?? '30000'),
    action: parseInt(process.env.ACTION_TIMEOUT ?? '15000'),
    navigation: parseInt(process.env.NAVIGATION_TIMEOUT ?? '60000'),
  },

  /** Maximum retries for flaky assertions or transient failures */
  maxRetries: parseInt(process.env.MAX_RETRIES ?? '2'),

  /** Browser configuration for UI tests */
  browser: {
    name: (process.env.BROWSER ?? 'chromium') as 'chromium' | 'firefox' | 'webkit',
    headless: process.env.HEADLESS !== 'false',
  },

  /** Credentials for pre-provisioned test accounts */
  credentials: {
    admin: {
      username: process.env.ADMIN_USERNAME ?? '',
      password: process.env.ADMIN_PASSWORD ?? '',
    },
  },
} as const;
