import { ExerciseDefinition, ExerciseAssignment } from '../types';
import { APPROVED_12_EXERCISES } from '../constants/exercises';
import { apiClient, USE_MOCK } from './api/apiClient';
import { MOCK_ASSIGNMENTS } from './mock/mockData';

// Local reactive mock store for assignments during demonstration
const localAssignmentsStore: Record<string, ExerciseAssignment[]> = { ...MOCK_ASSIGNMENTS };

export const exerciseService = {
  async getLibrary(): Promise<ExerciseDefinition[]> {
    return APPROVED_12_EXERCISES;
  },

  async getAssignmentsForPatient(patientId: string): Promise<ExerciseAssignment[]> {
    if (USE_MOCK) {
      if (!localAssignmentsStore[patientId]) {
        // Generate default template assignments for this patient
        localAssignmentsStore[patientId] = APPROVED_12_EXERCISES.slice(0, 4).map((ex, idx) => ({
          assignment_id: `assign-${patientId}-${ex.exercise_id}`,
          patient_id: patientId,
          exercise_id: ex.exercise_id,
          exercise_name: ex.name,
          target_range: ex.default_target_range,
          prescribed_sets: ex.default_sets,
          prescribed_reps: ex.default_reps,
          status: idx < 2 ? 'unlocked' : 'locked',
          assigned_at: new Date().toISOString(),
          completed_sessions_count: idx === 0 ? 5 : 0,
        }));
      }
      return localAssignmentsStore[patientId];
    }
    return apiClient.request<ExerciseAssignment[]>(`/api/v1/therapist/patients/${patientId}/assignments`);
  },

  async toggleLockStatus(patientId: string, assignmentId: string): Promise<ExerciseAssignment> {
    if (USE_MOCK) {
      const list = localAssignmentsStore[patientId] || [];
      const item = list.find((a) => a.assignment_id === assignmentId);
      if (!item) throw new Error('Assignment not found');
      item.status = item.status === 'locked' ? 'unlocked' : 'locked';
      return { ...item };
    }
    return apiClient.request<ExerciseAssignment>(`/api/v1/therapist/assignments/${assignmentId}/toggle-lock`, {
      method: 'POST',
    });
  },

  async updatePrescription(
    patientId: string,
    assignmentId: string,
    updates: Partial<Pick<ExerciseAssignment, 'target_range' | 'prescribed_sets' | 'prescribed_reps' | 'status'>>
  ): Promise<ExerciseAssignment> {
    if (USE_MOCK) {
      const list = localAssignmentsStore[patientId] || [];
      const item = list.find((a) => a.assignment_id === assignmentId);
      if (!item) throw new Error('Assignment not found');
      Object.assign(item, updates);
      return { ...item };
    }
    return apiClient.request<ExerciseAssignment>(`/api/v1/therapist/assignments/${assignmentId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  async assignExercise(patientId: string, exerciseId: number, targetRange: number, sets: number, reps: number): Promise<ExerciseAssignment> {
    const ex = APPROVED_12_EXERCISES.find((e) => e.exercise_id === exerciseId);
    if (!ex) throw new Error('Invalid exercise ID from approved shortlist');

    if (USE_MOCK) {
      const list = localAssignmentsStore[patientId] || [];
      const existing = list.find((a) => a.exercise_id === exerciseId);
      if (existing) {
        existing.status = 'unlocked';
        existing.target_range = targetRange;
        existing.prescribed_sets = sets;
        existing.prescribed_reps = reps;
        return { ...existing };
      }
      const newAssign: ExerciseAssignment = {
        assignment_id: `assign-${patientId}-${exerciseId}`,
        patient_id: patientId,
        exercise_id: exerciseId,
        exercise_name: ex.name,
        target_range: targetRange,
        prescribed_sets: sets,
        prescribed_reps: reps,
        status: 'unlocked',
        assigned_at: new Date().toISOString(),
        completed_sessions_count: 0,
      };
      list.push(newAssign);
      localAssignmentsStore[patientId] = list;
      return newAssign;
    }

    return apiClient.request<ExerciseAssignment>(`/api/v1/therapist/patients/${patientId}/assignments`, {
      method: 'POST',
      body: JSON.stringify({ exercise_id: exerciseId, target_range: targetRange, prescribed_sets: sets, prescribed_reps: reps }),
    });
  },
};
