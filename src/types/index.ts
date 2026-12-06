/**
 * RehabIQ Data Models and Types
 * Aligned with the conceptual ERD (Figure 3, page 13), Section 8 Functional Requirements,
 * and the existing backend schema.
 */

export type UserRole = 'therapist' | 'patient' | 'admin';

export interface TherapistProfile {
  therapist_id: string;
  full_name: string;
  organization: string;
  login_email: string;
  avatar_initials?: string;
}

export interface Patient {
  patient_id: string;
  therapist_id: string;
  full_name: string;
  full_name_ur?: string;
  email: string;
  age?: number;
  gender?: string;
  phone_number?: string;
  medical_notes?: string;
  emergency_contact?: string;
  rehabilitation_goals?: string;
  created_at?: string;
  condition: string;
  care_plan_duration: string;
  week_current: number;
  week_total: number;
  preferred_language: 'en' | 'ur';
  avg_score: number;
  adherence_rate: number;
  sessions_completed: number;
  sessions_target: number;
  status: 'on_track' | 'attention_required' | 'critical' | 'missed_days';
  status_label: string;
  status_reason?: string;
  last_activity: string;
  score_trend: number[]; // Array of last 7 session scores
  notes?: string;
}

export interface CreatePatientPayload {
  full_name: string;
  email: string;
  password: string;
  age: number;
  gender: string;
  condition: string;
  phone_number?: string;
  medical_notes?: string;
  emergency_contact?: string;
  rehabilitation_goals?: string;
  preferred_language?: 'en' | 'ur';
}

export type ExerciseDomain = 'Shoulder and upper body' | 'Hip and lower limb' | 'Back and trunk';

export interface ExerciseDefinition {
  exercise_id: number;
  name: string;
  name_ur: string;
  target_area: ExerciseDomain;
  typical_context: string;
  candidate_dataset: string;
  capture_view: string;
  recommended_camera_setup: string;
  required_joints: string[];
  default_target_range: number;
  min_target_angle: number;
  max_target_angle: number;
  anatomical_angle_definition: string;
  supports_side_selection: boolean;
  default_sets: number;
  default_reps: number;
  instructions_en: string;
  instructions_ur: string;
}

export type PrescribedLaterality = 'LEFT_ONLY' | 'RIGHT_ONLY' | 'BILATERAL';

export interface ExerciseAssignment {
  assignment_id: string;
  patient_id: string;
  exercise_id: number;
  exercise_name: string;
  laterality?: PrescribedLaterality | null;
  target_range: number;
  default_target_angle?: number;
  min_target_angle?: number;
  max_target_angle?: number;
  is_target_customized?: boolean;
  target_angle_updated_at?: string | null;
  prescribed_sets: number;
  prescribed_reps: number;
  status: 'locked' | 'unlocked';
  assigned_at: string;
  last_performed_at?: string;
  completed_sessions_count: number;
}

export type SharingMode = 'video' | 'report-only';

export interface SharePreference {
  share_id: string;
  session_id: string;
  mode: SharingMode;
  consent_given: boolean;
  video_uri?: string | null;
}

export interface SkeletonJoint {
  name: string;
  x: number; // 0 to 1 normalized
  y: number; // 0 to 1 normalized
  confidence: number;
}

export interface RepetitionMetric {
  metric_id: string;
  session_id: string;
  rep_no: number;
  set_no: number;
  form_score: number;
  peak_angle_deg: number;
  target_angle_deg: number;
  violation_flags: string[];
  temporal_classification: 'correct' | 'incorrect' | 'unavailable';
  temporal_model_used: string;
  timestamp_ms: number;
  pose_snapshot?: SkeletonJoint[];
}

export interface ExerciseSession {
  session_id: string;
  patient_id: string;
  patient_name: string;
  assignment_id: string;
  exercise_id: number;
  exercise_name: string;
  laterality?: PrescribedLaterality | null;
  started_at: string;
  completed_at?: string;
  duration_minutes: number;
  rep_count: number;
  sets_completed: number;
  mean_form_score: number;
  post_session_pain: number; // 0-10 scale
  detected_violations: string[];
  sharing_mode: SharingMode;
  video_consented: boolean;
  video_uri?: string | null;
  pose_evidence_uri?: string | null;
  repetition_metrics: RepetitionMetric[];
  ai_notes?: string[];
  range_of_motion_avg: number;
  range_of_motion_target: number;
  scores_by_set: number[];
}

export interface AIRecommendation {
  recommendation_id: string;
  patient_id: string;
  patient_name: string;
  therapist_id: string;
  created_at: string;
  exercise_id: number;
  exercise_name: string;
  laterality?: PrescribedLaterality | null;
  synopsis: string;
  prescribed_sets: number;
  prescribed_reps: number;
  progression_note: string;
  rest_seconds: number;
  ai_rationale: string;
  warning_to_monitor: string;
  status: 'draft' | 'approved' | 'rejected' | 'modified';
  approved_by?: string;
  reviewed_at?: string;
  supporting_data: {
    form_score_trend: number[];
    avg_form_score: number;
    reps_completed: number;
    adherence_pct: number;
    latest_pain_score: number;
    recent_flags: Array<{ label: string; detail: string; change_rate?: string }>;
    last_therapist_note?: string;
  };
}

export interface DashboardOverviewStats {
  active_patients_count: number;
  active_patients_change: string;
  adherence_rate_pct: number;
  adherence_change: string;
  needs_attention_count: number;
  needs_attention_alerts: number;
  recent_sessions_count: number;
}

export interface RAGCitation {
  source_id: string;
  title: string;
  authors?: string;
  publication?: string;
  url?: string;
  relevance: string;
}

export interface RAGChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  timestamp: string;
  content: string;
  citations?: RAGCitation[];
  grounded_in_approved_rules?: boolean;
}
