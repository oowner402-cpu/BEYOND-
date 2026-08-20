import React, { useState, useMemo } from 'react';
import {
  Globe,
  Search,
  Filter,
  SlidersHorizontal,
  MapPin,
  Sparkles,
  Heart,
  CheckCircle2,
  X,
  Compass,
  Check,
  Navigation,
  Radio,
  Locate,
  MessageCircle,
  Flame,
  Zap,
} from 'lucide-react';
import { calculateCompatibility } from '../../services/compatibilityEngine';
import { storageService } from '../../services/storageService';
import { Match, RelationshipGoal, UserProfile } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface DiscoverViewProps {
  currentUser: UserProfile;
  onMatchCreated: (match: Match, partner: UserProfile) => void;
  onViewProfile: (profile: UserProfile) => void;
}

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  currentUser,
  onMatchCreated,
  onViewProfile,
}) => {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [mode, setMode] = useState<'GLOBAL' | 'NEARBY'>('NEARBY');
  const [showFilters, setShowFilters] = useState(false);

  // GPS & Radar Proximity Settings
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(50);
  const [isLocating, setIsLocating] = useState(false);
  const [locationSuccessMsg, setLocationSuccessMsg] = useState<string | null>(null);

  // Filter States
  const [minAge, setMinAge] = useState(18);
  const [maxAge, setMaxAge] = useState(50);
  const [minScore, setMinScore] = useState(50);
  const [goalFilter, setGoalFilter] = useState<string>('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [onlineOnly, setOnlineOnly] = useState(false);

  const POPULAR_DESTINATIONS = [
    { name: 'All', flag: '🌎' },
    { name: 'Ho Chi Minh City', country: 'Vietnam', flag: '🇻🇳' },
    { name: 'Da Nang', country: 'Vietnam', flag: '🇻🇳' },
    { name: 'Bangkok', country: 'Thailand', flag: '🇹🇭' },
    { name: 'Tokyo', country: 'Japan', flag: '🇯🇵' },
    { name: 'Paris', country: 'France', flag: '🇫🇷' },
    { name: 'Berlin', country: 'Germany', flag: '🇩🇪' },
    { name: 'New York', country: 'United States', flag: '🇺🇸' },
    { name: 'Madrid', country: 'Spain', flag: '🇪🇸' },
  ];

  // Request & update GPS location
  const handleAcquireLocation = () => {
    setIsLocating(true);
    setLocationSuccessMsg(null);

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        position => {
          const { latitude, longitude } = position.coords;
          storageService.updateCurrentUserLocation(latitude, longitude, currentUser.city || 'Ho Chi Minh City', 'Vị trí GPS Chính xác');
          setIsLocating(false);
          setLocationSuccessMsg(`Đã cập nhật toạ độ GPS: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
          setTimeout(() => setLocationSuccessMsg(null), 4000);
        },
        _err => {
          // Fallback to high accuracy default for Saigon / HCMC
          const fallbackLat = 10.7769;
          const fallbackLon = 106.7009;
          storageService.updateCurrentUserLocation(fallbackLat, fallbackLon, 'Ho Chi Minh City', 'Quận 1 / Thảo Điền');
          setIsLocating(false);
          setLocationSuccessMsg('Đã thiết lập toạ độ định vị trung tâm Sài Gòn (10.7769, 106.7009)');
          setTimeout(() => setLocationSuccessMsg(null), 4000);
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      setIsLocating(false);
    }
  };

  // Get nearby profiles with distances calculated
  const nearbyList = useMemo(() => {
    return storageService.getNearbyProfiles({
      userLat: currentUser.latitude ?? 10.7769,
      userLon: currentUser.longitude ?? 106.7009,
      maxRadiusKm: mode === 'NEARBY' ? maxDistanceKm : 50000,
      onlineOnly,
    });
  }, [currentUser.latitude, currentUser.longitude, maxDistanceKm, mode, onlineOnly]);

  // Filtered profiles list
  const filteredProfiles = useMemo(() => {
    return nearbyList.filter(p => {
      // Search query (name, city, country, interests)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = p.firstName.toLowerCase().includes(q);
        const matchesCity = p.city.toLowerCase().includes(q);
        const matchesCountry = p.country.toLowerCase().includes(q);
        const matchesInterest = p.interests.some(i => i.toLowerCase().includes(q));
        if (!matchesName && !matchesCity && !matchesCountry && !matchesInterest) return false;
      }

      // City filter
      if (selectedCity !== 'All' && p.city.toLowerCase() !== selectedCity.toLowerCase()) {
        return false;
      }

      // Age range
      if (p.age < minAge || p.age > maxAge) return false;

      // Relationship goal
      if (goalFilter !== 'all' && p.relationshipGoal !== goalFilter) return false;

      // Verification
      if (verifiedOnly && !p.isVerified) return false;

      // Compatibility score threshold
      const compat = calculateCompatibility(currentUser, p);
      if (compat.score < minScore) return false;

      return true;
    });
  }, [
    nearbyList,
    searchQuery,
    selectedCity,
    minAge,
    maxAge,
    goalFilter,
    verifiedOnly,
    minScore,
    currentUser,
  ]);

  const handleLike = (targetUser: UserProfile, e: React.MouseEvent) => {
    e.stopPropagation();
    const res = storageService.likeUser(targetUser.id);
    if (res.isMatch && res.match) {
      onMatchCreated(res.match, targetUser);
    }
  };

  return (
    <div className="max-w-7xl mx-auto w-full p-6 lg:p-10 pb-24 md:pb-12 text-[#F5F5F5]">
      {/* Top Header & Mode Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-[#1F1F1F]">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase tracking-widest">
              <Radio className="w-2.5 h-2.5 mr-1 text-emerald-400 animate-pulse" />
              GPS Live Radar
            </span>
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#666] font-semibold">
              {mode === 'NEARBY' ? 'Tìm bạn bè quanh ta' : 'Khám phá toàn cầu'}
            </p>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            {mode === 'NEARBY' ? 'Bạn Bè Quanh Ta' : 'Worldwide Discover'}
          </h1>
          <p className="text-xs text-[#888] mt-1">
            {mode === 'NEARBY'
              ? `Tìm kiếm và kết nối những người dùng gần vị trí của bạn (${currentUser.city || 'Việt Nam'}) theo khoảng cách thực tế.`
              : 'Khám phá và kết nối với cộng đồng thành viên đã xác minh trên toàn thế giới.'}
          </p>
        </div>

        {/* Global vs Nearby Mode Toggle */}
        <div className="flex items-center space-x-1.5 p-1 bg-[#0A0A0A] border border-[#1F1F1F] rounded-full shrink-0 self-start sm:self-auto shadow-inner">
          <button
            onClick={() => setMode('NEARBY')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-full text-xs font-bold tracking-wide transition ${
              mode === 'NEARBY'
                ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-black shadow-lg shadow-amber-500/20'
                : 'text-[#888] hover:text-white'
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Quanh Ta (GPS)</span>
          </button>
          <button
            onClick={() => setMode('GLOBAL')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-full text-xs font-bold tracking-wide transition ${
              mode === 'GLOBAL'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/40'
                : 'text-[#888] hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Toàn Cầu</span>
          </button>
        </div>
      </div>

      {/* NEARBY GPS RADAR CONTROL BAR */}
      {mode === 'NEARBY' && (
        <div className="mb-6 p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-[#111] via-[#0E0E0E] to-[#14100C] border border-amber-500/30 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="relative flex items-center justify-center w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 shrink-0">
                <Compass className="w-5 h-5 animate-[spin_8s_linear_infinite]" />
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#111]" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-sm font-bold text-white">Bán kính quét định vị: {maxDistanceKm} km</h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono">
                    {filteredProfiles.length} người quanh đây
                  </span>
                </div>
                <p className="text-[11px] text-[#888] mt-0.5">
                  Vị trí hiện tại: <span className="text-white font-medium">{currentUser.approximateLocationName || currentUser.city || 'TP. Hồ Chí Minh'}</span>
                </p>
              </div>
            </div>

            {/* GPS Radius Quick Select + Refresh GPS */}
            <div className="flex items-center flex-wrap gap-2">
              <div className="flex items-center space-x-1 bg-[#1A1A1A] p-1 rounded-xl border border-[#2A2A2A]">
                {[5, 15, 30, 50, 100].map(dist => (
                  <button
                    key={dist}
                    onClick={() => setMaxDistanceKm(dist)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                      maxDistanceKm === dist
                        ? 'bg-amber-400 text-black shadow'
                        : 'text-[#888] hover:text-white'
                    }`}
                  >
                    {dist}km
                  </button>
                ))}
              </div>

              <button
                onClick={handleAcquireLocation}
                disabled={isLocating}
                className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold transition active:scale-95 disabled:opacity-50"
              >
                <Locate className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
                <span>{isLocating ? 'Đang định vị...' : 'Cập nhật vị trí GPS'}</span>
              </button>
            </div>
          </div>

          {locationSuccessMsg && (
            <div className="mt-3 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{locationSuccessMsg}</span>
            </div>
          )}
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="flex items-center space-x-3 mb-5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#666] absolute left-4 top-3.5" />
          <input
            type="text"
            placeholder="Tìm theo tên, sở thích (cafe, gym, travel, design), quận/thành phố..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#0A0A0A] border border-[#1F1F1F] text-xs text-[#F5F5F5] placeholder:text-[#555] focus:outline-none focus:border-amber-500 transition"
          />
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`px-4 py-3 rounded-2xl border transition flex items-center space-x-2 text-xs font-semibold ${
            showFilters
              ? 'bg-amber-500 text-black border-amber-400 font-bold'
              : 'bg-[#0A0A0A] border-[#1F1F1F] text-[#CCC] hover:border-[#333]'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Bộ lọc</span>
        </button>
      </div>

      {/* City Quick Filter Pills */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-4 mb-6 scrollbar-none">
        {POPULAR_DESTINATIONS.map(dest => {
          const isSelected = selectedCity === dest.name;
          return (
            <button
              key={dest.name}
              onClick={() => setSelectedCity(dest.name)}
              className={`flex items-center space-x-2 px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                isSelected
                  ? 'bg-white text-black font-bold shadow'
                  : 'bg-[#0A0A0A] border border-[#1F1F1F] text-[#888] hover:text-white hover:border-[#333]'
              }`}
            >
              <span>{dest.flag}</span>
              <span>{dest.name}</span>
            </button>
          );
        })}
      </div>

      {/* FILTERS PANEL */}
      {showFilters && (
        <div className="p-6 mb-8 rounded-3xl bg-[#0A0A0A] border border-[#1F1F1F] text-[#CCC] animate-in fade-in space-y-5 shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#1F1F1F] pb-3">
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#666]">Bộ lọc khoảng cách & người dùng</span>
            <button
              onClick={() => {
                setMinAge(18);
                setMaxAge(50);
                setMinScore(50);
                setGoalFilter('all');
                setVerifiedOnly(false);
                setOnlineOnly(false);
                setMaxDistanceKm(50);
              }}
              className="text-xs text-[#888] hover:text-white underline"
            >
              Đặt lại
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
            {/* Age Range */}
            <div>
              <label className="block text-[#AAA] font-medium mb-2">
                Độ tuổi: {minAge} - {maxAge} tuổi
              </label>
              <input
                type="range"
                min="18"
                max="60"
                value={maxAge}
                onChange={e => setMaxAge(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>

            {/* Min Compatibility Score */}
            <div>
              <label className="block text-[#AAA] font-medium mb-2">
                Độ tương thích AI: {minScore}% trở lên
              </label>
              <input
                type="range"
                min="50"
                max="95"
                step="5"
                value={minScore}
                onChange={e => setMinScore(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>

            {/* Relationship Goal */}
            <div>
              <label className="block text-[#AAA] font-medium mb-2">Mục đích kết nối</label>
              <select
                value={goalFilter}
                onChange={e => setGoalFilter(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-[#111] border border-[#1F1F1F] text-xs text-white"
              >
                <option value="all">Tất cả mục đích</option>
                <option value="serious">Hẹn hò nghiêm túc</option>
                <option value="open_to_relationship">Mở lòng tìm hiểu</option>
                <option value="casual">Gặp gỡ thoải mái</option>
                <option value="friendship">Tìm bạn bè mới</option>
                <option value="travel_buddy">Bạn đồng hành du lịch</option>
              </select>
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-6 pt-3 border-t border-[#1F1F1F] text-xs">
            <label className="flex items-center space-x-2 cursor-pointer text-[#AAA] hover:text-white">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={e => setVerifiedOnly(e.target.checked)}
                className="rounded accent-amber-500"
              />
              <span>Chỉ hiển thị tài khoản đã xác minh ✓</span>
            </label>

            <label className="flex items-center space-x-2 cursor-pointer text-[#AAA] hover:text-white">
              <input
                type="checkbox"
                checked={onlineOnly}
                onChange={e => setOnlineOnly(e.target.checked)}
                className="rounded accent-amber-500"
              />
              <span>Đang trực tuyến (Online)</span>
            </label>
          </div>
        </div>
      )}

      {/* PROFILES GRID WITH DISTANCE BADGES */}
      {filteredProfiles.length === 0 ? (
        <div className="text-center py-20 bg-[#0A0A0A] rounded-3xl border border-[#1F1F1F] p-8">
          <Navigation className="w-10 h-10 text-amber-500/50 mx-auto mb-3 animate-pulse" />
          <h3 className="text-lg font-bold text-white">Chưa tìm thấy người dùng phù hợp quanh đây</h3>
          <p className="text-xs text-[#888] mt-1 max-w-sm mx-auto">
            Hãy thử mở rộng bán kính quét định vị (ví dụ 50km hoặc 100km) hoặc chuyển sang chế độ Khám Phá Toàn Cầu.
          </p>
          <button
            onClick={() => {
              setMaxDistanceKm(100);
              setGoalFilter('all');
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-amber-500 text-black font-bold text-xs"
          >
            Mở rộng bán kính 100km
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filteredProfiles.map(profile => {
            const compat = calculateCompatibility(currentUser, profile);
            const primaryPhoto = profile.photos.find(p => p.isPrimary) || profile.photos[0];
            const distance = profile.distanceKm;

            return (
              <div
                key={profile.id}
                onClick={() => onViewProfile(profile)}
                className="group relative aspect-[3/4] rounded-3xl overflow-hidden bg-[#111] border border-[#1F1F1F] hover:border-amber-500/60 transition-all duration-300 shadow-xl cursor-pointer hover:-translate-y-1"
              >
                {/* Photo */}
                <img
                  src={primaryPhoto?.url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80'}
                  alt={profile.firstName}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Distance Badge & Match Score Badges */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10 gap-2">
                  <div className="flex flex-col space-y-1">
                    {/* Real Distance Badge */}
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-black/80 backdrop-blur-md border border-amber-500/40 text-amber-300 text-[10px] font-bold shadow-md">
                      <MapPin className="w-2.5 h-2.5 mr-1 text-rose-400" />
                      {distance !== undefined && distance < 1
                        ? `${Math.round(distance * 1000)}m cách bạn`
                        : `${distance?.toFixed(1)} km`}
                    </span>

                    {/* Compatibility Score */}
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-white/90 text-black text-[9px] font-black uppercase tracking-wider shadow">
                      {compat.score}% Match
                    </span>
                  </div>

                  {/* Like Button */}
                  <button
                    onClick={e => handleLike(profile, e)}
                    className="p-2 rounded-full bg-black/70 backdrop-blur-md border border-[#333] hover:border-rose-500 text-white hover:text-rose-400 transition shadow-md hover:scale-110"
                    title="Like"
                  >
                    <Heart className="w-4 h-4" />
                  </button>
                </div>

                {/* Online Status Indicator */}
                {profile.isOnline && (
                  <div className="absolute top-3 right-12 z-10 flex items-center space-x-1 px-1.5 py-0.5 rounded-full bg-black/70 backdrop-blur-sm border border-emerald-500/30">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[9px] text-emerald-300 font-semibold pr-0.5">Online</span>
                  </div>
                )}

                {/* Gradient for text */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent pointer-events-none" />

                {/* Bottom Info */}
                <div className="absolute bottom-0 left-0 right-0 p-4 text-[#F5F5F5] z-10 pointer-events-none">
                  <div className="flex items-baseline space-x-1.5">
                    <h3 className="font-bold text-sm truncate">{profile.firstName}</h3>
                    <span className="text-xs text-[#AAA]">, {profile.age}</span>
                    {profile.isVerified && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 shrink-0 inline" />
                    )}
                  </div>

                  <div className="flex items-center space-x-1 text-[11px] text-[#BBB] mt-0.5 truncate">
                    <MapPin className="w-3 h-3 text-rose-400 shrink-0" />
                    <span className="truncate">
                      {profile.approximateLocationName || `${profile.city}, ${profile.country}`}
                    </span>
                  </div>

                  <p className="text-[10px] text-[#AAA] italic line-clamp-1 mt-1 font-normal">
                    &ldquo;{profile.bio}&rdquo;
                  </p>

                  {/* Interests tags preview */}
                  <div className="flex flex-wrap gap-1 mt-2">
                    {profile.interests.slice(0, 2).map((item, idx) => (
                      <span key={idx} className="px-1.5 py-0.5 rounded bg-white/10 text-[9px] text-[#DDD]">
                        #{item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};


