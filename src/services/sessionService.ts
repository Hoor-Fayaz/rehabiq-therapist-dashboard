import { ExerciseSession } from '../types';
import { apiClient, USE_MOCK } from './api/apiClient';
import { MOCK_SESSIONS } from './mock/mockData';

export const sessionService = {
  async getSessions(patientId?: string): Promise<ExerciseSession[]> {
    if (USE_MOCK) {
      if (patientId) {
        return MOCK_SESSIONS.filter((s) => s.patient_id === patientId);
      }
      return MOCK_SESSIONS;
    }
    const endpoint = patientId ? `/api/v1/therapist/patients/${patientId}/sessions` : '/api/v1/therapist/sessions';
    return apiClient.request<ExerciseSession[]>(endpoint);
  },

  async getSessionById(sessionId: string): Promise<ExerciseSession | null> {
    if (USE_MOCK) {
      const s = MOCK_SESSIONS.find((sess) => sess.session_id === sessionId);
      return s || null;
    }
    return apiClient.request<ExerciseSession>(`/api/v1/therapist/sessions/${sessionId}`);
  },

  async downloadSessionPdf(sessionId: string): Promise<Blob> {
    if (USE_MOCK) {
      return new Blob(['%PDF-1.4 Mock RehabIQ Progress Report'], { type: 'application/pdf' });
    }
    return apiClient.requestBlob(`/api/v1/therapist/reports/${sessionId}/pdf`);
  },
};
