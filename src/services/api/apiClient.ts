/**
 * Typed API Client Layer
 * Handles both local prototype mock mode and live FastAPI backend integration.
 * Toggleable via VITE_USE_MOCK in .env.
 */

const RAW_API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1').replace(/\/+$/, '');
const API_ORIGIN = RAW_API_BASE_URL.replace(/\/api\/v1$/, '');
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

export function resolveApiUrl(endpoint: string): string {
  if (/^https?:\/\//i.test(endpoint)) {
    return endpoint;
  }
  const normalizedPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  if (normalizedPath.startsWith('/api/v1')) {
    return `${API_ORIGIN}${normalizedPath}`;
  }
  return `${RAW_API_BASE_URL}${normalizedPath}`;
}

class ApiClient {
  private token: string | null = null;

  constructor() {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      this.token = localStorage.getItem('rehabiq_therapist_token');
    }
  }

  setToken(token: string | null) {
    this.token = token;
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      if (token) {
        localStorage.setItem('rehabiq_therapist_token', token);
      } else {
        localStorage.removeItem('rehabiq_therapist_token');
      }
    }
  }

  getToken(): string | null {
    if (this.token) return this.token;
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      return localStorage.getItem('rehabiq_therapist_token');
    }
    return null;
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(resolveApiUrl(endpoint), {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorMessage = `API Error: ${response.statusText} (${response.status})`;
      try {
        const errorData = await response.json();
        if (errorData.detail) errorMessage = errorData.detail;
      } catch {
        // Fallback to response status text
      }
      throw new Error(errorMessage);
    }

    return response.json();
  }

  async requestBlob(endpoint: string, options: RequestInit = {}): Promise<Blob> {
    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string>),
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(resolveApiUrl(endpoint), {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorMessage = `API Error: ${response.statusText} (${response.status})`;
      try {
        const errorData = await response.json();
        if (errorData.detail) errorMessage = errorData.detail;
      } catch {
        // Fallback
      }
      throw new Error(errorMessage);
    }

    return response.blob();
  }
}

export const apiClient = new ApiClient();
