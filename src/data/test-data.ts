/**
 * ============================================================
 * TEST DATA FACTORY — src/data/test-data.ts
 * ============================================================
 * Static factory class that generates dynamic, collision-free
 * test data. Every method call produces a unique value using
 * a combination of timestamps and an internal counter.
 *
 * Why static methods?
 *   No instantiation needed. Tests call TestData.method()
 *   directly, keeping test setup clean and minimal.
 *
 * Usage:
 *   const payload = TestData.generateRegisterPayload();
 *   const payload = TestData.generateRegisterPayload({ password: 'Bad' });
 * ============================================================
 */

import { Config } from '../config';
import type {
  RegisterRequest,
  ConfirmMobileRequest,
  LoginRequest,
  TestUser,
  DoctorRegistration,
  ClinicDetails,
  PhoneVerificationDetails,
} from '../types';

export class TestData {
  /** Test-mode OTP. The demo server accepts it without a Firebase SMS. */
  static readonly otp = '111111';

  /** A code that is never accepted */
  static readonly wrongOtp = '000000';

  /** Local-format phone of the pre-provisioned test account */
  static readonly registeredPhone = '01012210192';

  /**
   * Internal counter incremented on every call to `unique()`.
   * Combined with `Date.now()`, this guarantees uniqueness even
   * if two calls happen within the same millisecond.
   */
  private static counter = 0;

  // ─── Primitive Generators ───────────────────────────────────────────────────

  /**
   * Returns a unique string of the form `<prefix>_<timestamp>_<counter>`.
   *
   * @example TestData.unique('user')  → "user_1728570000000_1"
   */
  static unique(prefix = 'test'): string {
    return `${prefix}_${Date.now()}_${++this.counter}`;
  }

  /**
   * Returns a unique email address guaranteed not to conflict with parallel tests.
   *
   * @param domain  Optional domain. Defaults to 'test.example.com'
   * @example TestData.uniqueEmail()  → "user_1728570000000_2@test.example.com"
   */
  static uniqueEmail(domain = 'test.example.com'): string {
    return `${this.unique('user')}@${domain}`;
  }

  /**
   * Returns a random 11-digit Egyptian mobile number starting with a valid
   * carrier prefix (010, 011, 012, 015).
   *
   * @example TestData.uniquePhoneNumber()  → "01048392019"
   */
  static uniquePhoneNumber(): string {
    const prefixes = ['010', '011', '012', '015'];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const suffix = Math.floor(Math.random() * 100_000_000)
      .toString()
      .padStart(8, '0');
    return `${prefix}${suffix}`;
  }

  // ─── Payload Builders ───────────────────────────────────────────────────────

  /**
   * Generates a complete, valid `RegisterRequest` payload with unique data.
   * Pass an `overrides` object to deliberately mutate specific fields for
   * negative testing without re-specifying all other fields.
   *
   * @example
   * // Fully valid payload:
   * const payload = TestData.generateRegisterPayload();
   *
   * // Password mismatch (TC-REG-03):
   * const payload = TestData.generateRegisterPayload({
   *   password: 'Password@123',
   *   confirmPassword: 'MismatchPassword@999',
   * });
   */
  static generateRegisterPayload(overrides: Partial<RegisterRequest> = {}): RegisterRequest {
    const password = overrides.password ?? 'Password@123';
    return {
      email: this.uniqueEmail(),
      password,
      confirmPassword: overrides.confirmPassword ?? password,
      fullName: 'Test Automation User',
      countryCode: '+20',
      phoneNumber: this.uniquePhoneNumber(),
      ...overrides,
    };
  }

  /**
   * Generates a `ConfirmMobileRequest` payload.
   * The OTP is intentionally set to an obviously fake value for testing.
   *
   * @param phoneNumber  Phone number from a prior registration response
   * @param overrides    Optional field overrides
   */
  static generateConfirmMobilePayload(
    phoneNumber: string,
    overrides: Partial<ConfirmMobileRequest> = {},
  ): ConfirmMobileRequest {
    return {
      phoneNumber,
      otp: '123456', // Will always be invalid — used for negative OTP tests
      ...overrides,
    };
  }

  /**
   * Generates a valid login payload using the verified test account identifier & password.
   *
   * @param overrides Optional field overrides for testing variations
   */
  static validLoginPayload(overrides: Partial<LoginRequest> = {}): LoginRequest {
    return {
      identifier: '+201012210192',
      password: 'Password@123',
      ...overrides,
    };
  }

  /**
   * Generates a random/fictional login payload.
   * Useful for negative tests (e.g. non-existent account).
   */
  static generateLoginPayload(overrides: Partial<LoginRequest> = {}): LoginRequest {
    return {
      identifier: `+20${this.uniquePhoneNumber()}`,
      password: 'Password@123',
      ...overrides,
    };
  }

  /**
   * Generates valid data for the new doctor form with a unique phone number.
   */
  static doctorRegistration(overrides: Partial<DoctorRegistration> = {}): DoctorRegistration {
    return {
      nameAr: 'د. اختبار آلي',
      nameEn: 'Dr. Automation Test',
      specialty: 'قلب وأوعية دموية',
      phone: this.uniquePhoneNumber(),
      degree: 'أخصائي',
      ...overrides,
    };
  }

  /**
   * Generates valid data for one clinic on the new doctor form.
   */
  static clinic(overrides: Partial<ClinicDetails> = {}): ClinicDetails {
    return {
      governorate: 'القاهرة',
      area: 'مدينة نصر',
      address: 'Cairo, Test Street, Building 1',
      phone: this.uniquePhoneNumber(),
      ...overrides,
    };
  }

  /**
   * Generates valid data for the first step of doctor phone verification.
   *
   * @param phone      Phone number of a doctor registered through the new doctor form
   * @param overrides  Optional field overrides
   */
  static phoneVerificationDetails(
    phone: string,
    overrides: Partial<PhoneVerificationDetails> = {},
  ): PhoneVerificationDetails {
    const password = overrides.password ?? 'Password@123';
    return {
      phone,
      email: this.uniqueEmail(),
      password,
      confirmPassword: password,
      ...overrides,
    };
  }

  // ─── Pre-Provisioned Account Accessors ─────────────────────────────────────

  /**
   * Returns the admin account credentials loaded from the Config.
   * These credentials must be set in the `.env` file.
   *
   * @example
   * const admin = TestData.adminUser();
   * await loginPage.login(admin.username, admin.password);
   */
  static adminUser(): TestUser {
    return {
      username: Config.credentials.admin.username,
      password: Config.credentials.admin.password,
    };
  }

  /**
   * Returns a test user object with overridable defaults.
   * Useful for UI login tests with a known account.
   */
  static testUser(overrides: Partial<TestUser> = {}): TestUser {
    return {
      username: '+201012210192',
      password: 'Password@123',
      ...overrides,
    };
  }
}
