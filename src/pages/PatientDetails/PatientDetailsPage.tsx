import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Lock,
  Unlock,
  Dumbbell,
  PlayCircle,
  Sparkles,
  ShieldCheck,
  Calendar,
  SlidersHorizontal,
  RotateCcw,
  Check,
  AlertCircle,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Sparkline } from '../../components/common/Sparkline';
import {
  getSupportedExerciseById,
  isTargetAngleCustomized,
  validateTargetAngle,
} from '../../constants/exercises';
import { patientService } from '../../services/patientService';
import { exerciseService } from '../../services/exerciseService';
import { sessionService } from '../../services/sessionService';
import { Patient, ExerciseAssignment, ExerciseSession } from '../../types';

export const PatientDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [assignments, setAssignments] = useState<ExerciseAssignment[]>([]);
  const [sessions, setSessions] = useState<ExerciseSession[]>([]);
  const [activeTab, setActiveTab] = useState<'assignments' | 'sessions' | 'overview'>('assignments');
  const [loading, setLoading] = useState(true);
  const [editingAssignmentId, setEditingAssignmentId] = useState<string | null>(null);
  const [editAngleValue, setEditAngleValue] = useState<string>('');
  const [editAngleError, setEditAngleError] = useState<string | null>(null);
  const [savingAssignmentId, setSavingAssignmentId] = useState<string | null>(null);
  const [feedbackNotice, setFeedbackNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (id) {
      loadPatientDetails(id);
    }
  }, [id]);

  const loadPatientDetails = async (patientId: string) => {
    try {
      const [pat, assigns, sessList] = await Promise.all([
        patientService.getPatientById(patientId),
        exerciseService.getAssignmentsForPatient(patientId),
        sessionService.getSessions(patientId),
      ]);
      setPatient(pat);
      setAssignments(assigns);
      setSessions(sessList);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleLock = async (assignmentId: string) => {
    if (!id) return;
    try {
      const updated = await exerciseService.toggleLockStatus(id, assignmentId);
      setAssignments((prev) =>
        prev.map((a) => (a.assignment_id === updated.assignment_id ? updated : a))
      );
    } catch (err) {
      setFeedbackNotice({
        type: 'error',
        message: `Failed to update assignment lock state: ${err instanceof Error ? err.message : String(err)}`,
      });
    }
  };

  const handleSaveTargetAngle = async (assign: ExerciseAssignment) => {
    if (!id) return;
    const check = validateTargetAngle(assign.exercise_id, editAngleValue);
    if (!check.valid || check.value === undefined) {
      setEditAngleError(check.error || 'Invalid target angle.');
      return;
    }
    setSavingAssignmentId(assign.assignment_id);
    setEditAngleError(null);
    try {
      await exerciseService.updateTargetAngle(id, assign.assignment_id, assign.exercise_id, check.value);
      const refreshed = await exerciseService.getAssignmentsForPatient(id);
      setAssignments(refreshed);
      setEditingAssignmentId(null);
      setEditAngleValue('');
      setFeedbackNotice({
        type: 'success',
        message: `Updated "${assign.exercise_name}" target angle to ${check.value}°.`,
      });
      setTimeout(() => setFeedbackNotice(null), 5000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setEditAngleError(msg);
      setFeedbackNotice({ type: 'error', message: `Failed to save target angle: ${msg}` });
    } finally {
      setSavingAssignmentId(null);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-xs text-[#78857D]">Loading patient records...</div>;
  }

  if (!patient) {
    return (
      <div className="py-12 text-center space-y-3">
        <p className="text-sm font-semibold text-[#18221D]">Patient not found</p>
        <Link to="/patients" className="text-xs text-[#244435] underline font-medium">
          Return to patients directory
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-[#78857D]">
          <Link to="/" className="hover:text-[#18221D]">Dashboard</Link>
          <span>/</span>
          <Link to="/patients" className="hover:text-[#18221D]">Patients</Link>
          <span>/</span>
          <span className="font-semibold text-[#18221D]">{patient.full_name}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={<ArrowLeft className="w-3.5 h-3.5" />}
            onClick={() => navigate('/patients')}
          >
            Back
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<Sparkles className="w-3.5 h-3.5 text-[#244435]" />}
            onClick={() => navigate('/recommendations')}
          >
            Review AI Recommendation
          </Button>
        </div>
      </div>

      {/* Patient Header Card */}
      <Card className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#244435] text-white flex items-center justify-center font-bold text-xl shadow-sm shrink-0">
            {patient.full_name.split(' ').map((n) => n[0]).join('')}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-bold text-[#18221D]">{patient.full_name}</h2>
              {patient.full_name_ur && (
                <span className="text-xs text-[#78857D] font-medium px-2 py-0.5 rounded-md bg-[#EFECE6]">
                  {patient.full_name_ur}
                </span>
              )}
              <Badge variant={patient.status === 'on_track' ? 'success' : 'warning'}>
                {patient.status_label}
              </Badge>
            </div>
            <p className="text-xs text-[#526058]">
              {patient.condition} · Week {patient.week_current} of {patient.week_total} ({patient.care_plan_duration})
            </p>
            <p className="text-[11px] text-[#78857D]">
              ID: {patient.patient_id} · Language: {patient.preferred_language === 'ur' ? 'Urdu (اردو)' : 'English'}
            </p>
          </div>
        </div>

        {/* Quick Metrics */}
        <div className="flex items-center gap-6 border-t md:border-t-0 md:border-l border-[#E4E2DC] pt-4 md:pt-0 md:pl-6">
          <div className="space-y-0.5">
            <p className="text-[11px] font-semibold text-[#78857D] uppercase">Average Form</p>
            <p className="text-2xl font-bold text-[#18221D]">{patient.avg_score}<span className="text-xs text-[#78857D] font-normal">/100</span></p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[11px] font-semibold text-[#78857D] uppercase">Adherence</p>
            <p className="text-2xl font-bold text-[#2E6F4E]">{patient.adherence_rate}%</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[11px] font-semibold text-[#78857D] uppercase">Form Trend</p>
            <Sparkline data={patient.score_trend} width={70} height={24} />
          </div>
        </div>
      </Card>

      {/* Navigation Tabs */}
      <div className="border-b border-[#E4E2DC] flex items-center gap-6 text-sm font-semibold text-[#78857D]">
        <button
          onClick={() => setActiveTab('assignments')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'assignments'
              ? 'border-[#244435] text-[#244435]'
              : 'border-transparent hover:text-[#18221D]'
          }`}
        >
          <Dumbbell className="w-4 h-4" />
          <span>Assigned Exercises & Locking ({assignments.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('sessions')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'sessions'
              ? 'border-[#244435] text-[#244435]'
              : 'border-transparent hover:text-[#18221D]'
          }`}
        >
          <PlayCircle className="w-4 h-4" />
          <span>Session History ({sessions.length})</span>
        </button>
      </div>

      {/* Tab: Prescribed Exercises */}
      {activeTab === 'assignments' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#18221D]">Therapist-Controlled Exercise Locking</h3>
              <p className="text-xs text-[#526058]">
                Only unlocked exercises appear accessible in the patient mobile application. All others remain locked.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              icon={<Dumbbell className="w-3.5 h-3.5" />}
              onClick={() => navigate(`/assignments?patientId=${patient.patient_id}`)}
            >
              Assign New Exercise
            </Button>
          </div>

          {feedbackNotice && (
            <div
              role="status"
              className={`p-3 rounded-xl border flex items-center gap-2 text-xs font-semibold ${
                feedbackNotice.type === 'success'
                  ? 'bg-[#E5F2EC] border-[#C8E4D5] text-[#2E6F4E]'
                  : 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
              }`}
            >
              {feedbackNotice.type === 'success' ? (
                <Check className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{feedbackNotice.message}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assignments.map((assign) => {
              const exDef = getSupportedExerciseById(assign.exercise_id);
              const defaultAngle = assign.default_target_angle ?? exDef?.default_target_range ?? assign.target_range;
              const minAngle = assign.min_target_angle ?? exDef?.min_target_angle ?? 15;
              const maxAngle = assign.max_target_angle ?? exDef?.max_target_angle ?? 180;
              const isCustomized =
                assign.is_target_customized ?? isTargetAngleCustomized(assign.exercise_id, assign.target_range);
              const isEditing = editingAssignmentId === assign.assignment_id;

              return (
                <Card key={assign.assignment_id} className="space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-semibold uppercase text-[#78857D] tracking-wider">
                        Exercise #{assign.exercise_id}
                      </span>
                      <h4 className="text-sm font-bold text-[#18221D]">{assign.exercise_name}</h4>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge variant={isCustomized ? 'warning' : 'info'}>
                        {isCustomized ? 'Customized' : 'Default'}
                      </Badge>
                      <Badge variant={assign.status === 'unlocked' ? 'success' : 'neutral'}>
                        {assign.status === 'unlocked' ? 'Unlocked in App' : 'Locked'}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 bg-[#F7F6F2] p-2.5 rounded-xl text-center text-xs">
                    <div>
                      <span className="block text-[10px] text-[#78857D]">Target Angle</span>
                      <span className="font-bold text-[#18221D]">{assign.target_range}°</span>
                      <span className="block text-[10px] text-[#78857D]">Default {defaultAngle}°</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-[#78857D]">Prescription</span>
                      <span className="font-bold text-[#18221D]">{assign.prescribed_sets} sets × {assign.prescribed_reps}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-[#78857D]">Completed</span>
                      <span className="font-bold text-[#18221D]">{assign.completed_sessions_count} sessions</span>
                    </div>
                  </div>

                  {isEditing && (
                    <div className="p-3 rounded-xl bg-[#FAF9F5] border border-[#E4E2DC] space-y-2">
                      <label className="block text-[11px] font-semibold text-[#18221D]">
                        Edit Target Angle (degrees)
                        <div className="mt-1 flex items-center gap-2">
                          <input
                            type="number"
                            step="1"
                            min={minAngle}
                            max={maxAngle}
                            aria-label={`Edit target angle for ${assign.exercise_name}`}
                            value={editAngleValue}
                            onChange={(e) => {
                              const next = e.target.value;
                              setEditAngleValue(next);
                              const res = validateTargetAngle(assign.exercise_id, next);
                              setEditAngleError(res.valid ? null : res.error || 'Invalid target angle');
                            }}
                            className="w-full rounded-lg border border-[#C8D5CE] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#18221D]"
                          />
                          <span className="text-xs font-bold text-[#526058]">°</span>
                        </div>
                      </label>
                      <div className="flex items-center justify-between text-[10px] text-[#78857D]">
                        <span>Allowed: {minAngle}° – {maxAngle}°</span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditAngleValue(String(defaultAngle));
                            setEditAngleError(null);
                          }}
                          className="inline-flex items-center gap-1 text-[#244435] font-semibold hover:underline"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Reset to {defaultAngle}°
                        </button>
                      </div>
                      {editAngleError && (
                        <p role="alert" className="text-[11px] font-medium text-[#B91C1C]">
                          {editAngleError}
                        </p>
                      )}
                      <div className="flex items-center gap-2 pt-1">
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={Boolean(editAngleError) || savingAssignmentId === assign.assignment_id}
                          onClick={() => handleSaveTargetAngle(assign)}
                        >
                          {savingAssignmentId === assign.assignment_id ? 'Saving...' : 'Save Angle'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingAssignmentId(null);
                            setEditAngleError(null);
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] text-[#78857D] flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-[#5E8370]" />
                      Backend Enforced
                    </span>
                    <div className="flex items-center gap-2">
                      {!isEditing && (
                        <Button
                          variant="outline"
                          size="sm"
                          icon={<SlidersHorizontal className="w-3.5 h-3.5" />}
                          onClick={() => {
                            setEditingAssignmentId(assign.assignment_id);
                            setEditAngleValue(String(assign.target_range));
                            setEditAngleError(null);
                          }}
                        >
                          Edit Target Angle
                        </Button>
                      )}
                      <Button
                        variant={assign.status === 'unlocked' ? 'danger' : 'secondary'}
                        size="sm"
                        icon={assign.status === 'unlocked' ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                        onClick={() => handleToggleLock(assign.assignment_id)}
                      >
                        {assign.status === 'unlocked' ? 'Lock Exercise' : 'Unlock for Patient'}
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab: Session History */}
      {activeTab === 'sessions' && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#EFECE6] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#18221D]">Recorded Exercise Sessions</h3>
              <p className="text-xs text-[#526058]">Sessions uploaded from the mobile application with patient consent verification.</p>
            </div>
          </div>

          <div className="divide-y divide-[#EFECE6]">
            {sessions.map((sess) => (
              <div
                key={sess.session_id}
                onClick={() => navigate(`/sessions/${sess.session_id}`)}
                className="py-3.5 flex items-center justify-between hover:bg-[#F7F6F2] p-2 rounded-xl transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E6F0EC] text-[#244435] flex items-center justify-center">
                    <PlayCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#18221D] group-hover:text-[#244435]">
                      {sess.exercise_name}
                    </h4>
                    <p className="text-[11px] text-[#78857D] flex items-center gap-2">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(sess.started_at).toLocaleDateString()}</span>
                      <span>·</span>
                      <span>{sess.duration_minutes} min duration</span>
                      <span>·</span>
                      <span>{sess.rep_count} total reps</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <Badge variant={sess.sharing_mode === 'video' ? 'info' : 'neutral'}>
                    {sess.sharing_mode === 'video' ? 'Consented Video' : 'Report-Only'}
                  </Badge>
                  <div className="text-right">
                    <span className="text-sm font-bold text-[#18221D]">{sess.mean_form_score}</span>
                    <span className="text-[10px] text-[#78857D] block">Avg Score</span>
                  </div>
                  <Button variant="ghost" size="sm">
                    Review Playback →
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};
