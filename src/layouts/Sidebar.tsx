import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Dumbbell,
  PlayCircle,
  Sparkles,
  FileText,
  BotMessageSquare,
  Settings,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'Patients', path: '/patients', icon: Users },
    { label: 'Exercise Assignments', path: '/assignments', icon: Dumbbell },
    { label: 'Sessions', path: '/sessions', icon: PlayCircle },
    { label: 'AI Recommendations', path: '/recommendations', icon: Sparkles, badge: '1' },
    { label: 'Reports', path: '/reports', icon: FileText },
    { label: 'RAG Assistant', path: '/rag-assistant', icon: BotMessageSquare },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 bg-white border-r border-[#E4E2DC] flex flex-col justify-between h-screen sticky top-0 shrink-0 select-none z-20">
      {/* Brand Header */}
      <div>
        <div className="p-6 pb-5 flex items-center gap-3 border-b border-[#EFECE6]">
          <div className="w-10 h-10 rounded-xl bg-[#244435] flex items-center justify-center text-white shadow-sm shrink-0">
            <svg viewBox="0 0 40 40" width="24" height="24" fill="none">
              <rect x="8" y="22" width="4.5" height="10" rx="2" fill="#7A9E8B" />
              <rect x="15" y="14" width="4.5" height="18" rx="2" fill="#5E8370" />
              <rect x="22" y="8" width="4.5" height="24" rx="2" fill="#FFFFFF" />
              <circle cx="31" cy="11" r="2.5" fill="#C88A2B" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-lg text-[#18221D] tracking-tight">RehabIQ</span>
              <span className="text-[10px] font-semibold bg-[#E6F0EC] text-[#244435] px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                Clinic
              </span>
            </div>
            <p className="text-xs text-[#78857D] font-normal">Physiotherapist Web</p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E6F0EC] text-[#244435] font-semibold shadow-xs'
                      : 'text-[#526058] hover:bg-[#F7F6F2] hover:text-[#18221D]'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[11px] font-bold bg-[#C88A2B] text-white px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile & Logout Card */}
      <div className="p-4 border-t border-[#EFECE6] bg-[#FAFAF8]">
        <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-[#E4E2DC]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#244435] text-white flex items-center justify-center text-xs font-bold shrink-0">
              {user?.avatar_initials || 'SK'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#18221D] truncate">
                {user?.full_name || 'Dr. Sana Khan'}
              </p>
              <p className="text-[11px] text-[#78857D] truncate">Physiotherapist</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Log out"
            className="p-1.5 text-[#78857D] hover:text-[#B84A4A] hover:bg-[#FCEAEA] rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
