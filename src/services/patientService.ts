import { Patient, DashboardOverviewStats, CreatePatientPayload } from '../types';
import { apiClient, USE_MOCK } from './api/apiClient';
import { MOCK_PATIENTS, MOCK_OVERVIEW_STATS } from './mock/mockData';

const mockRegisteredPatients: Patient[] = [];

export const patientService = {
  async getOverviewStats(): Promise<DashboardOverviewStats> {
    if (USE_MOCK) {
      return {
        ...MOCK_OVERVIEW_STATS,
        active_patients_count: MOCK_PATIENTS.length + mockRegisteredPatients.length,
      };
    }
    return apiClient.request<DashboardOverviewStats>('/api/v1/therapist/overview');
  },

  async getPatients(search?: string, statusFilter?: string): Promise<Patient[]> {
    if (USE_MOCK) {
      let result = [...MOCK_PATIENTS, ...mockRegisteredPatients];
      if (search) {
        const query = search.toLowerCase();
        result = result.filter(
          (p) =>
            p.full_name.toLowerCase().includes(query) ||
            p.condition.toLowerCase().includes(query) ||
            p.patient_id.toLowerCase().includes(query) ||
            p.email.toLowerCase().includes(query)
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
      const patient = [...MOCK_PATIENTS, ...mockRegisteredPatients].find((p) => p.patient_id === id);
      return patient || null;
    }
    return apiClient.request<Patient>(`/api/v1/therapist/patients/${id}`);
  },

  async registerPatient(payload: CreatePatientPayload): Promise<Patient> {
    if (USE_MOCK) {
      const emailNorm = payload.email.trim().toLowerCase();
      const exists = [...MOCK_PATIENTS, ...mockRegisteredPatients].some(
        (p) => p.email.toLowerCase() === emailNorm
      );
      if (exists) {
        throw new Error('A user account with this email address already exists.');
      }
      const created: Patient = {
        patient_id: `patient-mock-${Date.now()}`,
        therapist_id: 'therapist-sana-01',
        full_name: payload.full_name.trim(),
        email: emailNorm,
        age: payload.age,
        gender: payload.gender,
        condition: payload.condition.trim(),
        phone_number: payload.phone_number?.trim() || undefined,
        medical_notes: payload.medical_notes?.trim() || undefined,
        emergency_contact: payload.emergency_contact?.trim() || undefined,
        rehabilitation_goals: payload.rehabilitation_goals?.trim() || undefined,
        created_at: new Date().toISOString(),
        care_plan_duration: '12 weeks',
        week_current: 1,
        week_total: 12,
        preferred_language: payload.preferred_language || 'en',
        avg_score: 0,
        adherence_rate: 0,
        sessions_completed: 0,
        sessions_target: 6,
        status: 'on_track',
        status_label: 'On track',
        last_activity: 'No sessions recorded',
        score_trend: [],
        notes: payload.medical_notes?.trim() || 'Care plan supervised by Dr. Sana Khan',
      };
      mockRegisteredPatients.push(created);
      return created;
    }

    return apiClient.request<Patient>('/api/v1/therapist/patients', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
