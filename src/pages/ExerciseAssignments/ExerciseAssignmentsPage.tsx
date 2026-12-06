import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Lock,
  Unlock,
  Check,
  Camera,
  Layers,
  Sparkles,
  SlidersHorizontal,
  RotateCcw,
  AlertCircle,
  X,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import {
  SUPPORTED_8_EXERCISES,
  isTargetAngleCustomized,
  validateTargetAngle,
} from '../../constants/exercises';
import { patientService } from '../../services/patientService';
import { exerciseService } from '../../services/exerciseService';
import { Patient, ExerciseAssignment, ExerciseDomain, PrescribedLaterality } from '../../types';

interface NewAssignmentDraft {
  targetAngle: string;
  sets: string;
  reps: string;
  laterality: PrescribedLaterality | '';
}

function getInitialDraft(exerciseId: number): NewAssignmentDraft {
  const ex = SUPPORTED_8_EXERCISES.find((e) => e.exercise_id === exerciseId);
  return {
    targetAngle: String(ex?.default_target_range ?? 90),
    sets: String(ex?.default_sets ?? 3),
    reps: String(ex?.default_reps ?? 10),
    laterality: ex && !ex.supports_side_selection ? 'BILATERAL' : '',
  };
}

export const ExerciseAssignmentsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPatientId = searchParams.get('patientId') || 'patient-ayesha-01';
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>(initialPatientId);
  const [assignments, setAssignments] = useState<ExerciseAssignment[]>([]);
  const [selectedDomain, setSelectedDomain] = useState<ExerciseDomain | 'all'>('all');
  const [syncNotice, setSyncNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Draft values for unassigned exercises before saving
  const [newDrafts, setNewDrafts] = useState<Record<number, NewAssignmentDraft>>({});
  const [newDraftErrors, setNewDraftErrors] = useState<Record<number, string>>({});

  // Inline target-angle editing state for existing assignments
  const [editingAssignmentId, setEditingAssignmentId] = useState<string | null>(null);
  const [editAngleValue, setEditAngleValue] = useState<string>('');
  const [editAngleError, setEditAngleError] = useState<string | null>(null);
  const [savingAssignmentId, setSavingAssignmentId] = useState<string | null>(null);

  useEffect(() => {
    loadPatients();
  }, []);

  useEffect(() => {
    const paramId = searchParams.get('patientId');
    if (paramId && paramId !== selectedPatientId) {
      setSelectedPatientId(paramId);
    }
  }, [searchParams]);

  useEffect(() => {
    if (selectedPatientId) {
      setEditingAssignmentId(null);
      setEditAngleError(null);
      loadAssignments(selectedPatientId);
    }
  }, [selectedPatientId]);

  const showNotice = (type: 'success' | 'error', message: string) => {
    setSyncNotice({ type, message });
    setTimeout(() => {
      setSyncNotice((prev) => (prev?.message === message ? null : prev));
    }, 5000);
  };

  const loadPatients = async () => {
    const list = await patientService.getPatients();
    setPatients(list);
    const paramId = searchParams.get('patientId');
    if (paramId && list.some((p) => p.patient_id === paramId)) {
      setSelectedPatientId(paramId);
    } else if (list.length > 0 && !list.some((p) => p.patient_id === selectedPatientId)) {
      setSelectedPatientId(list[0].patient_id);
    }
  };

  const loadAssignments = async (patientId: string) => {
    const assigns = await exerciseService.getAssignmentsForPatient(patientId);
    setAssignments(assigns);
  };

  const getDraft = (exerciseId: number): NewAssignmentDraft =>
    newDrafts[exerciseId] ?? getInitialDraft(exerciseId);

  const updateDraft = (exerciseId: number, patch: Partial<NewAssignmentDraft>) => {
    setNewDrafts((prev) => ({
      ...prev,
      [exerciseId]: { ...getDraft(exerciseId), ...patch },
    }));
    if (patch.targetAngle !== undefined) {
      const check = validateTargetAngle(exerciseId, patch.targetAngle);
      setNewDraftErrors((prev) => ({
        ...prev,
        [exerciseId]: check.valid ? '' : check.error || 'Invalid target angle',
      }));
    }
  };

  const handleToggleLock = async (assignment: ExerciseAssignment) => {
    try {
      const updated = await exerciseService.toggleLockStatus(selectedPatientId, assignment.assignment_id);
      setAssignments((prev) =>
        prev.map((a) => (a.assignment_id === updated.assignment_id ? updated : a))
      );
      showNotice(
        'success',
        `Synchronized: "${assignment.exercise_name}" is now ${updated.status.toUpperCase()} in the patient mobile app.`
      );
    } catch (err) {
      showNotice('error', `Failed to update lock state: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const handleAssignNew = async (exerciseId: number) => {
    const ex = SUPPORTED_8_EXERCISES.find((e) => e.exercise_id === exerciseId);
    if (!ex) return;

    const draft = getDraft(exerciseId);
    const angleCheck = validateTargetAngle(exerciseId, draft.targetAngle);
    if (!angleCheck.valid || angleCheck.value === undefined) {
      setNewDraftErrors((prev) => ({
        ...prev,
        [exerciseId]: angleCheck.error || 'Invalid target angle',
      }));
      return;
    }

    const sets = Number(draft.sets);
    const reps = Number(draft.reps);
    if (!Number.isInteger(sets) || sets < 1 || sets > 10) {
      setNewDraftErrors((prev) => ({ ...prev, [exerciseId]: 'Sets must be an integer between 1 and 10.' }));
      return;
    }
    if (!Number.isInteger(reps) || reps < 1 || reps > 50) {
      setNewDraftErrors((prev) => ({ ...prev, [exerciseId]: 'Repetitions must be an integer between 1 and 50.' }));
      return;
    }

    const laterality: PrescribedLaterality | '' = ex.supports_side_selection
      ? draft.laterality
      : 'BILATERAL';
    if (!laterality) {
      setNewDraftErrors((prev) => ({
        ...prev,
        [exerciseId]: 'Select the prescribed working side (Left, Right, or Both) before assigning.',
      }));
      return;
    }

    setNewDraftErrors((prev) => ({ ...prev, [exerciseId]: '' }));
    try {
      await exerciseService.assignExercise(
        selectedPatientId,
        exerciseId,
        angleCheck.value,
        sets,
        reps,
        laterality
      );
      await loadAssignments(selectedPatientId);
      const customNote = isTargetAngleCustomized(exerciseId, angleCheck.value)
        ? ` with patient-specific target ${angleCheck.value}° (default ${ex.default_target_range}°)`
        : ` with default target ${angleCheck.value}°`;
      showNotice('success', `Assigned & Unlocked "${ex.name}"${customNote}.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setNewDraftErrors((prev) => ({ ...prev, [exerciseId]: msg }));
      showNotice('error', `Error assigning ${ex.name}: ${msg}`);
    }
  };

  const openTargetAngleEditor = (assign: ExerciseAssignment) => {
    setEditingAssignmentId(assign.assignment_id);
    setEditAngleValue(String(assign.target_range));
    setEditAngleError(null);
  };

  const cancelTargetAngleEditor = () => {
    setEditingAssignmentId(null);
    setEditAngleValue('');
    setEditAngleError(null);
  };

  const handleSaveTargetAngle = async (assign: ExerciseAssignment) => {
    const check = validateTargetAngle(assign.exercise_id, editAngleValue);
    if (!check.valid || check.value === undefined) {
      setEditAngleError(check.error || 'Invalid target angle.');
      return;
    }

    setSavingAssignmentId(assign.assignment_id);
    setEditAngleError(null);
    try {
      await exerciseService.updateTargetAngle(
        selectedPatientId,
        assign.assignment_id,
        assign.exercise_id,
        check.value
      );
      await loadAssignments(selectedPatientId);
      setEditingAssignmentId(null);
      setEditAngleValue('');
      showNotice(
        'success',
        `Updated "${assign.exercise_name}" target angle to ${check.value}° for ${
          selectedPatient?.full_name || 'patient'
        }. Patient app will apply this target safely.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setEditAngleError(msg);
      showNotice('error', `Could not save target angle for ${assign.exercise_name}: ${msg}`);
    } finally {
      setSavingAssignmentId(null);
    }
  };

  const filteredExercises = SUPPORTED_8_EXERCISES.filter(
    (ex) => selectedDomain === 'all' || ex.target_area === selectedDomain
  );

  const selectedPatient = patients.find((p) => p.patient_id === selectedPatientId);

  const shoulderCount = SUPPORTED_8_EXERCISES.filter((e) => e.target_area === 'Shoulder and upper body').length;
  const hipCount = SUPPORTED_8_EXERCISES.filter((e) => e.target_area === 'Hip and lower limb').length;
  const backCount = SUPPORTED_8_EXERCISES.filter((e) => e.target_area === 'Back and trunk').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#18221D]">Exercise Assignments & Target Angle Control</h2>
          <p className="text-xs text-[#526058]">
            Configure patient-specific target joint angles across the 8 supported exercises. Changes sync directly to the patient mobile app.
          </p>
        </div>

        {/* Patient Selector */}
        <div className="flex items-center gap-2.5 bg-white p-2 rounded-xl border border-[#E4E2DC]">
          <span className="text-xs font-semibold text-[#526058] pl-2">Select Patient:</span>
          <select
            aria-label="Select Patient"
            value={selectedPatientId}
            onChange={(e) => {
              const nextId = e.target.value;
              setSelectedPatientId(nextId);
              setSearchParams({ patientId: nextId });
            }}
            className="text-xs font-bold text-[#244435] bg-[#E6F0EC] px-3 py-1.5 rounded-lg border-0 outline-none cursor-pointer"
          >
            {patients.map((p) => (
              <option key={p.patient_id} value={p.patient_id}>
                {p.full_name} ({p.condition})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Sync Status / Feedback Banner */}
      {syncNotice && (
        <div
          role="status"
          className={`p-3.5 rounded-xl border flex items-center justify-between text-xs animate-fade-in ${
            syncNotice.type === 'success'
              ? 'bg-[#E5F2EC] border-[#C8E4D5] text-[#2E6F4E]'
              : 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
          }`}
        >
          <div className="flex items-center gap-2">
            {syncNotice.type === 'success' ? (
              <Check className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span className="font-semibold">{syncNotice.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setSyncNotice(null)}
            aria-label="Dismiss notification"
            className="opacity-70 hover:opacity-100 ml-3"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Domain Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E4E2DC] pb-3 text-xs font-semibold text-[#78857D]">
        <button
          onClick={() => setSelectedDomain('all')}
          className={`px-3 py-1.5 rounded-lg transition-all ${
            selectedDomain === 'all'
              ? 'bg-[#244435] text-white'
              : 'hover:bg-[#EFECE6] text-[#526058]'
          }`}
        >
          All {SUPPORTED_8_EXERCISES.length} Exercises
        </button>
        <button
          onClick={() => setSelectedDomain('Shoulder and upper body')}
          className={`px-3 py-1.5 rounded-lg transition-all ${
            selectedDomain === 'Shoulder and upper body'
              ? 'bg-[#244435] text-white'
              : 'hover:bg-[#EFECE6] text-[#526058]'
          }`}
        >
          Shoulder & Upper Body ({shoulderCount})
        </button>
        <button
          onClick={() => setSelectedDomain('Hip and lower limb')}
          className={`px-3 py-1.5 rounded-lg transition-all ${
            selectedDomain === 'Hip and lower limb'
              ? 'bg-[#244435] text-white'
              : 'hover:bg-[#EFECE6] text-[#526058]'
          }`}
        >
          Hip & Lower Limb ({hipCount})
        </button>
        <button
          onClick={() => setSelectedDomain('Back and trunk')}
          className={`px-3 py-1.5 rounded-lg transition-all ${
            selectedDomain === 'Back and trunk'
              ? 'bg-[#244435] text-white'
              : 'hover:bg-[#EFECE6] text-[#526058]'
          }`}
        >
          Back & Trunk ({backCount})
        </button>
      </div>

      {/* Grid of the 8 Supported Exercises */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredExercises.map((ex) => {
          const assign = assignments.find((a) => a.exercise_id === ex.exercise_id);
          const isAssigned = !!assign;
          const isUnlocked = assign?.status === 'unlocked';
          const isEditingThis = !!assign && editingAssignmentId === assign.assignment_id;
          const isCustomized = assign
            ? assign.is_target_customized ?? isTargetAngleCustomized(ex.exercise_id, assign.target_range)
            : false;

          const draft = getDraft(ex.exercise_id);
          const draftNumeric = Number(draft.targetAngle);
          const draftCustomized =
            Number.isFinite(draftNumeric) && isTargetAngleCustomized(ex.exercise_id, draftNumeric);
          const draftError = newDraftErrors[ex.exercise_id];

          return (
            <Card
              key={ex.exercise_id}
              className={`flex flex-col justify-between space-y-4 border transition-all ${
                isUnlocked
                  ? 'border-[#7A9E8B] bg-white ring-1 ring-[#5E8370]/20'
                  : 'border-[#E4E2DC] bg-[#FAF9F5]'
              }`}
            >
              <div className="space-y-3">
                {/* Header row */}
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold uppercase text-[#78857D] tracking-wider">
                      #{ex.exercise_id} · {ex.target_area}
                    </span>
                    <h3 className="text-sm font-bold text-[#18221D]">{ex.name}</h3>
                    <p className="text-xs text-[#78857D] font-medium">{ex.name_ur}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <Badge variant={isUnlocked ? 'success' : 'neutral'}>
                      {isUnlocked ? 'Unlocked in App' : isAssigned ? 'Assigned (Locked)' : 'Unassigned'}
                    </Badge>
                    {isAssigned && (
                      <Badge variant={isCustomized ? 'warning' : 'info'}>
                        {isCustomized ? 'Customized Target' : 'Default Target'}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Anatomical Definition */}
                <p className="text-[11px] text-[#526058]">
                  <strong className="text-[#18221D]">Angle definition:</strong> {ex.anatomical_angle_definition}
                </p>

                {/* Setup & Camera specs */}
                <div className="bg-[#F7F6F2] p-2.5 rounded-xl space-y-1 text-[11px]">
                  <div className="flex items-center gap-1.5 text-[#526058]">
                    <Camera className="w-3.5 h-3.5 text-[#5E8370] shrink-0" />
                    <span>
                      <strong className="text-[#18221D]">View:</strong> {ex.capture_view}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#526058]">
                    <Layers className="w-3.5 h-3.5 text-[#5E8370] shrink-0" />
                    <span>
                      <strong className="text-[#18221D]">Limits:</strong> {ex.min_target_angle}° – {ex.max_target_angle}° (Default {ex.default_target_range}°)
                    </span>
                  </div>
                </div>

                {/* ASSIGNED VIEW: Display current target angle + inline Edit Target Angle form */}
                {isAssigned && assign ? (
                  <div className="space-y-2.5">
                    <div className="p-3 rounded-xl bg-white border border-[#E4E2DC] space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[10px] uppercase font-semibold text-[#78857D] block">
                            Patient-Specific Target Angle
                          </span>
                          <div className="flex items-baseline gap-2">
                            <span className="text-lg font-bold text-[#18221D]">
                              {assign.target_range}°
                            </span>
                            <span className="text-[11px] text-[#78857D]">
                              Default: {assign.default_target_angle ?? ex.default_target_range}°
                            </span>
                          </div>
                        </div>
                        {!isEditingThis && (
                          <Button
                            variant="outline"
                            size="sm"
                            icon={<SlidersHorizontal className="w-3.5 h-3.5" />}
                            onClick={() => openTargetAngleEditor(assign)}
                          >
                            Edit Target Angle
                          </Button>
                        )}
                      </div>

                      {isEditingThis && (
                        <div className="pt-2 border-t border-[#EFECE6] space-y-2">
                          <label className="block text-[11px] font-medium text-[#18221D]">
                            New Target Joint Angle (degrees)
                            <div className="mt-1 flex items-center gap-2">
                              <input
                                type="number"
                                step="1"
                                min={ex.min_target_angle}
                                max={ex.max_target_angle}
                                aria-label={`Edit target angle for ${ex.name}`}
                                value={editAngleValue}
                                onChange={(e) => {
                                  const next = e.target.value;
                                  setEditAngleValue(next);
                                  const res = validateTargetAngle(ex.exercise_id, next);
                                  setEditAngleError(res.valid ? null : res.error || 'Invalid target angle');
                                }}
                                className="w-full rounded-lg border border-[#C8D5CE] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#18221D] focus:border-[#244435] focus:outline-none"
                              />
                              <span className="text-xs font-bold text-[#526058]">°</span>
                            </div>
                          </label>

                          <div className="flex items-center justify-between text-[10px] text-[#78857D]">
                            <span>
                              Range: {ex.min_target_angle}° – {ex.max_target_angle}°
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setEditAngleValue(String(ex.default_target_range));
                                setEditAngleError(null);
                              }}
                              className="inline-flex items-center gap-1 text-[#244435] font-semibold hover:underline"
                            >
                              <RotateCcw className="w-3 h-3" />
                              Reset to {ex.default_target_range}°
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
                              className="flex-1"
                              disabled={Boolean(editAngleError) || savingAssignmentId === assign.assignment_id}
                              onClick={() => handleSaveTargetAngle(assign)}
                            >
                              {savingAssignmentId === assign.assignment_id ? 'Saving...' : 'Save Angle'}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={cancelTargetAngleEditor}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Volume & Side */}
                    <div className="grid grid-cols-2 gap-2 text-center text-xs">
                      <div className="p-2 rounded-lg bg-white border border-[#E4E2DC]">
                        <span className="text-[10px] text-[#78857D] block">Sets × Reps</span>
                        <span className="font-bold text-[#18221D]">
                          {assign.prescribed_sets} sets × {assign.prescribed_reps} reps
                        </span>
                      </div>
                      <div className="p-2 rounded-lg bg-white border border-[#E4E2DC]">
                        <span className="text-[10px] text-[#78857D] block">Sessions</span>
                        <span className="font-bold text-[#18221D]">
                          {assign.completed_sessions_count} completed
                        </span>
                      </div>
                    </div>

                    {ex.supports_side_selection ? (
                      <label className="block text-[11px] text-[#526058]">
                        Working side
                        <select
                          aria-label={`Working side for ${ex.name}`}
                          value={assign.laterality ?? ''}
                          onChange={async (event) => {
                            const value = event.target.value as PrescribedLaterality | '';
                            if (!value) return;
                            try {
                              const updated = await exerciseService.updatePrescription(
                                selectedPatientId,
                                assign.assignment_id,
                                { laterality: value }
                              );
                              setAssignments((prev) =>
                                prev.map((item) => (item.assignment_id === updated.assignment_id ? updated : item))
                              );
                              showNotice('success', `Updated working side for "${ex.name}".`);
                            } catch (err) {
                              showNotice('error', `Failed to save working side: ${err instanceof Error ? err.message : String(err)}`);
                            }
                          }}
                          className="mt-1 w-full rounded-lg border border-[#E4E2DC] bg-white px-3 py-1.5 text-xs"
                        >
                          <option value="">Select working side</option>
                          <option value="LEFT_ONLY">LEFT (Left only)</option>
                          <option value="RIGHT_ONLY">RIGHT (Right only)</option>
                          <option value="BILATERAL">BOTH (Bilateral)</option>
                        </select>
                      </label>
                    ) : (
                      <div className="flex items-center justify-between text-[11px] text-[#526058] bg-[#F7F6F2] px-2.5 py-1.5 rounded-lg">
                        <span>Working side</span>
                        <span className="font-semibold text-[#18221D]">Bilateral (inherent)</span>
                      </div>
                    )}
                  </div>
                ) : (
                  /* UNASSIGNED VIEW: Configure target angle, sets, reps, and working side before assigning */
                  <div className="space-y-2.5 p-3 rounded-xl bg-white border border-[#E4E2DC]">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#18221D]">
                        Target Joint Angle (°)
                      </span>
                      {draftCustomized ? (
                        <Badge variant="warning">Customized</Badge>
                      ) : (
                        <span className="text-[10px] text-[#78857D]">
                          Default: {ex.default_target_range}°
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step="1"
                        min={ex.min_target_angle}
                        max={ex.max_target_angle}
                        aria-label={`Target angle for ${ex.name}`}
                        value={draft.targetAngle}
                        onChange={(e) => updateDraft(ex.exercise_id, { targetAngle: e.target.value })}
                        className="w-full rounded-lg border border-[#E4E2DC] bg-white px-2.5 py-1.5 text-xs font-bold text-[#18221D] focus:border-[#244435] focus:outline-none"
                      />
                      <span className="text-xs font-bold text-[#526058]">°</span>
                      {draftCustomized && (
                        <button
                          type="button"
                          title={`Reset to default ${ex.default_target_range}°`}
                          onClick={() =>
                            updateDraft(ex.exercise_id, { targetAngle: String(ex.default_target_range) })
                          }
                          className="p-1.5 rounded-lg border border-[#E4E2DC] text-[#526058] hover:text-[#244435] hover:bg-[#F7F6F2]"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <p className="text-[10px] text-[#78857D]">
                      Allowed: {ex.min_target_angle}° – {ex.max_target_angle}° · Default: {ex.default_target_range}°
                    </p>

                    <div className="grid grid-cols-2 gap-2">
                      <label className="block text-[10px] font-semibold text-[#526058]">
                        Sets
                        <input
                          type="number"
                          min={1}
                          max={10}
                          aria-label={`Sets for ${ex.name}`}
                          value={draft.sets}
                          onChange={(e) => updateDraft(ex.exercise_id, { sets: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-[#E4E2DC] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#18221D]"
                        />
                      </label>
                      <label className="block text-[10px] font-semibold text-[#526058]">
                        Repetitions
                        <input
                          type="number"
                          min={1}
                          max={50}
                          aria-label={`Repetitions for ${ex.name}`}
                          value={draft.reps}
                          onChange={(e) => updateDraft(ex.exercise_id, { reps: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-[#E4E2DC] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#18221D]"
                        />
                      </label>
                    </div>

                    {ex.supports_side_selection ? (
                      <label className="block text-[10px] font-semibold text-[#526058]">
                        Working side
                        <select
                          aria-label={`Working side for ${ex.name}`}
                          value={draft.laterality}
                          onChange={(e) =>
                            updateDraft(ex.exercise_id, {
                              laterality: e.target.value as PrescribedLaterality | '',
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-[#E4E2DC] bg-white px-2.5 py-1.5 text-xs text-[#18221D]"
                        >
                          <option value="">Select working side</option>
                          <option value="LEFT_ONLY">LEFT (Left only)</option>
                          <option value="RIGHT_ONLY">RIGHT (Right only)</option>
                          <option value="BILATERAL">BOTH (Bilateral)</option>
                        </select>
                      </label>
                    ) : (
                      <div className="flex items-center justify-between text-[10px] text-[#526058] bg-[#F7F6F2] px-2.5 py-1.5 rounded-lg">
                        <span className="font-semibold">Working side</span>
                        <span className="font-semibold text-[#18221D]">Bilateral (inherent)</span>
                      </div>
                    )}

                    {draftError && (
                      <p role="alert" className="text-[11px] font-medium text-[#B91C1C]">
                        {draftError}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-[#EFECE6] flex items-center justify-between">
                {isAssigned && assign ? (
                  <Button
                    variant={isUnlocked ? 'danger' : 'secondary'}
                    size="sm"
                    className="w-full"
                    icon={isUnlocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    onClick={() => handleToggleLock(assign)}
                  >
                    {isUnlocked ? 'Lock Exercise Access' : 'Unlock for Mobile App'}
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    className="w-full"
                    icon={<Sparkles className="w-3.5 h-3.5" />}
                    onClick={() => handleAssignNew(ex.exercise_id)}
                  >
                    Assign to {selectedPatient?.full_name?.split(' ')[0] || 'Patient'}
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
