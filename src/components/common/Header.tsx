import React, { useState } from 'react';
import { Shield, Bell, Globe, Beaker, Check, Crown } from 'lucide-react';
import { storageService } from '../../services/storageService';
import { authService } from '../../services/authService';
import { UserProfile } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { LanguageSelectorModal } from './LanguageSelectorModal';

interface HeaderProps {
  currentUser: UserProfile | null;
  onOpenSafetyCenter: () => void;
  onOpenPremium: () => void;
  onOpenTestRunner: () => void;
  onOpenAdmin: () => void;
  onNavigateToTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onOpenSafetyCenter,
  onOpenPremium,
  onOpenTestRunner,
  onOpenAdmin,
  onNavigateToTab,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserSwitcher, setShowUserSwitcher] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const { currentLanguageOption, t } = useLanguage();
  const notifications = storageService.getNotifications();
  const unreadCount = notifications.filter(n => !n.read).length;
  const allProfiles = storageService.getAllProfiles();

  const handleSwitchUser = (userId: string) => {
    authService.switchUser(userId);
    setShowUserSwitcher(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#050505]/95 backdrop-blur-md border-b border-[#1F1F1F] px-4 sm:px-10 py-3.5 text-[#F5F5F5]">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand Logo & Editorial Typography */}
        <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => onNavigateToTab('home')}>
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-serif italic text-base shadow-lg shadow-indigo-950/40">
            B
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-lg tracking-tighter text-white">
                BEYOND
              </span>
              <span className="text-[9px] uppercase tracking-[0.2em] px-1.5 py-0.5 rounded bg-[#1A1A1A] text-indigo-400 border border-[#333]">
                {t('globalBadge', '18+ Global')}
              </span>
            </div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#666] hidden sm:block">
              {t('tagline', 'Dating without borders')}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Language Selector Trigger */}
          <button
            onClick={() => setShowLanguageModal(true)}
            className="flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-[#111] border border-[#1F1F1F] hover:border-indigo-500/50 text-xs font-medium text-[#CCC] hover:text-white transition group"
            title={t('switchLanguage', 'Switch Language')}
          >
            <span className="text-sm">{currentLanguageOption.flag}</span>
            <span className="uppercase text-[11px] font-bold tracking-wider text-indigo-300 group-hover:text-indigo-200">
              {currentLanguageOption.code}
            </span>
            <Globe className="w-3 h-3 text-[#777] group-hover:text-indigo-400 hidden sm:inline" />
          </button>

          {/* Active Demo User Selector */}
          <div className="relative">
            <button
              onClick={() => setShowUserSwitcher(!showUserSwitcher)}
              className={`flex items-center space-x-2 px-2.5 sm:px-3 py-1.5 rounded-full border text-xs font-medium transition ${
                currentUser?.role === 'owner'
                  ? 'bg-amber-950/30 border-amber-500/50 text-amber-300 shadow-md shadow-amber-950/30'
                  : 'bg-[#111] border-[#1F1F1F] hover:border-[#333] text-[#CCC]'
              }`}
              title={t('switchPersona', 'Switch Persona')}
            >
              <img
                src={currentUser?.photos[0]?.url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                alt={currentUser?.firstName || 'User'}
                className="w-5 h-5 rounded-full object-cover"
              />
              <span className="max-w-[60px] sm:max-w-[90px] truncate font-semibold">
                {currentUser?.role === 'owner' ? `👑 ${currentUser.firstName}` : (currentUser?.firstName || 'Guest')}
              </span>
              <span className="text-[10px] text-[#666] hidden sm:inline">({currentUser?.city})</span>
            </button>

            {showUserSwitcher && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#0A0A0A] border border-[#1F1F1F] shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95">
                <div className="px-3 py-1.5 text-[10px] font-bold text-[#666] uppercase tracking-[0.2em] border-b border-[#1F1F1F] flex items-center justify-between">
                  <span>{t('switchPersona', 'Switch Persona')}</span>
                  <span className="text-amber-400 font-extrabold">👑 Supreme</span>
                </div>
                <div className="max-h-64 overflow-y-auto mt-1 space-y-1">
                  {allProfiles.slice(0, 8).map(p => {
                    const isOwner = p.role === 'owner' || p.id === 'user_owen_supreme_owner';
                    return (
                      <button
                        key={p.id}
                        onClick={() => handleSwitchUser(p.id)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs transition ${
                          currentUser?.id === p.id
                            ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30'
                            : isOwner
                            ? 'bg-amber-950/20 text-amber-200 border border-amber-500/30 hover:bg-amber-900/30'
                            : 'hover:bg-[#141414] text-[#CCC]'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5">
                          <div className="relative">
                            <img src={p.photos[0]?.url} alt={p.firstName} className="w-7 h-7 rounded-full object-cover" />
                            {isOwner && (
                              <Crown className="w-2.5 h-2.5 text-amber-400 absolute -top-1 -right-1 fill-amber-400" />
                            )}
                          </div>
                          <div>
                            <div className="font-semibold flex items-center gap-1 text-white">
                              <span>{p.firstName}, {p.age}</span>
                              {isOwner && (
                                <span className="text-[9px] px-1.5 py-0.2 bg-amber-400/20 text-amber-300 rounded font-bold">
                                  CHỦ APP
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-[#666]">{p.city}, {p.country}</div>
                          </div>
                        </div>
                        {currentUser?.id === p.id && <Check className="w-4 h-4 text-indigo-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Supreme Admin Console Button (Always accessible or prominent for Admin/Owner) */}
          <button
            onClick={onOpenAdmin}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 to-amber-600/20 hover:from-amber-500/30 hover:to-amber-600/30 border border-amber-500/40 text-amber-300 hover:text-amber-200 text-xs font-bold transition shadow-md shadow-amber-950/20"
            title="Bảng Điều Khiển Chủ App Tối Cao (Supreme Admin Console)"
          >
            <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
            <span className="hidden sm:inline">Admin Tối Cao</span>
          </button>

          {/* Test Runner Button */}
          <button
            onClick={onOpenTestRunner}
            className="p-2 rounded-full bg-[#111] border border-[#1F1F1F] hover:border-[#333] text-[#888] hover:text-white transition"
            title={t('navTests', 'Run Tests')}
          >
            <Beaker className="w-4 h-4" />
          </button>

          {/* Safety Center Button */}
          <button
            onClick={onOpenSafetyCenter}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-[#111] border border-[#1F1F1F] hover:border-[#333] text-emerald-400 text-xs font-medium transition"
            title={t('safetyCenterTitle', 'Safety Center, Safe Date & Verification')}
          >
            <Shield className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t('navSafety', 'Safety')}</span>
          </button>

          {/* Premium Plan Button */}
          <button
            onClick={onOpenPremium}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition ${
              currentUser?.plan === 'PREMIUM'
                ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-white shadow-lg shadow-amber-950/30'
                : currentUser?.plan === 'PLUS'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-950/30'
                : 'bg-[#111] border border-[#1F1F1F] hover:border-amber-500/40 text-amber-300'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>
              {currentUser?.plan === 'PREMIUM'
                ? 'PREMIUM'
                : currentUser?.plan === 'PLUS'
                ? 'PLUS'
                : t('upgrade', 'UPGRADE')}
            </span>
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                if (!showNotifications) storageService.markAllNotificationsRead();
              }}
              className="p-2 rounded-full bg-[#111] border border-[#1F1F1F] hover:border-[#333] text-[#AAA] hover:text-white relative transition"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-indigo-500 rounded-full ring-2 ring-[#050505]" />
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-[#0A0A0A] border border-[#1F1F1F] shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between pb-2 border-b border-[#1F1F1F] mb-2">
                  <span className="text-[10px] font-bold text-[#666] uppercase tracking-[0.2em]">
                    {t('notifications', 'Notifications')}
                  </span>
                  <span className="text-[10px] text-[#888]">{notifications.length} {t('alerts', 'alerts')}</span>
                </div>
                <div className="max-h-72 overflow-y-auto space-y-2">
                  {notifications.length === 0 ? (
                    <div className="text-center py-6 text-xs text-[#555]">{t('noNotifications', 'No notifications yet.')}</div>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} className="p-2.5 rounded-xl bg-[#111] border border-[#1F1F1F] text-xs">
                        <div className="flex items-center justify-between font-semibold text-white">
                          <span>{n.title}</span>
                          <span className="text-[10px] text-[#666] font-normal">{n.createdAt}</span>
                        </div>
                        <p className="text-[#888] text-[11px] mt-1 leading-snug">{n.body}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Language Selector Modal */}
      <LanguageSelectorModal
        isOpen={showLanguageModal}
        onClose={() => setShowLanguageModal(false)}
      />
    </header>
  );
};

