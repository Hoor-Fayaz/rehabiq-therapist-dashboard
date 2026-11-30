import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Check,
  Edit3,
  MoreVertical,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Sparkline } from '../../components/common/Sparkline';
import { recommendationService } from '../../services/recommendationService';
import { AIRecommendation } from '../../types';

export const RecommendationsPage: React.FC = () => {
  const [recommendation, setRecommendation] = useState<AIRecommendation | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState(12);
  const [progressionNote, setProgressionNote] = useState('Add light resistance band');
  const [restSeconds, setRestSeconds] = useState(45);
  const [approvalMessage, setApprovalMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecommendation();
  }, []);

  const loadRecommendation = async () => {
    try {
      const rec = await recommendationService.getRecommendationForPatient('patient-ayesha-01');
      if (rec) {
        setRecommendation(rec);
        setSets(rec.prescribed_sets);
        setReps(rec.prescribed_reps);
        setProgressionNote(rec.progression_note);
        setRestSeconds(rec.rest_seconds);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!recommendation) return;
    try {
      const updated = await recommendationService.approveRecommendation(
        recommendation.recommendation_id,
        {
          prescribed_sets: sets,
          prescribed_reps: reps,
          progression_note: progressionNote,
          rest_seconds: restSeconds,
        }
      );
      setRecommendation(updated);
      setIsEditing(false);
      setApprovalMessage(
        'Recommendation Approved! Exercise prescription successfully updated and synchronized with Ayesha Malik’s mobile app.'
      );
      setTimeout(() => setApprovalMessage(null), 5000);
    } catch (err) {
      alert('Approval failed: ' + err);
    }
  };

  const handleReject = async () => {
    if (!recommendation) return;
    const reason = prompt('Enter clinical reason for rejection:', 'Target range not yet consistently maintained.');
    if (reason === null) return;
    try {
      const updated = await recommendationService.rejectRecommendation(
        recommendation.recommendation_id,
        reason
      );
      setRecommendation(updated);
      alert('Recommendation rejected and archived in clinical audit trail.');
    } catch (err) {
      alert('Rejection failed: ' + err);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-xs text-[#78857D]">Loading recommendations...</div>;
  }

  if (!recommendation) {
    return <div className="py-12 text-center text-xs text-[#78857D]">No pending recommendations.</div>;
  }

  return (
    <div className="space-y-5">
      {/* Breadcrumb Navigation — Figure A6 */}
      <div className="flex items-center gap-2 text-xs text-[#78857D]">
        <Link to="/patients" className="hover:text-[#18221D]">Patients</Link>
        <span>›</span>
        <Link to={`/patients/${recommendation.patient_id}`} className="hover:text-[#18221D]">
          {recommendation.patient_name}
        </Link>
        <span>›</span>
        <span className="font-semibold text-[#18221D]">Recommendation review</span>
      </div>

      {/* Patient Header Banner — Figure A6 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#E6F0EC] text-[#244435] flex items-center justify-center font-bold text-sm shrink-0">
            AM
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#18221D]">{recommendation.patient_name}</h1>
            <p className="text-xs text-[#526058]">ACL recovery · Week 6 of 12</p>
          </div>
        </div>
        <div>
          {recommendation.status === 'approved' ? (
            <Badge variant="success">Approved & Active</Badge>
          ) : (
            <Badge variant="success" dot={true}>
              Ready for review
            </Badge>
          )}
        </div>
      </div>

      {/* Synchronized Notification Banner */}
      {approvalMessage && (
        <div className="p-4 rounded-xl bg-[#E5F2EC] border border-[#C8E4D5] flex items-center justify-between text-xs text-[#2E6F4E] shadow-subtle animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#2E6F4E] shrink-0" />
            <span className="font-semibold">{approvalMessage}</span>
          </div>
          <span className="text-[11px] opacity-75">Audit Trail Recorded</span>
        </div>
      )}

      {/* Main Review Grid — Figure A6 (2 Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: AI Recommendation Card (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="space-y-5 border border-[#E4E2DC] shadow-card">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-[#EFECE6] pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-[#244435] tracking-wider uppercase">
                    REHABIQ CLINICAL ASSIST
                  </span>
                  <Badge variant="neutral">AI draft</Badge>
                </div>
                <h3 className="text-base font-bold text-[#18221D]">Next-session recommendation</h3>
                <p className="text-[11px] text-[#78857D]">
                  Based on 3 recent sessions · Generated 2 mins ago
                </p>
              </div>
            </div>

            {/* Synopsis */}
            <div className="space-y-1.5">
              <h4 className="text-sm font-bold text-[#18221D]">Progress standing hip abduction</h4>
              <p className="text-xs text-[#526058] leading-relaxed">
                {recommendation.synopsis}
              </p>
            </div>

            {/* 4-Item Parameter Grid — Figure A6 */}
            <div className="grid grid-cols-2 gap-3 bg-[#F7F6F2] p-4 rounded-2xl border border-[#EFECE6]">
              <div className="p-2.5 bg-white rounded-xl border border-[#E4E2DC]">
                <span className="text-[10px] font-bold text-[#78857D] uppercase tracking-wider block mb-0.5">
                  EXERCISE
                </span>
                <span className="text-xs font-bold text-[#18221D]">{recommendation.exercise_name}</span>
              </div>

              <div className="p-2.5 bg-white rounded-xl border border-[#E4E2DC]">
                <span className="text-[10px] font-bold text-[#78857D] uppercase tracking-wider block mb-0.5">
                  PRESCRIPTION
                </span>
                {isEditing ? (
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      value={sets}
                      onChange={(e) => setSets(Number(e.target.value))}
                      className="w-10 px-1 py-0.5 text-xs border rounded text-center"
                    />
                    <span className="text-xs">sets ×</span>
                    <input
                      type="number"
                      value={reps}
                      onChange={(e) => setReps(Number(e.target.value))}
                      className="w-10 px-1 py-0.5 text-xs border rounded text-center"
                    />
                  </div>
                ) : (
                  <span className="text-xs font-bold text-[#18221D]">{sets} sets × {reps} reps</span>
                )}
              </div>

              <div className="p-2.5 bg-white rounded-xl border border-[#E4E2DC]">
                <span className="text-[10px] font-bold text-[#78857D] uppercase tracking-wider block mb-0.5">
                  PROGRESSION
                </span>
                {isEditing ? (
                  <input
                    type="text"
                    value={progressionNote}
                    onChange={(e) => setProgressionNote(e.target.value)}
                    className="w-full px-1.5 py-0.5 text-xs border rounded"
                  />
                ) : (
                  <span className="text-xs font-bold text-[#18221D]">{progressionNote}</span>
                )}
              </div>

              <div className="p-2.5 bg-white rounded-xl border border-[#E4E2DC]">
                <span className="text-[10px] font-bold text-[#78857D] uppercase tracking-wider block mb-0.5">
                  REST
                </span>
                {isEditing ? (
                  <input
                    type="number"
                    value={restSeconds}
                    onChange={(e) => setRestSeconds(Number(e.target.value))}
                    className="w-16 px-1.5 py-0.5 text-xs border rounded"
                  />
                ) : (
                  <span className="text-xs font-bold text-[#18221D]">{restSeconds} sec between sets</span>
                )}
              </div>
            </div>

            {/* AI Rationale Block — Figure A6 */}
            <div className="p-3.5 bg-[#E6F0EC] rounded-xl border border-[#CFE2D9] space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#244435]">
                <Sparkles className="w-3.5 h-3.5 text-[#244435]" />
                <span>AI RATIONALE</span>
              </div>
              <p className="text-xs text-[#2D4F3E] leading-relaxed">
                {recommendation.ai_rationale}
              </p>
            </div>

            {/* Continue to Monitor Alert Callout — Figure A6 */}
            <div className="p-3.5 bg-[#FDF3E1] rounded-xl border border-[#F8DCAB] space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#C88A2B] tracking-wider block">
                CONTINUE TO MONITOR
              </span>
              <p className="text-xs text-[#18221D] font-medium leading-relaxed">
                {recommendation.warning_to_monitor}
              </p>
            </div>

            {/* Action Buttons — Figure A6 */}
            <div className="pt-2 flex items-center justify-between border-t border-[#EFECE6] gap-3">
              {recommendation.status === 'draft' ? (
                <>
                  <Button
                    variant="outline"
                    size="md"
                    icon={<Edit3 className="w-4 h-4" />}
                    onClick={() => setIsEditing(!isEditing)}
                  >
                    {isEditing ? 'Cancel Editing' : 'Edit recommendation'}
                  </Button>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="danger"
                      size="md"
                      onClick={handleReject}
                    >
                      Reject
                    </Button>
                    <Button
                      variant="primary"
                      size="md"
                      icon={<Check className="w-4 h-4" />}
                      onClick={handleApprove}
                    >
                      Approve & assign
                    </Button>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-between w-full text-xs text-[#2E6F4E] font-medium">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#2E6F4E]" />
                    Approved by {recommendation.approved_by || 'Dr. Sana Khan'} on{' '}
                    {new Date(recommendation.reviewed_at || Date.now()).toLocaleDateString()}
                  </span>
                  <span className="text-[#526058]">Audit Trail ID: {recommendation.recommendation_id}</span>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Right Column: Supporting Data Panel — Figure A6 (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="space-y-5 border border-[#E4E2DC]">
            <div className="flex items-center justify-between border-b border-[#EFECE6] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#18221D]">Supporting data</h3>
                <p className="text-xs text-[#78857D]">Last 14 days</p>
              </div>
              <button className="text-[#78857D] hover:text-[#18221D]">
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>

            {/* Form Score Trend Chart with 87 avg badge — Figure A6 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-[#78857D] uppercase tracking-wider">
                  FORM SCORE TREND
                </span>
                <span className="text-xs font-bold text-[#18221D] bg-[#E6F0EC] text-[#244435] px-2 py-0.5 rounded-full">
                  {recommendation.supporting_data.avg_form_score} avg
                </span>
              </div>
              <div className="bg-[#FAF9F5] p-3 rounded-xl border border-[#E4E2DC] flex justify-center">
                <Sparkline
                  data={recommendation.supporting_data.form_score_trend}
                  width={280}
                  height={80}
                  color="#244435"
                  fillColor="rgba(45, 79, 62, 0.25)"
                />
              </div>
              <div className="flex justify-between text-[10px] text-[#78857D] px-1">
                <span>May 06</span>
                <span>May 12</span>
                <span>May 18</span>
                <span>Today</span>
              </div>
            </div>

            {/* 3 Metric Pills — Figure A6 */}
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 bg-[#F7F6F2] rounded-xl border border-[#E4E2DC]">
                <span className="text-xl font-bold text-[#18221D] block">
                  {recommendation.supporting_data.reps_completed}
                </span>
                <span className="text-[10px] text-[#78857D]">Reps completed</span>
              </div>

              <div className="p-3 bg-[#F7F6F2] rounded-xl border border-[#E4E2DC]">
                <span className="text-xl font-bold text-[#2E6F4E] block">
                  {recommendation.supporting_data.adherence_pct}%
                </span>
                <span className="text-[10px] text-[#78857D]">Adherence</span>
              </div>

              <div className="p-3 bg-[#F7F6F2] rounded-xl border border-[#E4E2DC]">
                <span className="text-xl font-bold text-[#18221D] block">
                  {recommendation.supporting_data.latest_pain_score}/10
                </span>
                <span className="text-[10px] text-[#78857D]">Latest pain</span>
              </div>
            </div>

            {/* Recent Form Flags — Figure A6 */}
            <div className="space-y-2.5">
              <span className="text-[10px] font-bold text-[#78857D] uppercase tracking-wider block">
                RECENT FORM FLAGS
              </span>
              <div className="space-y-2 text-xs">
                {recommendation.supporting_data.recent_flags.map((flag, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[#FAF9F5] border border-[#E4E2DC]"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-md bg-[#FDF3E1] text-[#C88A2B] flex items-center justify-center font-bold text-[10px]">
                        {idx + 1}×
                      </span>
                      <div>
                        <span className="font-bold text-[#18221D] block">{flag.label}</span>
                        <span className="text-[10px] text-[#78857D]">{flag.detail}</span>
                      </div>
                    </div>
                    {flag.change_rate && (
                      <span className="text-[10px] font-semibold text-[#C88A2B] bg-[#FDF3E1] px-1.5 py-0.5 rounded">
                        {flag.change_rate}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Previous Therapist Note Callout — Figure A6 */}
            <div className="p-3.5 bg-[#F7F6F2] rounded-xl border border-[#E4E2DC] flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-[#244435] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                SK
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold uppercase text-[#78857D] tracking-wider block">
                  YOUR LAST NOTE · MAY 13
                </span>
                <p className="text-xs text-[#18221D] italic">
                  "{recommendation.supporting_data.last_therapist_note}"
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
