import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('sana.khan@rehabiq.pk');
  const [password, setPassword] = useState('••••••••••••');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Login failed. Please verify credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex w-14 h-14 rounded-2xl bg-[#244435] items-center justify-center text-white shadow-md mb-4">
          <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
            <rect x="8" y="22" width="4.5" height="10" rx="2" fill="#7A9E8B" />
            <rect x="15" y="14" width="4.5" height="18" rx="2" fill="#5E8370" />
            <rect x="22" y="8" width="4.5" height="24" rx="2" fill="#FFFFFF" />
            <circle cx="31" cy="11" r="2.5" fill="#C88A2B" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-[#18221D] tracking-tight">
          RehabIQ Physiotherapist Portal
        </h2>
        <p className="mt-1 text-sm text-[#526058]">
          Sign in to access assigned patient care plans & tele-rehabilitation records
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-2xl border border-[#E4E2DC] shadow-[0_4px_16px_-2px_rgba(24,34,29,0.06)]">
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-[#FCEAEA] border border-[#F4C7C7] flex items-center gap-2.5 text-xs text-[#B84A4A]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-semibold text-[#18221D] mb-1.5">
                Clinical Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#78857D]">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="therapist@rehabiq.pk"
                  className="block w-full pl-10 pr-3 py-2.5 text-sm border border-[#E4E2DC] rounded-xl bg-white text-[#18221D] focus:ring-2 focus:ring-[#244435] focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#18221D] mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#78857D]">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 text-sm border border-[#E4E2DC] rounded-xl bg-white text-[#18221D] focus:ring-2 focus:ring-[#244435] focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="pt-2">
              <Button type="submit" variant="primary" size="md" className="w-full" disabled={loading}>
                {loading ? 'Authenticating...' : 'Sign In as Physiotherapist'}
              </Button>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-[#EFECE6] flex items-center justify-between text-xs text-[#78857D]">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2E6F4E]" />
              Role-Based JWT Authorization
            </span>
            <span>v1.1 · Fall 2026</span>
          </div>
        </div>
      </div>
    </div>
  );
};
