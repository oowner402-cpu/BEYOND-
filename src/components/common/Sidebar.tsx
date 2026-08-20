import React from 'react';
import { Shield, Crown, Settings, LogOut } from 'lucide-react';
import { storageService } from '../../services/storageService';
import { authService } from '../../services/authService';
import { UserProfile } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  currentUser: UserProfile | null;
  onOpenSafetyCenter: () => void;
  onOpenPremium: () => void;
  onOpenTestRunner: () => void;
  onOpenAdmin: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  currentUser,
  onOpenSafetyCenter,
  onOpenPremium,
  onOpenAdmin,
}) => {
  const { t } = useLanguage();
  const matches = storageService.getMatches();
  const unreadMatches = matches.reduce((acc, m) => acc + (m.unreadCount || 0), 0);

  const exploreItems = [
    { id: 'home', label: t('navHome', 'Home'), isPro: false },
    { id: 'discover', label: t('navDiscover', 'Discover'), isPro: false },
    { id: 'live', label: t('navLive', 'Live Stream'), isLive: true },
    { id: 'travel', label: t('navTravel', 'Travel'), isPro: true },
  ];

  const socialItems = [
    { id: 'messages', label: t('navMessages', 'Messages'), badge: unreadMatches > 0 ? unreadMatches : undefined },
    { id: 'community', label: t('navHubs', 'Stories & Hubs') },
    { id: 'profile', label: t('navProfile', 'Profile') },
  ];

  return (
    <aside className="hidden md:flex flex-col w-[260px] border-r border-[#1F1F1F] bg-[#050505] p-6 shrink-0 min-h-[calc(100vh-65px)]">
      {/* Brand micro-header in sidebar */}
      <div className="mb-8">
        <h2 className="text-xl font-bold tracking-tighter text-white">BEYOND</h2>
        <p className="text-[9px] uppercase tracking-[0.25em] text-[#666] mt-0.5">{t('tagline', 'Dating without borders')}</p>
      </div>

      {/* Grouped Editorial Navigation */}
      <nav className="flex-1 space-y-8">
        {/* Explore Group */}
        <div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-[#555] font-semibold mb-3">
            {t('navExplore', 'Explore')}
          </p>
          <ul className="space-y-2">
            {exploreItems.map(item => {
              const isActive = activeTab === item.id;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => onTabChange(item.id)}
                    className={`w-full flex items-center justify-between py-2 px-3 rounded-xl text-left transition-all text-sm ${
                      isActive
                        ? 'text-white font-semibold bg-[#111] border border-[#1F1F1F]'
                        : 'text-[#888] hover:text-white hover:bg-[#0A0A0A]'
                    }`}
                  >
                    <span className="flex items-center">
                      <span
                        className={`w-1.5 h-1.5 rounded-full mr-2.5 transition-all ${
                          isActive ? 'bg-indigo-500 ring-2 ring-indigo-500/30' : 'bg-transparent'
                        }`}
                      />
                      {item.label}
                    </span>
                    {item.isPro && (
                      <span className="text-[9px] font-bold tracking-wider bg-[#1A1A1A] px-1.5 py-0.5 rounded text-indigo-400 border border-[#2A2A2A]">
                        PRO
                      </span>
                    )}
                    {item.isLive && (
                      <span className="text-[9px] font-extrabold tracking-wider bg-rose-600/20 text-rose-400 px-1.5 py-0.5 rounded border border-rose-500/30 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                        LIVE
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Social Group */}
        <div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-[#555] font-semibold mb-3">
            {t('navSocial', 'Social & Connections')}
          </p>
          <ul className="space-y-2">
            {socialItems.map(item => {
              const isActive = activeTab === item.id;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => onTabChange(item.id)}
                    className={`w-full flex items-center justify-between py-2 px-3 rounded-xl text-left transition-all text-sm ${
                      isActive
                        ? 'text-white font-semibold bg-[#111] border border-[#1F1F1F]'
                        : 'text-[#888] hover:text-white hover:bg-[#0A0A0A]'
                    }`}
                  >
                    <span className="flex items-center">
                      <span
                        className={`w-1.5 h-1.5 rounded-full mr-2.5 transition-all ${
                          isActive ? 'bg-indigo-500 ring-2 ring-indigo-500/30' : 'bg-transparent'
                        }`}
                      />
                      {item.label}
                    </span>
                    {item.badge && (
                      <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-[10px] font-bold text-white shadow-sm">
                        {item.badge}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Safety & Premium Tools */}
        <div className="pt-4 border-t border-[#1A1A1A] space-y-1.5">
          <button
            onClick={onOpenSafetyCenter}
            className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium text-emerald-400 bg-emerald-950/20 border border-emerald-900/30 hover:bg-emerald-900/30 transition"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>{t('navSafety', 'Safety Center')}</span>
          </button>

          <button
            onClick={onOpenPremium}
            className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium text-amber-300 bg-amber-950/20 border border-amber-900/30 hover:bg-amber-900/30 transition"
          >
            <Crown className="w-3.5 h-3.5" />
            <span>{t('navUpgrade', 'BEYOND Premium')}</span>
          </button>

          {(currentUser?.role === 'owner' || currentUser?.role === 'admin' || currentUser?.id === 'user_owen_supreme_owner') && (
            <button
              onClick={onOpenAdmin}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-amber-300 bg-amber-950/30 border border-amber-500/40 hover:bg-amber-900/40 transition shadow-md shadow-amber-950/30"
            >
              <div className="flex items-center space-x-2">
                <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
                <span>{currentUser?.role === 'owner' ? '👑 Admin Tối Cao' : t('navAdmin', 'Admin Console')}</span>
              </div>
              <span className="text-[9px] bg-amber-400/30 px-1.5 py-0.5 rounded text-amber-200 uppercase font-extrabold">
                OWNER
              </span>
            </button>
          )}
        </div>
      </nav>

      {/* User Card at bottom */}
      <div className="mt-auto pt-6 border-t border-[#1F1F1F]">
        <div
          onClick={() => onTabChange('profile')}
          className="flex items-center justify-between p-2 rounded-2xl bg-[#0A0A0A] border border-[#1A1A1A] hover:border-[#333] cursor-pointer transition"
        >
          <div className="flex items-center space-x-2.5">
            <img
              src={currentUser?.photos[0]?.url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
              alt={currentUser?.firstName}
              className="w-9 h-9 rounded-full object-cover ring-1 ring-[#333]"
            />
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">{currentUser?.firstName || 'User'}</p>
              <p className="text-[10px] text-[#666] truncate">{currentUser?.city}, {currentUser?.country}</p>
            </div>
          </div>

          <button
            onClick={e => {
              e.stopPropagation();
              authService.logout();
            }}
            className="p-1.5 text-[#555] hover:text-rose-400 transition"
            title={t('logout', 'Log Out')}
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};

