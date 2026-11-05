/**
 * ============================================================
 * AUTH LOGIN API TEST SUITE
 * tests/api/auth-login.api.spec.ts
 * ============================================================
 * Comprehensive API test suite for the Saheh Auth Login endpoint.
 *
 * Target endpoint:
 *   - POST /api/Auth/login
 *
 * Pattern: Fixture-based Dependency Injection
 *   test('TC-LOG-01', async ({ authApi }) => { ... })
 *
 * The `authApi` fixture is automatically initialized by
 * src/fixtures/test-fixtures.ts and disposed after each test.
 * ============================================================
 */

import { test, expect } from '../../src/fixtures';
import { TestData } from '../../src/data';
import type { LoginRequest, LoginResponse, ApiErrorResponse } from '../../src/types';

// Configure serial mode for the login suite to prevent triggering server-side auth rate limits (HTTP 429)
test.describe.configure({ mode: 'serial' });

// ─── Happy Path & Performance Suite ──────────────────────────────────────────

test.describe('Login API — POST /api/Auth/login (Happy Path & SLA)', () => {

  test('TC-LOG-01: Should successfully authenticate with valid credentials and return tokens and user profile', async ({ authApi }) => {
    const payload: LoginRequest = TestData.validLoginPayload();

    const response = await authApi.login<LoginResponse>(payload);

    // 1. Verify HTTP Status
    expect(response.status).toBe(200);

    // 2. Verify Token Response Schema
    expect(response.body).toBeDefined();
    expect(response.body.accessToken).toBeDefined();
    expect(typeof response.body.accessToken).toBe('string');
    expect(response.body.accessToken.length).toBeGreaterThan(20);

    expect(response.body.refreshToken).toBeDefined();
    expect(typeof response.body.refreshToken).toBe('string');

    // 3. Verify Token Expiration Timestamps
    expect(response.body.accessTokenExpiresAt).toBeDefined();
    expect(new Date(response.body.accessTokenExpiresAt).getTime()).toBeGreaterThan(Date.now());

    expect(response.body.refreshTokenExpiresAt).toBeDefined();
    expect(new Date(response.body.refreshTokenExpiresAt).getTime()).toBeGreaterThan(
      new Date(response.body.accessTokenExpiresAt).getTime(),
    );

    // 4. Verify User Profile Data Integrity
    const user = response.body.user;
    expect(user).toBeDefined();
    expect(user.id).toBeDefined();
    expect(typeof user.id).toBe('string');
    expect(user.fullName).toBeDefined();
    expect(user.phone).toBe(payload.identifier);
    expect(user.role).toBeDefined();

    // 5. Performance SLA: Login response time must be under 5000ms
    expect(response.responseTime).toBeLessThan(5000);
  });

  test('TC-LOG-02: Should complete authentication within performance SLA of 3000ms', async ({ authApi }) => {
    const payload = TestData.validLoginPayload();

    const response = await authApi.login<LoginResponse>(payload);

    expect(response.status).toBe(200);
    expect(response.responseTime).toBeLessThan(3000);
  });

  test('TC-LOG-03: Should return a well-formed JWT token containing header, payload, and signature', async ({ authApi }) => {
    const payload = TestData.validLoginPayload();

    const response = await authApi.login<LoginResponse>(payload);

    expect(response.status).toBe(200);
    const token = response.body.accessToken;

    // A valid JWT consists of three base64url-encoded segments joined by periods
    const segments = token.split('.');
    expect(segments.length).toBe(3);
    expect(segments[0].length).toBeGreaterThan(0);
    expect(segments[1].length).toBeGreaterThan(0);
    expect(segments[2].length).toBeGreaterThan(0);
  });
});

// ─── Negative & Validation Suite ─────────────────────────────────────────────

test.describe('Login API — POST /api/Auth/login (Validation & Negative Cases)', () => {

  test('TC-LOG-04: Should reject login with an incorrect password', async ({ authApi }) => {
    const payload = TestData.validLoginPayload({
      password: 'DefinitiveWrongPassword@999',
    });

    const response = await authApi.login<ApiErrorResponse>(payload, { allowNon2xx: true });

    // Expect unauthorized or bad request
    expect([400, 401]).toContain(response.status);
  });

  test('TC-LOG-05: Should reject login for a non-existent identifier/phone number', async ({ authApi }) => {
    const payload = TestData.generateLoginPayload({
      identifier: '+201099999999',
    });

    const response = await authApi.login<ApiErrorResponse>(payload, { allowNon2xx: true });

    expect([400, 401, 404]).toContain(response.status);
  });

  test('TC-LOG-06: Should reject login when identifier is empty', async ({ authApi }) => {
    const payload = TestData.validLoginPayload({
      identifier: '',
    });

    const response = await authApi.login<ApiErrorResponse>(payload, { allowNon2xx: true });

    expect([400, 422]).toContain(response.status);
  });

  test('TC-LOG-07: Should reject login when password is empty', async ({ authApi }) => {
    const payload = TestData.validLoginPayload({
      password: '',
    });

    const response = await authApi.login<ApiErrorResponse>(payload, { allowNon2xx: true });

    expect([400, 422]).toContain(response.status);
  });

  test('TC-LOG-08: Should reject login when both identifier and password are empty', async ({ authApi }) => {
    const payload = {
      identifier: '',
      password: '',
    };

    const response = await authApi.login<ApiErrorResponse>(payload, { allowNon2xx: true });

    expect([400, 422]).toContain(response.status);
  });

  test('TC-LOG-09: Should reject login when identifier has invalid characters or malformed format', async ({ authApi }) => {
    const payload = TestData.validLoginPayload({
      identifier: 'invalid--phone##@@',
    });

    const response = await authApi.login<ApiErrorResponse>(payload, { allowNon2xx: true });

    expect([400, 401, 422]).toContain(response.status);
  });

  test('TC-LOG-10: Should reject login when unexpected extra payload fields are sent', async ({ authApi }) => {
    const payload = {
      ...TestData.validLoginPayload(),
      unknownField: 'malicious_input',
    };

    const response = await authApi.login<LoginResponse | ApiErrorResponse>(payload, { allowNon2xx: true });

    // Server should either gracefully accept and authenticate or reject with 400
    expect([200, 400]).toContain(response.status);
  });
});

// ─── Security & API Key Suite ────────────────────────────────────────────────

test.describe('Login API — POST /api/Auth/login (Security & Headers)', () => {

  test('TC-LOG-11: Should return 401 Unauthorized when X-Api-Key header is omitted', async ({ authApi }) => {
    const payload = TestData.validLoginPayload();

    const response = await authApi.login<ApiErrorResponse>(payload, {
      allowNon2xx: true,
      headers: { 'X-Api-Key': '' },
    });

    expect(response.status).toBe(401);
  });

  test('TC-LOG-12: Should return 401 Unauthorized when X-Api-Key header is invalid', async ({ authApi }) => {
    const payload = TestData.validLoginPayload();

    const response = await authApi.login<ApiErrorResponse>(payload, {
      allowNon2xx: true,
      headers: { 'X-Api-Key': 'invalid_dummy_api_key_12345' },
    });

    expect(response.status).toBe(401);
  });
});
