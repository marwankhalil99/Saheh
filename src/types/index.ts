/**
 * ============================================================
 * SHARED TYPE CONTRACTS — src/types/index.ts
 * ============================================================
 * Central repository for all TypeScript interfaces and types
 * used across the framework. Importing from here ensures
 * consistency between test data generators, API clients,
 * and test assertions.
 *
 * No runtime code lives here — pure type definitions only.
 * ============================================================
 */

// ─── Generic API Response Envelope ───────────────────────────────────────────

/**
 * Standard wrapper returned by every BaseApiClient method.
 * The generic parameter `T` represents the shape of `body`.
 *
 * @example
 * const response: ApiResponse<RegisterResponse> = await authApi.register(payload);
 * console.log(response.status);        // 200
 * console.log(response.body.message);  // "Registered successfully"
 * console.log(response.responseTime);  // 420 (ms)
 */
export interface ApiResponse<T = unknown> {
  status: number;
  headers: Record<string, string>;
  body: T;
  responseTime: number;
}

/**
 * Options that can be passed to any BaseApiClient method to override
 * default request behavior.
 */
export interface ApiRequestOptions {
  /** Additional HTTP headers to merge with the defaults */
  headers?: Record<string, string>;
  /** URL query parameters appended to the endpoint */
  params?: Record<string, string | number | boolean>;
  /** Request body payload (for POST, PUT, PATCH) */
  data?: unknown;
  /** Override the default 30s timeout for this request (ms) */
  timeout?: number;
  /**
   * When true, prevents BaseApiClient from throwing on non-2xx responses.
   * Use this for negative test cases (e.g. validating a 400 Bad Request).
   */
  allowNon2xx?: boolean;
  /** Bearer token to override the default authToken for this single request */
  token?: string;
}

// ─── Saheh Auth API Models ────────────────────────────────────────────────────

/**
 * Request body for POST /api/Auth/register
 */
export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  countryCode: string;
  phoneNumber: string;
}

/**
 * Success response body from POST /api/Auth/register
 */
export interface RegisterResponse {
  message: string;
  /** Masked phone number, e.g. "+201*******92" */
  phoneNumber: string;
  verificationRequired: boolean;
  expiresInMinutes: number;
}

/**
 * Request body for POST /api/Auth/confirm-mobile
 */
export interface ConfirmMobileRequest {
  phoneNumber: string;
  otp: string;
}

/**
 * Success response body from POST /api/Auth/confirm-mobile
 */
export interface ConfirmMobileResponse {
  message: string;
  verified: boolean;
}

/**
 * Request body for POST /api/Auth/login
 */
export interface LoginRequest {
  identifier: string;
  password: string;
}

/**
 * User profile object returned in Auth login response
 */
export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  mustChangePassword?: boolean;
  dateOfBirth?: string | null;
  gender?: string | null;
}

/**
 * Success response body from POST /api/Auth/login
 */
export interface LoginResponse {
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
  user: AuthUser;
}

// ─── Generic Auth Models (Examples) ──────────────────────────────────────────

/**
 * Simple credential pair for login endpoints
 */
export interface Credentials {
  username: string;
  password: string;
}

/**
 * Authentication token returned after a successful login
 */
export interface AuthToken {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
}

// ─── Error Response Model ─────────────────────────────────────────────────────

/**
 * Standard error envelope returned by the backend on non-2xx responses.
 */
export interface ApiErrorResponse {
  /** Human-readable error message */
  message?: string;
  /** Machine-readable error code */
  error?: string;
  /** HTTP status code echoed back in the body */
  statusCode?: number;
  /** Array of field-level validation errors */
  errors?: Record<string, string[]>;
}

// ─── User Models ───────────────────────────────────────────────────────────────

/**
 * Represents a test user account (pre-provisioned or dynamically created)
 */
export interface TestUser {
  username: string;
  password: string;
}

/**
 * Represents a user profile object returned by the backend
 */
export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string | null;
  dateOfBirth: string | null;
}

// ─── Doctor Web Portal Models ─────────────────────────────────────────────────

/**
 * Values for the new doctor form. Select fields hold the visible Arabic label.
 */
export interface DoctorRegistration {
  nameAr: string;
  nameEn: string;
  specialty: string;
  phone: string;
  degree: string;
  /** Optional: clinics can be added at registration or later */
  clinic?: ClinicDetails;
}

/**
 * Values for one clinic on the new doctor form.
 */
export interface ClinicDetails {
  governorate: string;
  area: string;
  address: string;
  phone: string;
}

/**
 * A doctor with a completed account, ready to log in.
 */
export interface VerifiedDoctor {
  phone: string;
  password: string;
}

/**
 * Values for the first step of doctor phone verification.
 */
export interface PhoneVerificationDetails {
  phone: string;
  email: string;
  password: string;
  confirmPassword: string;
}

// ─── Generic CRUD Models (Example Service) ────────────────────────────────────

/**
 * Generic user resource used by the example Users API service
 */
export interface User {
  id?: number;
  name: string;
  username: string;
  email: string;
}
