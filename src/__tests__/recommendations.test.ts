import { describe, it, expect } from 'vitest';
import { recommendationService } from '../services/recommendationService';

describe('AI Recommendation Review & Therapist Approval (Figure A6 & Section 14)', () => {
  it('retrieves draft recommendation for therapist review', async () => {
    const rec = await recommendationService.getRecommendationForPatient('patient-ayesha-01');
    expect(rec).toBeDefined();
    expect(rec?.status).toBe('draft');
    expect(rec?.exercise_name).toBe('Standing hip abduction');
    expect(rec?.synopsis).toContain('frontal plane control');
    expect(rec?.supporting_data.avg_form_score).toBe(87);
  });

  it('allows therapist approval with prescription modifications and records audit trail', async () => {
    const updated = await recommendationService.approveRecommendation('rec-ayesha-20260520-01', {
      prescribed_sets: 4,
      prescribed_reps: 15,
      progression_note: 'Medium resistance band',
    });

    expect(updated.status).toBe('approved');
    expect(updated.prescribed_sets).toBe(4);
    expect(updated.prescribed_reps).toBe(15);
    expect(updated.approved_by).toBe('therapist-sana-01');
    expect(updated.reviewed_at).toBeTruthy();
  });
});
