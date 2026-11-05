/**
 * ============================================================
 * CUSTOM TEST FIXTURES — src/fixtures/test-fixtures.ts
 * ============================================================
 * Extends Playwright's base `test` runner with custom fixtures.
 * This is the Dependency Injection layer of the framework.
 *
 * Available fixtures:
 *   - apiClient:  A raw BaseApiClient (for tests that need direct HTTP access)
 *   - authApi:    A fully initialized AuthApi (Saheh domain service)
 *   - loginPage:  A LoginPage instance scoped to the current page
 *   - registrationPage, forgotPasswordPage, phoneVerificationPage, doctorTermsPage
 *   - verifiedDoctor: a new doctor with a completed account
 *
 * SMS safety:
 *   The OTP screens call Firebase on load, which can send a real SMS, even
 *   though the server accepts the test code 111111 without one.
 *   forgotPasswordPage and phoneVerificationPage block those calls so a
 *   test run can never text a phone number. The page script itself must
 *   still load, because it holds the test code logic.
 *
 * How fixtures work:
 *   1. Setup code runs before the test (new AuthApi(), auth.init())
 *   2. `await use(auth)` pauses the fixture and hands the instance to the test
 *   3. Teardown code runs after the test (auth.dispose())
 *
 * Usage in tests:
 *   import { test, expect } from '../../src/fixtures';
 *   test('TC-REG-01', async ({ authApi }) => { ... });
 *
 * ⚠️ Import `test` and `expect` from HERE — not from @playwright/test —
 * so your test file gets the extended fixture definitions.
 * ============================================================
 */

import { test as base, Page } from '@playwright/test';
import { BaseApiClient } from '../api/base.api';
import { AuthApi } from '../api/services/auth.api';
import { LoginPage } from '../pages/account/login.page';
import { RegistrationPage } from '../pages/account/registration.page';
import { ForgotPasswordPage } from '../pages/account/forgot-password.page';
import { PhoneVerificationPage } from '../pages/account/phone-verification.page';
import { DoctorTermsPage } from '../pages/account/doctor-terms.page';
import { TestData } from '../data';
import type { VerifiedDoctor } from '../types';

/** Stops the OTP screens from requesting a Firebase SMS. */
async function blockSms(page: Page): Promise<void> {
  await page.route(
    /identitytoolkit\.googleapis\.com|google\.com\/recaptcha|gstatic\.com\/recaptcha/,
    (route) => route.abort(),
  );
}

/**
 * Type definition of all custom fixtures provided by this module.
 * Extend this type when adding new page objects or services.
 */
export type CustomFixtures = {
  /** A plain, unauthenticated BaseApiClient for raw HTTP access */
  apiClient: BaseApiClient;
  /** The Saheh AuthApi service (register, confirmMobile) */
  authApi: AuthApi;
  /** LoginPage page object scoped to the current Playwright Page */
  loginPage: LoginPage;
  /** New doctor registration page */
  registrationPage: RegistrationPage;
  /** Forgot / reset password page, with SMS sending blocked */
  forgotPasswordPage: ForgotPasswordPage;
  /** Doctor phone verification page, with SMS sending blocked */
  phoneVerificationPage: PhoneVerificationPage;
  /** Doctor terms page shown after a new account is created */
  doctorTermsPage: DoctorTermsPage;
  /** A new doctor with a completed account, logged out and ready to use */
  verifiedDoctor: VerifiedDoctor;
};

export const test = base.extend<CustomFixtures>({
  /**
   * Provides a raw BaseApiClient instance.
   * Automatically initialized and disposed around each test.
   *
   * Note: BaseApiClient is abstract — we use an inline anonymous class here.
   */
  apiClient: async ({}, use) => {
    // Create an anonymous concrete subclass (BaseApiClient is abstract)
    const client = new (class extends BaseApiClient {})();
    await client.init();
    await use(client);
    await client.dispose();
  },

  /**
   * Provides a fully initialized AuthApi (Saheh domain service).
   * Automatically initialized and disposed around each test.
   *
   * Usage:
   *   test('register test', async ({ authApi }) => {
   *     const response = await authApi.register(payload);
   *     expect(response.status).toBe(200);
   *   });
   */
  authApi: async ({}, use) => {
    const auth = new AuthApi();
    await auth.init();
    await use(auth);
    await auth.dispose();
  },

  /**
   * Provides a LoginPage instance bound to the current Playwright Page.
   * The page fixture is automatically supplied by Playwright's base test runner.
   *
   * Usage:
   *   test('should login', async ({ loginPage }) => {
   *     await loginPage.open();
   *     await loginPage.login('user@example.com', 'password');
   *     await loginPage.assertLoginSuccess();
   *   });
   */
  loginPage: async ({ page }, use) => {
    const lp = new LoginPage(page);
    await use(lp);
    // No dispose needed — Playwright manages the Page lifecycle automatically
  },

  registrationPage: async ({ page }, use) => {
    await use(new RegistrationPage(page));
  },

  forgotPasswordPage: async ({ page }, use) => {
    await blockSms(page);
    await use(new ForgotPasswordPage(page));
  },

  phoneVerificationPage: async ({ page }, use) => {
    await blockSms(page);
    await use(new PhoneVerificationPage(page));
  },

  doctorTermsPage: async ({ page }, use) => {
    await use(new DoctorTermsPage(page));
  },

  /**
   * Creates a doctor through the UI: register, verify the phone, accept terms.
   * Each test gets its own phone, so tests never share the reset rate limit.
   *
   * Runs after beforeEach hooks, so tests using it must open their page themselves.
   */
  verifiedDoctor: async ({ page, registrationPage, phoneVerificationPage, doctorTermsPage }, use) => {
    const doctor = TestData.doctorRegistration();
    const details = TestData.phoneVerificationDetails(doctor.phone);

    await registrationPage.open();
    await registrationPage.register(doctor);
    await phoneVerificationPage.open();
    await phoneVerificationPage.submitDetails(details);
    await phoneVerificationPage.submitOtp(TestData.otp);
    await doctorTermsPage.acceptTerms();
    await page.context().clearCookies();

    await use({ phone: doctor.phone, password: details.password });
  },
});

// Re-export expect so test files only need one import
export { expect } from '@playwright/test';
