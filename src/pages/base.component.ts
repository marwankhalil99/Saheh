/**
 * ============================================================
 * BASE COMPONENT — src/pages/base.component.ts
 * ============================================================
 * Abstract base class for reusable, scoped UI components.
 * Extends BasePage but constrains all locator searches to a
 * specific `root` DOM element (e.g., a header, sidebar, or modal).
 *
 * Problem it solves:
 *   If a page has two <input type="search"> elements (one in the
 *   header and one in the body), page.locator('input[type="search"]')
 *   throws a strict-mode violation. By scoping to a root element,
 *   this.locator('input[type="search"]') only matches within that root.
 *
 * Usage:
 *   class HeaderComponent extends BaseComponent {
 *     constructor(page: Page) {
 *       super(page, 'header[data-testid="main-header"]');
 *     }
 *   }
 * ============================================================
 */

import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';

export abstract class BaseComponent extends BasePage {
  /** The root DOM element that scopes all locator calls */
  protected readonly root: Locator;

  /**
   * @param page          Playwright Page object
   * @param rootSelector  CSS selector string or an existing Locator for the root element
   */
  constructor(page: Page, rootSelector: string | Locator) {
    super(page);
    this.root =
      typeof rootSelector === 'string' ? page.locator(rootSelector) : rootSelector;
  }

  /**
   * Returns a locator scoped to this component's root element.
   * Always use this instead of `this.page.locator()` in component subclasses.
   *
   * @param selector  CSS selector relative to the root element
   */
  protected locator(selector: string): Locator {
    return this.root.locator(selector);
  }

  /** Asserts that the root component element is visible on the page */
  async assertComponentVisible(): Promise<void> {
    await this.assertVisible(this.root, `${this.constructor.name} root element`);
  }
}
