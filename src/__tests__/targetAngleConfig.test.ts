import { describe, it, expect } from 'vitest';
import {
  getSupportedExerciseById,
  isTargetAngleCustomized,
  validateTargetAngle,
} from '../constants/exercises';
import { exerciseService } from '../services/exerciseService';

describe('Patient-Specific Target Angle Configuration (Dashboard)', () => {
  it('assigns an exercise with a patient-specific custom target angle', async () => {
    const patientId = 'patient-custom-angle-a';
    const assigned = await exerciseService.assignExercise(
      patientId,
      5, // Hip Flexion (default 85°, min 25°, max 120°)
      45,
      3,
      10,
      'LEFT_ONLY'
    );

    expect(assigned.exercise_id).toBe(5);
    expect(assigned.target_range).toBe(45);
    expect(assigned.default_target_angle).toBe(85);
    expect(assigned.is_target_customized).toBe(true);
    expect(assigned.laterality).toBe('LEFT_ONLY');
  });

  it('saves the exercise default target angle and marks it as not customized', async () => {
    const patientId = 'patient-default-angle-b';
    const hipFlex = getSupportedExerciseById(5)!;
    const assigned = await exerciseService.assignExercise(
      patientId,
      5,
      hipFlex.default_target_range,
      3,
      10,
      'RIGHT_ONLY'
    );

    expect(assigned.target_range).toBe(85);
    expect(assigned.default_target_angle).toBe(85);
    expect(assigned.is_target_customized).toBe(false);
  });

  it('edits an existing assignment target angle without reassigning and supports resetting to default', async () => {
    const patientId = 'patient-edit-angle-c';
    const created = await exerciseService.assignExercise(patientId, 6, 50, 3, 12, 'BILATERAL');
    expect(created.is_target_customized).toBe(false);

    // Lower Leg Abduction target from 50° to 35°
    const updated = await exerciseService.updateTargetAngle(
      patientId,
      created.assignment_id,
      6,
      35
    );
    expect(updated.assignment_id).toBe(created.assignment_id);
    expect(updated.target_range).toBe(35);
    expect(updated.is_target_customized).toBe(true);

    // Verify patient list reflects updated value
    const list = await exerciseService.getAssignmentsForPatient(patientId);
    const found = list.find((a) => a.assignment_id === created.assignment_id);
    expect(found?.target_range).toBe(35);
    expect(found?.is_target_customized).toBe(true);

    // Reset back to default 50°
    const reset = await exerciseService.updateTargetAngle(
      patientId,
      created.assignment_id,
      6,
      50
    );
    expect(reset.target_range).toBe(50);
    expect(reset.is_target_customized).toBe(false);
  });

  it('rejects invalid, empty, non-numeric, out-of-range, and removed-exercise angles', async () => {
    // Non-numeric / empty
    expect(validateTargetAngle(5, '').valid).toBe(false);
    expect(validateTargetAngle(5, 'abc').valid).toBe(false);
    expect(validateTargetAngle(5, Number.NaN).valid).toBe(false);

    // Out of range for Leg Abduction (15°–65°)
    expect(validateTargetAngle(6, 10).valid).toBe(false);
    expect(validateTargetAngle(6, 70).valid).toBe(false);
    expect(validateTargetAngle(6, 45).valid).toBe(true);

    // Out of range for Hip Flexion (25°–120°)
    expect(validateTargetAngle(5, 20).valid).toBe(false);
    expect(validateTargetAngle(5, 135).valid).toBe(false);
    expect(validateTargetAngle(5, 45).valid).toBe(true);

    // Removed exercises (4, 8, 11, 12) rejected
    for (const removedId of [4, 8, 11, 12]) {
      expect(validateTargetAngle(removedId, 60).valid).toBe(false);
      await expect(
        exerciseService.assignExercise('patient-x', removedId, 60, 3, 10, 'BILATERAL')
      ).rejects.toThrow();
    }

    // Service rejects out-of-range update
    const created = await exerciseService.assignExercise('patient-val-d', 1, 90, 3, 12, 'BILATERAL');
    await expect(
      exerciseService.updateTargetAngle('patient-val-d', created.assignment_id, 1, 175)
    ).rejects.toThrow(/between 30° and 150°/);
  });

  it('tracks customization state accurately per exercise', () => {
    expect(isTargetAngleCustomized(1, 90)).toBe(false);
    expect(isTargetAngleCustomized(1, 65)).toBe(true);
    expect(isTargetAngleCustomized(10, 60)).toBe(false);
    expect(isTargetAngleCustomized(10, 40)).toBe(true);
  });
});
