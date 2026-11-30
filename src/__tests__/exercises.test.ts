import { describe, it, expect } from 'vitest';
import { APPROVED_12_EXERCISES } from '../constants/exercises';

describe('Exercise Library Shortlist Verification (Table 7.1, Proposal Page 8)', () => {
  it('contains exactly 12 approved exercises', () => {
    expect(APPROVED_12_EXERCISES.length).toBe(12);
  });

  it('matches all 12 proposal exercise IDs and names strictly', () => {
    const expectedNames = [
      'Shoulder Abduction',
      'Shoulder External Rotation',
      'Shoulder Circumduction',
      'Arm Raising',
      'Hip Flexion',
      'Leg Abduction',
      'Squat',
      'Seated Knee Flexion/Extension',
      'Forward Lunge',
      'Lumbar Flexion',
      'Trunk Lateral Bending',
      'Trunk Rotation',
    ];

    APPROVED_12_EXERCISES.forEach((ex, idx) => {
      expect(ex.exercise_id).toBe(idx + 1);
      expect(ex.name).toBe(expectedNames[idx]);
      expect(ex.required_joints.length).toBeGreaterThan(0);
      expect(ex.default_target_range).toBeGreaterThan(0);
      expect(ex.instructions_en).toBeTruthy();
      expect(ex.instructions_ur).toBeTruthy();
    });
  });

  it('is distributed across the 3 approved anatomical domains', () => {
    const shoulderExs = APPROVED_12_EXERCISES.filter((e) => e.target_area === 'Shoulder and upper body');
    const hipExs = APPROVED_12_EXERCISES.filter((e) => e.target_area === 'Hip and lower limb');
    const backExs = APPROVED_12_EXERCISES.filter((e) => e.target_area === 'Back and trunk');

    expect(shoulderExs.length).toBe(4);
    expect(hipExs.length).toBe(5);
    expect(backExs.length).toBe(3);
  });
});
