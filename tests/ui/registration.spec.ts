/**
 * ============================================================
 * DOCTOR REGISTRATION UI TEST SUITE
 * tests/ui/registration.spec.ts
 * ============================================================
 * End-to-end UI tests for the new doctor form at "/".
 *
 * Each successful run adds a doctor to the demo environment.
 * ============================================================
 */

import { test } from '../../src/fixtures';
import { TestData, Messages } from '../../src/data';

test.describe('Doctor Registration — UI Tests', () => {

  test.beforeEach(async ({ registrationPage }) => {
    await registrationPage.open();
  });

  test('TC-DOCREG-01: Should register a new doctor with valid details', async ({ registrationPage }) => {
    await registrationPage.register(TestData.doctorRegistration());

    await registrationPage.assertRegistrationSuccess(Messages.registrationSuccess);
  });

  test('TC-DOCREG-02: Should show required errors when the form is empty', async ({ registrationPage }) => {
    await registrationPage.submit();

    await registrationPage.assertFieldError('DoctorNameAr', Messages.doctorNameArRequired);
    await registrationPage.assertFieldError('DoctorNameEn', Messages.doctorNameEnRequired);
    await registrationPage.assertFieldError('Specialty', Messages.specialtyRequired);
    await registrationPage.assertFieldError('Phone', Messages.phoneRequired);
    await registrationPage.assertFieldError('Degree', Messages.degreeRequired);
  });

  test('TC-DOCREG-04: Should register a new doctor with a clinic', async ({ registrationPage }) => {
    await registrationPage.register(TestData.doctorRegistration({ clinic: TestData.clinic() }));

    await registrationPage.assertRegistrationSuccess(Messages.registrationSuccess);
  });

  test('TC-DOCREG-03: Should continue from success to phone verification', async ({ registrationPage, phoneVerificationPage }) => {
    await registrationPage.register(TestData.doctorRegistration());

    await registrationPage.clickContinueToVerification();

    await phoneVerificationPage.assertOnDetailsStep();
  });
});
