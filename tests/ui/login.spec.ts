/**
 * ============================================================
 * LOGIN UI TEST SUITE
 * tests/ui/login.spec.ts
 * ============================================================
 * End-to-end UI tests for /Account/Login.
 *
 * Pattern: Fixture-based Dependency Injection (loginPage fixture)
 * ============================================================
 */

import { test } from '../../src/fixtures';
import { TestData, Messages } from '../../src/data';

// Serial mode prevents triggering server-side auth rate limits
test.describe.configure({ mode: 'serial' });

test.describe('Login Page — UI Tests', () => {

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('TC-LOGIN-01: Should login with valid credentials', async ({ loginPage }) => {
    const admin = TestData.adminUser();

    await loginPage.login(admin.username, admin.password);

    await loginPage.assertLoginSuccess();
  });

  test('TC-LOGIN-02: Should show an error for a wrong password', async ({ loginPage }) => {
    const user = TestData.testUser({ password: 'WrongPassword@999' });

    await loginPage.login(user.username, user.password);

    await loginPage.assertLoginError(Messages.invalidCredentials);
  });

  test('TC-LOGIN-03: Should show an error for an unknown account', async ({ loginPage }) => {
    const user = TestData.testUser({ username: TestData.uniqueEmail() });

    await loginPage.login(user.username, user.password);

    await loginPage.assertLoginError(Messages.invalidCredentials);
  });

  test('TC-LOGIN-04: Should show required errors when the form is empty', async ({ loginPage }) => {
    await loginPage.login('', '');

    await loginPage.assertFieldError('Identifier', Messages.identifierRequired);
    await loginPage.assertFieldError('Password', Messages.passwordRequired);
  });

  test('TC-LOGIN-05: Should open forgot password from the login page', async ({ loginPage, forgotPasswordPage }) => {
    await loginPage.clickForgotPassword();

    await forgotPasswordPage.assertOnForgotPasswordStep();
  });

  test('TC-LOGIN-06: Should open phone verification from the login page', async ({ loginPage, phoneVerificationPage }) => {
    await loginPage.clickVerifyPhone();

    await phoneVerificationPage.assertOnDetailsStep();
  });

  test('TC-LOGIN-07: Should open doctor registration from the login page', async ({ loginPage, registrationPage }) => {
    await loginPage.clickRegister();

    await registrationPage.assertOnRegistrationForm();
  });
});
