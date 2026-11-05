/**
 * ============================================================
 * AUTH REGISTRATION API TEST SUITE
 * tests/api/auth-register.api.spec.ts
 * ============================================================
 * Comprehensive API test suite for the Saheh Auth registration
 * and mobile confirmation endpoints.
 *
 * Target endpoints:
 *   - POST /api/Auth/register
 *   - POST /api/Auth/confirm-mobile
 *
 * Pattern: Fixture-based Dependency Injection
 *   test('TC-REG-01', async ({ authApi }) => { ... })
 *
 * The `authApi` fixture is automatically initialized by
 * src/fixtures/test-fixtures.ts and disposed after each test.
 * ============================================================
 */

import { test, expect } from '../../src/fixtures';
import { TestData } from '../../src/data';
import type { RegisterRequest, ApiErrorResponse } from '../../src/types';

// ─── Registration Test Suite ──────────────────────────────────────────────────

test.describe('Registration API — POST /api/Auth/register', () => {

  test('TC-REG-01: Should successfully register a new user with valid details', async ({ authApi }) => {
    const payload: RegisterRequest = TestData.generateRegisterPayload();

    const response = await authApi.register(payload);

    // Verify HTTP Status
    expect([200, 201]).toContain(response.status);

    // Verify Response Schema & Business Rules
    expect(response.body).toBeDefined();
    expect(response.body.verificationRequired).toBe(true);
    expect(response.body.message).toContain('Registered');
    expect(response.body.expiresInMinutes).toBeGreaterThan(0);

    // Verify phone number is masked in response (data privacy)
    expect(response.body.phoneNumber).toBeDefined();
    expect(typeof response.body.phoneNumber).toBe('string');
    expect(response.body.phoneNumber).toContain('*');

    // Performance SLA assertion: registration must complete within 5s
    expect(response.responseTime).toBeLessThan(5000);
  });

  test('TC-REG-02: Should complete registration within the performance SLA of 3000ms', async ({ authApi }) => {
    const payload = TestData.generateRegisterPayload();

    const response = await authApi.register(payload);

    expect([200, 201]).toContain(response.status);
    expect(response.responseTime).toBeLessThan(3000);
  });

  test('TC-REG-03: Should reject registration when password and confirmPassword do not match', async ({ authApi }) => {
    const payload = TestData.generateRegisterPayload({
      password: 'Password@123',
      confirmPassword: 'MismatchPassword@999',
    });

    const response = await authApi.register<ApiErrorResponse>(payload, { allowNon2xx: true });

    expect([400, 422]).toContain(response.status);
  });

  test('TC-REG-04: Should reject registration with an invalid email format', async ({ authApi }) => {
    const payload = TestData.generateRegisterPayload({
      email: 'not-a-valid-email',
    });

    const response = await authApi.register<ApiErrorResponse>(payload, { allowNon2xx: true });

    expect([400, 422]).toContain(response.status);
  });

  test('TC-REG-05: Should reject registration when password is empty', async ({ authApi }) => {
    const payload = TestData.generateRegisterPayload({
      password: '',
      confirmPassword: '',
    });

    const response = await authApi.register<ApiErrorResponse>(payload, { allowNon2xx: true });

    expect([400, 422]).toContain(response.status);
  });

  test('TC-REG-06: Should reject registration when phoneNumber is missing', async ({ authApi }) => {
    const payload = TestData.generateRegisterPayload({
      phoneNumber: '',
    });

    const response = await authApi.register<ApiErrorResponse>(payload, { allowNon2xx: true });

    expect([400, 422]).toContain(response.status);
  });

  test('TC-REG-07: Should reject a duplicate registration for an already-registered email', async ({ authApi }) => {
    // Register the user once successfully
    const payload = TestData.generateRegisterPayload();
    const firstResponse = await authApi.register(payload);
    expect([200, 201]).toContain(firstResponse.status);

    // Attempt to register the same user again
    const duplicateResponse = await authApi.register<ApiErrorResponse>(payload, { allowNon2xx: true });

    expect([400, 409, 422]).toContain(duplicateResponse.status);
  });

  test('TC-REG-08: Should return 401 when X-Api-Key header is missing', async ({ authApi }) => {
    const payload = TestData.generateRegisterPayload();

    // Override headers to omit the API key
    const response = await authApi.register<ApiErrorResponse>(payload, {
      allowNon2xx: true,
      headers: { 'X-Api-Key': '' },
    });

    expect(response.status).toBe(401);
  });
});

// ─── Mobile Confirmation Test Suite ─────────────────────────────────────────

test.describe('Mobile Confirmation API — POST /api/Auth/confirm-mobile', () => {

  test('TC-CONF-01: Should return 400 when OTP is invalid for a registered phone number', async ({ authApi }) => {
    // Register a user to obtain a real phone number
    const regPayload = TestData.generateRegisterPayload();
    const regResponse = await authApi.register(regPayload);
    expect([200, 201]).toContain(regResponse.status);

    // Attempt confirmation with an incorrect OTP
    const confirmPayload = TestData.generateConfirmMobilePayload(regPayload.phoneNumber, {
      otp: '000000', // Deliberately wrong OTP
    });
    const response = await authApi.confirmMobile<ApiErrorResponse>(confirmPayload, { allowNon2xx: true });

    expect([400, 401, 422]).toContain(response.status);
  });

  test('TC-CONF-02: Should return 400 when phoneNumber is empty in confirm-mobile request', async ({ authApi }) => {
    const confirmPayload = TestData.generateConfirmMobilePayload('', { otp: '123456' });

    const response = await authApi.confirmMobile<ApiErrorResponse>(confirmPayload, { allowNon2xx: true });

    expect([400, 422]).toContain(response.status);
  });

  test('TC-CONF-03: Should return 400 when OTP is empty in confirm-mobile request', async ({ authApi }) => {
    const confirmPayload = TestData.generateConfirmMobilePayload('01012345678', { otp: '' });

    const response = await authApi.confirmMobile<ApiErrorResponse>(confirmPayload, { allowNon2xx: true });

    expect([400, 422]).toContain(response.status);
  });
});
