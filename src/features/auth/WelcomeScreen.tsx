import React, { useState } from 'react';
import { Globe, Shield, Sparkles, Heart, Compass, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { LanguageSelectorModal } from '../../components/common/LanguageSelectorModal';

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onLogin: () => void;
  onDirectDemoLogin: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onGetStarted,
  onLogin,
  onDirectDemoLogin,
}) => {
  const { currentLanguageOption, t } = useLanguage();
  const [showLanguageModal, setShowLanguageModal] = useState(false);

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] flex flex-col justify-between p-6 relative overflow-hidden">
      {/* Subtle Background Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[300px] h-[300px] bg-rose-600/10 rounded-full blur-2xl pointer-events-none" />

      {/* Top Header */}
      <div className="flex items-center justify-between z-10 max-w-md mx-auto w-full pt-4">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-serif italic text-base shadow-lg shadow-indigo-950/40">
            B
          </div>
          <span className="text-xl font-bold tracking-tighter text-white">BEYOND</span>
        </div>

        <div className="flex items-center space-x-2">
          {/* Language Button */}
          <button
            onClick={() => setShowLanguageModal(true)}
            className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#111] border border-[#1F1F1F] hover:border-indigo-500/50 text-xs text-[#CCC] hover:text-white transition"
          >
            <span>{currentLanguageOption.flag}</span>
            <span className="font-bold text-[10px] uppercase text-indigo-300">{currentLanguageOption.code}</span>
          </button>

          <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#111] border border-[#1F1F1F] text-xs text-[#888] font-medium">
            <Shield className="w-3.5 h-3.5 text-indigo-400" />
            <span>{t('globalBadge', '18+ Global')}</span>
          </div>
        </div>
      </div>

      {/* Hero Visual & Copy */}
      <div className="max-w-md mx-auto w-full my-auto text-center z-10 py-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Global Dating & Travel Network</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight text-white mb-4">
          Dating without <br />
          <span className="bg-gradient-to-r from-indigo-400 via-rose-300 to-amber-300 bg-clip-text text-transparent">
            borders.
          </span>
        </h1>

        <p className="text-sm sm:text-base text-[#888] font-normal leading-relaxed max-w-sm mx-auto mb-8">
          Meet authentic members who understand you. Deep AI compatibility matching, travel companion discovery, and real-time translation worldwide.
        </p>

        {/* Feature Highlights */}
        <div className="grid grid-cols-3 gap-3 mb-8 text-left">
          <div className="p-3.5 rounded-2xl bg-[#0A0A0A] border border-[#1F1F1F]">
            <Globe className="w-5 h-5 text-indigo-400 mb-2" />
            <div className="text-xs font-bold text-white">{t('global', 'Global')}</div>
            <p className="text-[10px] text-[#666] mt-0.5">Explore cities anywhere</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#0A0A0A] border border-[#1F1F1F]">
            <Compass className="w-5 h-5 text-rose-400 mb-2" />
            <div className="text-xs font-bold text-white">{t('navTravel', 'Travel')}</div>
            <p className="text-[10px] text-[#666] mt-0.5">Meet locals & travelers</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#0A0A0A] border border-[#1F1F1F]">
            <Heart className="w-5 h-5 text-amber-400 mb-2" />
            <div className="text-xs font-bold text-white">AI Match</div>
            <p className="text-[10px] text-[#666] mt-0.5">8-factor calibration</p>
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="max-w-md mx-auto w-full z-10 space-y-3 pb-4">
        <button
          onClick={onGetStarted}
          className="w-full py-3.5 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-xl shadow-indigo-950/40 flex items-center justify-center space-x-2 transition"
        >
          <span>Get Started</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          onClick={onLogin}
          className="w-full py-3.5 px-6 rounded-2xl bg-[#0A0A0A] border border-[#1F1F1F] hover:border-[#333] text-[#CCC] font-semibold text-sm transition"
        >
          I already have an account
        </button>

        <div className="text-center pt-2">
          <button
            onClick={onDirectDemoLogin}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-medium underline underline-offset-4"
          >
            Or explore immediately with pre-loaded demo account
          </button>
        </div>

        <p className="text-[11px] text-[#666] text-center pt-2 leading-snug">
          {t('adultDisclaimer', 'Exclusive 18+ global LGBTQ+ network. Real humans, authentic journeys.')}
        </p>
      </div>

      <LanguageSelectorModal
        isOpen={showLanguageModal}
        onClose={() => setShowLanguageModal(false)}
      />
    </div>
  );
};

