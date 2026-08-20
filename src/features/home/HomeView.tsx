import React, { useState } from 'react';
import {
  Heart,
  X,
  Sparkles,
  Info,
  Shield,
  Star,
  MapPin,
  Globe,
  Briefcase,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  Flame,
  CheckCircle2,
  Share2,
  Flag,
  UserX,
  SlidersHorizontal,
  ChevronRight as ArrowRightIcon,
} from 'lucide-react';
import { calculateCompatibility } from '../../services/compatibilityEngine';
import { storageService } from '../../services/storageService';
import { Match, UserProfile } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface HomeViewProps {
  currentUser: UserProfile;
  onMatchCreated: (match: Match, partner: UserProfile) => void;
  onNavigateToDiscover: () => void;
  onOpenReportModal: (targetUser: UserProfile) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  currentUser,
  onMatchCreated,
  onNavigateToDiscover,
  onOpenReportModal,
}) => {
  const { t } = useLanguage();
  const allProfiles = storageService.getAllProfiles();
  // Filter out current user and blocked profiles
  const candidateProfiles = allProfiles.filter(p => p.id !== currentUser.id);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [showFullProfile, setShowFullProfile] = useState(false);
  const [showScoreBreakdown, setShowScoreBreakdown] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'nearby' | 'global' | 'verified'>('nearby');

  const filteredCandidates = candidateProfiles.filter(c => {
    if (activeFilter === 'verified') return c.isVerified;
    if (activeFilter === 'nearby') return true;
    return true;
  });

  const currentCandidate = filteredCandidates[currentIndex] || candidateProfiles[currentIndex];

  const handleLike = () => {
    if (!currentCandidate) return;
    const res = storageService.likeUser(currentCandidate.id);
    if (res.isMatch && res.match) {
      onMatchCreated(res.match, currentCandidate);
    }
    advanceNext();
  };

  const handlePass = () => {
    if (!currentCandidate) return;
    storageService.passUser(currentCandidate.id);
    advanceNext();
  };

  const handleBlock = () => {
    if (!currentCandidate) return;
    if (window.confirm(`Block ${currentCandidate.firstName}? You won't see each other anymore.`)) {
      storageService.blockUser(currentCandidate.id);
      advanceNext();
    }
  };

  const advanceNext = () => {
    setShowFullProfile(false);
    setShowScoreBreakdown(false);
    setPhotoIndex(0);
    setCurrentIndex(prev => prev + 1);
  };

  if (!currentCandidate || currentIndex >= (filteredCandidates.length || candidateProfiles.length)) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center min-h-[75vh] max-w-lg mx-auto">
        <div className="w-20 h-20 rounded-full bg-[#111] border border-[#1F1F1F] flex items-center justify-center text-indigo-400 mb-6 shadow-2xl">
          <Globe className="w-8 h-8 animate-pulse" />
        </div>
        <p className="text-[10px] uppercase tracking-[0.3em] text-[#666] mb-2 font-semibold">
          {t('endOfProfilesTitle', 'End of Recommendations')}
        </p>
        <h2 className="text-3xl font-bold text-white tracking-tight mb-3">
          {t('endOfProfilesTitle', "You're all caught up")}
        </h2>
        <p className="text-xs text-[#888] max-w-sm mb-8 leading-relaxed">
          {t('endOfProfilesSubtitle', 'You have viewed all curated recommendations in your current radius. Expand your network with Global Mode.')}
        </p>
        <div className="space-y-3 w-full max-w-xs">
          <button
            onClick={onNavigateToDiscover}
            className="w-full py-3.5 px-6 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs tracking-wider uppercase shadow-xl shadow-indigo-950/40 transition flex items-center justify-center space-x-2"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{t('exploreGlobalMode', 'Explore Global Mode')}</span>
          </button>
          <button
            onClick={() => setCurrentIndex(0)}
            className="w-full py-3 px-6 rounded-full bg-[#111] border border-[#1F1F1F] text-[#888] hover:text-white text-xs transition"
          >
            {t('reviewProfilesAgain', 'Review Curated Profiles Again')}
          </button>
        </div>
      </div>
    );
  }

  // Calculate dynamic compatibility
  const compat = calculateCompatibility(currentUser, currentCandidate);
  const currentPhoto = currentCandidate.photos[photoIndex] || currentCandidate.photos[0];

  return (
    <div className="flex flex-col flex-1 min-h-[calc(100vh-65px)] bg-[#050505] text-[#F5F5F5]">
      {/* Editorial Subheader Filter Bar */}
      <div className="h-16 border-b border-[#1F1F1F] flex items-center justify-between px-6 lg:px-10 shrink-0">
        <div className="flex items-center gap-6 text-sm font-medium">
          <button
            onClick={() => {
              setActiveFilter('nearby');
              setCurrentIndex(0);
            }}
            className={`pb-1 transition ${
              activeFilter === 'nearby'
                ? 'text-white border-b-2 border-white'
                : 'text-[#666] hover:text-[#AAA]'
            }`}
          >
            {t('nearby', 'Nearby')}
          </button>
          <button
            onClick={() => {
              setActiveFilter('global');
              onNavigateToDiscover();
            }}
            className="text-[#666] hover:text-[#AAA] pb-1 transition"
          >
            {t('global', 'Global')}
          </button>
          <button
            onClick={() => {
              setActiveFilter('verified');
              setCurrentIndex(0);
            }}
            className={`pb-1 transition ${
              activeFilter === 'verified'
                ? 'text-white border-b-2 border-white'
                : 'text-[#666] hover:text-[#AAA]'
            }`}
          >
            {t('verified', 'Verified')}
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div
            onClick={() => setShowScoreBreakdown(true)}
            className="hidden sm:flex px-3.5 py-1.5 bg-[#1A1A1A] rounded-full text-xs font-medium border border-[#333] cursor-pointer hover:border-indigo-500 transition text-[#AAA] items-center gap-1.5"
          >
            <SlidersHorizontal className="w-3 h-3 text-indigo-400" />
            <span>{t('aiCalibration', 'AI Calibration')}</span>
          </div>
          <button
            onClick={() => setShowFullProfile(true)}
            className="w-8 h-8 rounded-full bg-[#111] border border-[#333] hover:border-white text-white flex items-center justify-center transition"
            title="Profile Details"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Editorial Canvas */}
      <div className="flex-1 flex flex-col lg:flex-row p-4 sm:p-6 lg:p-10 gap-6 lg:gap-10 overflow-y-auto lg:overflow-hidden max-w-7xl mx-auto w-full">
        {/* LEFT COLUMN: HERO PROFILE CARD */}
        <div className="lg:flex-[1.4] relative rounded-3xl overflow-hidden bg-[#111] border border-[#1F1F1F] group min-h-[460px] sm:min-h-[540px] flex flex-col justify-end shadow-2xl">
          {/* Background Image */}
          <img
            src={currentPhoto?.url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=80'}
            alt={currentCandidate.firstName}
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* Photo Tap Navigation */}
          <div className="absolute inset-0 flex z-10">
            <div
              onClick={() => setPhotoIndex(prev => Math.max(0, prev - 1))}
              className="w-1/2 h-full cursor-pointer"
              title="Previous photo"
            />
            <div
              onClick={() => setPhotoIndex(prev => Math.min(currentCandidate.photos.length - 1, prev + 1))}
              className="w-1/2 h-full cursor-pointer"
              title="Next photo"
            />
          </div>

          {/* Top Progress Line Indicators */}
          <div className="absolute top-4 left-4 right-4 flex space-x-1.5 z-20">
            {currentCandidate.photos.map((_, idx) => (
              <div
                key={idx}
                className={`h-0.5 flex-1 rounded-full transition-all ${
                  idx === photoIndex ? 'bg-white' : 'bg-white/25'
                }`}
              />
            ))}
          </div>

          {/* Editorial Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent pointer-events-none z-10" />

          {/* Profile Card Info Layer */}
          <div className="relative z-20 p-6 sm:p-8 lg:p-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6 pointer-events-none">
            <div className="pointer-events-auto max-w-lg">
              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="px-3 py-1 bg-white text-black text-[10px] font-bold uppercase tracking-wider rounded-full shadow">
                  {compat.score}% Match
                </span>
                <span className="px-3 py-1 bg-indigo-600 text-white text-[10px] font-bold uppercase tracking-wider rounded-full shadow">
                  {currentCandidate.relationshipGoal === 'travel_buddy' ? 'Traveler' : 'Verified Adult'}
                </span>
                {currentCandidate.isOnline && (
                  <span className="px-2.5 py-1 bg-[#1A1A1A]/80 backdrop-blur-md border border-[#333] text-[10px] text-emerald-400 font-semibold rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Online
                  </span>
                )}
              </div>

              {/* Editorial Name & Age */}
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white flex items-baseline gap-2">
                <span>{currentCandidate.firstName}</span>
                <span className="text-2xl sm:text-3xl font-light text-[#AAA]">, {currentCandidate.age}</span>
              </h2>

              <p className="text-xs uppercase tracking-[0.2em] text-[#AAA] mt-1 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-rose-400 inline" />
                <span>{currentCandidate.city}, {currentCandidate.country}</span>
              </p>

              {/* Editorial Bio snippet */}
              <p className="text-xs sm:text-sm text-[#DDD] mt-3 max-w-md italic leading-relaxed line-clamp-3">
                &ldquo;{currentCandidate.bio}&rdquo;
              </p>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 mt-4">
                {currentCandidate.interests.slice(0, 3).map(i => (
                  <span
                    key={i}
                    className="px-2.5 py-0.5 rounded-full bg-[#111]/80 backdrop-blur-md border border-[#333] text-[10px] text-[#CCC] font-medium"
                  >
                    #{i}
                  </span>
                ))}
              </div>
            </div>

            {/* Floating Action Buttons */}
            <div className="flex sm:flex-col items-center justify-end gap-3 pointer-events-auto shrink-0">
              {/* Pass Button */}
              <button
                onClick={handlePass}
                className="w-14 h-14 lg:w-16 lg:h-16 rounded-full bg-[#1A1A1A]/90 backdrop-blur-md border border-[#333] flex items-center justify-center text-white hover:bg-white hover:text-black transition-all hover:scale-105 active:scale-95 shadow-xl"
                title="Pass"
              >
                <X className="w-6 h-6 stroke-[2]" />
              </button>

              {/* Like Button */}
              <button
                onClick={handleLike}
                className="w-14 h-14 lg:w-16 lg:h-16 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-xl shadow-indigo-950/50 hover:bg-indigo-500 hover:scale-105 active:scale-95 transition-all"
                title="Like"
              >
                <Heart className="w-6 h-6 fill-current" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: EDITORIAL COMPATIBILITY & INSIGHTS */}
        <div className="lg:flex-1 flex flex-col gap-6 lg:overflow-y-auto pr-1">
          {/* Compatibility Breakdown */}
          <section className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-[10px] uppercase tracking-[0.3em] text-[#666] font-semibold">
                Compatibility Breakdown
              </h3>
              <span className="text-xs font-bold text-white font-mono">{compat.score}%</span>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-[#AAA]">Relationship Goals</span>
                  <span className="font-medium text-white">{compat.breakdown.relationshipGoal}%</span>
                </div>
                <div className="h-1 w-full bg-[#1A1A1A] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all duration-500"
                    style={{ width: `${compat.breakdown.relationshipGoal}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-[#AAA]">Personality Calibration</span>
                  <span className="font-medium text-white">{compat.breakdown.personality}%</span>
                </div>
                <div className="h-1 w-full bg-[#1A1A1A] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all duration-500"
                    style={{ width: `${compat.breakdown.personality}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-[#AAA]">Lifestyle Habits</span>
                  <span className="font-medium text-white">{compat.breakdown.lifestyle}%</span>
                </div>
                <div className="h-1 w-full bg-[#1A1A1A] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all duration-500"
                    style={{ width: `${compat.breakdown.lifestyle}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-[#AAA]">Shared Passions & Interests</span>
                  <span className="font-medium text-white">{compat.breakdown.interests}%</span>
                </div>
                <div className="h-1 w-full bg-[#1A1A1A] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all duration-500"
                    style={{ width: `${compat.breakdown.interests}%` }}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Why You Match Section */}
          <section className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6">
            <h3 className="text-[10px] uppercase tracking-[0.3em] text-[#666] font-semibold mb-4">
              Why you match
            </h3>
            <div className="space-y-2.5">
              {compat.reasons.map((reason, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3.5 bg-[#050505] border border-[#1A1A1A] rounded-2xl"
                >
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 shrink-0" />
                  <p className="text-xs text-[#CCC] leading-relaxed">
                    {reason}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* AI Conversation Starter Box */}
          <div
            onClick={() => setShowFullProfile(true)}
            className="p-5 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 hover:border-indigo-500/40 flex items-center justify-between cursor-pointer transition group"
          >
            <div className="flex items-center gap-3">
              <span className="text-lg">✨</span>
              <div>
                <p className="text-xs text-indigo-200">
                  Use <span className="font-bold text-white">AI Dating Assistant</span> for personalized icebreakers
                </p>
              </div>
            </div>
            <ArrowRightIcon className="w-4 h-4 text-indigo-400 group-hover:translate-x-1 transition" />
          </div>
        </div>
      </div>

      {/* COMPATIBILITY BREAKDOWN POPUP MODAL */}
      {showScoreBreakdown && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
          <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative text-[#F5F5F5]">
            <button
              onClick={() => setShowScoreBreakdown(false)}
              className="absolute top-5 right-5 p-2 rounded-full bg-[#1A1A1A] text-[#888] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center pb-5 border-b border-[#1F1F1F]">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#666] font-semibold mb-2">AI Algorithmic Calibration</p>
              <h3 className="text-4xl font-black text-white font-mono">
                {compat.score}%
              </h3>
              <p className="text-xs text-[#888] mt-1">
                Multi-factor compatibility with {currentCandidate.firstName}
              </p>
            </div>

            <div className="my-5 space-y-2">
              <div className="text-[10px] uppercase tracking-[0.25em] text-[#666] font-semibold mb-2">Detailed Drivers</div>
              {compat.reasons.map((r, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[#111] border border-[#1F1F1F] text-xs text-[#CCC] flex items-start space-x-2.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                  <span>{r}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => setShowScoreBreakdown(false)}
              className="w-full py-3 rounded-xl bg-[#1A1A1A] hover:bg-[#222] text-xs font-semibold text-white tracking-wider uppercase transition"
            >
              Close Breakdown
            </button>
          </div>
        </div>
      )}

      {/* FULL EXPANDED PROFILE DRAWER */}
      {showFullProfile && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
          <div className="bg-[#0A0A0A] border-t sm:border border-[#1F1F1F] rounded-t-3xl sm:rounded-3xl max-w-lg w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 shadow-2xl relative text-[#F5F5F5]">
            <button
              onClick={() => setShowFullProfile(false)}
              className="sticky top-0 float-right z-20 p-2 rounded-full bg-[#1A1A1A] text-[#888] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#666] font-semibold mb-1">Full Profile</p>
                <div className="flex items-baseline space-x-2">
                  <h2 className="text-3xl sm:text-4xl font-bold text-white">{currentCandidate.firstName}</h2>
                  <span className="text-2xl text-[#888]">, {currentCandidate.age}</span>
                </div>
                <div className="text-xs text-[#888] flex items-center space-x-1.5 mt-1 uppercase tracking-wider">
                  <MapPin className="w-3.5 h-3.5 text-rose-400" />
                  <span>{currentCandidate.city}, {currentCandidate.country}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#111] border border-[#1F1F1F]">
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#666]">Relationship Goal</div>
                <div className="text-sm font-medium text-white capitalize mt-1">
                  {currentCandidate.relationshipGoal.replace(/_/g, ' ')}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#666] mb-2">About</div>
                <p className="text-xs text-[#CCC] leading-relaxed italic bg-[#050505] p-4 rounded-2xl border border-[#1A1A1A]">
                  &ldquo;{currentCandidate.bio}&rdquo;
                </p>
              </div>

              {/* Photo Gallery */}
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#666] mb-2">Photos</div>
                <div className="grid grid-cols-2 gap-2">
                  {currentCandidate.photos.map(p => (
                    <img
                      key={p.id}
                      src={p.url}
                      alt="Candidate photo"
                      className="w-full aspect-[4/5] object-cover rounded-2xl border border-[#1F1F1F]"
                    />
                  ))}
                </div>
              </div>

              {/* Interests */}
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#666] mb-2">Passions & Interests</div>
                <div className="flex flex-wrap gap-2">
                  {currentCandidate.interests.map(i => (
                    <span key={i} className="px-3 py-1 rounded-full bg-[#111] border border-[#1F1F1F] text-xs text-[#CCC]">
                      #{i}
                    </span>
                  ))}
                </div>
              </div>

              {/* Basics */}
              <div className="p-4 rounded-2xl bg-[#111] border border-[#1F1F1F] space-y-2 text-xs text-[#AAA]">
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#666] mb-1">Basics</div>
                {currentCandidate.occupation && (
                  <div className="flex items-center space-x-2">
                    <Briefcase className="w-3.5 h-3.5 text-[#666]" />
                    <span>{currentCandidate.occupation}</span>
                  </div>
                )}
                {currentCandidate.education && (
                  <div className="flex items-center space-x-2">
                    <GraduationCap className="w-3.5 h-3.5 text-[#666]" />
                    <span>{currentCandidate.education}</span>
                  </div>
                )}
                <div className="flex items-center space-x-2">
                  <Globe className="w-3.5 h-3.5 text-[#666]" />
                  <span>Languages: {currentCandidate.languages.join(', ')}</span>
                </div>
              </div>

              {/* Safety Actions */}
              <div className="pt-4 border-t border-[#1F1F1F] flex items-center justify-between">
                <button
                  onClick={() => {
                    setShowFullProfile(false);
                    onOpenReportModal(currentCandidate);
                  }}
                  className="flex items-center space-x-1.5 text-xs text-[#666] hover:text-rose-400 transition"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Report Profile</span>
                </button>

                <button
                  onClick={handleBlock}
                  className="flex items-center space-x-1.5 text-xs text-[#666] hover:text-rose-400 transition"
                >
                  <UserX className="w-3.5 h-3.5" />
                  <span>Block User</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
