
import axios, { AxiosError } from 'axios';
import type { ApiError } from '@/types';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://study-sprint-ai.onrender.com';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
});

function readCookie(name: string): string | null {
  const match = document.cookie.match(
    new RegExp('(^|;\\s*)' + name + '=([^;]*)')
  );

  return match ? decodeURIComponent(match[2]) : null;
}

// Prevent multiple simultaneous CSRF requests
let csrfPromise: Promise<string> | null = null;

export async function ensureCsrfCookie(): Promise<string> {
  // Always check the actual cookie, not a boolean flag
  const existingToken = readCookie('XSRF-TOKEN');

  if (existingToken) {
    return existingToken;
  }

  if (!csrfPromise) {
    csrfPromise = apiClient
      .get('/auth/csrf')
      .then(() => {
        const token = readCookie('XSRF-TOKEN');

        if (!token) {
          throw new Error(
            'CSRF cookie was not created. Check backend CSRF configuration.'
          );
        }

        return token;
      })
      .finally(() => {
        csrfPromise = null;
      });
  }

  return csrfPromise;
}

apiClient.interceptors.request.use(async (config) => {
  const method = (config.method || 'GET').toUpperCase();

  const safeMethods = ['GET', 'HEAD', 'OPTIONS', 'TRACE'];

  if (!safeMethods.includes(method)) {
    // Auth endpoints are explicitly excluded from CSRF on backend
    const url = config.url || '';
    const isAuthEndpoint = url.startsWith('/auth/');

    if (!isAuthEndpoint) {
      const token = await ensureCsrfCookie();

      config.headers['X-XSRF-TOKEN'] = token;
    }
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    const message =
      error.response?.data?.message ||
      (error.code === 'ERR_NETWORK'
        ? 'Cannot reach the StudySprint server. Make sure the backend is running.'
        : 'Something went wrong. Please try again.');

    const normalized = new Error(message) as Error & {
      status?: number;
      fieldErrors?: Record<string, string>;
    };

    normalized.status = error.response?.status;
    normalized.fieldErrors = error.response?.data?.fieldErrors;

    return Promise.reject(normalized);
  }
);

export function extractErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return 'An unexpected error occurred.';
}
