import { describe, it, expect } from 'vitest';
import { exerciseService } from '../services/exerciseService';

describe('Therapist Exercise Assignment and Locking (FR-05 & OBJ-04)', () => {
  const patientId = 'patient-ayesha-01';

  it('retrieves patient assignments with explicit status flags', async () => {
    const assignments = await exerciseService.getAssignmentsForPatient(patientId);
    expect(assignments.length).toBeGreaterThan(0);

    const unlocked = assignments.filter((a) => a.status === 'unlocked');
    const locked = assignments.filter((a) => a.status === 'locked');

    expect(unlocked.length).toBeGreaterThan(0);
    expect(locked.length).toBeGreaterThan(0);
  });

  it('toggles locked/unlocked state to enforce access control', async () => {
    const assignments = await exerciseService.getAssignmentsForPatient(patientId);
    const target = assignments[0];
    const initialStatus = target.status;

    const toggled = await exerciseService.toggleLockStatus(patientId, target.assignment_id);
    expect(toggled.status).toBe(initialStatus === 'locked' ? 'unlocked' : 'locked');

    // Revert back
    const reverted = await exerciseService.toggleLockStatus(patientId, target.assignment_id);
    expect(reverted.status).toBe(initialStatus);
  });
});
