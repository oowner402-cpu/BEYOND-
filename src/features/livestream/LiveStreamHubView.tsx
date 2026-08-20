import React, { useState, useEffect } from 'react';
import {
  Radio,
  Sparkles,
  Flame,
  Eye,
  Heart,
  Globe,
  Plus,
  Play,
  Shield,
  MessageCircle,
  MapPin,
  Compass,
} from 'lucide-react';
import { LiveStream, UserProfile } from '../../types';
import { storageService } from '../../services/storageService';
import { LiveRoomModal } from './LiveRoomModal';
import { GoLiveModal } from './GoLiveModal';
import { useLanguage } from '../../context/LanguageContext';

interface LiveStreamHubViewProps {
  currentUser: UserProfile;
  onOpenChatWithPartner?: (partner: UserProfile) => void;
  onViewProfile?: (userId: string) => void;
}

export const LiveStreamHubView: React.FC<LiveStreamHubViewProps> = ({
  currentUser,
  onOpenChatWithPartner,
  onViewProfile,
}) => {
  const { t } = useLanguage();
  const [streams, setStreams] = useState<LiveStream[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeStream, setActiveStream] = useState<LiveStream | null>(null);
  const [showGoLiveModal, setShowGoLiveModal] = useState(false);

  // Subscribe to streams from storage
  useEffect(() => {
    setStreams(storageService.getLiveStreams());
    const unsub = storageService.subscribe(() => {
      setStreams(storageService.getLiveStreams());
    });
    return unsub;
  }, []);

  const categories = [
    { id: 'all', name: 'All Live', icon: '✨' },
    { id: 'travel', name: 'Travel & City Walk', icon: '✈️' },
    { id: 'chat', name: 'Chill & Chat', icon: '☕' },
    { id: 'qna', name: 'Expat & Dating Q&A', icon: '💬' },
    { id: 'party', name: 'Nightlife & Drinks', icon: '🍸' },
    { id: 'music', name: 'Music & Arts', icon: '🎵' },
  ];

  const filteredStreams = streams.filter(s => {
    if (selectedCategory === 'all') return true;
    return s.category === selectedCategory;
  });

  const featuredStream = streams[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#1F1F1F]">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
            </span>
            <p className="text-[10px] uppercase tracking-[0.3em] text-rose-400 font-bold">
              Global Live Broadcasts
            </p>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Worldwide Live Streams
          </h1>
          <p className="text-xs text-[#888] mt-1">
            Tune in to live city tours, cultural discussions, and meet authentic travelers across the globe in real time.
          </p>
        </div>

        {/* Go Live Action Button */}
        <button
          onClick={() => setShowGoLiveModal(true)}
          className="px-6 py-3.5 rounded-full bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white font-bold text-xs shadow-xl shadow-rose-950/40 flex items-center justify-center space-x-2 transition self-start sm:self-auto group"
        >
          <Radio className="w-4 h-4 animate-pulse group-hover:scale-110 transition" />
          <span>Go Live Now</span>
        </button>
      </div>

      {/* Hero Featured Live Spotlight (if available) */}
      {featuredStream && selectedCategory === 'all' && (
        <div className="mb-10 relative rounded-3xl overflow-hidden border border-[#222] bg-[#0A0A0A] shadow-2xl group cursor-pointer"
          onClick={() => setActiveStream(featuredStream)}
        >
          <div className="relative aspect-[21/9] min-h-[260px] max-h-[380px] w-full">
            <img
              src={featuredStream.coverImage}
              alt={featuredStream.title}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-700 brightness-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

            {/* Spotlight Badges */}
            <div className="absolute top-5 left-5 flex items-center space-x-2">
              <span className="px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-extrabold uppercase tracking-wider flex items-center space-x-1.5 shadow-lg">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                <span>Featured Live</span>
              </span>
              <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-xs text-white font-medium border border-white/10 flex items-center space-x-1">
                <Eye className="w-3.5 h-3.5 text-indigo-400" />
                <span>{featuredStream.viewersCount} watching</span>
              </span>
            </div>

            {/* Bottom Content Info */}
            <div className="absolute bottom-5 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <div className="flex items-center space-x-3 mb-2">
                  <img
                    src={featuredStream.streamerAvatar}
                    alt={featuredStream.streamerName}
                    className="w-10 h-10 rounded-full object-cover border-2 border-indigo-500"
                  />
                  <div>
                    <div className="text-sm font-bold text-white flex items-center gap-1.5">
                      <span>{featuredStream.streamerName}</span>
                      {featuredStream.isVerified && (
                        <Shield className="w-3.5 h-3.5 text-indigo-400 fill-indigo-400/20" />
                      )}
                    </div>
                    <span className="text-xs text-[#CCC]">📍 {featuredStream.streamerCity}, {featuredStream.streamerCountry}</span>
                  </div>
                </div>

                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug drop-shadow-md">
                  {featuredStream.title}
                </h2>
              </div>

              <button className="px-6 py-3 rounded-full bg-white text-black font-bold text-xs flex items-center space-x-2 shadow-2xl group-hover:bg-indigo-400 group-hover:text-white transition">
                <Play className="w-4 h-4 fill-current" />
                <span>Watch Stream</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Category Pills Bar */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-4 mb-6 scrollbar-none">
        {categories.map(cat => {
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap transition flex items-center space-x-2 border ${
                isSelected
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-950/40'
                  : 'bg-[#0F0F0F] text-[#888] border-[#1F1F1F] hover:text-white hover:border-[#333]'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>

      {/* Streams Grid */}
      {filteredStreams.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStreams.map(stream => (
            <div
              key={stream.id}
              onClick={() => setActiveStream(stream)}
              className="bg-[#0A0A0A] border border-[#1F1F1F] hover:border-indigo-500/50 rounded-3xl overflow-hidden group cursor-pointer transition shadow-xl flex flex-col"
            >
              {/* Stream Cover Preview */}
              <div className="relative aspect-video w-full overflow-hidden bg-black">
                <img
                  src={stream.coverImage}
                  alt={stream.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500 brightness-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />

                {/* Live Pill */}
                <div className="absolute top-3 left-3 flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold tracking-wider uppercase shadow-md">
                  <Radio className="w-2.5 h-2.5 animate-pulse" />
                  <span>LIVE</span>
                </div>

                {/* Viewer count */}
                <div className="absolute top-3 right-3 flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] text-white font-medium">
                  <Eye className="w-3 h-3 text-indigo-400" />
                  <span>{stream.viewersCount}</span>
                </div>

                {/* City Location */}
                <div className="absolute bottom-3 left-3 flex items-center space-x-1 text-[11px] text-white font-medium drop-shadow-md">
                  <MapPin className="w-3 h-3 text-rose-400" />
                  <span>{stream.streamerCity}</span>
                </div>
              </div>

              {/* Stream Info Footer */}
              <div className="p-4 flex items-start space-x-3 flex-1">
                <img
                  src={stream.streamerAvatar}
                  alt={stream.streamerName}
                  className="w-10 h-10 rounded-full object-cover border border-[#333] flex-shrink-0 mt-0.5"
                />

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-white tracking-tight line-clamp-2 group-hover:text-indigo-400 transition mb-1">
                    {stream.title}
                  </h3>

                  <div className="flex items-center space-x-1.5 text-xs text-[#888]">
                    <span className="font-semibold text-[#AAA] truncate">{stream.streamerName}</span>
                    {stream.isVerified && (
                      <Shield className="w-3 h-3 text-indigo-400 fill-indigo-400/20 flex-shrink-0" />
                    )}
                    <span>•</span>
                    <span className="text-[10px] text-rose-400 flex items-center gap-0.5">
                      <Heart className="w-2.5 h-2.5 fill-rose-500" />
                      {stream.likesCount}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1 mt-2">
                    {stream.tags.slice(0, 3).map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[9px] px-2 py-0.5 rounded-md bg-[#141414] border border-[#242424] text-[#888]"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl">
          <Radio className="w-10 h-10 text-[#444] mx-auto mb-3 animate-pulse" />
          <h3 className="text-base font-bold text-white mb-1">No live broadcasts in this category</h3>
          <p className="text-xs text-[#888] mb-4">Be the first to start a live broadcast and share your journey!</p>
          <button
            onClick={() => setShowGoLiveModal(true)}
            className="px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition"
          >
            Start Broadcasting
          </button>
        </div>
      )}

      {/* LIVE ROOM FULLSCREEN MODAL */}
      {activeStream && (
        <LiveRoomModal
          stream={activeStream}
          currentUser={currentUser}
          onClose={() => setActiveStream(null)}
          onViewProfile={onViewProfile}
        />
      )}

      {/* GO LIVE BROADCAST SETUP MODAL */}
      <GoLiveModal
        isOpen={showGoLiveModal}
        onClose={() => setShowGoLiveModal(false)}
        currentUser={currentUser}
        onStreamStarted={newStream => {
          setActiveStream(newStream);
        }}
      />
    </div>
  );
};
