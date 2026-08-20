import React, { useState, useRef, useEffect } from 'react';
import {
  Radio,
  X,
  Camera,
  Mic,
  MicOff,
  Sparkles,
  MapPin,
  Tag,
  Shield,
  RefreshCw,
  Video,
} from 'lucide-react';
import { LiveStream, UserProfile } from '../../types';
import { storageService } from '../../services/storageService';
import { useLanguage } from '../../context/LanguageContext';

interface GoLiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  onStreamStarted: (stream: LiveStream) => void;
}

const CATEGORIES = [
  { id: 'travel', name: 'Travel & City Walk', icon: '✈️' },
  { id: 'chat', name: 'Chill Chat & Coffee', icon: '☕' },
  { id: 'qna', name: 'Expat & Dating Q&A', icon: '💬' },
  { id: 'party', name: 'Nightlife & Drinks', icon: '🍸' },
  { id: 'music', name: 'Music & Arts', icon: '🎵' },
  { id: 'dating', name: 'Speed Dating Live', icon: '💖' },
] as const;

export const GoLiveModal: React.FC<GoLiveModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onStreamStarted,
}) => {
  const { t } = useLanguage();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'travel' | 'chat' | 'party' | 'qna' | 'music' | 'dating'>('travel');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([currentUser.city, 'SoloTravel', 'LGBTQ+']);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [beautyFilter, setBeautyFilter] = useState(true);

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Initialize camera preview
  useEffect(() => {
    let active = true;

    async function setupCamera() {
      if (isOpen) {
        try {
          if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            const stream = await navigator.mediaDevices.getUserMedia({
              video: true,
              audio: true,
            });
            if (active) {
              mediaStreamRef.current = stream;
              if (videoRef.current) {
                videoRef.current.srcObject = stream;
              }
            }
          }
        } catch (e) {
          console.log('Camera simulation active for preview');
        }
      }
    }

    setupCamera();

    return () => {
      active = false;
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = tagInput.trim().replace(/^#/, '');
      if (val && !tags.includes(val) && tags.length < 5) {
        setTags([...tags, val]);
        setTagInput('');
      }
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleStartBroadcast = () => {
    const finalTitle = title.trim() || `Live from ${currentUser.city} with ${currentUser.name} ✨`;
    const newStream = storageService.createLiveStream({
      title: finalTitle,
      category,
      tags,
      coverImage: currentUser.photos[0]?.url,
    });

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(t => t.stop());
    }

    onClose();
    onStreamStarted(newStream);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-2xl flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="relative w-full max-w-2xl bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-5 border-b border-[#1F1F1F] flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-full bg-rose-600/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <Radio className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Go Live on BEYOND</h2>
              <p className="text-xs text-[#888]">Broadcast to queer travelers and locals worldwide</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-[#141414] hover:bg-[#222] text-[#888] hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Camera Studio Preview */}
          <div className="relative aspect-video rounded-2xl overflow-hidden bg-[#111] border border-[#222] flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover scale-x-[-1]"
            />
            {!videoRef.current?.srcObject && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#141414] text-center p-4">
                <img
                  src={currentUser.photos[0]?.url}
                  alt={currentUser.name}
                  className="w-20 h-20 rounded-full object-cover mb-2 border-2 border-indigo-500/50"
                />
                <span className="text-xs font-semibold text-white">Live Broadcast Studio</span>
                <span className="text-[10px] text-[#888]">High-definition streaming ready</span>
              </div>
            )}

            {/* Quick overlay preview badges */}
            <div className="absolute top-3 left-3 flex items-center space-x-2">
              <span className="px-2.5 py-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold tracking-wider">
                PREVIEW
              </span>
              <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] text-white font-medium border border-white/10">
                📍 {currentUser.city}
              </span>
            </div>

            <div className="absolute bottom-3 right-3 flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setBeautyFilter(prev => !prev)}
                className={`p-2 rounded-full backdrop-blur-md text-xs transition border ${
                  beautyFilter
                    ? 'bg-indigo-600 text-white border-indigo-400/50'
                    : 'bg-black/60 text-[#AAA] border-white/10'
                }`}
                title="Glow & Clarity Filter"
              >
                <Sparkles className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setIsMicMuted(prev => !prev)}
                className={`p-2 rounded-full backdrop-blur-md text-xs transition border ${
                  isMicMuted
                    ? 'bg-rose-600 text-white border-rose-400/50'
                    : 'bg-black/60 text-white border-white/10'
                }`}
                title="Mute Mic"
              >
                {isMicMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Stream Title */}
          <div>
            <label className="block text-xs font-bold text-[#AAA] uppercase tracking-wider mb-2">
              Broadcast Title
            </label>
            <input
              type="text"
              placeholder={`e.g. Walking through ${currentUser.city} & sharing favorite hidden spots!`}
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-[#0F0F0F] border border-[#222] text-xs text-white placeholder:text-[#555] focus:outline-none focus:border-indigo-500 transition"
              maxLength={80}
            />
          </div>

          {/* Categories */}
          <div>
            <label className="block text-xs font-bold text-[#AAA] uppercase tracking-wider mb-2">
              Select Category
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CATEGORIES.map(cat => {
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`p-2.5 rounded-2xl border text-left flex items-center space-x-2 transition ${
                      isSelected
                        ? 'bg-indigo-600/20 border-indigo-500/80 text-white font-bold'
                        : 'bg-[#0F0F0F] border-[#222] text-[#888] hover:text-white hover:border-[#333]'
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span className="text-xs truncate">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-bold text-[#AAA] uppercase tracking-wider mb-2">
              Tags (Up to 5)
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {tags.map(tag => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full bg-[#181818] border border-[#282828] text-xs text-indigo-300 flex items-center space-x-1.5"
                >
                  <span>#{tag}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-rose-400 text-[#666]"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            {tags.length < 5 && (
              <input
                type="text"
                placeholder="Type tag and press Enter (e.g. Coffee, Architecture)..."
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#0F0F0F] border border-[#222] text-xs text-white placeholder:text-[#555] focus:outline-none focus:border-indigo-500 transition"
              />
            )}
          </div>

          {/* Safety Reminder */}
          <div className="p-3.5 rounded-2xl bg-indigo-950/20 border border-indigo-500/30 flex items-start space-x-3 text-xs text-indigo-300">
            <Shield className="w-4 h-4 flex-shrink-0 text-indigo-400 mt-0.5" />
            <p>
              BEYOND is committed to safe, authentic international connections. Ensure no private financial credentials or non-consensual content are shared during broadcasts.
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-5 border-t border-[#1F1F1F] bg-[#0A0A0A] flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-2xl bg-[#141414] hover:bg-[#202020] text-xs font-semibold text-[#AAA] transition"
          >
            Cancel
          </button>

          <button
            onClick={handleStartBroadcast}
            className="px-7 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white font-bold text-xs shadow-xl shadow-rose-950/40 flex items-center space-x-2 transition"
          >
            <Radio className="w-4 h-4" />
            <span>Start Live Broadcast</span>
          </button>
        </div>
      </div>
    </div>
  );
};
