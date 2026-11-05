/**
 * ============================================================
 * PHONE VERIFICATION UI TEST SUITE
 * tests/ui/phone-verification.spec.ts
 * ============================================================
 * End-to-end UI tests for /Account/DoctorVerification and the
 * OTP step at /Account/Verify/{id}.
 *
 * The phoneVerificationPage fixture blocks the Firebase SMS.
 * The valid OTP is the test code, which the server accepts directly.
 * ============================================================
 */

import { test } from '../../src/fixtures';
import { TestData, Messages } from '../../src/data';

test.describe('Phone Verification — UI Tests', () => {

  test('TC-VERIFY-01: Should show required errors when the form is empty', async ({ phoneVerificationPage }) => {
    await phoneVerificationPage.open();

    await phoneVerificationPage.submitEmptyForm();

    await phoneVerificationPage.assertFieldError('Phone', Messages.phoneRequired);
    await phoneVerificationPage.assertFieldError('Password', Messages.passwordRequired);
    await phoneVerificationPage.assertFieldError('ConfirmPassword', Messages.passwordRequired);
  });

  test('TC-VERIFY-02: Should show an error when passwords do not match', async ({ phoneVerificationPage }) => {
    await phoneVerificationPage.open();

    await phoneVerificationPage.submitDetails(
      TestData.phoneVerificationDetails(TestData.uniquePhoneNumber(), { confirmPassword: 'Different@999' }),
    );

    await phoneVerificationPage.assertFieldError('ConfirmPassword', Messages.passwordMismatch);
  });

  test('TC-VERIFY-03: Should show an error for a phone with no registered doctor', async ({ phoneVerificationPage }) => {
    await phoneVerificationPage.open();

    await phoneVerificationPage.submitDetails(TestData.phoneVerificationDetails(TestData.uniquePhoneNumber()));

    await phoneVerificationPage.assertFieldError('Phone', Messages.doctorNotRegistered);
  });

  test('TC-VERIFY-04: Should show an error for a phone that already has an account', async ({ phoneVerificationPage }) => {
    await phoneVerificationPage.open();

    await phoneVerificationPage.submitDetails(TestData.phoneVerificationDetails(TestData.registeredPhone));

    await phoneVerificationPage.assertFieldError('Phone', Messages.accountAlreadyExists);
  });

  test('TC-VERIFY-05: Should open the OTP step for a newly registered doctor', async ({ registrationPage, phoneVerificationPage }) => {
    const doctor = TestData.doctorRegistration();
    await registrationPage.open();
    await registrationPage.register(doctor);

    await phoneVerificationPage.open();
    await phoneVerificationPage.submitDetails(TestData.phoneVerificationDetails(doctor.phone));

    await phoneVerificationPage.assertOnOtpStep();
  });

  test('TC-VERIFY-06: Should create the account with a valid OTP', async ({ registrationPage, phoneVerificationPage, doctorTermsPage, loginPage }) => {
    const doctor = TestData.doctorRegistration();
    await registrationPage.open();
    await registrationPage.register(doctor);
    await phoneVerificationPage.open();
    await phoneVerificationPage.submitDetails(TestData.phoneVerificationDetails(doctor.phone));

    await phoneVerificationPage.submitOtp(TestData.otp);

    await doctorTermsPage.assertOnTermsPage();
    await doctorTermsPage.acceptTerms();
    await loginPage.assertLoginSuccess();
  });

  test('TC-VERIFY-07: Should show an error for a wrong OTP', async ({ registrationPage, phoneVerificationPage }) => {
    const doctor = TestData.doctorRegistration();
    await registrationPage.open();
    await registrationPage.register(doctor);
    await phoneVerificationPage.open();
    await phoneVerificationPage.submitDetails(TestData.phoneVerificationDetails(doctor.phone));

    await phoneVerificationPage.submitOtp(TestData.wrongOtp);

    await phoneVerificationPage.assertOtpError(Messages.otpNotAccepted);
    await phoneVerificationPage.assertOnOtpStep();
  });
});
