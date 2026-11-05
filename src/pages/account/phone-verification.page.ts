/**
 * ============================================================
 * PHONE VERIFICATION PAGE — src/pages/account/phone-verification.page.ts
 * ============================================================
 * Page Object for the two-step doctor phone verification:
 *   1. /Account/DoctorVerification — phone, email, password
 *   2. /Account/Verify/{id}        — OTP code
 * ============================================================
 */

import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base.page';
import type { PhoneVerificationDetails } from '../../types';

export class PhoneVerificationPage extends BasePage {
  private readonly phoneInput: Locator;
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly confirmPasswordInput: Locator;
  private readonly sendCodeButton: Locator;
  private readonly codeInput: Locator;
  private readonly confirmCodeButton: Locator;
  private readonly otpError: Locator;

  constructor(page: Page) {
    super(page);
    this.phoneInput = page.locator('#Phone');
    this.emailInput = page.locator('#Email');
    this.passwordInput = page.locator('#Password');
    this.confirmPasswordInput = page.locator('#ConfirmPassword');
    this.sendCodeButton = page.locator('form button[type="submit"]');
    this.codeInput = page.locator('#Code');
    this.confirmCodeButton = page.locator('#verifyForm button[type="submit"]');
    this.otpError = page.locator('#fbError');
  }

  // ─── Navigation ───────────────────────────────────────────────────────────────

  async open(): Promise<void> {
    this.log.step('Open phone verification page');
    await this.navigate('/Account/DoctorVerification');
  }

  // ─── User Actions ─────────────────────────────────────────────────────────────

  async submitDetails(details: PhoneVerificationDetails): Promise<void> {
    this.log.step(`Submit verification details: ${details.phone}`);
    await this.fill(this.phoneInput, details.phone);
    await this.fill(this.emailInput, details.email);
    await this.fill(this.passwordInput, details.password);
    await this.fill(this.confirmPasswordInput, details.confirmPassword);
    await this.click(this.sendCodeButton);
  }

  async submitEmptyForm(): Promise<void> {
    this.log.step('Submit verification form empty');
    await this.click(this.sendCodeButton);
  }

  async submitOtp(code: string): Promise<void> {
    this.log.step('Submit OTP');
    await this.waitForOtpScript();
    await this.fill(this.codeInput, code);
    await this.click(this.confirmCodeButton);
  }

  // ─── Assertions ───────────────────────────────────────────────────────────────

  async assertOnDetailsStep(): Promise<void> {
    await this.assertUrl(/\/Account\/DoctorVerification/);
  }

  async assertOnOtpStep(): Promise<void> {
    await this.assertUrl(/\/Account\/Verify\//);
    await this.assertVisible(this.codeInput, 'OTP code input');
  }

  async assertOtpError(expectedText: string): Promise<void> {
    await this.assertText(this.otpError, expectedText);
  }
}
