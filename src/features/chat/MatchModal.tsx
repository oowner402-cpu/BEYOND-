import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Heart, Sparkles, MessageSquare, X, ArrowRight, CheckCircle2 } from 'lucide-react';
import { geminiAiService } from '../../services/geminiAiService';
import { Match, UserProfile } from '../../types';

interface MatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  matchedPartner: UserProfile;
  match: Match;
  onSayHello: (partner: UserProfile, starterText?: string) => void;
}

export const MatchModal: React.FC<MatchModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  matchedPartner,
  match,
  onSayHello,
}) => {
  const [starters, setStarters] = useState<string[]>([]);
  const [selectedStarter, setSelectedStarter] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      // Trigger festive celebration confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#6366f1', '#f43f5e', '#ec4899', '#fbbf24'],
        });
      } catch {}

      // Load icebreaker starters
      geminiAiService.generateConversationStarter(currentUser, matchedPartner).then(res => {
        setStarters(res);
        if (res.length > 0) setSelectedStarter(res[0]);
      });
    }
  }, [isOpen, currentUser, matchedPartner]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative text-slate-100 text-center overflow-hidden">
        {/* Glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-rose-500/20 rounded-full blur-3xl pointer-events-none" />

        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-slate-200"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Top Header */}
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-bold mb-3">
          <Heart className="w-3.5 h-3.5 fill-current" />
          <span>Mutual Connection</span>
        </div>

        <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white mb-1">
          It&apos;s a Match!
        </h2>
        <p className="text-xs text-slate-400 mb-6">
          You and {matchedPartner.firstName} both liked each other.
        </p>

        {/* Side-by-Side Avatars with Compatibility Badge */}
        <div className="relative flex items-center justify-center space-x-4 mb-6">
          <div className="relative">
            <img
              src={currentUser.photos[0]?.url}
              alt={currentUser.firstName}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover ring-4 ring-slate-800 shadow-xl"
            />
            <div className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-full bg-indigo-600 text-[10px] font-bold text-white shadow">
              You
            </div>
          </div>

          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-rose-500 to-indigo-600 flex items-center justify-center text-white shadow-lg z-10 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>

          <div className="relative">
            <img
              src={matchedPartner.photos[0]?.url}
              alt={matchedPartner.firstName}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover ring-4 ring-slate-800 shadow-xl"
            />
            <div className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-full bg-rose-600 text-[10px] font-bold text-white shadow">
              {match.compatibilityScore}%
            </div>
          </div>
        </div>

        {/* Why you match highlight */}
        {match.compatibilityReasons.length > 0 && (
          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-300 mb-6 flex items-start space-x-2 text-left">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>{match.compatibilityReasons[0]}</span>
          </div>
        )}

        {/* Icebreaker suggestions */}
        {starters.length > 0 && (
          <div className="mb-6 text-left">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Suggested Icebreakers
            </div>
            <div className="space-y-1.5">
              {starters.map((starter, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedStarter(starter)}
                  className={`w-full p-2.5 rounded-xl border text-left text-xs transition ${
                    selectedStarter === starter
                      ? 'bg-indigo-600/20 border-indigo-500 text-white font-medium'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  &quot;{starter}&quot;
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="space-y-2.5">
          <button
            onClick={() => {
              onClose();
              onSayHello(matchedPartner, selectedStarter);
            }}
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-rose-500 hover:from-indigo-500 hover:to-rose-400 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 flex items-center justify-center space-x-2 transition"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Say Hello</span>
          </button>

          <button
            onClick={onClose}
            className="w-full py-3 px-6 rounded-2xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200 text-xs font-semibold transition"
          >
            Keep Discovering
          </button>
        </div>
      </div>
    </div>
  );
};
