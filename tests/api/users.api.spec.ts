/**
 * ============================================================
 * USERS API EXAMPLE TEST SUITE
 * tests/api/users.api.spec.ts
 * ============================================================
 * Example CRUD test suite for a generic /users resource.
 * Demonstrates manual lifecycle management (beforeAll/afterAll)
 * as an alternative to fixture injection.
 *
 * Pattern: Manual instantiation (no fixtures)
 *   let usersApi: UsersApi;
 *   test.beforeAll(async () => { usersApi = new UsersApi(); await usersApi.init(); });
 *   test.afterAll(async () => { await usersApi.dispose(); });
 *
 * ⚠️ Note from architecture review (doc 09):
 *   This pattern requires more boilerplate than fixture injection.
 *   Consider migrating to fixtures for consistency.
 * ============================================================
 */

import { test, expect } from '@playwright/test';
import { UsersApi } from '../../src/api/examples/users.api';
import { AuthApi } from '../../src/api/examples/auth.api';
import type { User } from '../../src/types';

// ─── Shared State ────────────────────────────────────────────────────────────

let usersApi: UsersApi;
let authApi: AuthApi;
let createdUserId: number;

// ─── Suite Lifecycle ─────────────────────────────────────────────────────────

test.beforeAll(async () => {
  authApi = new AuthApi();
  await authApi.init();

  usersApi = new UsersApi();
  await usersApi.init();
});

test.afterAll(async () => {
  await authApi.dispose();
  await usersApi.dispose();
});

// ─── CRUD Test Cases ──────────────────────────────────────────────────────────

test.describe('Users API — CRUD Operations', () => {

  test('TC-USR-01: Should retrieve a list of all users', async () => {
    const response = await usersApi.getAll<User[]>();

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
  });

  test('TC-USR-02: Should create a new user successfully', async () => {
    const newUser: Omit<User, 'id'> = {
      name: 'Test Automation User',
      username: `auto_${Date.now()}`,
      email: `auto_${Date.now()}@test.example.com`,
    };

    const response = await usersApi.create<User>(newUser);

    expect([200, 201]).toContain(response.status);
    expect(response.body).toBeDefined();
    expect(response.body.email).toBe(newUser.email);

    // Store for subsequent tests
    createdUserId = response.body.id ?? 1;
  });

  test('TC-USR-03: Should retrieve a single user by ID', async () => {
    const response = await usersApi.getById<User>(1);

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(1);
    expect(response.body.email).toBeDefined();
  });

  test('TC-USR-04: Should update an existing user', async () => {
    const updatedUser: User = {
      id: 1,
      name: 'Updated Name',
      username: 'updated_user',
      email: 'updated@example.com',
    };

    const response = await usersApi.update<User>(1, updatedUser);

    expect(response.status).toBe(200);
    expect(response.body.name).toBe('Updated Name');
  });

  test('TC-USR-05: Should delete a user by ID', async () => {
    const response = await usersApi.remove(1);

    expect([200, 204]).toContain(response.status);
  });

  test('TC-USR-06: Should return 404 for a non-existent user ID', async () => {
    const response = await usersApi.getById(999999, { allowNon2xx: true });

    expect(response.status).toBe(404);
  });
});
