import React from 'react';
import { Bell, Calendar, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { USE_MOCK } from '../services/api/apiClient';

interface HeaderProps {
  title?: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
}) => {
  const { user } = useAuth();

  const greetingName = user?.full_name
    ? user.full_name.startsWith('Dr.')
      ? user.full_name.split(' ').slice(0, 2).join(' ')
      : `Dr. ${user.full_name.split(' ')[0]}`
    : 'Dr. Sana';

  return (
    <header className="h-20 bg-white/80 backdrop-blur-md border-b border-[#E4E2DC] px-8 flex items-center justify-between sticky top-0 z-10">
      <div>
        <h1 className="text-xl font-bold text-[#18221D] tracking-tight">
          {title || `Good morning, ${greetingName}`}
        </h1>
        <p className="text-xs text-[#526058]">
          {subtitle || "Here's how your patients are progressing today."}
        </p>
      </div>

      <div className="flex items-center gap-3">
        {/* Prototype Mock Indicator Pill */}
        {USE_MOCK && (
          <div className="flex items-center gap-1.5 text-xs font-medium bg-[#E6F0EC] text-[#244435] px-3 py-1.5 rounded-full border border-[#CFE2D9]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#2E6F4E]" />
            <span>Demonstration Mode</span>
          </div>
        )}

        {/* Calendar Pill */}
        <div className="flex items-center gap-2 text-xs font-medium text-[#18221D] bg-[#F7F6F2] border border-[#E4E2DC] px-3 py-1.5 rounded-full">
          <Calendar className="w-3.5 h-3.5 text-[#5E8370]" />
          <span>Monday, 20 May</span>
        </div>

        {/* Notifications Icon with Badge */}
        <div className="relative">
          <button
            className="w-9 h-9 rounded-full bg-[#F7F6F2] border border-[#E4E2DC] flex items-center justify-center text-[#526058] hover:text-[#18221D] hover:bg-[#EFECE6] transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
          </button>
          <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-[#C88A2B] border-2 border-white rounded-full" />
        </div>
      </div>
    </header>
  );
};
