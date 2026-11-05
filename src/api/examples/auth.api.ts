/**
 * ============================================================
 * AUTH API EXAMPLE — src/api/examples/auth.api.ts
 * ============================================================
 * Generic/template example of an Auth service targeting
 * standard RESTful auth endpoints (/auth/login, /auth/logout).
 *
 * ⚠️  This is a template/example file.
 *     The ACTIVE Saheh service is in src/api/services/auth.api.ts
 *
 * Used by:
 *   - tests/api/users.api.spec.ts (as setup for the Users suite)
 * ============================================================
 */

import { BaseApiClient } from '../base.api';
import type { Credentials, AuthToken, ApiRequestOptions, ApiResponse } from '../../types';

export class AuthApi extends BaseApiClient {
  /**
   * Authenticates a user and returns an access token.
   * Endpoint: POST /auth/login
   */
  async login<T = AuthToken>(
    credentials: Credentials,
    options?: ApiRequestOptions,
  ): Promise<ApiResponse<T>> {
    this.log.step(`Login: ${credentials.username}`);
    return this.post<T>('/auth/login', { ...options, data: credentials });
  }

  /**
   * Refreshes an expired access token.
   * Endpoint: POST /auth/refresh
   */
  async refreshToken<T = AuthToken>(
    refreshToken: string,
    options?: ApiRequestOptions,
  ): Promise<ApiResponse<T>> {
    this.log.step('Refresh token');
    return this.post<T>('/auth/refresh', { ...options, data: { refreshToken } });
  }

  /**
   * Logs out the current user session.
   * Endpoint: POST /auth/logout
   */
  async logout<T = void>(options?: ApiRequestOptions): Promise<ApiResponse<T>> {
    this.log.step('Logout');
    return this.post<T>('/auth/logout', options);
  }
}
