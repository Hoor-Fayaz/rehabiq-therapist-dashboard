import { TherapistProfile } from '../types';
import { apiClient, USE_MOCK } from './api/apiClient';
import { MOCK_THERAPIST } from './mock/mockData';

export interface LoginResponse {
  access_token: string;
  token_type: string;
  role: string;
  user: TherapistProfile;
  therapist?: TherapistProfile | null;
}

export const authService = {
  async login(email: string, password: string): Promise<LoginResponse> {
    if (USE_MOCK) {
      // Demonstration login: accept therapist login
      if (email.trim().toLowerCase() === 'sana.khan@rehabiq.pk' || email.includes('therapist')) {
        const mockResponse: LoginResponse = {
          access_token: 'mock-jwt-therapist-sana-token-2026',
          token_type: 'bearer',
          role: 'therapist',
          user: MOCK_THERAPIST,
        };
        apiClient.setToken(mockResponse.access_token);
        if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
          localStorage.setItem('rehabiq_therapist_user', JSON.stringify(MOCK_THERAPIST));
        }
        return mockResponse;
      } else {
        throw new Error('Invalid credentials. For demonstration use: sana.khan@rehabiq.pk');
      }
    }

    const res = await apiClient.request<LoginResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    const profile = res.therapist || res.user;
    if (res.role !== 'therapist' || !profile) {
      apiClient.setToken(null);
      throw new Error('Access denied: therapist credentials are required for this portal.');
    }
    apiClient.setToken(res.access_token);
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.setItem('rehabiq_therapist_user', JSON.stringify(profile));
    }
    return {
      ...res,
      user: profile,
    };
  },

  logout(): void {
    apiClient.setToken(null);
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.removeItem('rehabiq_therapist_user');
    }
  },

  getCurrentUser(): TherapistProfile | null {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      if (!USE_MOCK && !apiClient.getToken()) {
        return null;
      }
      const stored = localStorage.getItem('rehabiq_therapist_user');
      if (stored && stored !== 'undefined') {
        try {
          return JSON.parse(stored);
        } catch {
          return null;
        }
      }
    }
    // Return default therapist if in mock mode
    if (USE_MOCK) {
      return MOCK_THERAPIST;
    }
    return null;
  },

  isAuthenticated(): boolean {
    return !!apiClient.getToken() || (USE_MOCK && !!this.getCurrentUser());
  },
};
