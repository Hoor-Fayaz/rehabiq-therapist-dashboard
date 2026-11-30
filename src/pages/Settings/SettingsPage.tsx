import React, { useState } from 'react';
import { User, Bell, Shield, Check, LogOut } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export const SettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notifySessions, setNotifySessions] = useState(true);
  const [notifyAlerts, setNotifyAlerts] = useState(true);
  const [notifyRecs, setNotifyRecs] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-[#18221D]">Settings & Clinical Preferences</h2>
        <p className="text-xs text-[#526058]">
          Manage your therapist profile, notification alerts, and security options.
        </p>
      </div>

      {saved && (
        <div className="p-3.5 rounded-xl bg-[#E5F2EC] border border-[#C8E4D5] flex items-center gap-2 text-xs text-[#2E6F4E]">
          <Check className="w-4 h-4 text-[#2E6F4E]" />
          <span>Preferences successfully saved.</span>
        </div>
      )}

      {/* Profile Card */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#18221D] border-b border-[#EFECE6] pb-3">
          <User className="w-4 h-4 text-[#244435]" />
          <span>Therapist Account Profile</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-[11px] font-semibold text-[#78857D] mb-1">Full Name</label>
            <input
              type="text"
              readOnly
              value={user?.full_name || 'Dr. Sana Khan'}
              className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E4E2DC] rounded-xl text-[#18221D] font-medium"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#78857D] mb-1">Clinical Organization</label>
            <input
              type="text"
              readOnly
              value={user?.organization || 'COMSATS Tele-Rehab Clinic, Abbottabad'}
              className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E4E2DC] rounded-xl text-[#18221D] font-medium"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#78857D] mb-1">Login Email</label>
            <input
              type="text"
              readOnly
              value={user?.login_email || 'sana.khan@rehabiq.pk'}
              className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E4E2DC] rounded-xl text-[#18221D] font-medium"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#78857D] mb-1">Role / Authorization Level</label>
            <div className="pt-1.5">
              <Badge variant="success">Registered Physiotherapist (Full Oversight)</Badge>
            </div>
          </div>
        </div>
      </Card>

      {/* Notifications Card */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#18221D] border-b border-[#EFECE6] pb-3">
          <Bell className="w-4 h-4 text-[#244435]" />
          <span>Notification & Clinical Alerts</span>
        </div>

        <div className="space-y-3 text-xs">
          <label className="flex items-center justify-between p-3 rounded-xl bg-[#F7F6F2] cursor-pointer">
            <div>
              <p className="font-semibold text-[#18221D]">New Patient Session Uploads</p>
              <p className="text-[11px] text-[#78857D]">Receive alerts when patients complete and sync home exercise sets.</p>
            </div>
            <input
              type="checkbox"
              checked={notifySessions}
              onChange={(e) => setNotifySessions(e.target.checked)}
              className="w-4 h-4 text-[#244435] rounded accent-[#244435]"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl bg-[#F7F6F2] cursor-pointer">
            <div>
              <p className="font-semibold text-[#18221D]">Biomechanical Anomaly Alerts</p>
              <p className="text-[11px] text-[#78857D]">Notify when repeated form errors (e.g., knee valgus, excessive pelvic tilt) are flagged.</p>
            </div>
            <input
              type="checkbox"
              checked={notifyAlerts}
              onChange={(e) => setNotifyAlerts(e.target.checked)}
              className="w-4 h-4 text-[#244435] rounded accent-[#244435]"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl bg-[#F7F6F2] cursor-pointer">
            <div>
              <p className="font-semibold text-[#18221D]">Pending AI Recommendation Reviews</p>
              <p className="text-[11px] text-[#78857D]">Notify when LangGraph recommendation agents prepare care plan draft progressions.</p>
            </div>
            <input
              type="checkbox"
              checked={notifyRecs}
              onChange={(e) => setNotifyRecs(e.target.checked)}
              className="w-4 h-4 text-[#244435] rounded accent-[#244435]"
            />
          </label>
        </div>

        <div className="pt-2">
          <Button variant="primary" size="md" onClick={handleSave}>
            Save Preferences
          </Button>
        </div>
      </Card>

      {/* Security Card */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#18221D] border-b border-[#EFECE6] pb-3">
          <Shield className="w-4 h-4 text-[#244435]" />
          <span>Security & Session Expiry</span>
        </div>

        <div className="flex items-center justify-between text-xs">
          <div>
            <p className="font-semibold text-[#18221D]">Active Session</p>
            <p className="text-[11px] text-[#78857D]">OAuth2 / JWT 24-hour token expiration active.</p>
          </div>
          <Button
            variant="danger"
            size="sm"
            icon={<LogOut className="w-3.5 h-3.5" />}
            onClick={handleLogout}
          >
            End Clinical Session
          </Button>
        </div>
      </Card>
    </div>
  );
};
