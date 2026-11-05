/**
 * ============================================================
 * REGISTRATION PAGE — src/pages/account/registration.page.ts
 * ============================================================
 * Page Object for the new doctor form at "/" and its
 * confirmation screen at /Home/Success.
 *
 * Clinics are optional: the clinic fields appear only after
 * clicking "add clinic". Phone country and clinic country
 * default to Egypt, so they are not filled here.
 * ============================================================
 */

import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base.page';
import type { ClinicDetails, DoctorRegistration } from '../../types';

export class RegistrationPage extends BasePage {
  private readonly nameArInput: Locator;
  private readonly nameEnInput: Locator;
  private readonly specialtySelect: Locator;
  private readonly phoneInput: Locator;
  private readonly degreeSelect: Locator;
  private readonly addClinicButton: Locator;
  private readonly governorateSelect: Locator;
  private readonly areaSelect: Locator;
  private readonly addressInput: Locator;
  private readonly clinicPhoneInput: Locator;
  private readonly submitButton: Locator;
  private readonly successTitle: Locator;
  private readonly continueToVerificationLink: Locator;

  constructor(page: Page) {
    super(page);
    this.nameArInput = page.locator('#DoctorNameAr');
    this.nameEnInput = page.locator('#DoctorNameEn');
    this.specialtySelect = page.locator('#Specialty');
    this.phoneInput = page.locator('#Phone');
    this.degreeSelect = page.locator('#Degree');
    this.addClinicButton = page.locator('#addClinic');
    this.governorateSelect = page.locator('#Clinics_n0__Governorate');
    this.areaSelect = page.locator('#Clinics_n0__Area');
    this.addressInput = page.locator('#Clinics_n0__AddressDetails');
    this.clinicPhoneInput = page.locator('#Clinics_n0__Phone');
    this.submitButton = page.locator('form button[type="submit"]');
    this.successTitle = page.locator('h1.title');
    this.continueToVerificationLink = page.locator('a[href*="DoctorVerification"]');
  }

  // ─── Navigation ───────────────────────────────────────────────────────────────

  async open(): Promise<void> {
    this.log.step('Open doctor registration page');
    await this.navigate('/');
  }

  // ─── User Actions ─────────────────────────────────────────────────────────────

  async register(doctor: DoctorRegistration): Promise<void> {
    this.log.step(`Register doctor: ${doctor.phone}`);
    await this.fill(this.nameArInput, doctor.nameAr);
    await this.fill(this.nameEnInput, doctor.nameEn);
    await this.selectOption(this.specialtySelect, doctor.specialty);
    await this.fill(this.phoneInput, doctor.phone);
    await this.selectOption(this.degreeSelect, doctor.degree);
    if (doctor.clinic) {
      await this.addClinic(doctor.clinic);
    }
    await this.submit();
  }

  async submit(): Promise<void> {
    this.log.step('Submit registration form');
    await this.click(this.submitButton);
  }

  async clickContinueToVerification(): Promise<void> {
    this.log.step('Continue to phone verification');
    await this.click(this.continueToVerificationLink);
  }

  private async addClinic(clinic: ClinicDetails): Promise<void> {
    this.log.step('Add clinic');
    await this.click(this.addClinicButton);
    await this.selectOption(this.governorateSelect, clinic.governorate);
    await this.selectOption(this.areaSelect, clinic.area); // Options load after governorate is chosen
    await this.fill(this.addressInput, clinic.address);
    await this.fill(this.clinicPhoneInput, clinic.phone);
  }

  // ─── Assertions ───────────────────────────────────────────────────────────────

  async assertOnRegistrationForm(): Promise<void> {
    await this.assertVisible(this.nameArInput, 'Arabic doctor name input');
  }

  async assertRegistrationSuccess(expectedTitle: string): Promise<void> {
    this.log.step('Assert registration success');
    await this.assertUrl(/\/Home\/Success/);
    await this.assertText(this.successTitle, expectedTitle);
  }
}
