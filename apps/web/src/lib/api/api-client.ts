import type { ApiFailure, ApiSuccess } from '@smart-waste/shared';

import { ApiError } from './api-error';
import { tokenStore } from './auth-token-store';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
}

let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (isRefreshing && refreshPromise) {
    return refreshPromise;
  }

  isRefreshing = true;
  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      if (!res.ok) {
        tokenStore.clearToken();
        return null;
      }

      const json: ApiSuccess<{ accessToken: string }> = await res.json();
      const newToken = json.data?.accessToken || null;
      tokenStore.setToken(newToken);
      return newToken;
    } catch {
      tokenStore.clearToken();
      return null;
    } finally {
      isRefreshing = false;
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function apiClient<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers = {}, params, ...customConfig } = options;

  let url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += (url.includes('?') ? '&' : '?') + queryString;
    }
  }

  const reqHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...(headers as Record<string, string>),
  };

  const token = tokenStore.getToken();
  if (token) {
    reqHeaders.Authorization = `Bearer ${token}`;
  }

  let formattedBody: BodyInit | undefined;
  if (body instanceof FormData) {
    formattedBody = body;
  } else if (body !== undefined) {
    reqHeaders['Content-Type'] = 'application/json';
    formattedBody = JSON.stringify(body);
  }

  const config: RequestInit = {
    method: 'GET',
    headers: reqHeaders,
    credentials: 'include',
    body: formattedBody,
    ...customConfig,
  };

  let response = await fetch(url, config);

  // Handle 401 & single retry after token refresh
  if (response.status === 401 && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/refresh-token')) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      reqHeaders.Authorization = `Bearer ${newToken}`;
      response = await fetch(url, { ...config, headers: reqHeaders });
    }
  }

  if (response.status === 204) {
    return {} as T;
  }

  let data: ApiSuccess<T> | ApiFailure;
  try {
    data = await response.json();
  } catch {
    throw new ApiError(response.status, 'Invalid JSON response from server');
  }

  if (!response.ok || !data.success) {
    const failure = data as ApiFailure;
    throw new ApiError(
      response.status,
      failure?.message || 'An unexpected error occurred',
      failure?.error?.code || 'API_ERROR',
      failure?.error?.fieldErrors,
      failure?.error?.details,
    );
  }

  return (data as ApiSuccess<T>).data;
}

export const api = {
  get: <T>(url: string, options?: RequestOptions) => apiClient<T>(url, { ...options, method: 'GET' }),
  post: <T>(url: string, body?: unknown, options?: RequestOptions) =>
    apiClient<T>(url, { ...options, method: 'POST', body }),
  put: <T>(url: string, body?: unknown, options?: RequestOptions) =>
    apiClient<T>(url, { ...options, method: 'PUT', body }),
  patch: <T>(url: string, body?: unknown, options?: RequestOptions) =>
    apiClient<T>(url, { ...options, method: 'PATCH', body }),
  delete: <T>(url: string, options?: RequestOptions) => apiClient<T>(url, { ...options, method: 'DELETE' }),
};
