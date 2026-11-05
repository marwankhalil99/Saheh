/**
 * ============================================================
 * DOCTOR JOURNEY E2E TEST SUITE
 * tests/ui/e2e/doctor-journey.spec.ts
 * ============================================================
 * Multi-page scenarios across the doctor account lifecycle:
 *   register → verify phone → accept terms → log in → reset password
 *
 * The phoneVerificationPage and forgotPasswordPage fixtures block
 * the Firebase SMS. The valid OTP is the test code, which the
 * server accepts directly.
 *
 * Each run adds doctors to the demo environment.
 * ============================================================
 */

import { test } from '../../../src/fixtures';
import { TestData, Messages } from '../../../src/data';

test.describe('Doctor Journey — Valid Scenarios', () => {

  test('TC-E2E-01: Full lifecycle — register, verify, log in, reset password, log in again', async ({
    context,
    registrationPage,
    phoneVerificationPage,
    doctorTermsPage,
    loginPage,
    forgotPasswordPage,
  }) => {
    const doctor = TestData.doctorRegistration();
    const details = TestData.phoneVerificationDetails(doctor.phone);
    const newPassword = 'NewPassword@456';

    // Create the account
    await loginPage.open();
    await loginPage.clickRegister();
    await registrationPage.register(doctor);
    await registrationPage.assertRegistrationSuccess(Messages.registrationSuccess);
    await registrationPage.clickContinueToVerification();
    await phoneVerificationPage.submitDetails(details);
    await phoneVerificationPage.submitOtp(TestData.otp);

    // A new doctor must accept the terms first
    await doctorTermsPage.assertOnTermsPage();
    await doctorTermsPage.acceptTerms();
    await loginPage.assertLoginSuccess();

    // Log in with the new account
    await context.clearCookies();
    await loginPage.open();
    await loginPage.login(doctor.phone, details.password);
    await loginPage.assertLoginSuccess();

    // Reset the password
    await context.clearCookies();
    await forgotPasswordPage.open();
    await forgotPasswordPage.requestCode(doctor.phone);
    await forgotPasswordPage.resetPassword(TestData.otp, newPassword);
    await loginPage.assertOnLoginPage();

    // The old password stops working and the new one works
    await loginPage.login(doctor.phone, details.password);
    await loginPage.assertLoginError(Messages.invalidCredentials);
    await loginPage.login(doctor.phone, newPassword);
    await loginPage.assertLoginSuccess();
  });

  test('TC-E2E-02: Doctor corrects mismatched passwords and reaches the OTP step', async ({ registrationPage, phoneVerificationPage }) => {
    const doctor = TestData.doctorRegistration();
    await registrationPage.open();
    await registrationPage.register(doctor);
    await registrationPage.clickContinueToVerification();

    await phoneVerificationPage.submitDetails(
      TestData.phoneVerificationDetails(doctor.phone, { confirmPassword: 'Different@999' }),
    );
    await phoneVerificationPage.assertFieldError('ConfirmPassword', Messages.passwordMismatch);

    await phoneVerificationPage.submitDetails(TestData.phoneVerificationDetails(doctor.phone));

    await phoneVerificationPage.assertOnOtpStep();
  });

  test('TC-E2E-03: Existing doctor recovers from a wrong password and logs in', async ({ loginPage, verifiedDoctor }) => {
    await loginPage.open();

    await loginPage.login(verifiedDoctor.phone, 'WrongPassword@999');
    await loginPage.assertLoginError(Messages.invalidCredentials);

    await loginPage.login(verifiedDoctor.phone, verifiedDoctor.password);

    await loginPage.assertLoginSuccess();
  });

  test('TC-E2E-04: New doctor who has not accepted terms is held at the terms page', async ({
    context,
    registrationPage,
    phoneVerificationPage,
    doctorTermsPage,
    loginPage,
  }) => {
    const doctor = TestData.doctorRegistration();
    const details = TestData.phoneVerificationDetails(doctor.phone);
    await registrationPage.open();
    await registrationPage.register(doctor);
    await phoneVerificationPage.open();
    await phoneVerificationPage.submitDetails(details);
    await phoneVerificationPage.submitOtp(TestData.otp);
    await context.clearCookies();

    await loginPage.open();
    await loginPage.login(doctor.phone, details.password);

    await doctorTermsPage.assertOnTermsPage();
  });
});

test.describe('Doctor Journey — Invalid Scenarios', () => {

  test('TC-E2E-05: Unregistered doctor is refused, then registers and reaches the OTP step', async ({ registrationPage, phoneVerificationPage }) => {
    const doctor = TestData.doctorRegistration();
    const details = TestData.phoneVerificationDetails(doctor.phone);

    await phoneVerificationPage.open();
    await phoneVerificationPage.submitDetails(details);
    await phoneVerificationPage.assertFieldError('Phone', Messages.doctorNotRegistered);

    await registrationPage.open();
    await registrationPage.register(doctor);
    await phoneVerificationPage.open();
    await phoneVerificationPage.submitDetails(details);

    await phoneVerificationPage.assertOnOtpStep();
  });

  test('TC-E2E-06: The same phone cannot register twice', async ({ registrationPage }) => {
    const doctor = TestData.doctorRegistration();
    await registrationPage.open();
    await registrationPage.register(doctor);
    await registrationPage.assertRegistrationSuccess(Messages.registrationSuccess);

    await registrationPage.open();
    await registrationPage.register(doctor);

    await registrationPage.assertFieldError('Phone', Messages.phoneAlreadyRegistered);
  });

  test('TC-E2E-07: Registered doctor has no account before verification', async ({ registrationPage, loginPage, forgotPasswordPage }) => {
    const doctor = TestData.doctorRegistration();
    await registrationPage.open();
    await registrationPage.register(doctor);

    await loginPage.open();
    await loginPage.login(doctor.phone, 'Password@123');
    await loginPage.assertLoginError(Messages.invalidCredentials);

    await forgotPasswordPage.open();
    await forgotPasswordPage.requestCode(doctor.phone);
    await forgotPasswordPage.assertFieldError('Phone', Messages.noAccountForPhone);
  });

  test('TC-E2E-08: Doctor cannot log in while the OTP is pending', async ({ registrationPage, phoneVerificationPage, loginPage }) => {
    const doctor = TestData.doctorRegistration();
    const details = TestData.phoneVerificationDetails(doctor.phone);
    await registrationPage.open();
    await registrationPage.register(doctor);
    await phoneVerificationPage.open();
    await phoneVerificationPage.submitDetails(details);
    await phoneVerificationPage.assertOnOtpStep();

    await loginPage.open();
    await loginPage.login(doctor.phone, details.password);

    await loginPage.assertLoginError(Messages.invalidCredentials);
  });

  test('TC-E2E-09: Existing account cannot verify again and is sent to login', async ({ phoneVerificationPage, loginPage, verifiedDoctor }) => {
    await phoneVerificationPage.open();
    await phoneVerificationPage.submitDetails(TestData.phoneVerificationDetails(verifiedDoctor.phone));
    await phoneVerificationPage.assertFieldError('Phone', Messages.accountAlreadyExists);

    await loginPage.open();
    await loginPage.login(verifiedDoctor.phone, verifiedDoctor.password);

    await loginPage.assertLoginSuccess();
  });

  test('TC-E2E-10: Wrong OTP does not create an account', async ({ registrationPage, phoneVerificationPage, loginPage }) => {
    const doctor = TestData.doctorRegistration();
    const details = TestData.phoneVerificationDetails(doctor.phone);
    await registrationPage.open();
    await registrationPage.register(doctor);
    await phoneVerificationPage.open();
    await phoneVerificationPage.submitDetails(details);

    await phoneVerificationPage.submitOtp(TestData.wrongOtp);
    await phoneVerificationPage.assertOtpError(Messages.otpNotAccepted);

    await loginPage.open();
    await loginPage.login(doctor.phone, details.password);
    await loginPage.assertLoginError(Messages.invalidCredentials);
  });

  test('TC-E2E-11: Wrong reset OTP keeps the old password', async ({ forgotPasswordPage, loginPage, verifiedDoctor }) => {
    await forgotPasswordPage.open();
    await forgotPasswordPage.requestCode(verifiedDoctor.phone);

    await forgotPasswordPage.resetPassword(TestData.wrongOtp, 'NewPassword@456');
    await forgotPasswordPage.assertOtpError(Messages.otpNotAccepted);

    await loginPage.open();
    await loginPage.login(verifiedDoctor.phone, verifiedDoctor.password);
    await loginPage.assertLoginSuccess();
  });
});
