import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Sparkles,
  Languages,
  Smile,
  Image as ImageIcon,
  Shield,
  Clock,
  CheckCircle2,
  ChevronLeft,
  X,
  MessageSquare,
  Bot,
  Flame,
  HelpCircle,
  Flag,
  UserX,
  Volume2,
  Phone,
  Video,
  Users,
  Plus,
  Crown,
  Globe,
  Compass,
} from 'lucide-react';
import { geminiAiService, MessageTone, SUPPORTED_LANGUAGES } from '../../services/geminiAiService';
import { storageService } from '../../services/storageService';
import { subscriptionService } from '../../services/subscriptionService';
import { GroupChat, GroupChatMessage, Match, Message, UserProfile } from '../../types';

interface MessagesViewProps {
  currentUser: UserProfile;
  activePartner?: UserProfile | null;
  onOpenSafeDate: (partner: UserProfile) => void;
  onOpenReportModal: (partner: UserProfile) => void;
  onOpenPremium: () => void;
  onStartVoiceCall?: (partner: UserProfile) => void;
  onStartVideoCall?: (partner: UserProfile) => void;
}

export const MessagesView: React.FC<MessagesViewProps> = ({
  currentUser,
  activePartner: initialActivePartner,
  onOpenSafeDate,
  onOpenReportModal,
  onOpenPremium,
  onStartVoiceCall,
  onStartVideoCall,
}) => {
  const [chatType, setChatType] = useState<'direct' | 'group'>('direct');

  // Direct 1-on-1 Chat States
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [selectedPartner, setSelectedPartner] = useState<UserProfile | null>(initialActivePartner || null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Group Chat States
  const [groupChats, setGroupChats] = useState<GroupChat[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<GroupChat | null>(null);
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDescription, setNewGroupDescription] = useState('');
  const [newGroupAvatar, setNewGroupAvatar] = useState('https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=300&q=80');
  const [newGroupCity, setNewGroupCity] = useState(currentUser.city || 'TP. Hồ Chí Minh');
  const [newGroupCategory, setNewGroupCategory] = useState('travel');

  // Translation states
  const [activeTranslationLang, setActiveTranslationLang] = useState<string>('en');
  const [showLangSelector, setShowLangSelector] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);

  // AI Assistant states
  const [showAiDock, setShowAiDock] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [selectedTone, setSelectedTone] = useState<MessageTone>('friendly');
  const [slangExplanation, setSlangExplanation] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const matches = storageService.getMatches();
  const allProfiles = storageService.getAllProfiles();

  // Load group chats
  const refreshGroups = () => {
    const groups = storageService.getGroupChats();
    setGroupChats(groups);
    if (!selectedGroup && groups.length > 0) {
      setSelectedGroup(groups[0]);
    } else if (selectedGroup) {
      const current = groups.find(g => g.id === selectedGroup.id);
      if (current) setSelectedGroup(current);
    }
  };

  useEffect(() => {
    refreshGroups();
  }, []);

  // Load initial match or partner
  useEffect(() => {
    if (initialActivePartner) {
      let match = matches.find(
        m => (m.userAId === initialActivePartner.id && m.userBId === currentUser.id) ||
             (m.userBId === initialActivePartner.id && m.userAId === currentUser.id)
      );
      if (!match) {
        // Auto create match so direct chatting and calling works immediately
        match = storageService.createMatch(currentUser.id, initialActivePartner.id, 96, [
          'Tương thích cao về lối sống & sở thích',
          'Cùng phong cách kết nối'
        ]);
      }
      setSelectedMatch(match);
      setSelectedPartner(initialActivePartner);
      setChatType('direct');
    } else if (matches.length > 0 && !selectedMatch && chatType === 'direct') {
      const firstMatch = matches[0];
      const partnerId = firstMatch.userAId === currentUser.id ? firstMatch.userBId : firstMatch.userAId;
      const partner = allProfiles.find(p => p.id === partnerId);
      if (partner) {
        setSelectedMatch(firstMatch);
        setSelectedPartner(partner);
      }
    }
  }, [matches, initialActivePartner, currentUser, allProfiles, selectedMatch, chatType]);

  // Load messages for selected match
  useEffect(() => {
    if (selectedMatch && chatType === 'direct') {
      setMessages(storageService.getMessagesForMatch(selectedMatch.id));
    }
  }, [selectedMatch, chatType]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedGroup?.messages]);

  const handleSelectConversation = (match: Match) => {
    setChatType('direct');
    setSelectedMatch(match);
    const partnerId = match.userAId === currentUser.id ? match.userBId : match.userAId;
    const partner = allProfiles.find(p => p.id === partnerId);
    setSelectedPartner(partner || null);
    setSlangExplanation(null);
  };

  const handleSelectGroup = (group: GroupChat) => {
    setChatType('group');
    setSelectedGroup(group);
    setSelectedPartner(null);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    if (chatType === 'direct') {
      if (!selectedMatch || !selectedPartner) return;
      const textToSend = inputText.trim();
      setInputText('');

      const newMsg = storageService.sendMessage({
        matchId: selectedMatch.id,
        content: textToSend,
        receiverId: selectedPartner.id,
      });

      setMessages(prev => [...prev, newMsg]);

      // Simulate partner typing response after short delay
      setTimeout(() => {
        setIsTyping(true);
        setTimeout(async () => {
          setIsTyping(false);
          const replyText = getPartnerAutoReply(selectedPartner, textToSend);
          const partnerMsg = storageService.sendMessage({
            matchId: selectedMatch.id,
            content: replyText,
            receiverId: currentUser.id,
          });
          setMessages(prev => [...prev, partnerMsg]);
        }, 1500);
      }, 1000);
    } else {
      // Send group message
      if (!selectedGroup) return;
      const textToSend = inputText.trim();
      setInputText('');

      const updatedGroup = storageService.sendGroupMessage(selectedGroup.id, textToSend);
      if (updatedGroup) {
        setSelectedGroup(updatedGroup);
        refreshGroups();

        // Simulate a friendly group reply
        setTimeout(() => {
          const fakeMembers = allProfiles.filter(p => p.id !== currentUser.id);
          const randomMember = fakeMembers[Math.floor(Math.random() * fakeMembers.length)];
          if (randomMember) {
            const replies = [
              `Chào bạn! Rất vui được trò chuyện cùng mọi người trong nhóm 🌟`,
              `Cuối tuần này nhóm mình tụ tập cafe ở Thảo Điền không mọi người ơi? ☕`,
              `Ý kiến tuyệt vời đấy! Thả tim cho bạn ❤️`,
              `Chuẩn luôn! Mình cũng đang lên kế hoạch du lịch hè này ✨`,
            ];
            const groupReply = replies[Math.floor(Math.random() * replies.length)];
            const groupMsg: GroupChatMessage = {
              id: `gmsg_${Date.now()}`,
              groupId: selectedGroup.id,
              senderId: randomMember.id,
              senderName: randomMember.firstName,
              senderAvatar: randomMember.photos[0]?.url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
              content: groupReply,
              createdAt: new Date().toISOString(),
            };
            const currentGroups = storageService.getGroupChats();
            const grp = currentGroups.find(g => g.id === selectedGroup.id);
            if (grp) {
              grp.messages.push(groupMsg);
              grp.lastMessage = `${randomMember.firstName}: ${groupReply}`;
              grp.lastMessageAt = 'Vừa xong';
              localStorage.setItem('soulmate_group_chats', JSON.stringify(currentGroups));
              refreshGroups();
            }
          }
        }, 2000);
      }
    }
  };

  const handleCreateGroupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;

    const newGroup = storageService.createGroupChat({
      name: newGroupName.trim(),
      description: newGroupDescription.trim() || 'Nhóm trò chuyện kết nối bạn bè và cùng nhau khám phá.',
      avatarUrl: newGroupAvatar.trim(),
      city: newGroupCity.trim(),
      category: newGroupCategory,
      initialMemberIds: [currentUser.id],
    });

    refreshGroups();
    setSelectedGroup(newGroup);
    setChatType('group');
    setShowCreateGroupModal(false);
    setNewGroupName('');
    setNewGroupDescription('');
  };

  const getPartnerAutoReply = (partner: UserProfile, lastUserMsg: string): string => {
    const lower = lastUserMsg.toLowerCase();
    if (partner.city === 'Tokyo') {
      return `That sounds wonderful! If you're ever near Shibuya or Meguro, I know an incredible minimalist coffee bar we should visit ☕`;
    }
    if (partner.city === 'Da Nang' || partner.city === 'TP. Hồ Chí Minh') {
      return `Chào bạn! Exactly—the atmosphere here is unbeatable. Let's definitely grab coffee when you're free 🌊`;
    }
    if (partner.city === 'Bangkok') {
      return `Yes! I would love that. Bangkok has so many hidden rooftop spots and delicious dessert ateliers to show you 🍰✨`;
    }
    return `Tuyệt vời quá! Mình cũng rất mong có cơ hội trò chuyện nhiều hơn với bạn.`;
  };

  // AI: Generate smart replies
  const handleRequestAiReplies = async (tone: MessageTone = 'friendly') => {
    setSelectedTone(tone);
    setIsLoadingAi(true);
    const lastMsg = messages[messages.length - 1]?.content || 'Hello!';
    const convHistory = messages.slice(-4).map(m => ({
      sender: m.senderId === currentUser.id ? currentUser.firstName : selectedPartner?.firstName || 'Partner',
      text: m.content,
    }));

    const suggestions = await geminiAiService.suggestReplies({
      partnerName: selectedPartner?.firstName || 'Partner',
      lastMessage: lastMsg,
      conversationHistory: convHistory,
      tone,
    });

    setAiSuggestions(suggestions);
    setIsLoadingAi(false);
  };

  // AI: Adjust Tone of currently typed input
  const handleAdjustTone = async (tone: MessageTone) => {
    if (!inputText.trim()) {
      handleRequestAiReplies(tone);
      return;
    }
    setIsLoadingAi(true);
    const adjusted = await geminiAiService.adjustTone(inputText, tone);
    setInputText(adjusted);
    setIsLoadingAi(false);
  };

  // AI: Real-time Translate incoming messages
  const handleTranslateAll = async (targetLangCode: string) => {
    const targetLang = SUPPORTED_LANGUAGES.find(l => l.code === targetLangCode);
    if (!targetLang) return;

    setActiveTranslationLang(targetLangCode);
    setShowLangSelector(false);
    setIsTranslating(true);

    const updated = await Promise.all(
      messages.map(async m => {
        if (m.translatedContent && m.translatedContent[targetLangCode]) return m;
        const translated = await geminiAiService.translateText(m.content, targetLang.name);
        return {
          ...m,
          translatedContent: {
            ...m.translatedContent,
            [targetLangCode]: translated,
          },
        };
      })
    );

    setMessages(updated);
    setIsTranslating(false);
  };

  // Explain slang in message
  const handleExplainSlang = async (text: string) => {
    if (!selectedPartner) return;
    const explanation = await geminiAiService.explainSlang(text, selectedPartner.city);
    setSlangExplanation(explanation);
  };

  return (
    <div className="max-w-6xl mx-auto w-full h-[calc(100vh-130px)] md:h-[calc(100vh-80px)] flex bg-[#0A0A0A] border-x border-[#1F1F1F] overflow-hidden">
      {/* LEFT COLUMN: MATCHES & GROUPS CONVERSATION LIST */}
      <div
        className={`w-full md:w-80 border-r border-[#1F1F1F] flex flex-col bg-[#0E0E0E] shrink-0 ${
          (selectedPartner && chatType === 'direct') || (selectedGroup && chatType === 'group') ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* Toggle Switch: Direct 1-on-1 vs Group Chat */}
        <div className="p-3 border-b border-[#1F1F1F]">
          <div className="flex p-1 bg-black border border-[#222] rounded-2xl">
            <button
              onClick={() => setChatType('direct')}
              className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
                chatType === 'direct'
                  ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-black shadow'
                  : 'text-[#888] hover:text-white'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Trò Chuyện 1-1 ({matches.length})</span>
            </button>
            <button
              onClick={() => setChatType('group')}
              className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
                chatType === 'group'
                  ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-black shadow'
                  : 'text-[#888] hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Nhóm ({groupChats.length})</span>
            </button>
          </div>
        </div>

        {/* 1-on-1 Carousel (if direct) */}
        {chatType === 'direct' ? (
          <>
            <div className="p-3.5 border-b border-[#1F1F1F]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#888] mb-2 flex items-center space-x-1">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>Ghép đôi tương thích ({matches.length})</span>
              </div>

              <div className="flex space-x-3 overflow-x-auto pb-1 scrollbar-none">
                {matches.map(m => {
                  const partnerId = m.userAId === currentUser.id ? m.userBId : m.userAId;
                  const partner = allProfiles.find(p => p.id === partnerId);
                  if (!partner) return null;
                  const isSelected = selectedMatch?.id === m.id && chatType === 'direct';

                  return (
                    <button
                      key={m.id}
                      onClick={() => handleSelectConversation(m)}
                      className="flex flex-col items-center shrink-0 group focus:outline-none"
                    >
                      <div className={`relative p-0.5 rounded-2xl transition ${
                        isSelected ? 'ring-2 ring-amber-400 bg-amber-400/20' : 'ring-1 ring-[#222]'
                      }`}>
                        <img
                          src={partner.photos[0]?.url}
                          alt={partner.firstName}
                          className="w-12 h-12 rounded-xl object-cover"
                        />
                        {partner.isOnline && (
                          <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full ring-2 ring-black" />
                        )}
                      </div>
                      <span className="text-[10px] text-slate-300 font-semibold mt-1 truncate max-w-[54px]">
                        {partner.firstName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Direct Conversations List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#888] px-2 py-1">
                Tin nhắn riêng
              </div>

              {matches.length === 0 ? (
                <div className="text-center py-8 px-4 text-xs text-[#666]">
                  Chưa có tin nhắn nào. Vuốt phải tại trang Tìm Kiếm hoặc Quanh Ta để kết nối bạn bè!
                </div>
              ) : (
                matches.map(m => {
                  const partnerId = m.userAId === currentUser.id ? m.userBId : m.userAId;
                  const partner = allProfiles.find(p => p.id === partnerId);
                  if (!partner) return null;
                  const isSelected = selectedMatch?.id === m.id && chatType === 'direct';

                  return (
                    <div
                      key={m.id}
                      className={`w-full flex items-center justify-between p-2 rounded-2xl transition group ${
                        isSelected ? 'bg-amber-400/10 border border-amber-500/30' : 'hover:bg-[#161616]'
                      }`}
                    >
                      <button
                        onClick={() => handleSelectConversation(m)}
                        className="flex items-center space-x-3 text-left flex-1 min-w-0"
                      >
                        <div className="relative shrink-0">
                          <img
                            src={partner.photos[0]?.url}
                            alt={partner.firstName}
                            className="w-11 h-11 rounded-xl object-cover"
                          />
                          {partner.isOnline && (
                            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-black" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs text-white truncate">{partner.firstName}</span>
                            <span className="text-[10px] text-[#666]">{m.lastMessageAt || '1d'}</span>
                          </div>
                          <p className="text-[11px] text-[#888] truncate mt-0.5">
                            {m.lastMessage || 'Đã ghép đôi! Nhấn để chat ✨'}
                          </p>
                        </div>
                      </button>

                      {/* Quick Call Action Shortcuts in Sidebar */}
                      <div className="flex items-center space-x-1 pl-1 shrink-0 opacity-80 group-hover:opacity-100">
                        {onStartVoiceCall && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectConversation(m);
                              onStartVoiceCall(partner);
                            }}
                            className="p-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-500 text-emerald-400 hover:text-black border border-emerald-500/30 transition shadow-sm"
                            title={`Gọi điện thoại cho ${partner.firstName}`}
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {onStartVideoCall && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectConversation(m);
                              onStartVideoCall(partner);
                            }}
                            className="p-1.5 rounded-lg bg-amber-950/60 hover:bg-gradient-to-r hover:from-amber-500 hover:to-rose-500 text-amber-400 hover:text-black border border-amber-500/30 transition shadow-sm"
                            title={`Gọi Video HD cho ${partner.firstName}`}
                          >
                            <Video className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        ) : (
          /* Group Chats List */
          <div className="flex-1 flex flex-col p-2 space-y-2 overflow-y-auto">
            <div className="flex items-center justify-between px-2 pt-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#888] flex items-center space-x-1">
                <Users className="w-3.5 h-3.5 text-amber-400" />
                <span>Nhóm Trò Chuyện</span>
              </div>
              <button
                onClick={() => setShowCreateGroupModal(true)}
                className="px-2.5 py-1 rounded-xl bg-amber-400 text-black text-[10px] font-bold flex items-center space-x-1 hover:scale-105 transition"
              >
                <Plus className="w-3 h-3" />
                <span>Tạo Nhóm Mới</span>
              </button>
            </div>

            <div className="space-y-1 mt-1">
              {groupChats.map(grp => {
                const isSelected = selectedGroup?.id === grp.id && chatType === 'group';

                return (
                  <button
                    key={grp.id}
                    onClick={() => handleSelectGroup(grp)}
                    className={`w-full flex items-center space-x-3 p-2.5 rounded-2xl text-left transition ${
                      isSelected ? 'bg-amber-400/15 border border-amber-500/40' : 'hover:bg-[#161616]'
                    }`}
                  >
                    <img
                      src={grp.avatarUrl}
                      alt={grp.name}
                      className="w-11 h-11 rounded-xl object-cover ring-1 ring-[#333] shrink-0"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-white truncate">{grp.name}</span>
                        <span className="text-[10px] text-amber-400 font-semibold">{grp.memberIds.length} thành viên</span>
                      </div>
                      <p className="text-[11px] text-[#888] truncate mt-0.5">
                        {grp.lastMessage || grp.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* RIGHT COLUMN: ACTIVE CHAT ROOM (1-on-1 or Group) */}
      <div className={`flex-1 flex flex-col bg-[#0A0A0A] ${(!selectedPartner && chatType === 'direct') && (!selectedGroup && chatType === 'group') ? 'hidden md:flex' : 'flex'}`}>
        {chatType === 'direct' && selectedPartner && selectedMatch ? (
          /* 1-on-1 Chat Room */
          <>
            {/* Chat Room Header */}
            <div className="p-3.5 border-b border-[#1F1F1F] bg-[#0E0E0E] flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => {
                    setSelectedPartner(null);
                    setSelectedMatch(null);
                  }}
                  className="md:hidden p-1.5 rounded-full bg-[#1A1A1A] text-[#888] hover:text-white"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <img
                  src={selectedPartner.photos[0]?.url}
                  alt={selectedPartner.firstName}
                  className="w-10 h-10 rounded-xl object-cover ring-1 ring-[#333]"
                />

                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-bold text-sm text-white">{selectedPartner.firstName}</span>
                    {selectedPartner.isVerified && (
                      <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/80 px-1.5 py-0.5 rounded-full">✓ Xác thực</span>
                    )}
                    <span className="text-[10px] text-amber-400 font-bold bg-amber-950/80 px-1.5 py-0.5 rounded-full">
                      {selectedMatch.compatibilityScore}% Tương thích
                    </span>
                  </div>
                  <div className="text-[10px] text-[#888] flex items-center space-x-1.5 mt-0.5">
                    <span>{selectedPartner.city}, {selectedPartner.country}</span>
                    <span>•</span>
                    <span className="text-emerald-400">Đang trực tuyến</span>
                  </div>
                </div>
              </div>

              {/* Chat Actions: Phone Call, Video Call, Translate, Safe Date */}
              <div className="flex items-center space-x-1.5 sm:space-x-2">
                {/* Voice Call Button - Prominent */}
                {onStartVoiceCall && (
                  <button
                    onClick={() => onStartVoiceCall(selectedPartner)}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 hover:border-emerald-400 transition font-bold text-xs shadow-md shadow-emerald-500/10 active:scale-95"
                    title="Bắt đầu gọi thoại Audio bảo mật"
                  >
                    <Phone className="w-4 h-4 text-emerald-400 animate-pulse" />
                    <span className="hidden sm:inline">Gọi Thoại</span>
                  </button>
                )}

                {/* Video Call Button - Prominent */}
                {onStartVideoCall && (
                  <button
                    onClick={() => onStartVideoCall(selectedPartner)}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/25 to-rose-500/25 hover:from-amber-500/35 hover:to-rose-500/35 text-amber-300 border border-amber-500/40 hover:border-amber-400 transition font-bold text-xs shadow-md shadow-amber-500/10 active:scale-95"
                    title="Bắt đầu gọi Video HD sắc nét"
                  >
                    <Video className="w-4 h-4 text-amber-400" />
                    <span className="hidden sm:inline">Gọi Video</span>
                  </button>
                )}

                {/* Realtime Translation Toggle */}
                <div className="relative">
                  <button
                    onClick={() => setShowLangSelector(!showLangSelector)}
                    className="flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-[#141414] border border-[#252525] hover:border-amber-500 text-slate-300 text-xs font-semibold transition"
                    title="Dịch thuật thời gian thực"
                  >
                    <Languages className="w-3.5 h-3.5 text-amber-400" />
                    <span className="uppercase text-[10px]">{activeTranslationLang}</span>
                  </button>

                  {showLangSelector && (
                    <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-[#121212] border border-[#252525] shadow-2xl p-2 z-50 animate-in fade-in">
                      <div className="text-[10px] font-bold text-[#888] px-2 py-1 uppercase tracking-wider">
                        Dịch tin nhắn sang
                      </div>
                      <div className="max-h-48 overflow-y-auto space-y-1">
                        {SUPPORTED_LANGUAGES.map(l => (
                          <button
                            key={l.code}
                            onClick={() => handleTranslateAll(l.code)}
                            className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg text-left text-xs text-slate-200 hover:bg-amber-400/20 hover:text-amber-300"
                          >
                            <span>{l.flag}</span>
                            <span className="truncate">{l.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Safe Date Quick Button */}
                <button
                  onClick={() => onOpenSafeDate(selectedPartner)}
                  className="flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-emerald-950/40 border border-emerald-800/50 hover:bg-emerald-900/40 text-emerald-300 text-xs font-semibold transition"
                  title="Kế hoạch hẹn hò an toàn"
                >
                  <Shield className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hidden sm:inline">Safe Date</span>
                </button>

                {/* Report button */}
                <button
                  onClick={() => onOpenReportModal(selectedPartner)}
                  className="p-2 rounded-xl bg-[#141414] text-[#888] hover:text-rose-400 transition"
                  title="Báo cáo hoặc Chặn"
                >
                  <Flag className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Slang Cultural Explainer Banner */}
            {slangExplanation && (
              <div className="p-3 bg-amber-950/40 border-b border-amber-800/50 flex items-start justify-between text-xs text-amber-200 animate-in fade-in">
                <div className="flex items-start space-x-2">
                  <HelpCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white">Gợi ý văn hóa ({selectedPartner.city}): </strong>
                    {slangExplanation}
                  </div>
                </div>
                <button onClick={() => setSlangExplanation(null)} className="text-amber-400 hover:text-white ml-2">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
              <div className="text-center py-4 border-b border-[#1F1F1F] mb-2">
                <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#111] border border-[#222] text-[11px] text-[#888] font-medium">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>Ghép đôi vào ngày {selectedMatch.matchedAt.split('T')[0]}</span>
                </div>
              </div>

              {messages.map(msg => {
                const isMe = msg.senderId === currentUser.id;
                const translated = msg.translatedContent && msg.translatedContent[activeTranslationLang];

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} space-y-1 animate-in fade-in`}
                  >
                    <div
                      className={`max-w-xs sm:max-w-md p-3.5 rounded-2xl text-xs leading-relaxed ${
                        isMe
                          ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-black font-semibold rounded-br-none shadow-md'
                          : 'bg-[#141414] border border-[#252525] text-white rounded-bl-none'
                      }`}
                    >
                      <p>{msg.content}</p>
                      {translated && (
                        <div className="mt-2 pt-2 border-t border-white/20 text-[11px] opacity-90 italic flex items-start space-x-1">
                          <Languages className="w-3 h-3 shrink-0 mt-0.5" />
                          <span>{translated}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 px-1 text-[10px] text-[#666]">
                      <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      {!isMe && (
                        <button
                          onClick={() => handleExplainSlang(msg.content)}
                          className="text-amber-400 hover:text-amber-300 font-medium"
                        >
                          Giải nghĩa ngữ cảnh 💬
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {isTyping && (
                <div className="flex items-center space-x-2 text-xs text-amber-400 p-2">
                  <div className="flex space-x-1">
                    <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                  <span>{selectedPartner.firstName} đang nhập tin nhắn...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* AI CONVERSATION ASSISTANT DOCK */}
            {showAiDock && (
              <div className="p-3 bg-[#111] border-t border-[#222] space-y-2.5 animate-in slide-in-from-bottom-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1.5 text-xs font-bold text-amber-300">
                    <Bot className="w-4 h-4 text-amber-400" />
                    <span>Gemini AI Trợ Lý Hẹn Hò & Gợi Ý Thả Thính</span>
                  </div>

                  <div className="flex items-center space-x-1">
                    {(['friendly', 'flirty', 'funny', 'cute', 'serious'] as MessageTone[]).map(tone => (
                      <button
                        key={tone}
                        onClick={() => handleAdjustTone(tone)}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold capitalize transition ${
                          selectedTone === tone
                            ? 'bg-amber-400 text-black font-bold'
                            : 'bg-[#181818] text-[#888] hover:text-white'
                        }`}
                      >
                        {tone === 'friendly' ? 'Thân thiện' : tone === 'flirty' ? 'Thả thính' : tone === 'funny' ? 'Hài hước' : tone === 'cute' ? 'Đáng yêu' : 'Nghiêm túc'}
                      </button>
                    ))}
                    <button onClick={() => setShowAiDock(false)} className="text-[#888] hover:text-white p-1">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Suggestions List */}
                {isLoadingAi ? (
                  <div className="text-center py-2 text-xs text-amber-400 flex items-center justify-center space-x-2">
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>Đang khởi tạo gợi ý thông minh với Gemini AI...</span>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {aiSuggestions.length === 0 ? (
                      <div className="text-center py-2">
                        <button
                          onClick={() => handleRequestAiReplies('friendly')}
                          className="px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 text-amber-300 text-xs font-bold transition border border-amber-500/30"
                        >
                          Tạo gợi ý tin nhắn tự động ✨
                        </button>
                      </div>
                    ) : (
                      aiSuggestions.map((sug, idx) => (
                        <div
                          key={idx}
                          onClick={() => setInputText(sug)}
                          className="p-2 rounded-xl bg-[#080808] border border-[#222] hover:border-amber-500/50 text-xs text-slate-200 cursor-pointer transition flex items-center justify-between group"
                        >
                          <span className="truncate pr-2">{sug}</span>
                          <span className="text-[10px] text-amber-400 shrink-0 font-bold group-hover:underline">Dùng ngay →</span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Quick Action Bar under chat (Call Shortcuts & Tools) */}
            <div className="px-3 py-2 bg-[#0C0C0C] border-t border-[#1F1F1F] flex items-center space-x-2 overflow-x-auto scrollbar-none">
              {onStartVoiceCall && (
                <button
                  type="button"
                  onClick={() => onStartVoiceCall(selectedPartner)}
                  className="flex items-center space-x-1 px-2.5 py-1 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-500/30 text-emerald-400 text-[11px] font-semibold shrink-0 transition active:scale-95"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Gọi Thoại</span>
                </button>
              )}
              {onStartVideoCall && (
                <button
                  type="button"
                  onClick={() => onStartVideoCall(selectedPartner)}
                  className="flex items-center space-x-1 px-2.5 py-1 rounded-xl bg-amber-950/60 hover:bg-amber-900/80 border border-amber-500/30 text-amber-400 text-[11px] font-semibold shrink-0 transition active:scale-95"
                >
                  <Video className="w-3.5 h-3.5 text-amber-400" />
                  <span>Gọi Video HD</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setShowAiDock(!showAiDock);
                  if (!showAiDock) handleRequestAiReplies('friendly');
                }}
                className={`flex items-center space-x-1 px-2.5 py-1 rounded-xl border text-[11px] font-semibold shrink-0 transition ${
                  showAiDock
                    ? 'bg-amber-400 text-black border-amber-400'
                    : 'bg-[#181818] border-[#2A2A2A] text-amber-400 hover:border-amber-500/40'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Thả Thính</span>
              </button>
              <button
                type="button"
                onClick={() => setShowLangSelector(!showLangSelector)}
                className="flex items-center space-x-1 px-2.5 py-1 rounded-xl bg-[#181818] border border-[#2A2A2A] text-slate-300 text-[11px] font-semibold shrink-0 hover:border-amber-500/40"
              >
                <Languages className="w-3.5 h-3.5 text-amber-400" />
                <span>Dịch Chat ({activeTranslationLang.toUpperCase()})</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenSafeDate(selectedPartner)}
                className="flex items-center space-x-1 px-2.5 py-1 rounded-xl bg-emerald-950/40 border border-emerald-800/40 text-emerald-300 text-[11px] font-semibold shrink-0 hover:border-emerald-500"
              >
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                <span>Hẹn Hò An Toàn</span>
              </button>
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-[#1F1F1F] bg-[#0E0E0E] flex items-center space-x-2">
              <input
                type="text"
                placeholder={`Nhập tin nhắn gửi tới ${selectedPartner.firstName}...`}
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-2xl bg-[#050505] border border-[#252525] text-xs text-white focus:outline-none focus:border-amber-500"
              />

              <button
                type="submit"
                disabled={!inputText.trim()}
                className="p-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 text-black font-black disabled:opacity-40 shadow-md transition active:scale-95"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        ) : chatType === 'group' && selectedGroup ? (
          /* Group Chat Room */
          <>
            {/* Group Header with Group Call Buttons */}
            <div className="p-3.5 border-b border-[#1F1F1F] bg-[#0E0E0E] flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setSelectedGroup(null)}
                  className="md:hidden p-1.5 rounded-full bg-[#1A1A1A] text-[#888] hover:text-white"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <img
                  src={selectedGroup.avatarUrl}
                  alt={selectedGroup.name}
                  className="w-10 h-10 rounded-xl object-cover ring-1 ring-amber-500/40"
                />

                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-sm text-white">{selectedGroup.name}</span>
                    <span className="text-[10px] text-amber-300 font-bold bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-500/30">
                      👥 {selectedGroup.memberIds.length} thành viên
                    </span>
                  </div>
                  <div className="text-[10px] text-[#888] flex items-center space-x-1.5 mt-0.5">
                    <span>{selectedGroup.city}</span>
                    <span>•</span>
                    <span className="text-slate-400">{selectedGroup.description}</span>
                  </div>
                </div>
              </div>

              {/* Group Call Actions */}
              <div className="flex items-center space-x-1.5 sm:space-x-2">
                {onStartVoiceCall && (
                  <button
                    onClick={() => {
                      const firstMember = allProfiles.find(p => p.id !== currentUser.id) || allProfiles[0];
                      if (firstMember) onStartVoiceCall(firstMember);
                    }}
                    className="flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 font-bold text-xs transition shadow-sm active:scale-95"
                    title="Bắt đầu phòng thoại nhóm Audio"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="hidden sm:inline">Thoại Nhóm</span>
                  </button>
                )}

                {onStartVideoCall && (
                  <button
                    onClick={() => {
                      const firstMember = allProfiles.find(p => p.id !== currentUser.id) || allProfiles[0];
                      if (firstMember) onStartVideoCall(firstMember);
                    }}
                    className="flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/25 to-rose-500/25 hover:from-amber-500/35 hover:to-rose-500/35 text-amber-300 border border-amber-500/40 font-bold text-xs transition shadow-sm active:scale-95"
                    title="Bắt đầu phòng Video nhóm HD"
                  >
                    <Video className="w-3.5 h-3.5 text-amber-400" />
                    <span className="hidden sm:inline">Video Nhóm</span>
                  </button>
                )}
              </div>
            </div>

            {/* Group Messages List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
              <div className="text-center py-3 border-b border-[#1F1F1F] mb-2">
                <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#111] border border-[#222] text-[11px] text-amber-400 font-medium">
                  <Users className="w-3.5 h-3.5" />
                  <span>Chào mừng đến với nhóm: {selectedGroup.name}</span>
                </div>
              </div>

              {selectedGroup.messages.map(msg => {
                const isMe = msg.senderId === currentUser.id;

                return (
                  <div
                    key={msg.id}
                    className={`flex items-start space-x-2.5 ${isMe ? 'flex-row-reverse space-x-reverse' : 'flex-row'} animate-in fade-in`}
                  >
                    {!isMe && (
                      <img
                        src={msg.senderAvatar}
                        alt={msg.senderName}
                        className="w-8 h-8 rounded-full object-cover ring-1 ring-[#333] shrink-0 mt-1"
                      />
                    )}

                    <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-xs sm:max-w-md`}>
                      {!isMe && (
                        <span className="text-[11px] font-bold text-amber-300 mb-0.5 px-1">{msg.senderName}</span>
                      )}
                      <div
                        className={`p-3 rounded-2xl text-xs leading-relaxed ${
                          isMe
                            ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-black font-semibold rounded-br-none shadow-md'
                            : 'bg-[#141414] border border-[#252525] text-white rounded-bl-none'
                        }`}
                      >
                        <p>{msg.content}</p>
                      </div>
                      <span className="text-[9px] text-[#666] mt-0.5 px-1">
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Group Input Bar */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-[#1F1F1F] bg-[#0E0E0E] flex items-center space-x-2">
              <input
                type="text"
                placeholder={`Nhắn tin trong nhóm ${selectedGroup.name}...`}
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-2xl bg-[#050505] border border-[#252525] text-xs text-white focus:outline-none focus:border-amber-500"
              />

              <button
                type="submit"
                disabled={!inputText.trim()}
                className="p-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 text-black font-black disabled:opacity-40 shadow-md transition active:scale-95"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#666]">
            <MessageSquare className="w-12 h-12 text-[#333] mb-3" />
            <h3 className="text-base font-bold text-slate-300">Chọn cuộc trò chuyện hoặc nhóm</h3>
            <p className="text-xs text-[#888] mt-1 max-w-xs">
              Chọn từ danh sách bên trái để bắt đầu trò chuyện trực tiếp hoặc thảo luận trong nhóm.
            </p>
          </div>
        )}
      </div>

      {/* CREATE GROUP CHAT MODAL */}
      {showCreateGroupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-[#121212] border border-amber-500/40 rounded-3xl p-6 max-w-md w-full shadow-2xl relative text-slate-100 space-y-4">
            <button
              onClick={() => setShowCreateGroupModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-[#222] text-[#888] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <h3 className="text-lg font-black text-white flex items-center space-x-2">
                <Users className="w-5 h-5 text-amber-400" />
                <span>Tạo Nhóm Trò Chuyện Mới</span>
              </h3>
              <p className="text-xs text-[#888] mt-0.5">Tạo không gian giao lưu kết nối bạn bè cùng sở thích hoặc thành phố.</p>
            </div>

            <form onSubmit={handleCreateGroupSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#CCC] mb-1">Tên nhóm</label>
                <input
                  type="text"
                  required
                  placeholder="ví dụ: Hội Độc Thân Sài Gòn & Thảo Điền"
                  value={newGroupName}
                  onChange={e => setNewGroupName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#0A0A0A] border border-[#252525] text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#CCC] mb-1">Mô tả nhóm</label>
                <textarea
                  rows={2}
                  placeholder="Giới thiệu về mục đích kết nối của nhóm..."
                  value={newGroupDescription}
                  onChange={e => setNewGroupDescription(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#0A0A0A] border border-[#252525] text-xs text-white resize-none focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#CCC] mb-1">Ảnh đại diện nhóm (URL)</label>
                <input
                  type="text"
                  value={newGroupAvatar}
                  onChange={e => setNewGroupAvatar(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#0A0A0A] border border-[#252525] text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#CCC] mb-1">Khu vực / Thành phố</label>
                <input
                  type="text"
                  value={newGroupCity}
                  onChange={e => setNewGroupCity(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#0A0A0A] border border-[#252525] text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-black font-black text-xs shadow-lg shadow-amber-500/20 active:scale-95 transition"
              >
                Tạo Nhóm Ngay
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

