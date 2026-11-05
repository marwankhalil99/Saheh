/**
 * ============================================================
 * BASE PAGE — src/pages/base.page.ts
 * ============================================================
 * Abstract Layer Supertype for all Page Objects in the framework.
 *
 * Responsibilities:
 *   - Wraps Playwright's Page object with defensive, logged actions
 *   - Provides navigation, interaction, state-reading, and assertion methods
 *   - Injects a contextual Logger using the concrete class name
 *   - Provides advanced utilities: clickAndWaitForApi, uploadFile, dialog
 *
 * All concrete Page Objects (LoginPage, etc.) extend this class.
 * Tests NEVER call page.locator().click() directly — they call BasePage methods.
 * ============================================================
 */

import { Page, Locator, expect } from '@playwright/test';
import { Logger } from '../utils/logger';
import { WaitHelper } from '../utils/wait-helper';
import { Config } from '../config';

export abstract class BasePage {
  protected readonly page: Page;
  protected readonly log: Logger;
  protected readonly wait: typeof WaitHelper;

  constructor(page: Page) {
    this.page = page;
    this.log = new Logger(this.constructor.name);
    this.wait = WaitHelper;
  }

  // ─── Navigation ──────────────────────────────────────────────────────────────

  /**
   * Navigates to the given path or full URL.
   * Relative paths are appended to Config.baseUrl.
   *
   * @param path  URL path (e.g. '/login') or full URL
   */
  async navigate(path: string): Promise<void> {
    const url = path.startsWith('http') ? path : `${Config.baseUrl}${path}`;
    this.log.info(`Navigating to: ${url}`);
    await this.page.goto(url);
  }

  /** Reloads the current page */
  async reload(): Promise<void> {
    this.log.info('Reloading page');
    await this.page.reload();
  }

  /** Returns the current page URL */
  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  /** Returns the current page title */
  async getTitle(): Promise<string> {
    return this.page.title();
  }

  // ─── Element Interactions ─────────────────────────────────────────────────────

  /**
   * Clicks a locator with automatic retry on intercepted errors.
   * @param locator  Playwright Locator
   * @param options  Optional timeout override
   */
  async click(locator: Locator, options?: { timeout?: number }): Promise<void> {
    this.log.debug(`Click: ${locator}`);
    await locator.click(options);
  }

  /**
   * Clears and fills an input with the provided value.
   * @param locator  Input Locator
   * @param value    Text to type
   */
  async fill(locator: Locator, value: string, options?: { timeout?: number }): Promise<void> {
    this.log.debug(`Fill [${value}]: ${locator}`);
    await locator.clear();
    await locator.fill(value, options);
  }

  /**
   * Types text into a locator character by character (simulates real keyboard).
   * Use `fill` for speed; use `type` when the app listens to keydown events.
   */
  async type(locator: Locator, value: string, options?: { delay?: number }): Promise<void> {
    this.log.debug(`Type [${value}]: ${locator}`);
    await locator.pressSequentially(value, options);
  }

  /**
   * Selects a dropdown option by its visible label.
   * @param locator  <select> element Locator
   * @param value    Option label or value attribute
   */
  async selectOption(locator: Locator, value: string): Promise<void> {
    this.log.debug(`Select [${value}]: ${locator}`);
    await locator.selectOption({ label: value });
  }

  /**
   * Sets the checked state of a checkbox or radio button.
   * @param locator   Checkbox Locator
   * @param checked   true = check, false = uncheck
   */
  async setChecked(locator: Locator, checked: boolean): Promise<void> {
    this.log.debug(`Set checked [${checked}]: ${locator}`);
    await locator.setChecked(checked);
  }

  /** Hovers over an element to trigger hover states */
  async hover(locator: Locator): Promise<void> {
    this.log.debug(`Hover: ${locator}`);
    await locator.hover();
  }

  /** Presses a keyboard key, e.g. 'Enter', 'Escape', 'Tab' */
  async pressKey(key: string): Promise<void> {
    this.log.debug(`Key press: ${key}`);
    await this.page.keyboard.press(key);
  }

  // ─── Value Getters ────────────────────────────────────────────────────────────

  /** Returns the visible text content of an element */
  async getText(locator: Locator): Promise<string> {
    return (await locator.textContent()) ?? '';
  }

  /** Returns the value of an HTML attribute */
  async getAttribute(locator: Locator, attr: string): Promise<string | null> {
    return locator.getAttribute(attr);
  }

  /** Returns the current value of an <input> element */
  async getInputValue(locator: Locator): Promise<string> {
    return locator.inputValue();
  }

  // ─── Element State ────────────────────────────────────────────────────────────

  /** Returns true if the locator is currently visible in the DOM */
  async isVisible(locator: Locator): Promise<boolean> {
    return locator.isVisible();
  }

  /** Returns true if the locator is enabled (not disabled) */
  async isEnabled(locator: Locator): Promise<boolean> {
    return locator.isEnabled();
  }

  /**
   * Waits for a locator to reach a specific state.
   * @param locator  Target element
   * @param state    'visible' | 'hidden' | 'attached' | 'detached'
   * @param timeout  Max wait time in ms
   */
  async waitForElement(
    locator: Locator,
    state: 'visible' | 'hidden' | 'attached' | 'detached' = 'visible',
    timeout = Config.timeout.action,
  ): Promise<void> {
    await locator.waitFor({ state, timeout });
  }

  /**
   * Waits until the OTP screen's script is running. Submitting earlier skips
   * the script, so the server never receives the test code. The script shows
   * a status or error message once it has attached its submit handler.
   */
  async waitForOtpScript(): Promise<void> {
    await this.waitForElement(this.page.locator('#fbStatus:not([hidden]), #fbError:not([hidden])').first());
  }

  // ─── Assertions ───────────────────────────────────────────────────────────────

  /** Asserts that an element is visible on the page */
  async assertVisible(locator: Locator, message?: string): Promise<void> {
    await expect(locator, message).toBeVisible();
  }

  /** Asserts that an element contains the expected text */
  async assertText(locator: Locator, expectedText: string): Promise<void> {
    await expect(locator).toContainText(expectedText);
  }

  /**
   * Asserts the validation message shown under a form field.
   * @param fieldName     The input's name attribute, e.g. 'Phone' or 'Clinics[0].Area'
   * @param expectedText  Expected message text
   */
  async assertFieldError(fieldName: string, expectedText: string): Promise<void> {
    await this.assertText(this.page.locator(`[data-valmsg-for="${fieldName}"]`), expectedText);
  }

  /** Asserts that the current page URL matches a string or pattern */
  async assertUrl(expected: string | RegExp): Promise<void> {
    await expect(this.page).toHaveURL(expected);
  }

  /** Asserts that the page title matches a string or pattern */
  async assertTitle(expected: string | RegExp): Promise<void> {
    await expect(this.page).toHaveTitle(expected);
  }

  // ─── Advanced Utilities ───────────────────────────────────────────────────────

  /**
   * Clicks a trigger element and waits for a matching network response.
   * Useful for form submissions that trigger an API call.
   *
   * @param trigger       Element to click
   * @param urlPattern    URL substring or regex to intercept
   * @param options       Additional wait options
   */
  async clickAndWaitForApi(
    trigger: Locator,
    urlPattern: string | RegExp,
    options?: { timeout?: number; method?: string },
  ) {
    const [, response] = await Promise.all([
      this.click(trigger),
      WaitHelper.waitForApiResponse(this.page, urlPattern, options),
    ]);
    return response;
  }

  /**
   * Uploads a file to a file input element.
   * @param locator    File <input> Locator
   * @param filePath   Absolute path to the file to upload
   */
  async uploadFile(locator: Locator, filePath: string): Promise<void> {
    this.log.info(`Uploading file: ${filePath}`);
    await locator.setInputFiles(filePath);
  }

  /**
   * Sets up a one-time handler for browser dialogs (alert/confirm/prompt).
   * @param action  'accept' | 'dismiss'
   * @param text    Optional prompt text to enter
   */
  async handleDialog(action: 'accept' | 'dismiss', text?: string): Promise<void> {
    this.page.once('dialog', async (dialog) => {
      this.log.info(`Dialog [${dialog.type()}]: "${dialog.message()}" → ${action}`);
      if (action === 'accept') {
        await dialog.accept(text);
      } else {
        await dialog.dismiss();
      }
    });
  }

  /**
   * Takes a full-page screenshot and saves it to the screenshots/ directory.
   * @param name  Base filename (without extension)
   */
  async takeScreenshot(name: string): Promise<Buffer> {
    this.log.info(`Screenshot: ${name}.png`);
    return this.page.screenshot({ path: `screenshots/${name}.png`, fullPage: true });
  }

  /** Scrolls a locator into view */
  async scrollIntoView(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
  }
}
