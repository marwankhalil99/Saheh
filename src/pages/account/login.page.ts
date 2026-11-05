/**
 * ============================================================
 * LOGIN PAGE — src/pages/account/login.page.ts
 * ============================================================
 * Page Object for /Account/Login.
 * ============================================================
 */

import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base.page';

export class LoginPage extends BasePage {
  private readonly identifierInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly forgotPasswordLink: Locator;
  private readonly registerLink: Locator;
  private readonly verifyPhoneLink: Locator;
  private readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.identifierInput = page.locator('#Identifier');
    this.passwordInput = page.locator('#Password');
    this.loginButton = page.locator('form button[type="submit"]');
    this.forgotPasswordLink = page.locator('a[href="/Account/ForgotPassword"]');
    this.registerLink = page.locator('a[href="/"]');
    this.verifyPhoneLink = page.locator('a[href="/Account/DoctorVerification"]');
    this.errorMessage = page.locator('.validation-summary-errors');
  }

  // ─── Navigation ───────────────────────────────────────────────────────────────

  async open(): Promise<void> {
    this.log.step('Open login page');
    await this.navigate('/Account/Login');
  }

  // ─── User Actions ─────────────────────────────────────────────────────────────

  /**
   * Fills in the login form and submits it.
   *
   * @param identifier  Email or phone number
   * @param password    Account password
   */
  async login(identifier: string, password: string): Promise<void> {
    this.log.step(`Login: ${identifier}`);
    await this.fill(this.identifierInput, identifier);
    await this.fill(this.passwordInput, password);
    await this.click(this.loginButton);
  }

  async clickForgotPassword(): Promise<void> {
    this.log.step('Click forgot password link');
    await this.click(this.forgotPasswordLink);
  }

  async clickRegister(): Promise<void> {
    this.log.step('Click new doctor registration link');
    await this.click(this.registerLink);
  }

  async clickVerifyPhone(): Promise<void> {
    this.log.step('Click verify phone link');
    await this.click(this.verifyPhoneLink);
  }

  // ─── Assertions ───────────────────────────────────────────────────────────────

  async assertOnLoginPage(): Promise<void> {
    await this.assertUrl(/\/Account\/Login/);
  }

  /** A successful login lands on the doctor dashboard at /Doctor. */
  async assertLoginSuccess(): Promise<void> {
    this.log.step('Assert login success');
    await this.assertUrl(/\/Doctor\/?$/);
  }

  /** Asserts that the form-level login error is displayed with the given text. */
  async assertLoginError(expectedText: string): Promise<void> {
    this.log.step(`Assert login error: "${expectedText}"`);
    await this.assertText(this.errorMessage, expectedText);
    await this.assertUrl(/\/Account\/Login/);
  }
}
