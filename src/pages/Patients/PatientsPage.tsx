import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, ChevronRight, UserPlus } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Sparkline } from '../../components/common/Sparkline';
import { AddPatientModal } from '../../components/patients/AddPatientModal';
import { patientService } from '../../services/patientService';
import { Patient } from '../../types';

export const PatientsPage: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadPatients();
  }, [search, statusFilter]);

  const loadPatients = async () => {
    try {
      const list = await patientService.getPatients(search, statusFilter);
      setPatients(list);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: Patient['status'], label: string) => {
    switch (status) {
      case 'on_track':
        return <Badge variant="success">{label}</Badge>;
      case 'attention_required':
        return <Badge variant="warning">{label}</Badge>;
      case 'critical':
        return <Badge variant="danger">{label}</Badge>;
      case 'missed_days':
        return <Badge variant="warning">{label}</Badge>;
      default:
        return <Badge variant="neutral">{label}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#18221D]">Assigned Patients</h2>
          <p className="text-xs text-[#526058]">
            Manage patient rehabilitation plans, movement adherence, and exercise permissions.
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          icon={<UserPlus className="w-4 h-4" />}
          onClick={() => setIsAddModalOpen(true)}
        >
          Add New Patient
        </Button>
      </div>

      <AddPatientModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={() => {
          loadPatients();
        }}
        onAssignExercises={(newPatient) => {
          setIsAddModalOpen(false);
          navigate(`/assignments?patientId=${encodeURIComponent(newPatient.patient_id)}`);
        }}
      />

      {/* Directory Card */}
      <Card className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#78857D]" />
              <input
                type="text"
                placeholder="Search by name, ID or condition..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-[#E4E2DC] bg-[#F7F6F2] focus:bg-white text-[#18221D] focus:ring-2 focus:ring-[#244435] focus:border-transparent outline-none transition-all"
              />
            </div>
            <div className="relative">
              <Filter className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#78857D] pointer-events-none" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-8 pr-7 py-2 text-xs font-medium rounded-xl border border-[#E4E2DC] bg-[#F7F6F2] text-[#18221D] focus:ring-2 focus:ring-[#244435] outline-none cursor-pointer appearance-none"
              >
                <option value="all">All statuses</option>
                <option value="on_track">On track</option>
                <option value="attention_required">Needs attention</option>
                <option value="critical">Pain flagged</option>
                <option value="missed_days">Missed days</option>
              </select>
            </div>
          </div>
          <p className="text-xs text-[#78857D]">
            Showing <span className="font-bold text-[#18221D]">{patients.length}</span> assigned patient records
          </p>
        </div>

        {/* Directory Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EFECE6] text-[11px] font-bold text-[#78857D] uppercase tracking-wider">
                <th className="py-3 px-3">Patient Profile</th>
                <th className="py-3 px-3">Program Timeline</th>
                <th className="py-3 px-3">Form Score Trend</th>
                <th className="py-3 px-3">Adherence</th>
                <th className="py-3 px-3">Clinical Status</th>
                <th className="py-3 px-2 text-right">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6] text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#78857D]">
                    Loading patients...
                  </td>
                </tr>
              ) : patients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#78857D]">
                    No patients found.
                  </td>
                </tr>
              ) : (
                patients.map((p) => (
                  <tr
                    key={p.patient_id}
                    onClick={() => navigate(`/patients/${p.patient_id}`)}
                    className="hover:bg-[#F7F6F2] transition-colors cursor-pointer group"
                  >
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#E6F0EC] text-[#244435] flex items-center justify-center font-bold text-xs shrink-0">
                          {p.full_name.split(' ').map((n) => n[0]).join('')}
                        </div>
                        <div>
                          <p className="font-semibold text-[#18221D] group-hover:text-[#244435]">
                            {p.full_name}
                          </p>
                          <p className="text-[11px] text-[#78857D]">{p.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-medium text-[#18221D]">{p.condition}</p>
                      <p className="text-[11px] text-[#78857D]">
                        Week {p.week_current} of {p.week_total} ({p.care_plan_duration})
                      </p>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2">
                        <Sparkline data={p.score_trend} width={70} height={22} />
                        <span className="font-bold text-[#18221D]">{p.avg_score}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="space-y-1 max-w-[100px]">
                        <span className="text-[10px] text-[#526058] font-medium">
                          {p.sessions_completed}/{p.sessions_target} sessions ({p.adherence_rate}%)
                        </span>
                        <div className="w-full bg-[#EFECE6] h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-[#5E8370] h-full rounded-full"
                            style={{ width: `${Math.min(p.adherence_rate, 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">{getStatusBadge(p.status, p.status_label)}</td>
                    <td className="py-3.5 px-2 text-right">
                      <button className="p-1.5 rounded-lg text-[#78857D] group-hover:text-[#244435] group-hover:bg-[#E6F0EC]">
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
