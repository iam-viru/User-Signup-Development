import type { ApiResponse } from '../types';
import { logError } from '../utils/errorHandler';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  /** Number of retry attempts on network/5xx errors (default: 0) */
  retries?: number;
  /** Delay between retries in ms (default: 1000) */
  retryDelay?: number;
  /** Request timeout in ms (default: 10000) */
  timeout?: number;
}

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> {
  const {
    method = 'GET',
    body,
    headers = {},
    retries = 0,
    retryDelay = 1000,
    timeout = 10000,
  } = options;

  let attempt = 0;

  while (true) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(path, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      let data: T | null = null;
      let error: string | null = null;

      try {
        const json = await response.json();
        if (response.ok) {
          data = json as T;
        } else {
          error = (json as { error?: string; message?: string }).error
            ?? (json as { message?: string }).message
            ?? `Request failed with status ${response.status}`;
        }
      } catch {
        if (!response.ok) {
          error = `Request failed with status ${response.status}`;
        }
      }

      // Retry on 5xx
      if (!response.ok && response.status >= 500 && attempt < retries) {
        attempt++;
        await sleep(retryDelay * attempt);
        continue;
      }

      return { data, error, status: response.status };
    } catch (err) {
      clearTimeout(timeoutId);

      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      const errorMessage = isAbort ? 'Request timed out.' : 'Network error. Please check your connection.';

      if (attempt < retries && !isAbort) {
        attempt++;
        logError('apiClient retry', err);
        await sleep(retryDelay * attempt);
        continue;
      }

      logError('apiClient', err);
      return { data: null, error: errorMessage, status: 0 };
    }
  }
}

export const api = {
  get: <T>(path: string, opts?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...opts, method: 'GET' }),

  post: <T>(path: string, body: unknown, opts?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...opts, method: 'POST', body }),
};
