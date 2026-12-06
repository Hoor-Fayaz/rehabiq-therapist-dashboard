import { ExerciseDefinition, ExerciseAssignment, PrescribedLaterality } from '../types';
import {
  SUPPORTED_8_EXERCISES,
  getSupportedExerciseById,
  isTargetAngleCustomized,
  validateTargetAngle,
} from '../constants/exercises';
import { apiClient, USE_MOCK } from './api/apiClient';
import { MOCK_ASSIGNMENTS } from './mock/mockData';

// Local reactive mock store for assignments during demonstration & unit tests
const localAssignmentsStore: Record<string, ExerciseAssignment[]> = Object.fromEntries(
  Object.entries(MOCK_ASSIGNMENTS).map(([k, list]) => [k, list.map((item) => ({ ...item }))])
);

export type { PrescribedLaterality };

function enrichAssignment(assignment: ExerciseAssignment): ExerciseAssignment {
  const ex = getSupportedExerciseById(assignment.exercise_id);
  const defaultAngle = assignment.default_target_angle ?? ex?.default_target_range ?? assignment.target_range;
  const effectiveTarget =
    typeof assignment.target_range === 'number' && Number.isFinite(assignment.target_range) && assignment.target_range > 0
      ? assignment.target_range
      : defaultAngle;

  return {
    ...assignment,
    target_range: effectiveTarget,
    default_target_angle: defaultAngle,
    min_target_angle: assignment.min_target_angle ?? ex?.min_target_angle,
    max_target_angle: assignment.max_target_angle ?? ex?.max_target_angle,
    is_target_customized:
      assignment.is_target_customized ?? isTargetAngleCustomized(assignment.exercise_id, effectiveTarget),
  };
}

export const exerciseService = {
  async getLibrary(): Promise<ExerciseDefinition[]> {
    return SUPPORTED_8_EXERCISES;
  },

  async getAssignmentsForPatient(patientId: string): Promise<ExerciseAssignment[]> {
    if (USE_MOCK) {
      if (!localAssignmentsStore[patientId]) {
        localAssignmentsStore[patientId] = SUPPORTED_8_EXERCISES.slice(0, 4).map((ex, idx) => ({
          assignment_id: `assign-${patientId}-${ex.exercise_id}`,
          patient_id: patientId,
          exercise_id: ex.exercise_id,
          exercise_name: ex.name,
          target_range: ex.default_target_range,
          default_target_angle: ex.default_target_range,
          min_target_angle: ex.min_target_angle,
          max_target_angle: ex.max_target_angle,
          is_target_customized: false,
          laterality: ex.supports_side_selection ? 'LEFT_ONLY' : 'BILATERAL',
          prescribed_sets: ex.default_sets,
          prescribed_reps: ex.default_reps,
          status: idx < 2 ? 'unlocked' : 'locked',
          assigned_at: new Date().toISOString(),
          completed_sessions_count: idx === 0 ? 5 : 0,
        }));
      }
      return localAssignmentsStore[patientId]
        .filter((a) => Boolean(getSupportedExerciseById(a.exercise_id)))
        .map(enrichAssignment);
    }

    const list = await apiClient.request<ExerciseAssignment[]>(
      `/api/v1/therapist/patients/${patientId}/assignments`
    );
    return list
      .filter((a) => Boolean(getSupportedExerciseById(a.exercise_id)))
      .map(enrichAssignment);
  },

  async toggleLockStatus(patientId: string, assignmentId: string): Promise<ExerciseAssignment> {
    if (USE_MOCK) {
      const list = localAssignmentsStore[patientId] || [];
      const item = list.find((a) => a.assignment_id === assignmentId);
      if (!item) throw new Error('Assignment not found');
      item.status = item.status === 'locked' ? 'unlocked' : 'locked';
      return enrichAssignment({ ...item });
    }
    const updated = await apiClient.request<ExerciseAssignment>(
      `/api/v1/therapist/assignments/${assignmentId}/toggle-lock`,
      {
        method: 'POST',
      }
    );
    return enrichAssignment(updated);
  },

  async updatePrescription(
    patientId: string,
    assignmentId: string,
    updates: Partial<Pick<ExerciseAssignment, 'target_range' | 'prescribed_sets' | 'prescribed_reps' | 'status' | 'laterality'>>
  ): Promise<ExerciseAssignment> {
    if (USE_MOCK) {
      const list = localAssignmentsStore[patientId] || [];
      const item = list.find((a) => a.assignment_id === assignmentId);
      if (!item) throw new Error('Assignment not found');

      if (updates.target_range !== undefined) {
        const validation = validateTargetAngle(item.exercise_id, updates.target_range);
        if (!validation.valid || validation.value === undefined) {
          throw new Error(validation.error || 'Invalid target angle');
        }
        item.target_range = validation.value;
        item.is_target_customized = isTargetAngleCustomized(item.exercise_id, validation.value);
        item.target_angle_updated_at = new Date().toISOString();
      }
      if (updates.prescribed_sets !== undefined) item.prescribed_sets = updates.prescribed_sets;
      if (updates.prescribed_reps !== undefined) item.prescribed_reps = updates.prescribed_reps;
      if (updates.status !== undefined) item.status = updates.status;
      if (updates.laterality !== undefined) item.laterality = updates.laterality;

      return enrichAssignment({ ...item });
    }

    const updated = await apiClient.request<ExerciseAssignment>(
      `/api/v1/therapist/assignments/${assignmentId}`,
      {
        method: 'PUT',
        body: JSON.stringify(updates),
      }
    );
    return enrichAssignment(updated);
  },

  async updateTargetAngle(
    patientId: string,
    assignmentId: string,
    exerciseId: number,
    targetAngle: number
  ): Promise<ExerciseAssignment> {
    const validation = validateTargetAngle(exerciseId, targetAngle);
    if (!validation.valid || validation.value === undefined) {
      throw new Error(validation.error || 'Invalid target angle');
    }

    if (USE_MOCK) {
      const list = localAssignmentsStore[patientId] || [];
      const item = list.find((a) => a.assignment_id === assignmentId);
      if (!item) throw new Error('Assignment not found');
      item.target_range = validation.value;
      item.is_target_customized = isTargetAngleCustomized(item.exercise_id, validation.value);
      item.target_angle_updated_at = new Date().toISOString();
      return enrichAssignment({ ...item });
    }

    const updated = await apiClient.request<ExerciseAssignment>(
      `/api/v1/therapist/assignments/${assignmentId}/target-angle`,
      {
        method: 'PATCH',
        body: JSON.stringify({ target_range: validation.value }),
      }
    );
    return enrichAssignment(updated);
  },

  async assignExercise(
    patientId: string,
    exerciseId: number,
    targetRange: number,
    sets: number,
    reps: number,
    laterality: PrescribedLaterality
  ): Promise<ExerciseAssignment> {
    const ex = getSupportedExerciseById(exerciseId);
    if (!ex) throw new Error('Invalid exercise ID: must be one of the 8 supported exercises.');

    const validation = validateTargetAngle(exerciseId, targetRange);
    if (!validation.valid || validation.value === undefined) {
      throw new Error(validation.error || 'Invalid target angle');
    }
    const validatedTarget = validation.value;

    if (USE_MOCK) {
      const list = localAssignmentsStore[patientId] || [];
      const existing = list.find((a) => a.exercise_id === exerciseId);
      if (existing) {
        existing.status = 'unlocked';
        existing.target_range = validatedTarget;
        existing.is_target_customized = isTargetAngleCustomized(exerciseId, validatedTarget);
        existing.target_angle_updated_at = new Date().toISOString();
        existing.prescribed_sets = sets;
        existing.prescribed_reps = reps;
        existing.laterality = laterality;
        return enrichAssignment({ ...existing });
      }
      const newAssign: ExerciseAssignment = {
        assignment_id: `assign-${patientId}-${exerciseId}`,
        patient_id: patientId,
        exercise_id: exerciseId,
        exercise_name: ex.name,
        target_range: validatedTarget,
        default_target_angle: ex.default_target_range,
        min_target_angle: ex.min_target_angle,
        max_target_angle: ex.max_target_angle,
        is_target_customized: isTargetAngleCustomized(exerciseId, validatedTarget),
        target_angle_updated_at: new Date().toISOString(),
        prescribed_sets: sets,
        prescribed_reps: reps,
        laterality,
        status: 'unlocked',
        assigned_at: new Date().toISOString(),
        completed_sessions_count: 0,
      };
      list.push(newAssign);
      localAssignmentsStore[patientId] = list;
      return enrichAssignment(newAssign);
    }

    const created = await apiClient.request<ExerciseAssignment>(
      `/api/v1/therapist/patients/${patientId}/assignments`,
      {
        method: 'POST',
        body: JSON.stringify({
          exercise_id: exerciseId,
          target_range: validatedTarget,
          prescribed_sets: sets,
          prescribed_reps: reps,
          laterality,
        }),
      }
    );
    return enrichAssignment(created);
  },
};
