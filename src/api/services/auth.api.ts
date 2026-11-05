/**
 * ============================================================
 * AUTH API SERVICE (Domain) — src/api/services/auth.api.ts
 * ============================================================
 * Domain service encapsulating the Saheh Authentication API.
 * Targets the real backend at:
 *   - POST /api/Auth/register
 *   - POST /api/Auth/confirm-mobile
 *
 * This is the ACTIVE service used by:
 *   - tests/api/auth-register.api.spec.ts
 *   - src/fixtures/test-fixtures.ts
 * ============================================================
 */

import { BaseApiClient } from '../base.api';
import type {
  RegisterRequest,
  RegisterResponse,
  ConfirmMobileRequest,
  ConfirmMobileResponse,
  LoginRequest,
  LoginResponse,
  ApiRequestOptions,
  ApiResponse,
} from '../../types';

export class AuthApi extends BaseApiClient {
  // ─── Endpoints ───────────────────────────────────────────────────────────────

  /**
   * Registers a new user on the Saheh platform.
   *
   * Endpoint: POST /api/Auth/register
   *
   * @param payload   Registration data (email, password, phone, etc.)
   * @param options   Optional request overrides (allowNon2xx, headers, etc.)
   *
   * @example
   * const payload = TestData.generateRegisterPayload();
   * const response = await authApi.register(payload);
   * expect(response.status).toBe(200);
   */
  async register<T = RegisterResponse>(
    payload: RegisterRequest | Record<string, unknown>,
    options?: ApiRequestOptions,
  ): Promise<ApiResponse<T>> {
    const email = (payload as Partial<RegisterRequest>).email ?? 'unknown';
    this.log.step(`Register: ${email}`);
    return this.post<T>('/api/Auth/register', { ...options, data: payload });
  }

  /**
   * Confirms a user's mobile number using an OTP code.
   *
   * Endpoint: POST /api/Auth/confirm-mobile
   *
   * @param payload   Phone number + OTP code
   * @param options   Optional request overrides
   *
   * @example
   * const response = await authApi.confirmMobile({ phoneNumber: '01012345678', otp: '123456' }, { allowNon2xx: true });
   * expect(response.status).toBe(400); // Invalid OTP
   */
  async confirmMobile<T = ConfirmMobileResponse>(
    payload: ConfirmMobileRequest | Record<string, unknown>,
    options?: ApiRequestOptions,
  ): Promise<ApiResponse<T>> {
    const phone = (payload as Partial<ConfirmMobileRequest>).phoneNumber ?? 'unknown';
    this.log.step(`Confirm Mobile: ${phone}`);
    return this.post<T>('/api/Auth/confirm-mobile', { ...options, data: payload });
  }

  /**
   * Authenticates a user using phone number/identifier and password.
   *
   * Endpoint: POST /api/Auth/login
   *
   * @param payload   Login credentials (identifier + password)
   * @param options   Optional request overrides (allowNon2xx, headers, etc.)
   *
   * @example
   * const response = await authApi.login({
   *   identifier: '+201012210192',
   *   password: 'Password@123',
   * });
   * expect(response.status).toBe(200);
   */
  async login<T = LoginResponse>(
    payload: LoginRequest | Record<string, unknown>,
    options?: ApiRequestOptions,
  ): Promise<ApiResponse<T>> {
    const identifier = (payload as Partial<LoginRequest>).identifier ?? 'unknown';
    this.log.step(`Login: ${identifier}`);
    return this.post<T>('/api/Auth/login', { ...options, data: payload });
  }

  /**
   * Convenience helper that performs registration followed immediately by
   * mobile confirmation. Useful in test setup when you need a confirmed user.
   *
   * @param regPayload    Registration payload
   * @param confirmPayload Confirm-mobile payload (must include the phoneNumber from regPayload)
   * @param options        Optional request overrides applied to both calls
   */
  async registerAndConfirm(
    regPayload: RegisterRequest,
    confirmPayload: ConfirmMobileRequest,
    options?: ApiRequestOptions,
  ): Promise<{ registration: ApiResponse<RegisterResponse>; confirmation: ApiResponse<ConfirmMobileResponse> }> {
    const registration = await this.register<RegisterResponse>(regPayload, options);
    const confirmation = await this.confirmMobile<ConfirmMobileResponse>(confirmPayload, options);
    return { registration, confirmation };
  }
}
