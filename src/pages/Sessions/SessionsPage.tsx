import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlayCircle, ShieldCheck } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { sessionService } from '../../services/sessionService';
import { ExerciseSession } from '../../types';

export const SessionsPage: React.FC = () => {
  const [sessions, setSessions] = useState<ExerciseSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [sharingFilter, setSharingFilter] = useState<'all' | 'video' | 'report-only'>('all');
  const navigate = useNavigate();

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const data = await sessionService.getSessions();
      setSessions(data);
    } finally {
      setLoading(false);
    }
  };

  const filtered = sessions.filter(
    (s) => sharingFilter === 'all' || s.sharing_mode === sharingFilter
  );

  if (loading) {
    return <div className="py-12 text-center text-xs text-[#78857D]">Loading session records...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#18221D]">Session Monitoring & Evidence</h2>
          <p className="text-xs text-[#526058]">
            Review recorded tele-rehabilitation sessions, skeleton evidence, and consent-governed reports.
          </p>
        </div>

        {/* Sharing mode filter */}
        <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-[#E4E2DC] text-xs">
          <button
            onClick={() => setSharingFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              sharingFilter === 'all' ? 'bg-[#244435] text-white' : 'text-[#526058] hover:bg-[#F7F6F2]'
            }`}
          >
            All Sessions
          </button>
          <button
            onClick={() => setSharingFilter('video')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              sharingFilter === 'video' ? 'bg-[#244435] text-white' : 'text-[#526058] hover:bg-[#F7F6F2]'
            }`}
          >
            Consented Video
          </button>
          <button
            onClick={() => setSharingFilter('report-only')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              sharingFilter === 'report-only' ? 'bg-[#244435] text-white' : 'text-[#526058] hover:bg-[#F7F6F2]'
            }`}
          >
            Report-Only
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((s) => (
          <Card key={s.session_id} className="space-y-4 hover:shadow-panel transition-all">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold text-[#78857D] uppercase tracking-wider block">
                  {new Date(s.started_at).toLocaleDateString()} · {s.duration_minutes} min duration
                </span>
                <h3 className="text-sm font-bold text-[#18221D]">{s.exercise_name}</h3>
                <p className="text-xs text-[#526058]">Patient: <span className="font-semibold text-[#18221D]">{s.patient_name}</span></p>
              </div>
              <Badge variant={s.sharing_mode === 'video' ? 'info' : 'neutral'}>
                {s.sharing_mode === 'video' ? 'Video Consented' : 'Report-Only'}
              </Badge>
            </div>

            <div className="grid grid-cols-3 gap-2 bg-[#F7F6F2] p-3 rounded-xl text-center text-xs">
              <div>
                <span className="text-[10px] text-[#78857D] block">Average Form</span>
                <span className="font-bold text-[#18221D]">{s.mean_form_score}/100</span>
              </div>
              <div>
                <span className="text-[10px] text-[#78857D] block">Repetitions</span>
                <span className="font-bold text-[#18221D]">{s.rep_count} reps</span>
              </div>
              <div>
                <span className="text-[10px] text-[#78857D] block">Reported Pain</span>
                <span className="font-bold text-[#18221D]">{s.post_session_pain}/10</span>
              </div>
            </div>

            {s.detected_violations.length > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-[#C88A2B]">
                <span className="font-semibold">Flags:</span>
                <span>{s.detected_violations.join(', ')}</span>
              </div>
            )}

            <div className="pt-2 border-t border-[#EFECE6] flex items-center justify-between">
              <span className="text-[11px] text-[#78857D] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2E6F4E]" />
                {s.sharing_mode === 'video' ? 'Authorized Playback' : 'Zero Video Exposure'}
              </span>
              <Button
                variant="primary"
                size="sm"
                icon={<PlayCircle className="w-3.5 h-3.5" />}
                onClick={() => navigate(`/sessions/${s.session_id}`)}
              >
                Review Session Evidence
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
