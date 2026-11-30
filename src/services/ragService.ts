import { RAGChatMessage } from '../types';
import { apiClient, USE_MOCK } from './api/apiClient';
import { MOCK_RAG_CITATIONS } from './mock/mockData';

export const ragService = {
  async askQuestion(question: string): Promise<RAGChatMessage> {
    if (USE_MOCK) {
      // Simulate intelligent grounded clinical responses based on the approved 12 exercises
      const q = question.toLowerCase();
      let answer = '';
      let citations = MOCK_RAG_CITATIONS;

      if (q.includes('knee valgus') || q.includes('valgus')) {
        answer =
          'Knee valgus is characterized by medial deviation of the patella relative to the hip and ankle joint center line during weight-bearing or single-leg tasks (such as Squat or Standing Leg Abduction). In the RehabIQ protocol, a deviation greater than 10° triggers corrective feedback. Clinically, strengthen gluteus medius and cue the patient to "keep knee aligned over the second toe".';
        citations = [MOCK_RAG_CITATIONS[1], MOCK_RAG_CITATIONS[3]];
      } else if (q.includes('camera') || q.includes('setup') || q.includes('view')) {
        answer =
          'Camera capture setups for the 12 approved exercises: Use Frontal view for movements with lateral motion (Shoulder Abduction, Circumduction, Arm Raising, Leg Abduction, Trunk Lateral Bending). Use Side view for sagittal plane movements (Hip Flexion, Squat, Forward Lunge, Seated Knee Extension, Lumbar Flexion). The phone should be at hip-to-chest height, 2 meters away on a stable surface.';
        citations = [MOCK_RAG_CITATIONS[0], MOCK_RAG_CITATIONS[3]];
      } else if (q.includes('shoulder') || q.includes('frozen') || q.includes('rotator')) {
        answer =
          'For shoulder rehab (Shoulder Abduction, External Rotation, Circumduction, Arm Raising), the patient must keep both shoulders and elbows unobstructed. Recommended range progression: Start with 60° external rotation and 90° abduction, progressing to full 160° arm raising as tolerance permits.';
        citations = [MOCK_RAG_CITATIONS[0], MOCK_RAG_CITATIONS[2]];
      } else {
        answer =
          'RehabIQ knowledge base answer grounded in the approved 12-exercise clinical protocols: All patient exercises are therapist-prescribed and monitored via 17-joint landmark tracking. For specific joint limits and repetition rules, consult Table 7.1 in the scope document or adjust the patient care plan directly.';
        citations = [MOCK_RAG_CITATIONS[3]];
      }

      return {
        id: `rag-msg-${Date.now()}`,
        sender: 'assistant',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        content: answer,
        citations,
        grounded_in_approved_rules: true,
      };
    }

    interface BackendRAGResponse {
      answer_en: string;
      answer_ur?: string;
      citations: Array<{
        source_id: string;
        label_en: string;
        label_ur?: string;
        section?: string;
      }>;
      patient_context_applied: boolean;
      clinical_evidence_level?: string;
    }

    const resp = await apiClient.request<BackendRAGResponse>('/api/v1/therapist/rag/query', {
      method: 'POST',
      body: JSON.stringify({ question }),
    });

    return {
      id: `rag-msg-${Date.now()}`,
      sender: 'assistant',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      content: resp.answer_en,
      citations: resp.citations.map((c) => ({
        source_id: c.source_id,
        title: c.label_en,
        publication: c.section || 'RehabIQ Clinical Protocol',
        relevance: c.label_ur ? `${c.label_ur} (${c.section || 'Protocol'})` : (c.section || 'Verified Rule'),
      })),
      grounded_in_approved_rules: true,
    };
  },
};
