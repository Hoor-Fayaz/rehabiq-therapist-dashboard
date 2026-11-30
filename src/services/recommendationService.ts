import { AIRecommendation } from '../types';
import { apiClient, USE_MOCK } from './api/apiClient';
import { MOCK_RECOMMENDATION } from './mock/mockData';

let currentRecommendationState = { ...MOCK_RECOMMENDATION };

export const recommendationService = {
  async getRecommendationForPatient(patientId: string): Promise<AIRecommendation | null> {
    if (USE_MOCK) {
      if (patientId === 'patient-ayesha-01') {
        return currentRecommendationState;
      }
      return null;
    }
    return apiClient.request<AIRecommendation>(`/api/v1/therapist/patients/${patientId}/recommendation`);
  },

  async approveRecommendation(
    recommendationId: string,
    modifiedParams?: Partial<Pick<AIRecommendation, 'prescribed_sets' | 'prescribed_reps' | 'progression_note' | 'rest_seconds'>>
  ): Promise<AIRecommendation> {
    if (USE_MOCK) {
      currentRecommendationState = {
        ...currentRecommendationState,
        ...modifiedParams,
        status: 'approved',
        approved_by: 'therapist-sana-01',
        reviewed_at: new Date().toISOString(),
      };
      return currentRecommendationState;
    }

    return apiClient.request<AIRecommendation>(`/api/v1/therapist/recommendations/${recommendationId}/approve`, {
      method: 'POST',
      body: JSON.stringify(modifiedParams || {}),
    });
  },

  async rejectRecommendation(recommendationId: string, reason: string): Promise<AIRecommendation> {
    if (USE_MOCK) {
      currentRecommendationState = {
        ...currentRecommendationState,
        status: 'rejected',
        reviewed_at: new Date().toISOString(),
      };
      return currentRecommendationState;
    }

    return apiClient.request<AIRecommendation>(`/api/v1/therapist/recommendations/${recommendationId}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },
};
