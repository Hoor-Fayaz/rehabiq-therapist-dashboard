import React, { useState } from 'react';
import {
  X,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Dumbbell,
} from 'lucide-react';
import { Button } from '../common/Button';
import { patientService } from '../../services/patientService';
import { Patient } from '../../types';

interface AddPatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (patient: Patient) => void;
  onAssignExercises: (patient: Patient) => void;
}

export const AddPatientModal: React.FC<AddPatientModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  onAssignExercises,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [condition, setCondition] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [rehabilitationGoals, setRehabilitationGoals] = useState('');
  const [medicalNotes, setMedicalNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdPatient, setCreatedPatient] = useState<Patient | null>(null);

  if (!isOpen) return null;

  const resetForm = () => {
    setFullName('');
    setEmail('');
    setPassword('');
    setShowPassword(false);
    setAge('');
    setGender('');
    setCondition('');
    setPhoneNumber('');
    setEmergencyContact('');
    setRehabilitationGoals('');
    setMedicalNotes('');
    setError(null);
    setCreatedPatient(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const validate = (): string | null => {
    if (fullName.trim().length < 2) {
      return 'Full Name must be at least 2 characters.';
    }
    const emailTrimmed = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emailTrimmed)) {
      return 'Please enter a valid Email Address.';
    }
    if (password.length < 8) {
      return 'Password must be at least 8 characters long.';
    }
    const parsedAge = Number(age);
    if (!age || !Number.isInteger(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      return 'Age must be a whole number between 1 and 120.';
    }
    if (!gender.trim()) {
      return 'Please select a Gender.';
    }
    if (condition.trim().length < 2) {
      return 'Primary Rehabilitation Condition is required.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const patient = await patientService.registerPatient({
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        age: Number(age),
        gender,
        condition: condition.trim(),
        phone_number: phoneNumber.trim() || undefined,
        emergency_contact: emergencyContact.trim() || undefined,
        rehabilitation_goals: rehabilitationGoals.trim() || undefined,
        medical_notes: medicalNotes.trim() || undefined,
      });
      setCreatedPatient(patient);
      onSuccess(patient);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to register patient. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-3 py-2 text-xs rounded-xl border border-[#E4E2DC] bg-[#F7F6F2] focus:bg-white text-[#18221D] focus:ring-2 focus:ring-[#244435] focus:border-transparent outline-none transition-all';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18221D]/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-patient-modal-title"
    >
      <div className="bg-white w-full max-w-2xl rounded-2xl border border-[#E4E2DC] shadow-[0_16px_48px_-8px_rgba(24,34,29,0.22)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#244435] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#2D4F3E] flex items-center justify-center text-[#7A9E8B]">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 id="add-patient-modal-title" className="text-sm font-bold tracking-tight">
                {createdPatient ? 'Patient Registered Successfully' : 'Add New Patient'}
              </h3>
              <p className="text-[11px] text-white/75">
                {createdPatient
                  ? 'Account created and linked to your clinical roster'
                  : 'Create a patient account linked to your physiotherapist roster'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close registration modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        {createdPatient ? (
          <div className="p-6 space-y-5 overflow-y-auto">
            <div className="p-4 rounded-2xl bg-[#E5F2EC] border border-[#C8E4D5] flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#2E6F4E] shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <p className="font-bold text-[#18221D]">
                  {createdPatient.full_name} has been registered!
                </p>
                <p className="text-[#2D4F3E]">
                  The patient can now log in through the RehabIQ mobile application using{' '}
                  <span className="font-semibold">{createdPatient.email}</span>. No exercises have
                  been auto-assigned yet — use <strong>Assign Exercises</strong> below to prescribe
                  and unlock their rehabilitation plan.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F7F6F2] p-4 rounded-2xl border border-[#EFECE6] text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase text-[#78857D] block">Patient ID</span>
                <span className="font-mono font-semibold text-[#18221D]">{createdPatient.patient_id}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-[#78857D] block">Primary Condition</span>
                <span className="font-semibold text-[#18221D]">{createdPatient.condition}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-[#78857D] block">Age / Gender</span>
                <span className="font-semibold text-[#18221D]">
                  {createdPatient.age ? `${createdPatient.age} yrs` : 'N/A'}
                  {createdPatient.gender ? ` · ${createdPatient.gender}` : ''}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-[#78857D] block">Assigned Exercises</span>
                <span className="font-semibold text-[#526058]">0 assigned (ready for prescription)</span>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#EFECE6]">
              <Button variant="outline" size="md" onClick={handleClose}>
                Done
              </Button>
              <Button
                variant="primary"
                size="md"
                icon={<Dumbbell className="w-4 h-4" />}
                onClick={() => {
                  const target = createdPatient;
                  resetForm();
                  onAssignExercises(target);
                }}
              >
                Assign Exercises
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden" noValidate>
            <div className="p-6 space-y-5 overflow-y-auto">
              {error && (
                <div className="p-3.5 rounded-xl bg-[#FCEAEA] border border-[#F4C7C7] flex items-center gap-2.5 text-xs text-[#B84A4A]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span className="font-medium">{error}</span>
                </div>
              )}

              {/* Required Details */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between border-b border-[#EFECE6] pb-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#244435]">
                    Required Patient Information
                  </h4>
                  <span className="text-[11px] text-[#78857D]">* Required fields</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-full-name" className="block text-[11px] font-semibold text-[#18221D] mb-1">
                      Full Name <span className="text-[#B84A4A]">*</span>
                    </label>
                    <input
                      id="reg-full-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Bilal Ahmed"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-email" className="block text-[11px] font-semibold text-[#18221D] mb-1">
                      Email Address <span className="text-[#B84A4A]">*</span>
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="patient@example.com"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-password" className="block text-[11px] font-semibold text-[#18221D] mb-1">
                      Password <span className="text-[#B84A4A]">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="reg-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimum 8 characters"
                        className={`${inputClass} pr-9`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 px-2.5 text-[#78857D] hover:text-[#18221D]"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="reg-age" className="block text-[11px] font-semibold text-[#18221D] mb-1">
                        Age <span className="text-[#B84A4A]">*</span>
                      </label>
                      <input
                        id="reg-age"
                        type="number"
                        required
                        min={1}
                        max={120}
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        placeholder="e.g., 34"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="reg-gender" className="block text-[11px] font-semibold text-[#18221D] mb-1">
                        Gender <span className="text-[#B84A4A]">*</span>
                      </label>
                      <select
                        id="reg-gender"
                        required
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className={`${inputClass} cursor-pointer`}
                      >
                        <option value="">Select...</option>
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Other">Other</option>
                        <option value="Prefer not to say">Prefer not to say</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-condition" className="block text-[11px] font-semibold text-[#18221D] mb-1">
                    Primary Rehabilitation Condition <span className="text-[#B84A4A]">*</span>
                  </label>
                  <input
                    id="reg-condition"
                    type="text"
                    required
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                    placeholder="e.g., Post-Operative Rotator Cuff Rehabilitation, ACL Reconstruction"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Optional Details */}
              <div className="space-y-3.5 pt-1">
                <div className="border-b border-[#EFECE6] pb-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#526058]">
                    Additional Clinical & Contact Details (Optional)
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-phone" className="block text-[11px] font-semibold text-[#18221D] mb-1">
                      Phone Number
                    </label>
                    <input
                      id="reg-phone"
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+92 300 0000000"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-emergency" className="block text-[11px] font-semibold text-[#18221D] mb-1">
                      Emergency Contact
                    </label>
                    <input
                      id="reg-emergency"
                      type="text"
                      value={emergencyContact}
                      onChange={(e) => setEmergencyContact(e.target.value)}
                      placeholder="Name & phone number"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-goals" className="block text-[11px] font-semibold text-[#18221D] mb-1">
                    Rehabilitation Goals
                  </label>
                  <textarea
                    id="reg-goals"
                    rows={2}
                    value={rehabilitationGoals}
                    onChange={(e) => setRehabilitationGoals(e.target.value)}
                    placeholder="e.g., Restore pain-free 120° shoulder abduction and independent daily mobility"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="reg-notes" className="block text-[11px] font-semibold text-[#18221D] mb-1">
                    Medical Notes
                  </label>
                  <textarea
                    id="reg-notes"
                    rows={2}
                    value={medicalNotes}
                    onChange={(e) => setMedicalNotes(e.target.value)}
                    placeholder="Relevant surgical history, precautions, or clinical observations..."
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="px-6 py-4 bg-[#FAF9F5] border-t border-[#EFECE6] flex items-center justify-end gap-3 shrink-0">
              <Button type="button" variant="outline" size="md" onClick={handleClose} disabled={submitting}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                icon={<UserPlus className="w-4 h-4" />}
                disabled={submitting}
              >
                {submitting ? 'Saving Patient...' : 'Save Patient'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
