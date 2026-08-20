import React, { useState, useRef } from 'react';
import {
  User,
  Camera,
  Star,
  Trash2,
  Plus,
  Sparkles,
  Shield,
  Crown,
  Edit3,
  Globe,
  Heart,
  Save,
  CheckCircle2,
  LogOut,
  MapPin,
  Lock,
  Video,
  Upload,
  Play,
  Image as ImageIcon,
  Check,
} from 'lucide-react';
import { MASTER_INTERESTS } from '../../data/seedData';
import { authService } from '../../services/authService';
import { imageModerationService } from '../../services/imageModerationService';
import { storageService } from '../../services/storageService';
import { RelationshipGoal, UserPhoto, UserProfile } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface ProfileViewProps {
  currentUser: UserProfile;
  onOpenSafetyCenter: () => void;
  onOpenPremium: () => void;
  onOpenAdmin?: () => void;
  onUserUpdated: (user: UserProfile) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentUser,
  onOpenSafetyCenter,
  onOpenPremium,
  onOpenAdmin,
  onUserUpdated,
}) => {
  const { currentLanguage, currentLanguageOption, setLanguage, supportedLanguages, t } = useLanguage();
  const [isEditing, setIsEditing] = useState(false);
  const isSupremeOwner = currentUser.role === 'owner' || currentUser.id === 'user_owen_supreme_owner';
  const [bio, setBio] = useState(currentUser.bio);
  const [goal, setGoal] = useState<RelationshipGoal>(currentUser.relationshipGoal);
  const [interests, setInterests] = useState<string[]>(currentUser.interests);
  const [occupation, setOccupation] = useState(currentUser.occupation || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Photo & Video Upload States
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadType, setUploadType] = useState<'photo' | 'video'>('photo');
  const [customMediaUrl, setCustomMediaUrl] = useState('');
  const [customCaption, setCustomCaption] = useState('');
  const [setAsAvatar, setSetAsAvatar] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Video Showcase state (can be saved on currentUser)
  const [userVideos, setUserVideos] = useState<string[]>([
    'https://assets.mixkit.co/videos/preview/mixkit-tree-branches-in-the-breeze-1188-large.mp4',
  ]);

  const presets = imageModerationService.getPresetSamplePhotos();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Create a local blob url for instant preview & persistence in session
    const reader = new FileReader();
    reader.onload = event => {
      const resultUrl = event.target?.result as string;
      if (uploadType === 'photo') {
        handleAddPhoto(resultUrl, setAsAvatar);
      } else {
        handleAddVideo(resultUrl);
      }
      setShowUploadModal(false);
      setCustomMediaUrl('');
    };
    reader.readAsDataURL(file);
  };

  const handleAddPhoto = (url: string, asPrimary: boolean = false) => {
    if (!url.trim()) return;
    const newPhoto: UserPhoto = {
      id: `photo_${Date.now()}`,
      url: url.trim(),
      isPrimary: asPrimary || currentUser.photos.length === 0,
      order: currentUser.photos.length + 1,
      moderationStatus: 'approved',
    };

    let updatedPhotos = [...currentUser.photos];
    if (asPrimary) {
      updatedPhotos = updatedPhotos.map(p => ({ ...p, isPrimary: false }));
      updatedPhotos.unshift(newPhoto);
    } else {
      updatedPhotos.push(newPhoto);
    }

    const updated: UserProfile = {
      ...currentUser,
      photos: updatedPhotos,
    };
    storageService.updateCurrentUser(updated);
    onUserUpdated(updated);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleAddVideo = (url: string) => {
    if (!url.trim()) return;
    setUserVideos([url.trim(), ...userVideos]);
    setShowUploadModal(false);
    setCustomMediaUrl('');
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleRemovePhoto = (id: string) => {
    if (currentUser.photos.length <= 1) {
      alert('Bạn cần giữ ít nhất 1 ảnh đại diện cho tài khoản.');
      return;
    }
    const updatedPhotos = currentUser.photos.filter(p => p.id !== id);
    if (!updatedPhotos.some(p => p.isPrimary)) {
      updatedPhotos[0].isPrimary = true;
    }
    const updated = {
      ...currentUser,
      photos: updatedPhotos,
    };
    storageService.updateCurrentUser(updated);
    onUserUpdated(updated);
  };

  const handleSetPrimaryAvatar = (id: string) => {
    const target = currentUser.photos.find(p => p.id === id);
    if (!target) return;
    const remaining = currentUser.photos.filter(p => p.id !== id).map(p => ({ ...p, isPrimary: false }));
    const updatedPhotos = [{ ...target, isPrimary: true }, ...remaining];

    const updated = {
      ...currentUser,
      photos: updatedPhotos,
    };
    storageService.updateCurrentUser(updated);
    onUserUpdated(updated);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const toggleInterest = (id: string) => {
    if (interests.includes(id)) {
      setInterests(interests.filter(i => i !== id));
    } else {
      setInterests([...interests, id]);
    }
  };

  const handleSaveProfile = () => {
    const updated: UserProfile = {
      ...currentUser,
      bio,
      relationshipGoal: goal,
      interests,
      occupation,
    };
    storageService.updateCurrentUser(updated);
    onUserUpdated(updated);
    setIsEditing(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const primaryPhotoUrl = currentUser.photos.find(p => p.isPrimary)?.url || currentUser.photos[0]?.url;

  return (
    <div className="max-w-4xl mx-auto w-full p-4 pb-24 md:pb-8 animate-in fade-in space-y-6">
      {/* Hidden File Input for Native Upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept={uploadType === 'photo' ? 'image/*' : 'video/*'}
        className="hidden"
      />

      {/* Header Profile Card */}
      <div
        className={`p-6 rounded-3xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
          isSupremeOwner
            ? 'bg-gradient-to-r from-amber-950/50 via-[#12100E] to-rose-950/40 border-amber-500/50 shadow-2xl shadow-amber-950/40'
            : 'bg-[#0E0E0E] border-[#1F1F1F]'
        }`}
      >
        <div className="flex items-center space-x-4">
          <div className="relative group cursor-pointer" onClick={() => { setUploadType('photo'); setShowUploadModal(true); }}>
            <img
              src={primaryPhotoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
              alt={currentUser.firstName}
              className={`w-20 h-20 rounded-2xl object-cover shadow-xl transition group-hover:opacity-80 ${
                isSupremeOwner ? 'ring-3 ring-amber-400 ring-offset-2 ring-offset-black' : 'ring-2 ring-indigo-500/50'
              }`}
            />
            <div className="absolute inset-0 rounded-2xl bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
              <Camera className="w-5 h-5 text-white" />
            </div>

            {isSupremeOwner ? (
              <span className="absolute -bottom-1.5 -right-1.5 p-1 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-[10px] font-black shadow-lg">
                <Crown className="w-3.5 h-3.5 fill-current" />
              </span>
            ) : currentUser.isVerified ? (
              <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-emerald-500 text-[10px] font-bold text-white shadow">
                ✓
              </span>
            ) : null}
          </div>

          <div>
            <div className="flex items-center space-x-2 flex-wrap">
              <h1 className="text-2xl font-black text-white">{currentUser.firstName}, {currentUser.age}</h1>
              {isSupremeOwner ? (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-xs font-black border border-amber-400/40 uppercase tracking-wider flex items-center gap-1 shadow">
                  <Crown className="w-3 h-3 fill-amber-400" />
                  CHỦ APP TỐI CAO
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold border border-indigo-500/30">
                  {currentUser.plan}
                </span>
              )}
            </div>

            <div className="text-xs text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1">
              <span className="flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-rose-400" />
                <span>{currentUser.approximateLocationName || `${currentUser.city}, ${currentUser.country}`}</span>
              </span>
              {currentUser.phone && (
                <>
                  <span>•</span>
                  <span className="text-emerald-400 font-semibold">📞 {currentUser.phone}</span>
                </>
              )}
              {currentUser.email && (
                <>
                  <span>•</span>
                  <span className="text-slate-400">✉️ {currentUser.email}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isSupremeOwner && onOpenAdmin && (
            <button
              onClick={onOpenAdmin}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs flex items-center space-x-1.5 shadow-lg shadow-amber-950/40 transition active:scale-95"
            >
              <Crown className="w-4 h-4 fill-slate-950" />
              <span>Admin Tối Cao</span>
            </button>
          )}

          <button
            onClick={() => {
              if (isEditing) {
                handleSaveProfile();
              } else {
                setIsEditing(true);
              }
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
              isEditing ? 'bg-emerald-600 text-white' : 'bg-[#1A1A1A] text-slate-200 hover:bg-[#252525] border border-[#333]'
            }`}
          >
            {isEditing ? <Save className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
            <span>{isEditing ? 'Lưu Thay Đổi' : 'Chỉnh Sửa Hồ Sơ'}</span>
          </button>

          <button
            onClick={() => {
              setUploadType('photo');
              setShowUploadModal(true);
            }}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-black font-bold text-xs flex items-center space-x-1.5 shadow-md active:scale-95 transition"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Đổi & Đăng Ảnh</span>
          </button>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-3 rounded-2xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center space-x-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Hồ sơ và ảnh đại diện đã được cập nhật thành công!</span>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Photos, Avatar Selector, Video Clips */}
        <div className="space-y-6">
          {/* Photos & Avatar Manager */}
          <div className="p-5 rounded-3xl bg-[#0E0E0E] border border-[#1F1F1F] space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
                <span>Bộ Sưu Tập Ảnh ({currentUser.photos.length})</span>
              </div>
              <button
                onClick={() => {
                  setUploadType('photo');
                  setShowUploadModal(true);
                }}
                className="text-[11px] text-amber-400 hover:text-amber-300 font-bold flex items-center space-x-1"
              >
                <Plus className="w-3 h-3" />
                <span>Thêm Ảnh</span>
              </button>
            </div>

            <p className="text-[11px] text-[#888]">
              Nhấp biểu tượng ⭐ để đặt ảnh làm <span className="text-amber-300 font-semibold">Ảnh đại diện</span> chính.
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              {currentUser.photos.map(p => (
                <div key={p.id} className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-[#252525] group shadow-md">
                  <img src={p.url} alt="Profile" className="w-full h-full object-cover" />
                  
                  {p.isPrimary && (
                    <div className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 text-[9px] font-black text-black shadow flex items-center space-x-0.5">
                      <Star className="w-2.5 h-2.5 fill-black" />
                      <span>Ảnh Đại Diện</span>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center space-x-2">
                    {!p.isPrimary && (
                      <button
                        onClick={() => handleSetPrimaryAvatar(p.id)}
                        className="px-2 py-1 rounded-lg bg-amber-400 text-black text-[10px] font-bold flex items-center space-x-1 hover:scale-105 transition"
                        title="Đặt làm ảnh đại diện"
                      >
                        <Star className="w-3 h-3 fill-current" />
                        <span>Đặt Avatar</span>
                      </button>
                    )}
                    <button
                      onClick={() => handleRemovePhoto(p.id)}
                      className="p-1.5 rounded-lg bg-rose-600 text-white hover:scale-110 transition"
                      title="Xoá ảnh"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick preset aesthetic selector */}
            <div className="pt-2">
              <div className="text-[10px] text-slate-400 mb-1.5 font-semibold">Chọn nhanh ảnh mẫu nghệ thuật:</div>
              <div className="flex space-x-1.5 overflow-x-auto pb-1 scrollbar-none">
                {presets.map(preset => (
                  <button
                    key={preset.label}
                    onClick={() => handleAddPhoto(preset.url, false)}
                    className="p-1 rounded-xl bg-black border border-[#222] hover:border-amber-500 shrink-0 group relative"
                    title={preset.label}
                  >
                    <img src={preset.url} alt={preset.label} className="w-8 h-8 rounded-lg object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* VIDEO SHOWCASE SECTION */}
          <div className="p-5 rounded-3xl bg-[#0E0E0E] border border-[#1F1F1F] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1.5 text-xs font-bold text-rose-400 uppercase tracking-wider">
                <Video className="w-3.5 h-3.5" />
                <span>Video Giới Thiệu & Clips</span>
              </div>
              <button
                onClick={() => {
                  setUploadType('video');
                  setShowUploadModal(true);
                }}
                className="text-[11px] text-rose-400 hover:text-rose-300 font-bold flex items-center space-x-1"
              >
                <Plus className="w-3 h-3" />
                <span>Đăng Video</span>
              </button>
            </div>

            <p className="text-[11px] text-[#888]">
              Video ngắn giúp hồ sơ của bạn thu hút gấp 4x lượt ghép đôi và trò chuyện.
            </p>

            <div className="space-y-2">
              {userVideos.map((vUrl, idx) => (
                <div key={idx} className="relative rounded-2xl overflow-hidden border border-[#252525] aspect-video bg-black">
                  <video
                    src={vUrl}
                    controls
                    playsInline
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* AI Compatibility Traits */}
          <div className="p-5 rounded-3xl bg-[#0E0E0E] border border-[#1F1F1F] space-y-3">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-amber-300 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Chỉ Số AI Tính Cách</span>
            </div>

            <div className="space-y-2.5 text-xs">
              {Object.entries(currentUser.personalityTraits).map(([trait, score]) => (
                <div key={trait}>
                  <div className="flex justify-between text-[11px] text-slate-300 capitalize mb-1">
                    <span>{trait}</span>
                    <span className="font-bold text-amber-400">{score}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#1A1A1A] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-rose-500 rounded-full"
                      style={{ width: `${score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Columns: Edit Bio, Goals, Interests, Basics */}
        <div className="md:col-span-2 space-y-6">
          {/* About / Bio */}
          <div className="p-5 rounded-3xl bg-[#0E0E0E] border border-[#1F1F1F] space-y-3">
            <div className="text-xs font-bold text-white uppercase tracking-wider">Giới Thiệu Bản Thân (Bio)</div>
            {isEditing ? (
              <textarea
                rows={4}
                value={bio}
                onChange={e => setBio(e.target.value)}
                className="w-full p-3 rounded-2xl bg-[#050505] border border-[#2A2A2A] text-xs text-slate-100 focus:outline-none focus:border-amber-500 resize-none"
              />
            ) : (
              <p className="text-xs text-slate-300 leading-relaxed">{currentUser.bio}</p>
            )}
          </div>

          {/* Relationship Goal & Occupation */}
          <div className="p-5 rounded-3xl bg-[#0E0E0E] border border-[#1F1F1F] space-y-4">
            <div className="text-xs font-bold text-white uppercase tracking-wider">Mục Đích Hẹn Hò & Kết Nối</div>
            {isEditing ? (
              <select
                value={goal}
                onChange={e => setGoal(e.target.value as RelationshipGoal)}
                className="w-full p-2.5 rounded-xl bg-[#050505] border border-[#2A2A2A] text-xs text-slate-200"
              >
                <option value="serious">Hẹn Hò Nghiêm Túc (Serious Relationship)</option>
                <option value="open_to_relationship">Mở Lòng Tìm Hiểu (Open to Relationship)</option>
                <option value="casual">Gặp Gỡ Thoải Mái (Casual Dating)</option>
                <option value="friendship">Kết Bạn Mới (Friendship)</option>
                <option value="travel_buddy">Bạn Đồng Hành Du Lịch (Travel Buddy)</option>
              </select>
            ) : (
              <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs font-semibold text-amber-300 capitalize">
                {currentUser.relationshipGoal.replace(/_/g, ' ')}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">Nghề Nghiệp / Vị Trí</label>
              {isEditing ? (
                <input
                  type="text"
                  placeholder="ví dụ: Giám đốc sáng tạo / Kỹ sư phần mềm"
                  value={occupation}
                  onChange={e => setOccupation(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#050505] border border-[#2A2A2A] text-xs text-slate-100"
                />
              ) : (
                <div className="text-xs text-slate-300">{currentUser.occupation || 'Chưa cập nhật'}</div>
              )}
            </div>
          </div>

          {/* Interests */}
          <div className="p-5 rounded-3xl bg-[#0E0E0E] border border-[#1F1F1F] space-y-3">
            <div className="text-xs font-bold text-white uppercase tracking-wider">Sở Thích & Đam Mê ({currentUser.interests.length})</div>
            {isEditing ? (
              <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-1">
                {MASTER_INTERESTS.map(item => {
                  const sel = interests.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      onClick={() => toggleInterest(item.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                        sel ? 'bg-amber-500 text-black font-bold' : 'bg-[#050505] border border-[#252525] text-slate-400'
                      }`}
                    >
                      {item.icon} {item.name}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {currentUser.interests.map(i => (
                  <span key={i} className="px-3 py-1 rounded-full bg-[#050505] border border-[#222] text-xs text-slate-300">
                    #{i}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Language Switch */}
          <div className="p-5 rounded-3xl bg-[#0E0E0E] border border-[#1F1F1F] space-y-4">
            <div className="text-xs font-bold text-[#AAA] uppercase tracking-wider flex items-center justify-between">
              <span>{t('switchLanguage', 'Language')} & International</span>
              <span className="text-[10px] text-amber-400 font-semibold">{currentLanguageOption.name}</span>
            </div>
            
            <p className="text-xs text-[#888]">
              Chuyển đổi ngôn ngữ hiển thị trên toàn bộ ứng dụng du lịch và hẹn hò quốc tế.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {supportedLanguages.map(lang => {
                const isSelected = currentLanguage === lang.code;
                return (
                  <button
                    key={lang.code}
                    onClick={() => setLanguage(lang.code)}
                    className={`flex items-center space-x-2 p-2.5 rounded-xl text-left text-xs transition ${
                      isSelected
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50 font-bold'
                        : 'bg-[#050505] border border-[#1F1F1F] text-[#AAA] hover:text-white hover:border-[#333]'
                    }`}
                  >
                    <span>{lang.flag}</span>
                    <span className="truncate">{lang.nativeName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Safety & Settings Links */}
          <div className="p-5 rounded-3xl bg-[#0E0E0E] border border-[#1F1F1F] space-y-3">
            <div className="text-xs font-bold text-[#AAA] uppercase tracking-wider">Tài Khoản & Trung Tâm An Toàn</div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={onOpenSafetyCenter}
                className="px-4 py-2.5 rounded-2xl bg-emerald-950/40 border border-emerald-800/50 hover:bg-emerald-900/40 text-emerald-300 text-xs font-bold flex items-center space-x-2 transition"
              >
                <Shield className="w-4 h-4 text-emerald-400" />
                <span>Trung Tâm An Toàn</span>
              </button>

              <button
                onClick={() => authService.logout()}
                className="px-4 py-2.5 rounded-2xl bg-[#050505] border border-[#1F1F1F] hover:border-rose-800 text-[#888] hover:text-rose-400 text-xs font-bold flex items-center space-x-2 transition"
              >
                <LogOut className="w-4 h-4" />
                <span>{t('logout', 'Log Out')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* UPLOAD PHOTO / VIDEO MODAL */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-md bg-[#121212] border border-amber-500/40 rounded-3xl p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-[#252525] pb-3">
              <div className="flex items-center space-x-2">
                {uploadType === 'photo' ? (
                  <ImageIcon className="w-5 h-5 text-amber-400" />
                ) : (
                  <Video className="w-5 h-5 text-rose-400" />
                )}
                <h3 className="text-base font-black text-white">
                  {uploadType === 'photo' ? 'Đăng Ảnh / Đổi Ảnh Đại Diện' : 'Đăng Video Giới Thiệu'}
                </h3>
              </div>
              <button
                onClick={() => setShowUploadModal(false)}
                className="p-1 rounded-full text-[#888] hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Type selector */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#0A0A0A] border border-[#222]">
              <button
                onClick={() => setUploadType('photo')}
                className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition ${
                  uploadType === 'photo'
                    ? 'bg-amber-400 text-black shadow'
                    : 'text-[#888] hover:text-white'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Đăng Ảnh</span>
              </button>
              <button
                onClick={() => setUploadType('video')}
                className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition ${
                  uploadType === 'video'
                    ? 'bg-rose-500 text-white shadow'
                    : 'text-[#888] hover:text-white'
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                <span>Đăng Video</span>
              </button>
            </div>

            {/* Option A: Pick file from computer / phone */}
            <div>
              <label className="block text-xs font-semibold text-[#AAA] mb-2">
                Cách 1: Tải lên trực tiếp từ thiết bị
              </label>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-4 border-2 border-dashed border-[#333] hover:border-amber-500/60 rounded-2xl flex flex-col items-center justify-center text-xs text-[#AAA] hover:text-white transition bg-[#0A0A0A] group cursor-pointer"
              >
                <Upload className="w-6 h-6 mb-1.5 text-amber-400 group-hover:scale-110 transition" />
                <span className="font-bold">Chọn tệp từ máy tính / điện thoại</span>
                <span className="text-[10px] text-[#666] mt-0.5">Hỗ trợ JPG, PNG, WEBP, MP4, MOV</span>
              </button>
            </div>

            {/* Option B: Enter image / video URL */}
            <div>
              <label className="block text-xs font-semibold text-[#AAA] mb-1.5">
                Cách 2: Nhập đường dẫn URL ảnh hoặc video
              </label>
              <input
                type="text"
                placeholder={
                  uploadType === 'photo'
                    ? 'https://images.unsplash.com/...'
                    : 'https://assets.mixkit.co/videos/...'
                }
                value={customMediaUrl}
                onChange={e => setCustomMediaUrl(e.target.value)}
                className="w-full p-3 rounded-2xl bg-[#0A0A0A] border border-[#252525] text-xs text-white placeholder:text-[#555] focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Set as avatar toggle */}
            {uploadType === 'photo' && (
              <label className="flex items-center space-x-2.5 text-xs text-[#DDD] cursor-pointer p-2 rounded-xl bg-amber-500/10 border border-amber-500/30">
                <input
                  type="checkbox"
                  checked={setAsAvatar}
                  onChange={e => setSetAsAvatar(e.target.checked)}
                  className="rounded accent-amber-500"
                />
                <span className="font-bold text-amber-300">Đặt ngay làm ảnh đại diện chính (Avatar)</span>
              </label>
            )}

            {/* Actions */}
            <div className="flex items-center space-x-2 pt-2">
              <button
                onClick={() => setShowUploadModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-[#222] text-xs font-bold text-slate-300 hover:text-white"
              >
                Huỷ
              </button>
              <button
                onClick={() => {
                  if (uploadType === 'photo') {
                    handleAddPhoto(customMediaUrl, setAsAvatar);
                  } else {
                    handleAddVideo(customMediaUrl);
                  }
                  setShowUploadModal(false);
                  setCustomMediaUrl('');
                }}
                disabled={!customMediaUrl.trim()}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-black font-black text-xs disabled:opacity-40 transition"
              >
                Xác Nhận Đăng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

