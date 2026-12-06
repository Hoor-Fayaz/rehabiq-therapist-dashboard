import { describe, it, expect } from 'vitest';
import { patientService } from '../services/patientService';

describe('Therapist-Led Patient Registration (Dashboard Service)', () => {
  it('registers a new patient and lists them in the therapist directory', async () => {
    const email = `unit.test.${Date.now()}@rehabiq.test`;
    const created = await patientService.registerPatient({
      full_name: 'Test Patient Unit',
      email,
      password: 'TestPassword2026!',
      age: 29,
      gender: 'Female',
      condition: 'Knee Ligament Sprain',
      phone_number: '+92-300-0000001',
      rehabilitation_goals: 'Restore full flexion',
    });

    expect(created.patient_id).toBeTruthy();
    expect(created.full_name).toBe('Test Patient Unit');
    expect(created.email).toBe(email);
    expect(created.condition).toBe('Knee Ligament Sprain');

    const list = await patientService.getPatients();
    expect(list.some((p) => p.patient_id === created.patient_id)).toBe(true);
  });

  it('rejects duplicate email registration', async () => {
    await expect(
      patientService.registerPatient({
        full_name: 'Duplicate Email User',
        email: 'ayesha.malik@rehabiq.pk',
        password: 'TestPassword2026!',
        age: 28,
        gender: 'Female',
        condition: 'ACL Recovery',
      })
    ).rejects.toThrow(/already exists/i);
  });
});
