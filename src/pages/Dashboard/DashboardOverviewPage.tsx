import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  CheckCircle2,
  AlertTriangle,
  Search,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Sparkline } from '../../components/common/Sparkline';
import { patientService } from '../../services/patientService';
import { Patient, DashboardOverviewStats } from '../../types';

export const DashboardOverviewPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardOverviewStats | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, [search, statusFilter]);

  const loadData = async () => {
    try {
      const [overviewStats, patientList] = await Promise.all([
        patientService.getOverviewStats(),
        patientService.getPatients(search, statusFilter),
      ]);
      setStats(overviewStats);
      setPatients(patientList);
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
      {/* 3 Top Statistics Cards — Figure A5 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Active Patients */}
        <Card className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#526058] tracking-wide uppercase">
              Active patients
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-[#18221D]">
                {stats?.active_patients_count ?? 24}
              </span>
              <span className="text-xs font-medium text-[#2E6F4E] bg-[#E5F2EC] px-2 py-0.5 rounded-full">
                {stats?.active_patients_change ?? '+2 this month'}
              </span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#E6F0EC] flex items-center justify-center text-[#244435]">
            <Users className="w-6 h-6" />
          </div>
        </Card>

        {/* Adherence Rate */}
        <Card className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#526058] tracking-wide uppercase">
              Adherence rate
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-[#18221D]">
                {stats?.adherence_rate_pct ?? 84}%
              </span>
              <span className="text-xs font-medium text-[#2E6F4E] bg-[#E5F2EC] px-2 py-0.5 rounded-full">
                {stats?.adherence_change ?? '+5% vs last week'}
              </span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#E5F2EC] flex items-center justify-center text-[#2E6F4E]">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </Card>

        {/* Needs Attention */}
        <Card className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#526058] tracking-wide uppercase">
              Needs attention
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-[#18221D]">
                {stats?.needs_attention_count ?? 3}
              </span>
              <span className="text-xs font-medium text-[#C88A2B] bg-[#FDF3E1] px-2 py-0.5 rounded-full">
                {stats?.needs_attention_alerts ?? 2} new alerts
              </span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#FDF3E1] flex items-center justify-center text-[#C88A2B]">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </Card>
      </div>

      {/* Main Patient Overview Card — Figure A5 */}
      <Card className="space-y-5">
        {/* Table Controls Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#18221D]">Patient overview</h2>
            <p className="text-xs text-[#526058]">Live progress across your active care plans</p>
          </div>

          <div className="flex items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#78857D]" />
              <input
                type="text"
                placeholder="Search patients..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-3.5 py-2 text-xs rounded-xl border border-[#E4E2DC] bg-[#F7F6F2] focus:bg-white text-[#18221D] focus:ring-2 focus:ring-[#244435] focus:border-transparent outline-none transition-all w-48 md:w-56"
              />
            </div>

            {/* Filter Dropdown */}
            <div className="relative flex items-center">
              <Filter className="w-3.5 h-3.5 absolute left-3 text-[#78857D] pointer-events-none" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-8 pr-7 py-2 text-xs font-medium rounded-xl border border-[#E4E2DC] bg-[#F7F6F2] text-[#18221D] focus:ring-2 focus:ring-[#244435] outline-none cursor-pointer appearance-none"
              >
                <option value="all">All patients</option>
                <option value="on_track">On track</option>
                <option value="attention_required">Needs attention</option>
                <option value="critical">Pain flagged</option>
                <option value="missed_days">Missed sessions</option>
              </select>
            </div>
          </div>
        </div>

        {/* Patient Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EFECE6] text-[11px] font-bold text-[#78857D] uppercase tracking-wider">
                <th className="py-3 px-3">Patient</th>
                <th className="py-3 px-3">Form Trend</th>
                <th className="py-3 px-3">Avg. Score</th>
                <th className="py-3 px-3">Adherence</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6] text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#78857D]">
                    Loading patient data...
                  </td>
                </tr>
              ) : patients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#78857D]">
                    No patients matching current criteria.
                  </td>
                </tr>
              ) : (
                patients.map((p) => (
                  <tr
                    key={p.patient_id}
                    onClick={() => navigate(`/patients/${p.patient_id}`)}
                    className="hover:bg-[#F7F6F2] transition-colors cursor-pointer group"
                  >
                    {/* Patient Name & Condition */}
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#E6F0EC] text-[#244435] flex items-center justify-center font-bold text-xs shrink-0">
                          {p.full_name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')}
                        </div>
                        <div>
                          <p className="font-semibold text-[#18221D] group-hover:text-[#244435] transition-colors">
                            {p.full_name}
                          </p>
                          <p className="text-[11px] text-[#78857D]">
                            {p.condition} · Week {p.week_current} of {p.week_total}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Form Trend Sparkline */}
                    <td className="py-3.5 px-3">
                      <Sparkline data={p.score_trend} width={80} height={24} />
                    </td>

                    {/* Avg Score */}
                    <td className="py-3.5 px-3">
                      <div className="font-bold text-[#18221D]">
                        {p.avg_score}
                        <span className="text-[10px] text-[#78857D] font-normal">/100</span>
                      </div>
                    </td>

                    {/* Adherence */}
                    <td className="py-3.5 px-3">
                      <div className="space-y-1 max-w-[110px]">
                        <div className="flex justify-between text-[10px] text-[#526058] font-medium">
                          <span>
                            {p.sessions_completed}/{p.sessions_target} sessions
                          </span>
                          <span>{p.adherence_rate}%</span>
                        </div>
                        <div className="w-full bg-[#EFECE6] h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-[#5E8370] h-full rounded-full transition-all"
                            style={{ width: `${Math.min(p.adherence_rate, 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-3">{getStatusBadge(p.status, p.status_label)}</td>

                    {/* Action Chevron */}
                    <td className="py-3.5 px-2 text-right">
                      <button
                        title="View profile"
                        className="p-1 rounded-lg text-[#78857D] group-hover:text-[#244435] group-hover:bg-[#E6F0EC] transition-all"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer with Pagination Controls */}
        <div className="pt-3 border-t border-[#EFECE6] flex items-center justify-between text-xs text-[#78857D]">
          <span>Showing {patients.length} of {stats?.active_patients_count ?? 24} patients</span>
          <div className="flex items-center gap-1">
            <button className="px-2.5 py-1 rounded-lg border border-[#E4E2DC] hover:bg-[#F7F6F2] disabled:opacity-40" disabled>
              Previous
            </button>
            <button className="px-2.5 py-1 rounded-lg bg-[#244435] text-white font-semibold">1</button>
            <button className="px-2.5 py-1 rounded-lg border border-[#E4E2DC] hover:bg-[#F7F6F2]">2</button>
            <button className="px-2.5 py-1 rounded-lg border border-[#E4E2DC] hover:bg-[#F7F6F2]">3</button>
            <button className="px-2.5 py-1 rounded-lg border border-[#E4E2DC] hover:bg-[#F7F6F2]">Next</button>
          </div>
        </div>
      </Card>
    </div>
  );
};
