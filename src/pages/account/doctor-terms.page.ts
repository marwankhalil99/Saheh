/**
 * ============================================================
 * DOCTOR TERMS PAGE — src/pages/account/doctor-terms.page.ts
 * ============================================================
 * Page Object for /Doctor/Terms. A new doctor must accept
 * these terms before reaching the dashboard.
 * ============================================================
 */

import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base.page';

export class DoctorTermsPage extends BasePage {
  private readonly acceptCheckbox: Locator;
  private readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);
    this.acceptCheckbox = page.locator('#acceptBox');
    this.continueButton = page.locator('#acceptBtn');
  }

  // ─── User Actions ─────────────────────────────────────────────────────────────

  async acceptTerms(): Promise<void> {
    this.log.step('Accept doctor terms');
    await this.setChecked(this.acceptCheckbox, true);
    await this.click(this.continueButton);
  }

  // ─── Assertions ───────────────────────────────────────────────────────────────

  async assertOnTermsPage(): Promise<void> {
    await this.assertUrl(/\/Doctor\/Terms/);
    await this.assertVisible(this.acceptCheckbox, 'Accept terms checkbox');
  }
}
