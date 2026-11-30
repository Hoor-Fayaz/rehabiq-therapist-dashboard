import React, { useState, useEffect } from 'react';
import {
  Lock,
  Unlock,
  Check,
  Camera,
  Layers,
  Sparkles,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { APPROVED_12_EXERCISES } from '../../constants/exercises';
import { patientService } from '../../services/patientService';
import { exerciseService } from '../../services/exerciseService';
import { Patient, ExerciseAssignment, ExerciseDomain } from '../../types';

export const ExerciseAssignmentsPage: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>('patient-ayesha-01');
  const [assignments, setAssignments] = useState<ExerciseAssignment[]>([]);
  const [selectedDomain, setSelectedDomain] = useState<ExerciseDomain | 'all'>('all');
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  useEffect(() => {
    loadPatients();
  }, []);

  useEffect(() => {
    if (selectedPatientId) {
      loadAssignments(selectedPatientId);
    }
  }, [selectedPatientId]);

  const loadPatients = async () => {
    const list = await patientService.getPatients();
    setPatients(list);
  };

  const loadAssignments = async (patientId: string) => {
    const assigns = await exerciseService.getAssignmentsForPatient(patientId);
    setAssignments(assigns);
  };

  const handleToggleLock = async (assignment: ExerciseAssignment) => {
    try {
      const updated = await exerciseService.toggleLockStatus(selectedPatientId, assignment.assignment_id);
      setAssignments((prev) =>
        prev.map((a) => (a.assignment_id === updated.assignment_id ? updated : a))
      );
      setSyncNotice(
        `Synchronized: "${assignment.exercise_name}" is now ${updated.status.toUpperCase()} in the patient mobile app.`
      );
      setTimeout(() => setSyncNotice(null), 4000);
    } catch (err) {
      alert('Error updating lock state: ' + err);
    }
  };

  const handleAssignNew = async (exerciseId: number) => {
    const ex = APPROVED_12_EXERCISES.find((e) => e.exercise_id === exerciseId);
    if (!ex) return;

    try {
      const newAssign = await exerciseService.assignExercise(
        selectedPatientId,
        exerciseId,
        ex.default_target_range,
        ex.default_sets,
        ex.default_reps
      );
      setAssignments((prev) => {
        const filtered = prev.filter((a) => a.exercise_id !== exerciseId);
        return [...filtered, newAssign];
      });
      setSyncNotice(`Assigned & Unlocked "${ex.name}" for the patient.`);
      setTimeout(() => setSyncNotice(null), 4000);
    } catch (err) {
      alert('Error assigning exercise: ' + err);
    }
  };

  const filteredExercises = APPROVED_12_EXERCISES.filter(
    (ex) => selectedDomain === 'all' || ex.target_area === selectedDomain
  );

  const selectedPatient = patients.find((p) => p.patient_id === selectedPatientId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#18221D]">Exercise Assignments & Access Control</h2>
          <p className="text-xs text-[#526058]">
            Enforce therapist control over the fixed 12-exercise library. Unassigned exercises remain locked on patient phones.
          </p>
        </div>

        {/* Patient Selector */}
        <div className="flex items-center gap-2.5 bg-white p-2 rounded-xl border border-[#E4E2DC]">
          <span className="text-xs font-semibold text-[#526058] pl-2">Select Patient:</span>
          <select
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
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

      {/* Sync Status Banner */}
      {syncNotice && (
        <div className="p-3.5 rounded-xl bg-[#E5F2EC] border border-[#C8E4D5] flex items-center justify-between text-xs text-[#2E6F4E] animate-fade-in">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-[#2E6F4E]" />
            <span className="font-semibold">{syncNotice}</span>
          </div>
          <span className="text-[11px] opacity-75">Instant App Sync Active</span>
        </div>
      )}

      {/* Domain Category Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E4E2DC] pb-3 text-xs font-semibold text-[#78857D]">
        <button
          onClick={() => setSelectedDomain('all')}
          className={`px-3 py-1.5 rounded-lg transition-all ${
            selectedDomain === 'all'
              ? 'bg-[#244435] text-white'
              : 'hover:bg-[#EFECE6] text-[#526058]'
          }`}
        >
          All 12 Exercises
        </button>
        <button
          onClick={() => setSelectedDomain('Shoulder and upper body')}
          className={`px-3 py-1.5 rounded-lg transition-all ${
            selectedDomain === 'Shoulder and upper body'
              ? 'bg-[#244435] text-white'
              : 'hover:bg-[#EFECE6] text-[#526058]'
          }`}
        >
          Shoulder & Upper Body (1–4)
        </button>
        <button
          onClick={() => setSelectedDomain('Hip and lower limb')}
          className={`px-3 py-1.5 rounded-lg transition-all ${
            selectedDomain === 'Hip and lower limb'
              ? 'bg-[#244435] text-white'
              : 'hover:bg-[#EFECE6] text-[#526058]'
          }`}
        >
          Hip & Lower Limb (5–9)
        </button>
        <button
          onClick={() => setSelectedDomain('Back and trunk')}
          className={`px-3 py-1.5 rounded-lg transition-all ${
            selectedDomain === 'Back and trunk'
              ? 'bg-[#244435] text-white'
              : 'hover:bg-[#EFECE6] text-[#526058]'
          }`}
        >
          Back & Trunk (10–12)
        </button>
      </div>

      {/* Grid of Exercises */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredExercises.map((ex) => {
          const assign = assignments.find((a) => a.exercise_id === ex.exercise_id);
          const isAssigned = !!assign;
          const isUnlocked = assign?.status === 'unlocked';

          return (
            <Card
              key={ex.exercise_id}
              className={`flex flex-col justify-between space-y-4 border transition-all ${
                isUnlocked
                  ? 'border-[#7A9E8B] bg-white ring-1 ring-[#5E8370]/20'
                  : 'border-[#E4E2DC] bg-[#FAF9F5]'
              }`}
            >
              <div className="space-y-2.5">
                {/* Header row */}
                <div className="flex items-start justify-between">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold uppercase text-[#78857D] tracking-wider">
                      #{ex.exercise_id} · {ex.target_area}
                    </span>
                    <h3 className="text-sm font-bold text-[#18221D]">{ex.name}</h3>
                    <p className="text-xs text-[#78857D] font-medium">{ex.name_ur}</p>
                  </div>
                  <Badge variant={isUnlocked ? 'success' : isAssigned ? 'neutral' : 'neutral'}>
                    {isUnlocked ? 'Unlocked in App' : isAssigned ? 'Assigned (Locked)' : 'Unassigned'}
                  </Badge>
                </div>

                {/* Clinical Context */}
                <p className="text-[11px] text-[#526058] line-clamp-2">
                  <strong className="text-[#18221D]">Context:</strong> {ex.typical_context}
                </p>

                {/* Setup & Camera specs */}
                <div className="bg-[#F7F6F2] p-2.5 rounded-xl space-y-1.5 text-[11px]">
                  <div className="flex items-center gap-1.5 text-[#526058]">
                    <Camera className="w-3.5 h-3.5 text-[#5E8370] shrink-0" />
                    <span><strong className="text-[#18221D]">View:</strong> {ex.capture_view}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#526058]">
                    <Layers className="w-3.5 h-3.5 text-[#5E8370] shrink-0" />
                    <span><strong className="text-[#18221D]">Required Joints:</strong> {ex.required_joints.length} points</span>
                  </div>
                </div>

                {/* Prescription Parameters */}
                <div className="grid grid-cols-2 gap-2 text-center text-xs">
                  <div className="p-2 rounded-lg bg-white border border-[#E4E2DC]">
                    <span className="text-[10px] text-[#78857D] block">Target Range</span>
                    <span className="font-bold text-[#18221D]">{assign?.target_range ?? ex.default_target_range}°</span>
                  </div>
                  <div className="p-2 rounded-lg bg-white border border-[#E4E2DC]">
                    <span className="text-[10px] text-[#78857D] block">Volume</span>
                    <span className="font-bold text-[#18221D]">
                      {assign?.prescribed_sets ?? ex.default_sets}s × {assign?.prescribed_reps ?? ex.default_reps}r
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-[#EFECE6] flex items-center justify-between">
                {isAssigned ? (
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
