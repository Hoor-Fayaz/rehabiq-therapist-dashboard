import { Patient, DashboardOverviewStats } from '../types';
import { apiClient, USE_MOCK } from './api/apiClient';
import { MOCK_PATIENTS, MOCK_OVERVIEW_STATS } from './mock/mockData';

export const patientService = {
  async getOverviewStats(): Promise<DashboardOverviewStats> {
    if (USE_MOCK) {
      return MOCK_OVERVIEW_STATS;
    }
    return apiClient.request<DashboardOverviewStats>('/api/v1/therapist/overview');
  },

  async getPatients(search?: string, statusFilter?: string): Promise<Patient[]> {
    if (USE_MOCK) {
      let result = [...MOCK_PATIENTS];
      if (search) {
        const query = search.toLowerCase();
        result = result.filter(
          (p) =>
            p.full_name.toLowerCase().includes(query) ||
            p.condition.toLowerCase().includes(query) ||
            p.patient_id.toLowerCase().includes(query)
        );
      }
      if (statusFilter && statusFilter !== 'all') {
        result = result.filter((p) => p.status === statusFilter);
      }
      return result;
    }

    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (statusFilter && statusFilter !== 'all') params.append('status', statusFilter);
    return apiClient.request<Patient[]>(`/api/v1/therapist/patients?${params.toString()}`);
  },

  async getPatientById(id: string): Promise<Patient | null> {
    if (USE_MOCK) {
      const patient = MOCK_PATIENTS.find((p) => p.patient_id === id);
      return patient || null;
    }
    return apiClient.request<Patient>(`/api/v1/therapist/patients/${id}`);
  },
};
