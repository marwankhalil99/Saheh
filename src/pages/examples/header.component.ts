/**
 * ============================================================
 * HEADER COMPONENT — src/pages/examples/header.component.ts
 * ============================================================
 * Component Object Model example for a shared navigation header.
 *
 * Demonstrates:
 *   - Scoped locators via BaseComponent (only searches inside <header>)
 *   - Component-level actions (search, logout, openUserMenu)
 *
 * The root is scoped to: header[data-testid="main-header"]
 * ============================================================
 */

import { Page, Locator } from '@playwright/test';
import { BaseComponent } from '../base.component';

export class HeaderComponent extends BaseComponent {
  // ─── Private Scoped Locators ─────────────────────────────────────────────────
  // All lookups are relative to the <header> root, preventing cross-page conflicts

  private readonly logo: Locator;
  private readonly userMenuButton: Locator;
  private readonly logoutButton: Locator;
  private readonly searchInput: Locator;
  private readonly searchButton: Locator;

  constructor(page: Page) {
    // Define the DOM boundary for this component
    super(page, 'header[data-testid="main-header"]');

    this.logo = this.locator('[data-testid="logo"]');
    this.userMenuButton = this.locator('[data-testid="user-menu"]');
    this.logoutButton = this.locator('[data-testid="logout"]');
    this.searchInput = this.locator('input[type="search"]');
    this.searchButton = this.locator('[data-testid="search-button"]');
  }

  // ─── Actions ──────────────────────────────────────────────────────────────────

  /** Clicks the application logo (usually navigates to home) */
  async clickLogo(): Promise<void> {
    this.log.step('Click header logo');
    await this.click(this.logo);
  }

  /** Opens the user account dropdown menu */
  async openUserMenu(): Promise<void> {
    this.log.step('Open user menu');
    await this.click(this.userMenuButton);
  }

  /**
   * Logs out the current user via the header menu.
   * Expects the user menu to already be open, OR opens it first.
   */
  async logout(): Promise<void> {
    this.log.step('Logout via header');
    if (!(await this.isVisible(this.logoutButton))) {
      await this.openUserMenu();
    }
    await this.click(this.logoutButton);
  }

  /**
   * Executes a search via the header search input.
   * @param query  Text to search for
   */
  async search(query: string): Promise<void> {
    this.log.step(`Header search: "${query}"`);
    await this.fill(this.searchInput, query);
    await this.click(this.searchButton);
  }

  // ─── Assertions ───────────────────────────────────────────────────────────────

  /** Asserts that the header component is visible */
  async assertHeaderVisible(): Promise<void> {
    await this.assertComponentVisible();
  }
}
