import {
  AuthenticationError,
  ForbiddenError,
  NotFoundError,
  RateLimitError,
  ServerError,
  ValidationError,
} from './errors.js';
import { RateLimiter } from './rate-limiter.js';

export interface HttpClientConfig {
  baseUrl: string;
  apiToken: string;
  timeout: number;
  maxRetries: number;
  rateLimiter: RateLimiter;
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  params?: Record<string, string | number | boolean>;
  body?: Record<string, unknown>;
  timeout?: number;
}

export class HttpClient {
  constructor(private readonly config: HttpClientConfig) {}

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const {
      method = 'GET',
      params,
      body,
      timeout = this.config.timeout,
    } = options;

    // Apply rate limiting
    await this.config.rateLimiter.checkLimit();

    // Normalize path with trailing slash to prevent redirects that strip auth headers
    const normalizedPath = path.endsWith('/') ? path : `${path}/`;
    // Join base and path by string concatenation: new URL(path, base) treats a
    // leading-slash path as absolute and drops the base URL's /api/v1 prefix.
    const base = this.config.baseUrl.replace(/\/+$/, '');
    const separator = normalizedPath.startsWith('/') ? '' : '/';
    const url = new URL(`${base}${separator}${normalizedPath}`);

    // Add query parameters
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, value.toString());
      });
    }

    const headers: Record<string, string> = {
      'X_CREWHU_APITOKEN': this.config.apiToken,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'User-Agent': 'wyre-technology/node-crewhu',
    };

    const requestInit: RequestInit = {
      method,
      headers,
      signal: AbortSignal.timeout(timeout),
    };

    if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      requestInit.body = JSON.stringify(body);
    }

    return this.executeWithRetry<T>(url.toString(), requestInit);
  }

  private async executeWithRetry<T>(
    url: string,
    requestInit: RequestInit,
    attempt = 1
  ): Promise<T> {
    try {
      const response = await fetch(url, requestInit);
      return await this.handleResponse<T>(response, url, requestInit, attempt);
    } catch (error) {
      if (attempt < this.config.maxRetries && this.isRetryableError(error)) {
        const delay = Math.min(1000 * Math.pow(2, attempt - 1), 10000);
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.executeWithRetry<T>(url, requestInit, attempt + 1);
      }
      throw error;
    }
  }

  private async handleResponse<T>(
    response: Response,
    url: string,
    requestInit: RequestInit,
    attempt: number
  ): Promise<T> {
    if (response.ok) {
      if (response.status === 204) {
        return {} as T;
      }

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        return response.json() as Promise<T>;
      }

      return {} as T;
    }

    // CRITICAL: Read response body safely - text first, then parse
    let responseBody: unknown;
    const rawText = await response.text();
    try {
      responseBody = JSON.parse(rawText);
    } catch {
      responseBody = rawText;
    }

    // Handle specific error status codes
    switch (response.status) {
      case 401:
        throw new AuthenticationError(
          'Authentication failed. Check your API token.',
          responseBody
        );

      case 403:
        throw new ForbiddenError(
          'Access forbidden. Insufficient permissions.',
          responseBody
        );

      case 404:
        throw new NotFoundError(
          'Resource not found.',
          responseBody
        );

      case 422:
      case 400: {
        const errors = this.extractValidationErrors(responseBody);
        throw new ValidationError(
          'Validation failed.',
          errors,
          responseBody
        );
      }

      case 429: {
        const retryAfter = this.parseRetryAfter(response);
        if (attempt < this.config.maxRetries) {
          await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
          return this.executeWithRetry<T>(url, requestInit, attempt + 1);
        }
        throw new RateLimitError(
          'Rate limit exceeded.',
          retryAfter,
          responseBody
        );
      }

      default:
        if (response.status >= 500) {
          throw new ServerError(
            `Server error: ${response.status}`,
            response.status,
            responseBody
          );
        }
        throw new ServerError(
          `HTTP error: ${response.status}`,
          response.status,
          responseBody
        );
    }
  }

  private extractValidationErrors(responseBody: unknown): Array<{ field: string; message: string }> {
    // Try to extract structured validation errors from various response formats
    if (typeof responseBody === 'object' && responseBody !== null) {
      const body = responseBody as Record<string, unknown>;

      // Common format: { errors: [{ field: string, message: string }] }
      if (Array.isArray(body.errors)) {
        return body.errors.map((error: unknown) => {
          if (typeof error === 'object' && error !== null) {
            const err = error as Record<string, unknown>;
            return {
              field: String(err.field || 'unknown'),
              message: String(err.message || 'Validation error'),
            };
          }
          return { field: 'unknown', message: String(error) };
        });
      }

      // Alternative format: { field1: ['error1', 'error2'], field2: ['error3'] }
      const errors: Array<{ field: string; message: string }> = [];
      for (const [field, messages] of Object.entries(body)) {
        if (Array.isArray(messages)) {
          for (const message of messages) {
            errors.push({ field, message: String(message) });
          }
        }
      }
      if (errors.length > 0) return errors;
    }

    // Fallback to generic error
    return [{ field: 'unknown', message: String(responseBody) }];
  }

  private parseRetryAfter(response: Response): number {
    const retryAfter = response.headers.get('Retry-After');
    if (retryAfter) {
      const seconds = parseInt(retryAfter, 10);
      if (!isNaN(seconds)) {
        return seconds;
      }
    }
    // Default to exponential backoff if no Retry-After header
    return 60;
  }

  private isRetryableError(error: unknown): boolean {
    if (error instanceof RateLimitError) return true;
    if (error instanceof ServerError) return error.statusCode >= 500;
    if (error instanceof Error) {
      // Network errors (ECONNRESET, ETIMEDOUT, etc.)
      return error.message.includes('ECONNRESET') ||
             error.message.includes('ETIMEDOUT') ||
             error.message.includes('ENOTFOUND') ||
             error.name === 'AbortError';
    }
    return false;
  }
}