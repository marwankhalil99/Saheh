/**
 * ============================================================
 * FORGOT PASSWORD PAGE — src/pages/account/forgot-password.page.ts
 * ============================================================
 * Page Object for the two-step password reset:
 *   1. /Account/ForgotPassword — enter the phone number
 *   2. /Account/ResetPassword  — enter the OTP and a new password
 * ============================================================
 */

import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base.page';

export class ForgotPasswordPage extends BasePage {
  private readonly phoneInput: Locator;
  private readonly sendCodeButton: Locator;
  private readonly backToLoginLink: Locator;
  private readonly codeInput: Locator;
  private readonly newPasswordInput: Locator;
  private readonly confirmPasswordInput: Locator;
  private readonly changePasswordButton: Locator;
  private readonly otpError: Locator;

  constructor(page: Page) {
    super(page);
    this.phoneInput = page.locator('#Phone');
    this.sendCodeButton = page.locator('form button[type="submit"]');
    this.backToLoginLink = page.locator('a.back[href="/Account/Login"]');
    this.codeInput = page.locator('#Code');
    this.newPasswordInput = page.locator('#NewPassword');
    this.confirmPasswordInput = page.locator('#ConfirmPassword');
    this.changePasswordButton = page.locator('#resetForm button[type="submit"]');
    this.otpError = page.locator('#fbError');
  }

  // ─── Navigation ───────────────────────────────────────────────────────────────

  async open(): Promise<void> {
    this.log.step('Open forgot password page');
    await this.navigate('/Account/ForgotPassword');
  }

  // ─── User Actions ─────────────────────────────────────────────────────────────

  async requestCode(phone: string): Promise<void> {
    this.log.step(`Request reset code: ${phone}`);
    await this.fill(this.phoneInput, phone);
    await this.click(this.sendCodeButton);
  }

  async submitEmptyForm(): Promise<void> {
    this.log.step('Submit forgot password form empty');
    await this.click(this.sendCodeButton);
  }

  async clickBackToLogin(): Promise<void> {
    this.log.step('Click back to login');
    await this.click(this.backToLoginLink);
  }

  async resetPassword(code: string, newPassword: string, confirmPassword = newPassword): Promise<void> {
    this.log.step('Submit new password');
    await this.waitForOtpScript();
    await this.fill(this.codeInput, code);
    await this.fill(this.newPasswordInput, newPassword);
    await this.fill(this.confirmPasswordInput, confirmPassword);
    await this.click(this.changePasswordButton);
  }

  // ─── Assertions ───────────────────────────────────────────────────────────────

  async assertOnForgotPasswordStep(): Promise<void> {
    await this.assertUrl(/\/Account\/ForgotPassword/);
  }

  async assertOnResetPasswordStep(): Promise<void> {
    await this.assertUrl(/\/Account\/ResetPassword/);
    await this.assertVisible(this.codeInput, 'OTP code input');
    await this.assertVisible(this.newPasswordInput, 'New password input');
  }

  async assertOtpError(expectedText: string): Promise<void> {
    await this.assertText(this.otpError, expectedText);
  }
}
