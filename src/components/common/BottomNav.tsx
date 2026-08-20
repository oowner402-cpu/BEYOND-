import React from 'react';
import { Flame, Compass, Plane, MessageSquare, User, Users, Radio } from 'lucide-react';
import { storageService } from '../../services/storageService';
import { useLanguage } from '../../context/LanguageContext';

interface BottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  const { t } = useLanguage();
  const matches = storageService.getMatches();
  const unreadMatches = matches.reduce((acc, m) => acc + (m.unreadCount || 0), 0);

  const tabs = [
    { id: 'home', label: t('navHome', 'Home'), icon: Flame },
    { id: 'discover', label: t('navDiscover', 'Discover'), icon: Compass },
    { id: 'live', label: t('navLive', 'Live'), icon: Radio },
    { id: 'travel', label: t('navTravel', 'Travel'), icon: Plane },
    { id: 'messages', label: t('navMessages', 'Chat'), icon: MessageSquare, badge: unreadMatches > 0 ? unreadMatches : undefined },
    { id: 'profile', label: t('navProfile', 'Profile'), icon: User },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#050505]/95 backdrop-blur-lg border-t border-[#1F1F1F] px-2 py-2">
      <div className="flex items-center justify-around">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center flex-1 py-1 px-1 transition relative ${
                isActive ? 'text-white' : 'text-[#666] hover:text-[#999]'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-105 stroke-[2.2] text-white' : 'stroke-2'}`} />
                {tab.badge && (
                  <span className="absolute -top-1 -right-2 px-1.5 py-0.2 rounded-full bg-indigo-600 text-[10px] font-bold text-white leading-none">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] mt-1 tracking-wide ${isActive ? 'font-semibold text-white' : 'font-medium'}`}>
                {tab.label}
              </span>
              {isActive && (
                <div className="w-1 h-1 bg-indigo-500 rounded-full mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};


