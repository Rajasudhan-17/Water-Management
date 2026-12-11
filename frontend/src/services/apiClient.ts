/**
 * Centralized API client for the Campus Water Management System.
 * Handles baseURL resolution, timeouts, latency calculation, and error normalization.
 */

function resolveApiBaseUrl(): string {
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  if (!envUrl || envUrl.includes('://backend') || envUrl.includes('http://backend')) {
    return '';
  }
  return envUrl;
}

const API_BASE_URL = resolveApiBaseUrl();

export class ApiError extends Error {
  public status: number;
  public details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export interface RequestOptions extends RequestInit {
  timeoutMs?: number;
}

export const apiClientDefaults = {
  baseURL: API_BASE_URL ? `${API_BASE_URL}/api/v1` : '/api/v1',
  headers: {
    common: {} as Record<string, string>,
  },
};

export async function fetchWithTimeout<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<{ data: T; latencyMs: number }> {
  const { timeoutMs = 8000, ...fetchOptions } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
  const startTime = performance.now();

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...apiClientDefaults.headers.common,
        ...fetchOptions.headers,
      },
    });

    const latencyMs = Math.round(performance.now() - startTime);

    if (!response.ok) {
      let errorDetails: unknown;
      try {
        errorDetails = await response.json();
      } catch {
        errorDetails = await response.text();
      }
      throw new ApiError(
        `API Request failed with status ${response.status}`,
        response.status,
        errorDetails
      );
    }

    const data = (await response.json()) as T;
    return { data, latencyMs };
  } catch (err: unknown) {
    if (err instanceof ApiError) {
      throw err;
    }
    const message =
      err instanceof DOMException && err.name === 'AbortError'
        ? `Request timed out after ${timeoutMs}ms`
        : err instanceof Error
        ? err.message
        : 'Network connection failure';
    throw new ApiError(message, 0);
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function apiGet<T>(endpoint: string, options?: RequestOptions): Promise<T> {
  const { data } = await fetchWithTimeout<T>(endpoint, { method: 'GET', ...options });
  return data;
}

export async function apiPost<T>(endpoint: string, body: unknown, options?: RequestOptions): Promise<T> {
  const { data } = await fetchWithTimeout<T>(endpoint, {
    method: 'POST',
    body: JSON.stringify(body),
    ...options,
  });
  return data;
}

export async function apiPut<T>(endpoint: string, body: unknown, options?: RequestOptions): Promise<T> {
  const { data } = await fetchWithTimeout<T>(endpoint, {
    method: 'PUT',
    body: JSON.stringify(body),
    ...options,
  });
  return data;
}

export async function apiDelete<T = void>(endpoint: string, options?: RequestOptions): Promise<T> {
  const { data } = await fetchWithTimeout<T>(endpoint, { method: 'DELETE', ...options });
  return data;
}

export const apiClient = {
  get: <T = any>(endpoint: string, options?: RequestOptions) => {
    const target = endpoint.startsWith('/api/v1') ? endpoint : `/api/v1${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
    return apiGet<T>(target, options).then((data) => ({ data }));
  },
  post: <T = any>(endpoint: string, body?: unknown, options?: RequestOptions) => {
    const target = endpoint.startsWith('/api/v1') ? endpoint : `/api/v1${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
    return apiPost<T>(target, body, options).then((data) => ({ data }));
  },
  put: <T = any>(endpoint: string, body?: unknown, options?: RequestOptions) => {
    const target = endpoint.startsWith('/api/v1') ? endpoint : `/api/v1${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
    return apiPut<T>(target, body, options).then((data) => ({ data }));
  },
  delete: <T = any>(endpoint: string, options?: RequestOptions) => {
    const target = endpoint.startsWith('/api/v1') ? endpoint : `/api/v1${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
    return apiDelete<T>(target, options).then((data) => ({ data }));
  },
  defaults: apiClientDefaults,
};
