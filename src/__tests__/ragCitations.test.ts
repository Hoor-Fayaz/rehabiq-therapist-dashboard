import { describe, it, expect } from 'vitest';
import { ragService } from '../services/ragService';

describe('Therapist RAG Assistant Grounding & Citations (Section 15)', () => {
  it('returns answers grounded in approved literature with citations', async () => {
    const res = await ragService.askQuestion('What is the corrective threshold for knee valgus?');
    expect(res.sender).toBe('assistant');
    expect(res.grounded_in_approved_rules).toBe(true);
    expect(res.citations).toBeDefined();
    expect(res.citations!.length).toBeGreaterThan(0);
    expect(res.content.toLowerCase()).toContain('valgus');
  });
});
