import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Play,
  Pause,
  Download,
  AlertTriangle,
  ChevronRight,
  ShieldCheck,
  Eye,
  EyeOff,
  Activity,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { SkeletonViewer } from '../../components/common/SkeletonViewer';
import { sessionService } from '../../services/sessionService';
import { apiClient, resolveApiUrl } from '../../services/api/apiClient';
import { ExerciseSession } from '../../types';

export const SessionDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [session, setSession] = useState<ExerciseSession | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoUnavailable, setVideoUnavailable] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(true);
  const [activeTab, setActiveTab] = useState<'report' | 'ai_notes'>('report');
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    loadSession();
  }, [id]);

  const loadSession = async () => {
    try {
      const sess = await sessionService.getSessionById(id || 'sess-ayesha-20260520-01');
      setSession(sess);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = async () => {
    if (!session) return;
    try {
      setDownloading(true);
      const blob = await sessionService.downloadSessionPdf(session.session_id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rehabiq_report_${session.session_id}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      alert(`Failed to download report: ${err.message || 'Error generating PDF'}`);
    } finally {
      setDownloading(false);
    }
  };

  const handlePlayToggle = async () => {
    if (!isPlaying) {
      if (session?.video_uri && session.video_uri.startsWith('/api')) {
        try {
          const token = apiClient.getToken();
          const res = await fetch(resolveApiUrl(session.video_uri), {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          });
          if (!res.ok) {
            setVideoUnavailable(true);
            setIsPlaying(false);
            return;
          }
        } catch {
          setVideoUnavailable(true);
          setIsPlaying(false);
          return;
        }
      }
      setIsPlaying(true);
      setVideoUnavailable(false);
    } else {
      setIsPlaying(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-xs text-[#78857D]">Loading session review...</div>;
  }

  if (!session) {
    return <div className="py-12 text-center text-xs text-[#78857D]">Session record not found.</div>;
  }

  const selectedRep = session.repetition_metrics[6] || session.repetition_metrics[0];

  return (
    <div className="space-y-5">
      {/* Top Breadcrumb & Report Download Button — Figure A7 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-[#78857D]">
            <Link to="/patients" className="hover:text-[#18221D]">Patients</Link>
            <span>›</span>
            <Link to={`/patients/${session.patient_id}`} className="hover:text-[#18221D]">{session.patient_name}</Link>
            <span>›</span>
            <span className="font-semibold text-[#18221D]">Session · 20 May</span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-[#18221D]">{session.exercise_name}</h1>
            <Badge variant={session.sharing_mode === 'video' ? 'info' : 'neutral'}>
              {session.sharing_mode === 'video' ? 'Consented Video' : 'Report-Only Sharing'}
            </Badge>
          </div>
          <p className="text-xs text-[#526058]">
            {session.patient_name} · Today, 9:32 AM · {session.duration_minutes} min duration
          </p>
        </div>

        <div>
          <Button
            variant="primary"
            size="md"
            icon={<Download className="w-4 h-4" />}
            onClick={handleDownloadReport}
            disabled={downloading}
          >
            {downloading ? 'Compiling PDF...' : 'Download PDF report'}
          </Button>
        </div>
      </div>

      {/* Main Review Grid — Figure A7 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Authorized Video & Pose Player (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="p-0 overflow-hidden bg-[#18221D] text-white relative shadow-panel">
            {/* Player Overlay Controls Header */}
            <div className="absolute top-4 inset-x-4 flex items-center justify-between z-10">
              {/* Skeleton Overlay Toggle Button */}
              <button
                onClick={() => setShowSkeleton(!showSkeleton)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-md ${
                  showSkeleton
                    ? 'bg-[#4A90D9] text-white ring-2 ring-white/50'
                    : 'bg-black/60 text-white/80 hover:bg-black/80'
                }`}
              >
                {showSkeleton ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>SKELETON OVERLAY</span>
              </button>

              {/* Form Score Pill */}
              <div className="bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 border border-white/20">
                <span className="text-[10px] text-white/70">FORM SCORE</span>
                <span className="text-sm text-[#7A9E8B]">{session.mean_form_score ?? 91}</span>
              </div>
            </div>

            {/* Video or Report-Only Fallback Container */}
            <div className="relative aspect-[4/3] bg-[#0E1511] flex items-center justify-center overflow-hidden">
              {session.sharing_mode === 'video' && session.video_consented ? (
                <>
                  {/* Stylized background representing patient performing exercise */}
                  <img
                    src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80"
                    alt="Session Exercise Tracking Frame"
                    className="w-full h-full object-cover opacity-85"
                  />

                  {/* 17-Joint Canvas Skeleton Overlay (Bilateral Cerulean/Amber/Ivory) */}
                  {showSkeleton && selectedRep?.pose_snapshot ? (
                    <SkeletonViewer joints={selectedRep.pose_snapshot} />
                  ) : showSkeleton ? (
                    <div className="absolute bottom-4 left-4 bg-black/75 backdrop-blur-md px-3 py-1.5 rounded-lg text-[10px] text-white/80 border border-white/20">
                      Kinematic tracking computed on edge device · Repetition angular evidence available below
                    </div>
                  ) : null}

                  {/* Play/Pause Center Action Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <button
                      onClick={handlePlayToggle}
                      className="w-14 h-14 rounded-full bg-[#244435]/90 hover:bg-[#244435] text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105"
                    >
                      {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
                    </button>
                  </div>

                  {/* Unavailable Video Warning Banner */}
                  {videoUnavailable && (
                    <div className="absolute inset-x-4 top-16 bg-[#B84A4A]/90 backdrop-blur-md p-3 rounded-xl text-center text-xs text-white shadow-lg border border-white/20">
                      <p className="font-bold">Physical video recording unavailable in server storage</p>
                      <p className="text-[11px] text-white/80">Consent was authorized, but the client did not upload the raw MP4 file. Verified joint angles and clinical metrics are available below.</p>
                    </div>
                  )}
                </>
              ) : (
                /* Report-Only Mode (Zero Video Exposure) */
                <div className="p-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#244435] mx-auto flex items-center justify-center text-[#7A9E8B]">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-white">Report-Only Sharing Mode</h4>
                  <p className="text-xs text-white/70 max-w-sm mx-auto">
                    Per patient privacy consent choices, the original video is not retained or transmitted to the server. Verified joint metrics, angles, and error events are displayed below.
                  </p>
                </div>
              )}
            </div>

            {/* Scrubber Timeline Bar */}
            <div className="p-4 bg-[#141C18] border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-white/70">
                <span className="font-mono">08:42</span>
                <span className="font-semibold text-white/90">Set 2 of 3 (Repetition 7)</span>
                <span className="font-mono">18:04</span>
              </div>

              {/* Repetition markers scrubber */}
              <div className="relative w-full h-2 bg-white/20 rounded-full overflow-hidden cursor-pointer">
                <div className="absolute left-0 top-0 bottom-0 bg-[#5E8370] w-[48%]" />
                {/* Event flag marker for knee valgus at rep 7 */}
                <div
                  className="absolute top-0 bottom-0 w-2 bg-[#C88A2B] rounded-full"
                  style={{ left: '48%' }}
                  title="Knee valgus detected"
                />
              </div>

              <div className="flex justify-between text-[10px] text-white/50 pt-1">
                <span>Set 1 (Reps 1-12)</span>
                <span className="text-[#C88A2B]">▲ Rep 7 Valgus</span>
                <span>Set 3 (Reps 25-36)</span>
              </div>
            </div>
          </Card>

          {/* Selected Repetition Event Card — Figure A7 */}
          {selectedRep && (
            <Card className="flex items-center justify-between p-4 bg-white border border-[#E4E2DC] shadow-subtle">
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold text-[#78857D] uppercase tracking-wider">
                  Selected Rep: Rep {selectedRep.rep_no} · Set {selectedRep.set_no}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#18221D]">
                    Form score: {selectedRep.form_score ?? session.mean_form_score}/100
                  </span>
                  {selectedRep.violation_flags && selectedRep.violation_flags.length > 0 ? (
                    <span className="text-xs text-[#C88A2B] font-semibold flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {selectedRep.violation_flags.join(', ')} (deviation at {selectedRep.peak_angle_deg}°)
                    </span>
                  ) : (
                    <span className="text-xs text-[#2E6F4E] font-semibold flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Good form maintained · {selectedRep.peak_angle_deg}° achieved
                    </span>
                  )}
                </div>
              </div>
              <Button variant="ghost" size="sm" icon={<ChevronRight className="w-4 h-4" />}>
                Details
              </Button>
            </Card>
          )}
        </div>

        {/* Right Column: Assessment Panel — Figure A7 (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="space-y-5">
            {/* Tabs: Session Report vs AI Notes */}
            <div className="flex border-b border-[#EFECE6] text-xs font-bold">
              <button
                onClick={() => setActiveTab('report')}
                className={`flex-1 pb-3 text-center border-b-2 transition-all ${
                  activeTab === 'report'
                    ? 'border-[#244435] text-[#244435]'
                    : 'border-transparent text-[#78857D] hover:text-[#18221D]'
                }`}
              >
                Session report
              </button>
              <button
                onClick={() => setActiveTab('ai_notes')}
                className={`flex-1 pb-3 text-center border-b-2 transition-all ${
                  activeTab === 'ai_notes'
                    ? 'border-[#244435] text-[#244435]'
                    : 'border-transparent text-[#78857D] hover:text-[#18221D]'
                }`}
              >
                AI notes
              </button>
            </div>

            {activeTab === 'report' ? (
              <div className="space-y-5">
                {/* Score Gauge Widget */}
                <div className="flex items-center gap-4 bg-[#F7F6F2] p-4 rounded-2xl border border-[#EFECE6]">
                  <div className="w-16 h-16 rounded-full bg-[#244435] text-white flex flex-col items-center justify-center font-bold shrink-0 shadow-sm">
                    <span className="text-xl leading-none">{session.mean_form_score}</span>
                    <span className="text-[9px] text-[#7A9E8B]">avg score</span>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#18221D]">Good session</h4>
                    <p className="text-xs text-[#2E6F4E] font-medium">+4% improvement from last session</p>
                    <span className="text-[11px] text-[#526058]">Improving frontal plane stability</span>
                  </div>
                </div>

                {/* Score by Set Breakdown */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#18221D]">
                    <span>Score by set</span>
                    <span className="text-[10px] text-[#78857D] font-normal">Goal: 85+</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    {session.scores_by_set.map((score, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <span className="w-10 text-[11px] text-[#526058] font-medium">Set {idx + 1}</span>
                        <div className="flex-1 bg-[#EFECE6] h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-[#244435] h-full rounded-full transition-all"
                            style={{ width: `${score}%` }}
                          />
                        </div>
                        <span className="w-8 font-bold text-right text-[#18221D]">{score}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Range of Motion */}
                <div className="p-3.5 bg-[#FAF9F5] rounded-xl border border-[#E4E2DC] space-y-1">
                  <span className="text-[10px] font-bold uppercase text-[#78857D] tracking-wider block">
                    Range of motion
                  </span>
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-2xl font-bold text-[#18221D]">{session.range_of_motion_avg}°</span>
                      <span className="text-xs text-[#526058] ml-2">average abduction</span>
                    </div>
                    <span className="text-xs font-medium text-[#78857D]">
                      Goal: {session.range_of_motion_target}°
                    </span>
                  </div>
                </div>

                {/* AI Observations Checklist */}
                <div className="space-y-2.5">
                  <span className="text-[10px] font-bold uppercase text-[#78857D] tracking-wider block">
                    AI observations
                  </span>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-start gap-2.5 p-2 rounded-lg bg-[#FDF3E1] text-[#C88A2B] border border-[#F8DCAB]">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">Knee valgus: 2 reps</p>
                        <p className="text-[11px] text-[#18221D]/80">Rep 4 in Set 1; Rep 7 in Set 2</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5 p-2 rounded-lg bg-[#E5F2EC] text-[#2E6F4E] border border-[#C8E4D5]">
                      <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">Excellent tempo control</p>
                        <p className="text-[11px] text-[#18221D]/80">Consistent eccentric return phase</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5 p-2 rounded-lg bg-[#E5F2EC] text-[#2E6F4E] border border-[#C8E4D5]">
                      <Activity className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">Target range reached</p>
                        <p className="text-[11px] text-[#18221D]/80">32 of 36 repetitions reached the 40° threshold</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Post-Session Pain Rating */}
                <div className="pt-2 border-t border-[#EFECE6] flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#526058]">Post-Session Pain:</span>
                  <span className="font-bold text-[#18221D] px-2.5 py-1 bg-[#F7F6F2] rounded-lg border border-[#E4E2DC]">
                    {session.post_session_pain}/10 (Mild)
                  </span>
                </div>
              </div>
            ) : (
              /* AI Notes Tab */
              <div className="space-y-3 text-xs text-[#526058]">
                <p className="font-medium text-[#18221D]">LangGraph AI Session Summaries:</p>
                <ul className="space-y-2 list-disc pl-4">
                  {session.ai_notes?.map((note, idx) => (
                    <li key={idx} className="leading-relaxed">{note}</li>
                  ))}
                </ul>
                <div className="mt-4 p-3 rounded-xl bg-[#E6F0EC] text-[#244435] text-[11px] border border-[#CFE2D9]">
                  Ready for clinical progression review. Open <strong>AI Recommendations</strong> tab to approve or modify prescribed resistance band.
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
