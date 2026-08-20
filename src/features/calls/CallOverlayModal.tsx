import React, { useState, useEffect, useRef } from 'react';
import {
  Phone,
  PhoneOff,
  Video,
  VideoOff,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  RefreshCw,
  Sparkles,
  Maximize2,
  Minimize2,
  Shield,
  Languages,
  MessageSquare,
  Radio,
  Signal,
  Flame,
} from 'lucide-react';
import { CallSession, UserProfile } from '../../types';
import { storageService } from '../../services/storageService';
import { useLanguage } from '../../context/LanguageContext';

interface CallOverlayModalProps {
  callSession: CallSession | null;
  onClose: () => void;
  onOpenChatWithPartner?: (partner: UserProfile) => void;
}

export const CallOverlayModal: React.FC<CallOverlayModalProps> = ({
  callSession,
  onClose,
  onOpenChatWithPartner,
}) => {
  const { t, currentLanguage } = useLanguage();
  const [session, setSession] = useState<CallSession | null>(callSession);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(callSession?.type === 'voice');
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [isFrontCamera, setIsFrontCamera] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);
  const [enableAiTranslation, setEnableAiTranslation] = useState(true);
  const [currentTranscript, setCurrentTranscript] = useState<{
    speaker: string;
    original: string;
    translated: string;
  } | null>(null);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    setSession(callSession);
    if (callSession) {
      setIsVideoOff(callSession.type === 'voice');
    }
  }, [callSession]);

  // Handle call timer and simulated connection
  useEffect(() => {
    if (!session) return;

    // Simulate ringing -> connected after 2.5 seconds if initiating
    let connectTimer: any;
    if (session.status === 'initiating' || session.status === 'ringing') {
      connectTimer = setTimeout(() => {
        const updated = {
          ...session,
          status: 'connected' as const,
          connectedAt: new Date().toISOString(),
        };
        setSession(updated);
        storageService.updateActiveCall(updated);
      }, 2500);
    }

    // Call duration timer
    let interval: any;
    if (session.status === 'connected') {
      interval = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    }

    return () => {
      clearTimeout(connectTimer);
      clearInterval(interval);
    };
  }, [session?.status]);

  // Request actual camera stream for high fidelity video call
  useEffect(() => {
    let active = true;

    async function initCamera() {
      if (session?.type === 'video' && !isVideoOff) {
        try {
          if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            const stream = await navigator.mediaDevices.getUserMedia({
              video: true,
              audio: true,
            });
            if (active) {
              mediaStreamRef.current = stream;
              if (localVideoRef.current) {
                localVideoRef.current.srcObject = stream;
              }
            }
          }
        } catch (err) {
          // Camera permission denied or not available, fallback seamlessly
          console.log('Camera access fallback simulation active.');
        }
      }
    }

    initCamera();

    return () => {
      active = false;
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, [session?.type, isVideoOff]);

  // Simulated live conversational AI real-time translation subtitles
  useEffect(() => {
    if (session?.status !== 'connected' || !enableAiTranslation) return;

    const partner = session.receiver;
    const phrases = [
      {
        original: `Hey! So great to hear your voice directly. Are you free this weekend?`,
        translated: `Chào bạn! Rất vui được nói chuyện trực tiếp. Cuối tuần này bạn rảnh không?`,
      },
      {
        original: `I am looking at travel flights to your city right now!`,
        translated: `Mình đang xem vé máy bay đến thành phố của bạn đây!`,
      },
      {
        original: `The connection is super clear! How is your day going?`,
        translated: `Đường truyền nét và rõ quá! Ngày hôm nay của bạn thế nào?`,
      },
      {
        original: `I love your smile, so much warmer than just photos!`,
        translated: `Nụ cười của bạn nhìn ngoài ấm áp hơn trên ảnh nhiều!`,
      },
    ];

    let phraseIndex = 0;
    const subInterval = setInterval(() => {
      const phrase = phrases[phraseIndex % phrases.length];
      setCurrentTranscript({
        speaker: partner.name,
        original: phrase.original,
        translated: phrase.translated,
      });
      phraseIndex++;
    }, 6000);

    return () => clearInterval(subInterval);
  }, [session?.status, enableAiTranslation, session?.receiver]);

  if (!session) return null;

  const partner = session.receiver;
  const isVideo = session.type === 'video';

  const formatDuration = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`;
  };

  const handleEndCall = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(t => t.stop());
    }
    storageService.endActiveCall();
    onClose();
  };

  const toggleMute = () => {
    setIsMuted(prev => !prev);
    storageService.updateActiveCall({ isMuted: !isMuted });
  };

  const toggleVideo = () => {
    setIsVideoOff(prev => !prev);
    storageService.updateActiveCall({ isVideoOff: !isVideoOff });
  };

  const toggleCameraFlip = () => {
    setIsFrontCamera(prev => !prev);
  };

  // Minimized Floating Widget
  if (isMinimized) {
    return (
      <div className="fixed bottom-20 right-5 z-50 bg-[#111] border border-indigo-500/50 shadow-2xl rounded-2xl p-3 flex items-center space-x-3 backdrop-blur-xl animate-fade-in">
        <div className="relative">
          <img
            src={partner.photos[0]?.url}
            alt={partner.name}
            className="w-12 h-12 rounded-full object-cover border border-[#333]"
          />
          <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-black animate-pulse" />
        </div>
        <div>
          <div className="text-xs font-bold text-white flex items-center gap-1.5">
            <span>{partner.name}</span>
            <span className="text-[10px] text-emerald-400 font-mono">
              {session.status === 'connected' ? formatDuration(duration) : 'Calling...'}
            </span>
          </div>
          <p className="text-[10px] text-[#888] flex items-center gap-1">
            {isVideo ? <Video className="w-3 h-3 text-indigo-400" /> : <Phone className="w-3 h-3 text-indigo-400" />}
            <span>{isVideo ? 'Video Call' : 'Voice Call'}</span>
          </p>
        </div>
        <div className="flex items-center space-x-1 pl-2 border-l border-[#222]">
          <button
            onClick={() => setIsMinimized(false)}
            className="p-2 rounded-xl bg-[#222] hover:bg-[#333] text-white transition"
            title="Expand"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleEndCall}
            className="p-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white transition"
            title="End Call"
          >
            <PhoneOff className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // Full Screen / Modal Calling Experience
  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-2xl flex items-center justify-center p-2 sm:p-4 animate-fade-in">
      <div className="relative w-full max-w-4xl h-[90vh] max-h-[780px] bg-[#0A0A0A] border border-[#222] rounded-3xl overflow-hidden flex flex-col shadow-2xl">
        {/* Top Floating Control Bar */}
        <div className="absolute top-0 left-0 right-0 z-30 p-4 sm:p-6 flex items-center justify-between bg-gradient-to-b from-black/80 via-black/40 to-transparent">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>
                {session.status === 'connected' ? (
                  <span className="font-mono text-emerald-400">{formatDuration(duration)}</span>
                ) : (
                  <span className="text-indigo-300">Connecting securely...</span>
                )}
              </span>
            </div>

            <div className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[11px] text-[#AAA]">
              <Signal className="w-3 h-3 text-emerald-400" />
              <span>HD 1080p Encrypted</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setEnableAiTranslation(prev => !prev)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-medium backdrop-blur-md transition ${
                enableAiTranslation
                  ? 'bg-indigo-600/80 text-white border border-indigo-400/40'
                  : 'bg-black/60 text-[#888] border border-white/10 hover:text-white'
              }`}
              title="AI Live Subtitles & Translation"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
              <span className="hidden sm:inline">AI Live Translation</span>
            </button>

            <button
              onClick={() => setIsMinimized(true)}
              className="p-2 rounded-full bg-black/60 hover:bg-black/80 border border-white/10 text-white transition"
              title="Minimize"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Call Main Body Canvas */}
        <div className="relative flex-1 bg-[#050505] flex items-center justify-center overflow-hidden">
          {isVideo && !isVideoOff ? (
            // VIDEO CALL VIEW
            <div className="relative w-full h-full flex items-center justify-center bg-[#070707]">
              {/* Remote Partner Video Feed (High quality simulated feed with subtle motion) */}
              <div className="relative w-full h-full">
                <img
                  src={partner.photos[0]?.url}
                  alt={partner.name}
                  className="w-full h-full object-cover brightness-90 filter"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />

                {/* Partner Name & Location Tag */}
                <div className="absolute top-20 left-6 z-20">
                  <div className="text-xl sm:text-2xl font-bold text-white tracking-tight drop-shadow-md flex items-center gap-2">
                    <span>{partner.name}, {partner.age}</span>
                    {partner.isVerified && (
                      <Shield className="w-4 h-4 text-indigo-400 fill-indigo-400/20" />
                    )}
                  </div>
                  <p className="text-xs text-[#CCC] drop-shadow-md">
                    📍 {partner.city}, {partner.country}
                  </p>
                </div>
              </div>

              {/* Local User Camera Feed (PIP Window in corner) */}
              <div className="absolute bottom-28 right-6 w-32 sm:w-44 aspect-[3/4] rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl bg-[#111] z-20">
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover ${isFrontCamera ? 'scale-x-[-1]' : ''}`}
                />
                {/* Fallback avatar if local camera is simulated */}
                {!localVideoRef.current?.srcObject && (
                  <div className="w-full h-full bg-[#1A1A1A] flex flex-col items-center justify-center p-2 text-center">
                    <img
                      src={session.caller.photos[0]?.url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'}
                      alt="You"
                      className="w-12 h-12 rounded-full object-cover mb-1 border border-indigo-500/50"
                    />
                    <span className="text-[10px] text-indigo-300 font-medium">You (Camera On)</span>
                  </div>
                )}
                <button
                  onClick={toggleCameraFlip}
                  className="absolute bottom-2 right-2 p-1.5 rounded-full bg-black/70 hover:bg-black text-white text-xs border border-white/10 transition"
                  title="Flip camera"
                >
                  <RefreshCw className="w-3 h-3" />
                </button>
              </div>
            </div>
          ) : (
            // AUDIO / VOICE CALL VIEW (Editorial Audio Sphere Visualizer)
            <div className="relative w-full h-full flex flex-col items-center justify-center p-6 text-center">
              {/* Background ambient lighting */}
              <div className="absolute w-72 h-72 rounded-full bg-indigo-600/15 blur-3xl animate-pulse pointer-events-none" />
              <div className="absolute w-96 h-96 rounded-full bg-rose-600/10 blur-3xl pointer-events-none" />

              {/* Partner Avatar with animated soundwave rings */}
              <div className="relative mb-6">
                {session.status === 'connected' && (
                  <>
                    <div className="absolute -inset-4 rounded-full border border-indigo-500/30 animate-ping opacity-40 pointer-events-none" />
                    <div className="absolute -inset-8 rounded-full border border-indigo-400/20 animate-pulse pointer-events-none" />
                  </>
                )}
                <img
                  src={partner.photos[0]?.url}
                  alt={partner.name}
                  className="w-32 h-32 sm:w-40 sm:h-40 rounded-full object-cover border-4 border-[#1F1F1F] shadow-2xl relative z-10"
                />
              </div>

              <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-1 z-10">
                {partner.name}, {partner.age}
              </h3>
              <p className="text-xs text-[#888] font-medium mb-3 z-10">
                📍 {partner.city}, {partner.country}
              </p>

              {/* Status pill */}
              <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-[#111] border border-[#222] text-xs font-medium z-10">
                {session.status === 'connected' ? (
                  <>
                    <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                    <span className="text-emerald-400">Call Connected • HD Voice</span>
                  </>
                ) : (
                  <>
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                    <span className="text-amber-300">Ringing {partner.name}...</span>
                  </>
                )}
              </div>

              {/* Live Audio Wave Graphic */}
              {session.status === 'connected' && (
                <div className="flex items-center space-x-1.5 mt-8 h-8 z-10">
                  {[40, 75, 100, 60, 90, 45, 80, 100, 70, 40, 85, 60].map((h, i) => (
                    <span
                      key={i}
                      className="w-1 bg-gradient-to-t from-indigo-600 to-rose-400 rounded-full animate-pulse"
                      style={{
                        height: `${h}%`,
                        animationDelay: `${i * 0.1}s`,
                        animationDuration: '1.2s',
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* AI Realtime Subtitle Overlay Bar */}
          {enableAiTranslation && currentTranscript && session.status === 'connected' && (
            <div className="absolute bottom-28 left-6 right-6 sm:left-12 sm:right-12 z-20 pointer-events-none animate-slide-up">
              <div className="max-w-xl mx-auto p-4 rounded-2xl bg-black/80 backdrop-blur-xl border border-indigo-500/30 text-left shadow-2xl space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-indigo-400">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{currentTranscript.speaker} (AI Live Subtitles)</span>
                  </span>
                  <span className="text-[10px] text-[#888] font-normal">Realtime Translation</span>
                </div>
                <p className="text-xs text-[#CCC] italic">
                  &ldquo;{currentTranscript.original}&rdquo;
                </p>
                <p className="text-sm font-semibold text-white">
                  &ldquo;{currentTranscript.translated}&rdquo;
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Call Controls Toolbar */}
        <div className="p-4 sm:p-6 bg-[#0A0A0A] border-t border-[#1F1F1F] flex items-center justify-center space-x-3 sm:space-x-6 z-30">
          {/* Mute Mic */}
          <button
            onClick={toggleMute}
            className={`p-4 rounded-2xl transition flex flex-col items-center justify-center space-y-1 ${
              isMuted
                ? 'bg-rose-600/20 border border-rose-500/50 text-rose-400'
                : 'bg-[#141414] hover:bg-[#202020] border border-[#262626] text-white'
            }`}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            <span className="text-[10px] font-medium">{isMuted ? 'Muted' : 'Mic'}</span>
          </button>

          {/* Toggle Video On/Off */}
          <button
            onClick={toggleVideo}
            className={`p-4 rounded-2xl transition flex flex-col items-center justify-center space-y-1 ${
              isVideoOff
                ? 'bg-[#141414] border border-[#262626] text-[#666]'
                : 'bg-indigo-600/20 border border-indigo-500/50 text-indigo-300'
            }`}
            title={isVideoOff ? 'Turn Video On' : 'Turn Video Off'}
          >
            {isVideoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
            <span className="text-[10px] font-medium">{isVideoOff ? 'Video Off' : 'Video On'}</span>
          </button>

          {/* Speaker Phone */}
          <button
            onClick={() => setIsSpeakerOn(prev => !prev)}
            className={`p-4 rounded-2xl transition flex flex-col items-center justify-center space-y-1 ${
              isSpeakerOn
                ? 'bg-[#141414] hover:bg-[#202020] border border-[#262626] text-white'
                : 'bg-[#141414] border border-[#262626] text-[#666]'
            }`}
            title="Speaker"
          >
            {isSpeakerOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            <span className="text-[10px] font-medium">Speaker</span>
          </button>

          {/* Switch To Chat */}
          {onOpenChatWithPartner && (
            <button
              onClick={() => {
                setIsMinimized(true);
                onOpenChatWithPartner(partner);
              }}
              className="p-4 rounded-2xl bg-[#141414] hover:bg-[#202020] border border-[#262626] text-white transition flex flex-col items-center justify-center space-y-1"
              title="Open Chat"
            >
              <MessageSquare className="w-5 h-5 text-indigo-400" />
              <span className="text-[10px] font-medium">Chat</span>
            </button>
          )}

          {/* End Call Button (Big Red Action) */}
          <button
            onClick={handleEndCall}
            className="p-4 px-6 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold transition flex flex-col items-center justify-center space-y-1 shadow-lg shadow-rose-950/40"
            title="End Call"
          >
            <PhoneOff className="w-5 h-5" />
            <span className="text-[10px] font-medium">End Call</span>
          </button>
        </div>
      </div>
    </div>
  );
};
