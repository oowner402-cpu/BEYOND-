import React, { useState } from 'react';
import { X, Mail, Lock, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { authService } from '../../services/authService';
import { storageService } from '../../services/storageService';
import { UserProfile } from '../../types';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: UserProfile) => void;
  onSwitchToSignUp: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  onSwitchToSignUp,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const allProfiles = storageService.getAllProfiles();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const res = await authService.login(email);
    setIsLoading(false);

    if (res.success && res.user) {
      onSuccess(res.user);
      onClose();
    } else {
      setError(res.error || 'Login failed. Check your credentials.');
    }
  };

  const handleQuickPersona = (user: UserProfile) => {
    authService.switchUser(user.id);
    onSuccess(user);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl relative text-slate-100">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-slate-200 transition"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center space-x-2.5 mb-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-rose-500 flex items-center justify-center text-white font-black text-sm">
            B
          </div>
          <h3 className="text-xl font-bold">Welcome Back</h3>
        </div>
        <p className="text-xs text-slate-400 mb-6">Log in to continue your global connections.</p>

        {error && (
          <div className="p-3 mb-4 rounded-xl bg-rose-950/50 border border-rose-800 text-rose-300 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Email or Phone Number</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="oowner402@gmail.com or 0877 06 5534"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-xs shadow-lg shadow-indigo-500/20 transition flex items-center justify-center space-x-2"
          >
            <span>{isLoading ? 'Signing in...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick 1-Click Login Personas */}
        <div className="mt-6 pt-4 border-t border-slate-800">
          <div className="text-[11px] font-semibold text-slate-400 mb-2.5 uppercase tracking-wider flex items-center justify-between">
            <span>Quick 1-Click Login</span>
            <span className="text-amber-400 font-extrabold text-[10px]">👑 Supreme Founder</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {allProfiles.slice(0, 4).map(p => {
              const isOwner = p.role === 'owner' || p.id === 'user_owen_supreme_owner';
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleQuickPersona(p)}
                  className={`flex items-center space-x-2 p-2 rounded-xl text-left transition text-xs border ${
                    isOwner
                      ? 'bg-amber-950/30 border-amber-500/40 text-amber-200 hover:bg-amber-900/30'
                      : 'bg-slate-950 border-slate-800/80 hover:border-indigo-500/40 text-slate-200'
                  }`}
                >
                  <img src={p.photos[0]?.url} alt={p.firstName} className="w-7 h-7 rounded-full object-cover" />
                  <div className="truncate">
                    <div className="font-semibold flex items-center gap-1">
                      <span>{p.firstName}</span>
                      {isOwner && <span className="text-amber-400 text-[10px]">👑</span>}
                    </div>
                    <div className="text-[10px] text-slate-500">{isOwner ? 'Chủ App' : p.city}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 text-center text-xs text-slate-400">
          Don&apos;t have an account?{' '}
          <button
            onClick={() => {
              onClose();
              onSwitchToSignUp();
            }}
            className="text-indigo-400 hover:text-indigo-300 font-semibold underline underline-offset-2"
          >
            Create one now
          </button>
        </div>
      </div>
    </div>
  );
};
