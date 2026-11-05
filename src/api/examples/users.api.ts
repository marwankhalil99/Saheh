/**
 * ============================================================
 * USERS API EXAMPLE — src/api/examples/users.api.ts
 * ============================================================
 * Example CRUD service for a generic /users REST resource.
 * Demonstrates the Service Object Layer pattern.
 *
 * Used by:
 *   - tests/api/users.api.spec.ts
 * ============================================================
 */

import { BaseApiClient } from '../base.api';
import type { User, ApiRequestOptions, ApiResponse } from '../../types';

export class UsersApi extends BaseApiClient {
  /**
   * Returns all users.
   * Endpoint: GET /users
   */
  async getAll<T = User[]>(options?: ApiRequestOptions): Promise<ApiResponse<T>> {
    this.log.step('Get all users');
    return this.get<T>('/users', options);
  }

  /**
   * Returns a single user by ID.
   * Endpoint: GET /users/:id
   */
  async getById<T = User>(id: number, options?: ApiRequestOptions): Promise<ApiResponse<T>> {
    this.log.step(`Get user by ID: ${id}`);
    return this.get<T>(`/users/${id}`, options);
  }

  /**
   * Creates a new user.
   * Endpoint: POST /users
   */
  async create<T = User>(payload: Omit<User, 'id'>, options?: ApiRequestOptions): Promise<ApiResponse<T>> {
    this.log.step(`Create user: ${payload.email}`);
    return this.post<T>('/users', { ...options, data: payload });
  }

  /**
   * Replaces a user entirely.
   * Endpoint: PUT /users/:id
   */
  async update<T = User>(id: number, payload: User, options?: ApiRequestOptions): Promise<ApiResponse<T>> {
    this.log.step(`Update user ID: ${id}`);
    return this.put<T>(`/users/${id}`, { ...options, data: payload });
  }

  /**
   * Deletes a user by ID.
   * Endpoint: DELETE /users/:id
   */
  async remove<T = void>(id: number, options?: ApiRequestOptions): Promise<ApiResponse<T>> {
    this.log.step(`Delete user ID: ${id}`);
    return this.delete<T>(`/users/${id}`, options);
  }
}
