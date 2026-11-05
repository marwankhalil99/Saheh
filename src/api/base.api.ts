/**
 * ============================================================
 * BASE API CLIENT — src/api/base.api.ts
 * ============================================================
 * The foundation of the entire API testing layer.
 *
 * Responsibilities:
 *   - Wraps Playwright's APIRequestContext lifecycle (init/dispose)
 *   - Implements typed HTTP methods: get, post, put, patch, delete
 *   - Auto-injects headers: Content-Type, X-Api-Key, Authorization
 *   - Measures latency: responseTime = Date.now() - start
 *   - Parses and wraps responses into ApiResponse<T>
 *   - Throws on non-2xx unless allowNon2xx: true
 *
 * Inheritance:
 *   AuthApi     extends BaseApiClient
 *   UsersApi    extends BaseApiClient
 *   (any future API service extends BaseApiClient)
 * ============================================================
 */

import { request, APIRequestContext } from '@playwright/test';
import { Config } from '../config';
import { Logger } from '../utils/logger';
import type { ApiResponse, ApiRequestOptions } from '../types';

export abstract class BaseApiClient {
  protected requestContext!: APIRequestContext;
  protected readonly baseUrl: string;
  protected readonly log: Logger;

  /** The Bearer token injected into Authorization header after login */
  private authToken = '';
  /** The API key injected into X-Api-Key header */
  private readonly apiKey: string;

  constructor(baseUrl?: string) {
    this.baseUrl = (baseUrl ?? Config.apiBaseUrl).replace(/\/+$/, '');
    this.apiKey = Config.apiKey;
    this.log = new Logger(this.constructor.name);
  }

  // ─── Lifecycle ───────────────────────────────────────────────────────────────

  /**
   * Initializes the underlying Playwright APIRequestContext.
   * Must be called before any HTTP method is used.
   * Called automatically by Playwright fixtures.
   *
   * @param extraHeaders Additional headers merged with the default set
   */
  async init(extraHeaders: Record<string, string> = {}): Promise<void> {
    this.requestContext = await request.newContext({
      baseURL: this.baseUrl,
      extraHTTPHeaders: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(this.apiKey ? { 'X-Api-Key': this.apiKey } : {}),
        ...extraHeaders,
      },
    });
    this.log.debug(`Initialized APIRequestContext for ${this.baseUrl}`);
  }

  /**
   * Disposes the underlying APIRequestContext, releasing HTTP connections.
   * Called automatically by Playwright fixtures after each test.
   */
  async dispose(): Promise<void> {
    if (this.requestContext) {
      await this.requestContext.dispose();
      this.log.debug('APIRequestContext disposed');
    }
  }

  /**
   * Sets the Bearer token used for authenticated requests.
   * Call this after a successful login to persist auth across test steps.
   */
  setAuthToken(token: string): void {
    this.authToken = token;
    this.log.debug('Auth token updated');
  }

  // ─── HTTP Methods ────────────────────────────────────────────────────────────

  protected async get<T = unknown>(
    endpoint: string,
    options?: ApiRequestOptions,
  ): Promise<ApiResponse<T>> {
    return this.sendRequest<T>('GET', endpoint, options);
  }

  protected async post<T = unknown>(
    endpoint: string,
    options?: ApiRequestOptions,
  ): Promise<ApiResponse<T>> {
    return this.sendRequest<T>('POST', endpoint, options);
  }

  protected async put<T = unknown>(
    endpoint: string,
    options?: ApiRequestOptions,
  ): Promise<ApiResponse<T>> {
    return this.sendRequest<T>('PUT', endpoint, options);
  }

  protected async patch<T = unknown>(
    endpoint: string,
    options?: ApiRequestOptions,
  ): Promise<ApiResponse<T>> {
    return this.sendRequest<T>('PATCH', endpoint, options);
  }

  protected async delete<T = unknown>(
    endpoint: string,
    options?: ApiRequestOptions,
  ): Promise<ApiResponse<T>> {
    return this.sendRequest<T>('DELETE', endpoint, options);
  }

  // ─── Core Request Engine ─────────────────────────────────────────────────────

  private async sendRequest<T>(
    method: string,
    endpoint: string,
    options: ApiRequestOptions = {},
  ): Promise<ApiResponse<T>> {
    if (!this.requestContext) {
      throw new Error(
        `[${this.constructor.name}] requestContext is not initialized. Did you forget to call init()?`,
      );
    }

    const { headers = {}, params, data, timeout = 30_000, allowNon2xx = false, token } = options;

    // Build the full URL with optional query parameters
    const url = this.buildUrl(endpoint, params);

    // Merge per-request headers with the auth token
    const authHeader = token ?? this.authToken;
    const mergedHeaders: Record<string, string> = {
      ...(authHeader ? { Authorization: `Bearer ${authHeader}` } : {}),
      ...headers,
    };

    this.log.info(`→ ${method} ${url}`);

    const start = Date.now();

    const response = await this.requestContext.fetch(url, {
      method,
      headers: mergedHeaders,
      ...(data !== undefined ? { data: JSON.stringify(data) } : {}),
      timeout,
    });

    const responseTime = Date.now() - start;
    const status = response.status();

    // Attempt to parse body as JSON; fall back to raw text
    let body: T;
    const contentType = response.headers()['content-type'] ?? '';
    if (contentType.includes('application/json')) {
      body = (await response.json()) as T;
    } else {
      body = (await response.text()) as unknown as T;
    }

    this.log.info(`← ${status} ${url} (${responseTime}ms)`);

    if (!allowNon2xx && (status < 200 || status >= 300)) {
      const bodyStr = typeof body === 'string' ? body : JSON.stringify(body, null, 2);
      throw new Error(
        `[${this.constructor.name}] ${method} ${url} returned HTTP ${status}:\n${bodyStr}`,
      );
    }

    return {
      status,
      headers: response.headers() as Record<string, string>,
      body,
      responseTime,
    };
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────────

  private buildUrl(
    endpoint: string,
    params?: Record<string, string | number | boolean>,
  ): string {
    // If the endpoint is already an absolute URL, use it as-is
    const url = endpoint.startsWith('http') ? endpoint : `${this.baseUrl}${endpoint}`;
    if (!params || Object.keys(params).length === 0) return url;
    const qs = Object.entries(params)
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
      .join('&');
    return `${url}?${qs}`;
  }
}
