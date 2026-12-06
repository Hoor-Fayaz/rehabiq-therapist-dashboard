import React, { useState, useEffect } from 'react';
import { Download } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { patientService } from '../../services/patientService';
import { sessionService } from '../../services/sessionService';
import { useAuth } from '../../context/AuthContext';
import { Patient, ExerciseSession } from '../../types';

export const ReportsPage: React.FC = () => {
  const { user } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [patientSessions, setPatientSessions] = useState<ExerciseSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const loadPatients = async () => {
      try {
        const list = await patientService.getPatients();
        setPatients(list);
        if (list.length > 0) {
          setSelectedPatientId(list[0].patient_id);
        }
      } finally {
        setLoading(false);
      }
    };
    loadPatients();
  }, []);

  useEffect(() => {
    if (!selectedPatientId) return;
    sessionService.getSessions(selectedPatientId).then(setPatientSessions).catch(() => setPatientSessions([]));
  }, [selectedPatientId]);

  const patient = patients.find((p) => p.patient_id === selectedPatientId) || patients[0];

  const handleGeneratePdf = async () => {
    const targetSessionId = patientSessions[0]?.session_id;
    if (!targetSessionId) {
      alert('No completed sessions available for PDF export.');
      return;
    }
    setDownloading(true);
    try {
      const blob = await sessionService.downloadSessionPdf(targetSessionId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rehabiq_report_${targetSessionId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      alert(`Report generation error: ${err.message || 'Failed to download report'}`);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-xs text-[#78857D]">Loading clinical reports...</div>;
  }

  if (!patient) {
    return <div className="py-12 text-center text-xs text-[#78857D]">No assigned patients available for reporting.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#18221D]">Clinical Progress Reports (PDF)</h2>
          <p className="text-xs text-[#526058]">
            Automated PDF reporting powered by backend ReportLab and Matplotlib services (Section 13).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            className="text-xs font-semibold text-[#18221D] bg-white border border-[#E4E2DC] px-3 py-2 rounded-xl outline-none"
          >
            {patients.map((p) => (
              <option key={p.patient_id} value={p.patient_id}>
                {p.full_name} ({p.condition})
              </option>
            ))}
          </select>

          <Button
            variant="primary"
            size="md"
            icon={<Download className="w-4 h-4" />}
            onClick={handleGeneratePdf}
            disabled={downloading}
          >
            {downloading ? 'Compiling PDF...' : 'Export Formal PDF'}
          </Button>
        </div>
      </div>

      {/* Interactive Report Document Preview Sheet */}
      <Card className="max-w-4xl mx-auto p-8 md:p-12 bg-white border border-[#E4E2DC] shadow-panel space-y-8">
        {/* Document Header */}
        <div className="flex items-start justify-between border-b border-[#E4E2DC] pb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#244435] text-white flex items-center justify-center font-bold text-xl">
              R
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#18221D]">RehabIQ Clinical Tele-Rehabilitation Report</h1>
              <p className="text-xs text-[#526058]">Department of Computer Science · COMSATS University Islamabad, Abbottabad</p>
            </div>
          </div>
          <div className="text-right text-xs text-[#78857D] space-y-0.5">
            <p><strong>Generated:</strong> {new Date().toLocaleDateString()}</p>
            <p><strong>Report Ref:</strong> RPT-2026-{patient.patient_id.slice(-4)}</p>
          </div>
        </div>

        {/* Patient & Therapist Meta Grid */}
        <div className="grid grid-cols-2 gap-6 bg-[#F7F6F2] p-5 rounded-2xl text-xs">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase text-[#78857D] tracking-wider block">Patient Information</span>
            <p className="font-bold text-sm text-[#18221D]">{patient.full_name} {patient.full_name_ur && `(${patient.full_name_ur})`}</p>
            <p className="text-[#526058]">Diagnosis: {patient.condition}</p>
            <p className="text-[#526058]">Timeline: Week {patient.week_current} of {patient.week_total}</p>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase text-[#78857D] tracking-wider block">Supervising Clinician</span>
            <p className="font-bold text-sm text-[#18221D]">{user?.full_name || 'Dr. Sana Khan'}</p>
            <p className="text-[#526058]">{user?.organization || 'COMSATS Tele-Rehab Clinic, Abbottabad'}</p>
            <p className="text-[#526058]">Role: Registered Physiotherapist</p>
          </div>
        </div>

        {/* Aggregate Clinical Metrics */}
        <div className="grid grid-cols-4 gap-4 text-center">
          <div className="p-3.5 rounded-xl border border-[#E4E2DC] bg-white">
            <span className="text-[10px] text-[#78857D] font-bold uppercase block">Average Form Score</span>
            <span className="text-2xl font-bold text-[#18221D]">{patient.avg_score}/100</span>
          </div>
          <div className="p-3.5 rounded-xl border border-[#E4E2DC] bg-white">
            <span className="text-[10px] text-[#78857D] font-bold uppercase block">Adherence</span>
            <span className="text-2xl font-bold text-[#2E6F4E]">{patient.adherence_rate}%</span>
          </div>
          <div className="p-3.5 rounded-xl border border-[#E4E2DC] bg-white">
            <span className="text-[10px] text-[#78857D] font-bold uppercase block">Completed Sessions</span>
            <span className="text-2xl font-bold text-[#18221D]">{patient.sessions_completed}</span>
          </div>
          <div className="p-3.5 rounded-xl border border-[#E4E2DC] bg-white">
            <span className="text-[10px] text-[#78857D] font-bold uppercase block">Status</span>
            <span className="text-sm font-bold text-[#C88A2B] block mt-1.5">{patient.status_label}</span>
          </div>
        </div>

        {/* Session Log & Biomechanical Error Summary */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-[#18221D] uppercase tracking-wider">
            Tele-Rehabilitation Session Log & Biomechanical Assessment
          </h3>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E4E2DC] text-[10px] font-bold text-[#78857D] uppercase">
                <th className="py-2">Date / Time</th>
                <th className="py-2">Prescribed Exercise</th>
                <th className="py-2">Reps / Sets</th>
                <th className="py-2">Mean Form</th>
                <th className="py-2">Sharing Mode</th>
                <th className="py-2">Flagged Violations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {patientSessions.map((s) => (
                <tr key={s.session_id}>
                  <td className="py-3 font-medium text-[#18221D]">{new Date(s.started_at).toLocaleDateString()}</td>
                  <td className="py-3 font-semibold text-[#244435]">{s.exercise_name}</td>
                  <td className="py-3">{s.rep_count} reps ({s.sets_completed} sets)</td>
                  <td className="py-3 font-bold">
                    {s.mean_form_score !== null && s.mean_form_score !== undefined ? `${s.mean_form_score}/100` : 'N/A'}
                  </td>
                  <td className="py-3">
                    <Badge variant={s.sharing_mode === 'video' ? 'info' : 'neutral'}>
                      {s.sharing_mode === 'video' ? 'Video Consented' : 'Report-Only'}
                    </Badge>
                  </td>
                  <td className="py-3 text-[#C88A2B]">
                    {s.detected_violations.join(', ') || 'None detected'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Clinical Disclaimer & Signature Line */}
        <div className="pt-8 border-t border-[#E4E2DC] flex items-center justify-between text-xs text-[#78857D]">
          <div className="max-w-md space-y-1">
            <p className="font-semibold text-[#18221D]">Compliance & Data Integrity Notice</p>
            <p className="text-[11px] leading-relaxed">
              This report adheres to the patient privacy preferences defined in the RehabIQ consent agreement. In report-only sessions, video files are permanently withheld from server storage.
            </p>
          </div>
          <div className="text-right space-y-2">
            <div className="w-40 border-b border-[#18221D] ml-auto" />
            <p className="font-semibold text-[#18221D]">Dr. Sana Khan</p>
            <p className="text-[10px]">COMSATS Tele-Rehabilitation Clinic</p>
          </div>
        </div>
      </Card>
    </div>
  );
};
