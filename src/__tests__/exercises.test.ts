import { describe, it, expect } from 'vitest';
import {
  SUPPORTED_8_EXERCISES,
  SUPPORTED_EXERCISE_IDS,
  getSupportedExerciseById,
} from '../constants/exercises';

describe('Supported 8-Exercise Library Verification', () => {
  it('contains strictly the 8 supported exercises and excludes the 4 removed exercises', () => {
    expect(SUPPORTED_8_EXERCISES.length).toBe(8);
    expect(SUPPORTED_EXERCISE_IDS).toEqual([1, 2, 3, 5, 6, 7, 9, 10]);

    // Ensure the 4 removed exercises are never present
    for (const removedId of [4, 8, 11, 12]) {
      expect(getSupportedExerciseById(removedId)).toBeUndefined();
    }
  });

  it('defines exercise-specific anatomical definitions, defaults, and clinical limits', () => {
    const expectedNames = [
      'Shoulder Abduction',
      'Shoulder External Rotation',
      'Shoulder Circumduction',
      'Hip Flexion',
      'Leg Abduction',
      'Squat',
      'Forward Lunge',
      'Lumbar Flexion',
    ];

    SUPPORTED_8_EXERCISES.forEach((ex, idx) => {
      expect(ex.name).toBe(expectedNames[idx]);
      expect(ex.required_joints.length).toBeGreaterThan(0);
      expect(ex.min_target_angle).toBeGreaterThan(0);
      expect(ex.default_target_range).toBeGreaterThanOrEqual(ex.min_target_angle);
      expect(ex.default_target_range).toBeLessThanOrEqual(ex.max_target_angle);
      expect(ex.anatomical_angle_definition.length).toBeGreaterThan(15);
      expect(ex.instructions_en).toBeTruthy();
      expect(ex.instructions_ur).toBeTruthy();
    });
  });

  it('is distributed across the 3 anatomical domains', () => {
    const shoulderExs = SUPPORTED_8_EXERCISES.filter((e) => e.target_area === 'Shoulder and upper body');
    const hipExs = SUPPORTED_8_EXERCISES.filter((e) => e.target_area === 'Hip and lower limb');
    const backExs = SUPPORTED_8_EXERCISES.filter((e) => e.target_area === 'Back and trunk');

    expect(shoulderExs.length).toBe(3);
    expect(hipExs.length).toBe(4);
    expect(backExs.length).toBe(1);
  });
});
