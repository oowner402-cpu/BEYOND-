import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Heart,
  Send,
  Sparkles,
  Gift,
  Share2,
  Users,
  Shield,
  Radio,
  Volume2,
  VolumeX,
  MessageCircle,
  Flame,
  Award,
  Crown,
  Plane,
  Eye,
  Camera,
  Mic,
  MicOff,
} from 'lucide-react';
import { LiveComment, LiveStream, UserProfile, VirtualGift } from '../../types';
import { storageService } from '../../services/storageService';
import { SEED_VIRTUAL_GIFTS } from '../../data/seedData';
import { useLanguage } from '../../context/LanguageContext';

interface LiveRoomModalProps {
  stream: LiveStream;
  currentUser: UserProfile;
  onClose: () => void;
  onViewProfile?: (userId: string) => void;
}

interface FloatingHeart {
  id: number;
  x: number;
  emoji: string;
}

export const LiveRoomModal: React.FC<LiveRoomModalProps> = ({
  stream,
  currentUser,
  onClose,
  onViewProfile,
}) => {
  const { t } = useLanguage();
  const [currentStream, setCurrentStream] = useState<LiveStream>(stream);
  const [inputComment, setInputComment] = useState('');
  const [showGiftPicker, setShowGiftPicker] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [floatingHearts, setFloatingHearts] = useState<FloatingHeart[]>([]);
  const [activeGiftCelebration, setActiveGiftCelebration] = useState<VirtualGift | null>(null);
  const [viewerCount, setViewerCount] = useState(stream.viewersCount);
  const [likesCount, setLikesCount] = useState(stream.likesCount);
  const [isFollowing, setIsFollowing] = useState(false);

  const commentsEndRef = useRef<HTMLDivElement>(null);
  const isHost = currentStream.streamerId === currentUser.id || currentStream.isHost;

  // Auto scroll chat to bottom
  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentStream.comments]);

  // Periodic random interactive simulated comments for vibrant atmosphere
  useEffect(() => {
    const simulatedComments = [
      'Amazing view! Which hotel or rooftop is this?',
      'Love the energy! Sending positive vibes from London 🇬🇧✨',
      'The lighting is gorgeous! 🌟',
      'Are you going to the weekend pride parade?',
      'Safe travels! Following you now 💖',
      'Tokyo nightlife is unmatched 🇯🇵',
      'Cheers from Bangkok! 🥂',
    ];

    const interval = setInterval(() => {
      // Randomly add a simulated comment
      const randomText = simulatedComments[Math.floor(Math.random() * simulatedComments.length)];
      const randomUser = storageService.getAllProfiles()[Math.floor(Math.random() * storageService.getAllProfiles().length)];
      
      if (randomUser && randomUser.id !== currentUser.id) {
        const newC: LiveComment = {
          id: 'sc_' + Date.now(),
          userId: randomUser.id,
          userName: randomUser.firstName,
          userAvatar: randomUser.photos[0]?.url || '',
          content: randomText,
          createdAt: 'Just now',
        };
        setCurrentStream(prev => ({
          ...prev,
          comments: [...prev.comments, newC],
        }));
      }

      // Slightly fluctuate viewer count
      setViewerCount(prev => Math.max(12, prev + (Math.random() > 0.4 ? 1 : -1)));
    }, 8000);

    return () => clearInterval(interval);
  }, [currentUser.id]);

  const handleSendComment = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputComment.trim()) return;

    storageService.addLiveComment(currentStream.id, inputComment.trim());
    
    const newComment: LiveComment = {
      id: 'c_' + Date.now(),
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.photos[0]?.url || '',
      content: inputComment.trim(),
      createdAt: 'Just now',
    };

    setCurrentStream(prev => ({
      ...prev,
      comments: [...prev.comments, newComment],
    }));

    setInputComment('');
  };

  const handleSendGift = (gift: VirtualGift) => {
    storageService.addLiveComment(currentStream.id, `Sent ${gift.name} ${gift.icon}`, {
      icon: gift.icon,
      name: gift.name,
    });

    const newGiftComment: LiveComment = {
      id: 'cg_' + Date.now(),
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.photos[0]?.url || '',
      content: `Sent a gift! ${gift.icon} ${gift.name}`,
      isGift: true,
      giftIcon: gift.icon,
      giftName: gift.name,
      createdAt: 'Just now',
    };

    setCurrentStream(prev => ({
      ...prev,
      comments: [...prev.comments, newGiftComment],
      likesCount: prev.likesCount + 50,
    }));

    setActiveGiftCelebration(gift);
    setShowGiftPicker(false);

    // Floating heart celebration
    for (let i = 0; i < 5; i++) {
      triggerHeart(gift.icon);
    }

    setTimeout(() => {
      setActiveGiftCelebration(null);
    }, 3500);
  };

  const triggerHeart = (emoji: string = '💖') => {
    storageService.likeLiveStream(currentStream.id);
    setLikesCount(prev => prev + 1);

    const heart: FloatingHeart = {
      id: Date.now() + Math.random(),
      x: Math.floor(Math.random() * 80) + 10,
      emoji,
    };
    setFloatingHearts(prev => [...prev.slice(-15), heart]);

    setTimeout(() => {
      setFloatingHearts(prev => prev.filter(h => h.id !== heart.id));
    }, 2000);
  };

  const handleEndStream = () => {
    if (isHost) {
      storageService.endLiveStream(currentStream.id);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-3xl flex items-center justify-center p-0 sm:p-4 animate-fade-in">
      <div className="relative w-full max-w-5xl h-full sm:h-[92vh] max-h-[860px] bg-[#0A0A0A] sm:border border-[#1F1F1F] sm:rounded-3xl overflow-hidden flex flex-col md:flex-row shadow-2xl">
        {/* LEFT / MAIN VIDEO FEED STREAM CANVAS */}
        <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden">
          {/* Stream Video / Ambient Broadcast Feed */}
          <div className="relative w-full h-full">
            <img
              src={currentStream.coverImage}
              alt={currentStream.title}
              className="w-full h-full object-cover brightness-95"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/60 pointer-events-none" />

            {/* Floating Live Reaction Hearts */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {floatingHearts.map(heart => (
                <div
                  key={heart.id}
                  className="absolute bottom-20 text-3xl animate-float-heart select-none"
                  style={{
                    left: `${heart.x}%`,
                    animation: 'floatUp 2s cubic-bezier(0.2, 0.8, 0.2, 1) forwards',
                  }}
                >
                  {heart.emoji}
                </div>
              ))}
            </div>

            {/* Gift Celebration Screen Overlay */}
            {activeGiftCelebration && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm pointer-events-none z-30 animate-scale-up">
                <div className="text-7xl mb-2 animate-bounce">
                  {activeGiftCelebration.icon}
                </div>
                <div className="px-6 py-2 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 text-white font-bold text-base shadow-2xl border border-amber-300/40">
                  {currentUser.name} gifted {activeGiftCelebration.name}!
                </div>
              </div>
            )}

            {/* Top Stream Header Overlay */}
            <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between">
              {/* Streamer Profile Pill */}
              <div className="flex items-center space-x-2.5 p-1.5 pr-4 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white">
                <img
                  src={currentStream.streamerAvatar}
                  alt={currentStream.streamerName}
                  className="w-10 h-10 rounded-full object-cover border border-white/20"
                />
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1">
                    <span>{currentStream.streamerName}</span>
                    {currentStream.isVerified && (
                      <Shield className="w-3 h-3 text-indigo-400 fill-indigo-400/20" />
                    )}
                  </div>
                  <p className="text-[10px] text-[#AAA] flex items-center gap-1">
                    <span>📍 {currentStream.streamerCity}</span>
                  </p>
                </div>

                {!isHost && (
                  <button
                    onClick={() => setIsFollowing(prev => !prev)}
                    className={`ml-2 px-3 py-1 rounded-full text-[11px] font-bold transition ${
                      isFollowing
                        ? 'bg-[#222] text-[#AAA] border border-[#333]'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-950/40'
                    }`}
                  >
                    {isFollowing ? 'Following' : '+ Follow'}
                  </button>
                )}
              </div>

              {/* Viewers & Live Indicator */}
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-rose-600 text-white text-[11px] font-extrabold uppercase tracking-wider shadow-lg shadow-rose-950/40">
                  <Radio className="w-3 h-3 animate-pulse" />
                  <span>LIVE</span>
                </div>

                <div className="flex items-center space-x-1 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white text-xs font-medium">
                  <Eye className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{viewerCount}</span>
                </div>

                <button
                  onClick={handleEndStream}
                  className="p-2 rounded-full bg-black/60 hover:bg-black/80 border border-white/10 text-white transition"
                  title="Close Live"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Bottom Stream Title & Tag Bar */}
            <div className="absolute bottom-4 left-4 right-4 z-20">
              <div className="max-w-md">
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {currentStream.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] text-indigo-300 font-medium"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight drop-shadow-lg line-clamp-2">
                  {currentStream.title}
                </h3>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE / INTERACTIVE LIVE CHAT & GIFTS PANEL */}
        <div className="w-full md:w-80 lg:w-96 bg-[#0A0A0A] border-t md:border-t-0 md:border-l border-[#1F1F1F] flex flex-col h-72 md:h-full z-20">
          {/* Chat Header */}
          <div className="p-3.5 border-b border-[#1F1F1F] flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <MessageCircle className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-bold text-white">Live Community Chat</span>
            </div>
            <div className="flex items-center space-x-1.5 text-xs text-rose-400 font-bold">
              <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
              <span>{likesCount.toLocaleString()}</span>
            </div>
          </div>

          {/* Chat Messages Scrolling Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 font-sans text-xs">
            {currentStream.comments.map(c => {
              const isMine = c.userId === currentUser.id;
              return (
                <div
                  key={c.id}
                  className={`flex items-start space-x-2.5 ${
                    c.isGift
                      ? 'p-2 rounded-2xl bg-gradient-to-r from-amber-500/10 to-rose-500/10 border border-amber-500/20'
                      : ''
                  }`}
                >
                  {c.userAvatar ? (
                    <img
                      src={c.userAvatar}
                      alt={c.userName}
                      className="w-7 h-7 rounded-full object-cover flex-shrink-0 border border-[#333]"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
                      B
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline space-x-1.5">
                      <span className={`font-bold truncate ${isMine ? 'text-indigo-400' : 'text-white'}`}>
                        {c.userName}
                      </span>
                      {c.isGift && (
                        <span className="text-[10px] text-amber-400 font-semibold uppercase tracking-wider">
                          Gifted {c.giftIcon}
                        </span>
                      )}
                    </div>
                    <p className={`text-xs mt-0.5 leading-snug break-words ${c.isGift ? 'text-amber-200 font-medium' : 'text-[#CCC]'}`}>
                      {c.content}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={commentsEndRef} />
          </div>

          {/* Virtual Gift Picker Drawer */}
          {showGiftPicker && (
            <div className="p-3 bg-[#111] border-t border-[#222] animate-slide-up">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Gift className="w-3.5 h-3.5 text-amber-400" />
                  <span>Send Virtual Gift</span>
                </span>
                <button
                  onClick={() => setShowGiftPicker(false)}
                  className="text-xs text-[#888] hover:text-white"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {SEED_VIRTUAL_GIFTS.map(gift => (
                  <button
                    key={gift.id}
                    onClick={() => handleSendGift(gift)}
                    className="p-2.5 rounded-2xl bg-[#181818] hover:bg-[#222] border border-[#282828] hover:border-amber-500/50 flex flex-col items-center justify-center transition group text-center"
                  >
                    <span className="text-2xl mb-1 group-hover:scale-110 transition">{gift.icon}</span>
                    <span className="text-[10px] font-bold text-white truncate w-full">{gift.name}</span>
                    <span className="text-[9px] text-amber-400 font-medium">{gift.coinCost} coins</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Chat Input Bar & Gift Trigger */}
          <div className="p-3 border-t border-[#1F1F1F] bg-[#0A0A0A] flex items-center space-x-2">
            <form onSubmit={handleSendComment} className="flex-1 relative">
              <input
                type="text"
                placeholder="Say something to the live room..."
                value={inputComment}
                onChange={e => setInputComment(e.target.value)}
                className="w-full pl-3 pr-9 py-2.5 rounded-full bg-[#141414] border border-[#222] text-xs text-white placeholder:text-[#666] focus:outline-none focus:border-indigo-500 transition"
              />
              <button
                type="submit"
                disabled={!inputComment.trim()}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-indigo-400 hover:text-indigo-300 disabled:text-[#444] transition"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Gift Button */}
            <button
              onClick={() => setShowGiftPicker(prev => !prev)}
              className="p-2.5 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-white shadow-lg shadow-amber-950/30 transition flex-shrink-0"
              title="Send Gift"
            >
              <Gift className="w-4 h-4" />
            </button>

            {/* Quick Like / Heart Button */}
            <button
              onClick={() => triggerHeart('💖')}
              className="p-2.5 rounded-full bg-[#181818] hover:bg-[#222] border border-[#282828] text-rose-400 hover:text-rose-300 transition flex-shrink-0 active:scale-90"
              title="Send Heart"
            >
              <Heart className="w-4 h-4 fill-rose-500" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
