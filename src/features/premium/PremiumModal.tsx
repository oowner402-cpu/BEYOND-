import React, { useState } from 'react';
import { Crown, Sparkles, Check, X, Shield, ArrowRight, CreditCard, Lock } from 'lucide-react';
import { PLAN_FEATURES, subscriptionService } from '../../services/subscriptionService';
import { UserProfile } from '../../types';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
}

export const PremiumModal: React.FC<PremiumModalProps> = ({
  isOpen,
  onClose,
  currentUser,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<'PLUS' | 'PREMIUM'>('PREMIUM');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCheckout = async () => {
    setIsCheckingOut(true);
    const res = await subscriptionService.processCheckout(selectedPlan, 'stripe');
    setIsCheckingOut(false);
    if (res.success) {
      setSuccessMsg(`Upgraded to BEYOND ${selectedPlan}! All features unlocked.`);
      setTimeout(() => {
        setSuccessMsg(null);
        onClose();
      }, 1800);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative text-slate-100 overflow-hidden">
        {/* Glows */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-slate-200"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500/20 to-rose-500/20 border border-amber-500/30 text-amber-300 text-xs font-black uppercase tracking-wider mb-2">
            <Crown className="w-4 h-4" />
            <span>Elevate Your Global Journey</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">Upgrade to BEYOND</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Unlock unrestricted global exploration, Travel Mode, and AI-powered dating assistance.
          </p>
        </div>

        {successMsg ? (
          <div className="text-center py-12 space-y-3 animate-in zoom-in-95">
            <div className="w-16 h-16 rounded-full bg-emerald-950 border border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto shadow-xl">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>
            <h3 className="text-xl font-black text-white">{successMsg}</h3>
            <p className="text-xs text-slate-400">Enjoy dating without borders ✨</p>
          </div>
        ) : (
          <>
            {/* Plan Tier Selector */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {/* BEYOND PLUS */}
              <div
                onClick={() => setSelectedPlan('PLUS')}
                className={`p-4 rounded-2xl border cursor-pointer transition relative ${
                  selectedPlan === 'PLUS'
                    ? 'bg-indigo-600/15 border-indigo-500 ring-2 ring-indigo-500/50'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="font-bold text-xs text-slate-300">BEYOND PLUS</div>
                <div className="flex items-baseline space-x-1 mt-1">
                  <span className="text-2xl font-black text-white">$9.99</span>
                  <span className="text-[10px] text-slate-500">/month</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1.5 leading-tight">
                  Unlimited likes, Travel Mode, and translation.
                </p>
              </div>

              {/* BEYOND PREMIUM */}
              <div
                onClick={() => setSelectedPlan('PREMIUM')}
                className={`p-4 rounded-2xl border cursor-pointer transition relative ${
                  selectedPlan === 'PREMIUM'
                    ? 'bg-gradient-to-br from-amber-500/15 to-rose-500/15 border-amber-500 ring-2 ring-amber-500/50'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 text-[9px] font-black text-white uppercase tracking-wider">
                  Popular
                </div>
                <div className="font-bold text-xs text-amber-300">BEYOND PREMIUM</div>
                <div className="flex items-baseline space-x-1 mt-1">
                  <span className="text-2xl font-black text-white">$19.99</span>
                  <span className="text-[10px] text-slate-500">/month</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1.5 leading-tight">
                  AI Dating Assistant, Match Calibration & Boost.
                </p>
              </div>
            </div>

            {/* Features Breakdown */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 mb-6 max-h-48 overflow-y-auto space-y-2 text-xs">
              {PLAN_FEATURES.map((feat, idx) => {
                const included = selectedPlan === 'PREMIUM' ? feat.includedInPremium : feat.includedInPlus;
                return (
                  <div key={idx} className="flex items-start space-x-2.5">
                    <div
                      className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        included ? 'bg-emerald-950 text-emerald-400' : 'bg-slate-900 text-slate-600'
                      }`}
                    >
                      {included ? <Check className="w-3 h-3 stroke-[3]" /> : <X className="w-3 h-3" />}
                    </div>
                    <div>
                      <span className={`font-semibold ${included ? 'text-slate-200' : 'text-slate-500 line-through'}`}>
                        {feat.name}
                      </span>
                      <p className="text-[10px] text-slate-500 leading-snug">{feat.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Checkout Button */}
            <button
              onClick={handleCheckout}
              disabled={isCheckingOut}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-amber-500/20 flex items-center justify-center space-x-2 transition disabled:opacity-50"
            >
              {isCheckingOut ? (
                <span>Processing Mock Stripe Payment...</span>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  <span>Subscribe to BEYOND {selectedPlan}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="flex items-center justify-center space-x-2 mt-3 text-[10px] text-slate-500">
              <Lock className="w-3 h-3" />
              <span>Secure 256-bit encrypted simulated checkout. Cancel anytime.</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
