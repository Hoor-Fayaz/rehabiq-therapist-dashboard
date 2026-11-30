import { describe, it, expect } from 'vitest';
import { sessionService } from '../services/sessionService';

describe('Patient-Controlled Video vs Report-Only Sharing (Section 11, FR-04)', () => {
  it('delivers original video URI ONLY when patient explicitly consented', async () => {
    const consentedSession = await sessionService.getSessionById('sess-ayesha-20260520-01');
    expect(consentedSession).toBeDefined();
    expect(consentedSession?.sharing_mode).toBe('video');
    expect(consentedSession?.video_consented).toBe(true);
    expect(consentedSession?.video_uri).toBeTruthy();
  });

  it('strictly withholds original video in report-only mode', async () => {
    const reportOnlySession = await sessionService.getSessionById('sess-fatima-20260519-02');
    expect(reportOnlySession).toBeDefined();
    expect(reportOnlySession?.sharing_mode).toBe('report-only');
    expect(reportOnlySession?.video_consented).toBe(false);
    expect(reportOnlySession?.video_uri).toBeNull();
    // But keeps form score, metrics, and error evidence intact
    expect(reportOnlySession?.mean_form_score).toBeGreaterThan(0);
    expect(reportOnlySession?.detected_violations.length).toBeGreaterThan(0);
  });
});
