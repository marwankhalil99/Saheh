/**
 * ============================================================
 * FORGOT PASSWORD UI TEST SUITE
 * tests/ui/forgot-password.spec.ts
 * ============================================================
 * End-to-end UI tests for /Account/ForgotPassword and
 * /Account/ResetPassword.
 *
 * The forgotPasswordPage fixture blocks the Firebase SMS.
 * The valid OTP is the test code, which the server accepts directly.
 * ============================================================
 */

import { test } from '../../src/fixtures';
import { TestData, Messages } from '../../src/data';

// Serial mode prevents triggering server-side auth rate limits
test.describe.configure({ mode: 'serial' });

test.describe('Forgot Password — UI Tests', () => {

  test.beforeEach(async ({ forgotPasswordPage }) => {
    await forgotPasswordPage.open();
  });

  test('TC-FORGOT-01: Should show a required error when phone is empty', async ({ forgotPasswordPage }) => {
    await forgotPasswordPage.submitEmptyForm();

    await forgotPasswordPage.assertFieldError('Phone', Messages.phoneRequired);
  });

  test('TC-FORGOT-02: Should show an error for an invalid phone format', async ({ forgotPasswordPage }) => {
    await forgotPasswordPage.requestCode('123');

    await forgotPasswordPage.assertFieldError('Phone', Messages.phoneInvalid);
  });

  test('TC-FORGOT-03: Should show an error for a phone with no account', async ({ forgotPasswordPage }) => {
    await forgotPasswordPage.requestCode(TestData.uniquePhoneNumber());

    await forgotPasswordPage.assertFieldError('Phone', Messages.noAccountForPhone);
  });

  test('TC-FORGOT-04: Should open the reset step and reject mismatched passwords', async ({ forgotPasswordPage, verifiedDoctor }) => {
    await forgotPasswordPage.open();
    await forgotPasswordPage.requestCode(verifiedDoctor.phone);
    await forgotPasswordPage.assertOnResetPasswordStep();

    await forgotPasswordPage.resetPassword(TestData.otp, 'Password@123', 'Different@999');

    await forgotPasswordPage.assertFieldError('ConfirmPassword', Messages.passwordMismatch);
  });

  test('TC-FORGOT-05: Should return to login from the forgot password page', async ({ forgotPasswordPage, loginPage }) => {
    await forgotPasswordPage.clickBackToLogin();

    await loginPage.assertOnLoginPage();
  });

  test('TC-FORGOT-06: Should reset the password with a valid OTP', async ({ forgotPasswordPage, loginPage, verifiedDoctor }) => {
    const newPassword = 'NewPassword@456';
    await forgotPasswordPage.open();
    await forgotPasswordPage.requestCode(verifiedDoctor.phone);

    await forgotPasswordPage.resetPassword(TestData.otp, newPassword);
    await loginPage.assertOnLoginPage();

    await loginPage.login(verifiedDoctor.phone, newPassword);
    await loginPage.assertLoginSuccess();
  });
});
