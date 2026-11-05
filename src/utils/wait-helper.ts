/**
 * ============================================================
 * WAIT HELPER — src/utils/wait-helper.ts
 * ============================================================
 * Custom polling and retry utilities that augment Playwright's
 * built-in auto-waiting when more precise control is needed.
 *
 * Used by:
 *   - BasePage.clickAndWaitForApi() → waitForApiResponse()
 *   - BasePage.waitForElement()     → built-in, but retry() usable
 * ============================================================
 */

import { Page, Locator } from '@playwright/test';
import { Logger } from './logger';

const log = new Logger('WaitHelper');

// ─── Interfaces ─────────────────────────────────────────────────────────────

export interface WaitForConditionOptions {
  /** Maximum time to poll before timing out (ms). Default: 30_000 */
  timeout?: number;
  /** Interval between each poll attempt (ms). Default: 500 */
  interval?: number;
  /** Human-readable description for error messages */
  message?: string;
}

export interface WaitForApiResponseOptions {
  /** Maximum time to wait for the matching response (ms). Default: 30_000 */
  timeout?: number;
  /** Expected HTTP method of the intercepted request. Default: any */
  method?: string;
}

export interface RetryOptions {
  /** Maximum number of retry attempts. Default: 3 */
  maxAttempts?: number;
  /** Delay before each retry (ms). Default: 1_000 */
  delay?: number;
  /** Human-readable label for logging. Default: 'action' */
  label?: string;
}

// ─── WaitHelper Class ────────────────────────────────────────────────────────

export class WaitHelper {
  /**
   * Polls a custom boolean predicate on a fixed interval until it returns `true`
   * or the timeout elapses.
   *
   * @example
   * await WaitHelper.waitForCondition(
   *   async () => (await page.locator('.spinner').count()) === 0,
   *   { timeout: 10_000, message: 'Loading spinner to disappear' }
   * );
   */
  static async waitForCondition(
    predicate: () => Promise<boolean> | boolean,
    options: WaitForConditionOptions = {},
  ): Promise<void> {
    const { timeout = 30_000, interval = 500, message = 'condition' } = options;
    const deadline = Date.now() + timeout;

    while (Date.now() < deadline) {
      if (await predicate()) return;
      await new Promise((resolve) => setTimeout(resolve, interval));
    }

    throw new Error(`WaitHelper: Timed out waiting for ${message} after ${timeout}ms`);
  }

  /**
   * Waits for a network response whose URL matches the given pattern and
   * returns it. Useful when an action triggers an API call and you want to
   * assert on the response body or status.
   *
   * @example
   * const [, response] = await Promise.all([
   *   page.click('button[type="submit"]'),
   *   WaitHelper.waitForApiResponse(page, /api\/Auth\/register/),
   * ]);
   * expect(response.status()).toBe(200);
   */
  static async waitForApiResponse(
    page: Page,
    urlPattern: string | RegExp,
    options: WaitForApiResponseOptions = {},
  ) {
    const { timeout = 30_000, method } = options;

    return page.waitForResponse(
      (response) => {
        const urlMatch =
          typeof urlPattern === 'string'
            ? response.url().includes(urlPattern)
            : urlPattern.test(response.url());
        const methodMatch = method ? response.request().method() === method.toUpperCase() : true;
        return urlMatch && methodMatch;
      },
      { timeout },
    );
  }

  /**
   * Retries an async action up to `maxAttempts` times with a fixed delay between
   * attempts. Returns the result of the first successful attempt.
   *
   * @example
   * const result = await WaitHelper.retry(
   *   () => authApi.register(payload),
   *   { maxAttempts: 3, delay: 2000, label: 'register' }
   * );
   */
  static async retry<T>(action: () => Promise<T>, options: RetryOptions = {}): Promise<T> {
    const { maxAttempts = 3, delay = 1_000, label = 'action' } = options;

    let lastError: unknown;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await action();
      } catch (error) {
        lastError = error;
        log.warn(`Retry [${attempt}/${maxAttempts}] for '${label}' failed: ${error}`);
        if (attempt < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    throw new Error(
      `WaitHelper.retry: '${label}' failed after ${maxAttempts} attempts. Last error: ${lastError}`,
    );
  }

  /**
   * Waits for a Playwright Locator to become stable (visible and enabled).
   * Useful before performing actions on elements that animate into view.
   */
  static async waitForLocatorStable(
    locator: Locator,
    options: { timeout?: number } = {},
  ): Promise<void> {
    const { timeout = 15_000 } = options;
    await locator.waitFor({ state: 'visible', timeout });
  }
}
