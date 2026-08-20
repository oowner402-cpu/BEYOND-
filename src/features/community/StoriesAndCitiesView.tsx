import React, { useState, useRef } from 'react';
import {
  Users,
  Plus,
  Heart,
  MapPin,
  Sparkles,
  Compass,
  Coffee,
  ShieldCheck,
  X,
  Share2,
  Calendar,
  MessageCircle,
  Send,
  Trash2,
  Video,
  Image as ImageIcon,
  CheckCircle2,
  Eye,
  Bookmark,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { storageService } from '../../services/storageService';
import { CityHub, PostComment, Story, UserProfile } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface StoriesAndCitiesViewProps {
  currentUser: UserProfile;
  onOpenTravelCity: (cityName: string) => void;
}

export const StoriesAndCitiesView: React.FC<StoriesAndCitiesViewProps> = ({
  currentUser,
  onOpenTravelCity,
}) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'stories' | 'cities'>('stories');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  // Post Creation State
  const [showAddStoryModal, setShowAddStoryModal] = useState(false);
  const [newStoryCaption, setNewStoryCaption] = useState('');
  const [newStoryCategory, setNewStoryCategory] = useState<Story['category']>('lifestyle');
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [newMediaType, setNewMediaType] = useState<'image' | 'video'>('image');
  const [newLocationName, setNewLocationName] = useState('Thảo Điền, TP. Hồ Chí Minh');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Active expanded comments for each post
  const [expandedComments, setExpandedComments] = useState<{ [storyId: string]: boolean }>({});
  const [commentInputs, setCommentInputs] = useState<{ [storyId: string]: string }>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [selectedHub, setSelectedHub] = useState<CityHub | null>(null);

  const isSupremeOwner = currentUser.role === 'owner' || currentUser.id === 'user_owen_supreme_owner';
  const stories = storageService.getStories();
  const cityHubs = storageService.getCityHubs();

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith('video');
    setNewMediaType(isVideo ? 'video' : 'image');

    const reader = new FileReader();
    reader.onload = event => {
      setNewMediaUrl(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleCreateStory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStoryCaption.trim()) return;

    const defaultImage = newMediaType === 'video'
      ? 'https://assets.mixkit.co/videos/preview/mixkit-tree-branches-in-the-breeze-1188-large.mp4'
      : 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80';

    storageService.createStory({
      userId: currentUser.id,
      userName: currentUser.firstName,
      userAvatar: currentUser.photos[0]?.url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      userCity: currentUser.city,
      userCountry: currentUser.country,
      mediaUrl: newMediaUrl.trim() || defaultImage,
      mediaType: newMediaType,
      caption: newStoryCaption.trim(),
      category: newStoryCategory,
      locationName: newLocationName.trim() || currentUser.city,
    });

    setShowAddStoryModal(false);
    setNewStoryCaption('');
    setNewMediaUrl('');
    showToast('🎉 Bài viết của bạn đã được đăng thành công lên bảng tin cộng đồng!');
  };

  const handleToggleLike = (id: string) => {
    storageService.toggleStoryLike(id);
  };

  const handleAddComment = (storyId: string) => {
    const text = commentInputs[storyId]?.trim();
    if (!text) return;

    storageService.addStoryComment(storyId, text);
    setCommentInputs(prev => ({ ...prev, [storyId]: '' }));
    setExpandedComments(prev => ({ ...prev, [storyId]: true }));
    showToast('💬 Đã gửi bình luận của bạn!');
  };

  const handleShareStory = (story: Story) => {
    storageService.shareStory(story.id);
    navigator.clipboard?.writeText?.(window.location.href);
    showToast(`🔗 Đã sao chép liên kết bài viết của ${story.userName} vào bộ nhớ tạm!`);
  };

  const handleDeleteStory = (storyId: string) => {
    if (confirm('Bạn có chắc chắn muốn xoá bài viết này không?')) {
      storageService.deleteStory(storyId);
      showToast('Đã xoá bài viết.');
    }
  };

  const toggleCommentsView = (storyId: string) => {
    setExpandedComments(prev => ({ ...prev, [storyId]: !prev[storyId] }));
  };

  const filteredStories = stories.filter(s => {
    if (selectedCategory === 'all') return true;
    return s.category === selectedCategory;
  });

  return (
    <div className="max-w-4xl mx-auto w-full p-4 sm:p-6 pb-24 md:pb-8 animate-in fade-in space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 p-3.5 rounded-2xl bg-black/90 border border-amber-500/50 text-white text-xs font-bold shadow-2xl flex items-center space-x-2 animate-in slide-in-from-top duration-300">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#1F1F1F]">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase tracking-widest">
              Bảng Tin Cộng Đồng
            </span>
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#666] font-semibold">Feed & City Hubs</p>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Khoảnh Khắc & Trải Nghiệm
          </h1>
          <p className="text-xs text-[#888] mt-0.5">
            Chia sẻ hình ảnh, video, tương tác like, bình luận và chia sẻ cùng cộng đồng toàn cầu.
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <div className="flex p-1 bg-[#0E0E0E] border border-[#222] rounded-2xl">
            <button
              onClick={() => setActiveTab('stories')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'stories'
                  ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-black shadow-md'
                  : 'text-[#888] hover:text-white'
              }`}
            >
              Bảng Tin Ảnh/Video
            </button>
            <button
              onClick={() => setActiveTab('cities')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'cities'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-[#888] hover:text-white'
              }`}
            >
              City Hubs
            </button>
          </div>

          {activeTab === 'stories' && (
            <button
              onClick={() => setShowAddStoryModal(true)}
              className="px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 text-black text-xs font-black flex items-center space-x-1.5 shadow-lg shadow-amber-500/20 active:scale-95 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Đăng Bài Mới</span>
            </button>
          )}
        </div>
      </div>

      {/* 1. STORIES / SOCIAL POSTS FEED */}
      {activeTab === 'stories' && (
        <div className="space-y-6">
          {/* Category Filter Pills */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
            {[
              { id: 'all', label: 'Tất Cả Bài Viết', icon: '🌟' },
              { id: 'travel', label: 'Du Lịch & Khám Phá', icon: '✈️' },
              { id: 'lifestyle', label: 'Phong Cách Sống', icon: '☕' },
              { id: 'food', label: 'Ẩm Thực & Dining', icon: '🍷' },
              { id: 'culture', label: 'Nghệ Thuật & Sự Kiện', icon: '🎨' },
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition flex items-center space-x-1.5 ${
                  selectedCategory === cat.id
                    ? 'bg-white text-black font-bold shadow'
                    : 'bg-[#0E0E0E] border border-[#222] text-[#888] hover:text-white'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>

          {/* Posts List */}
          <div className="space-y-6">
            {filteredStories.map(story => {
              const isOwner = story.userId === currentUser.id || isSupremeOwner;
              const isCommentsOpen = !!expandedComments[story.id];
              const commentsList = story.comments || [];
              const shares = story.sharesCount || 0;

              return (
                <article
                  key={story.id}
                  className="rounded-3xl overflow-hidden bg-[#0E0E0E] border border-[#1F1F1F] hover:border-[#333] shadow-2xl transition duration-200"
                >
                  {/* Post Header: User avatar, name, location, category tag */}
                  <div className="p-4 sm:p-5 flex items-center justify-between border-b border-[#1A1A1A]">
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <img
                          src={story.userAvatar}
                          alt={story.userName}
                          className="w-10 h-10 rounded-full object-cover ring-2 ring-amber-500/30"
                        />
                        {story.userId === 'user_owen_supreme_owner' && (
                          <span className="absolute -bottom-1 -right-1 p-0.5 rounded-full bg-amber-400 text-black text-[8px] font-bold">
                            👑
                          </span>
                        )}
                      </div>
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <span className="font-bold text-sm text-white">{story.userName}</span>
                          <span className="text-[10px] text-[#666]">• {story.createdAt}</span>
                        </div>
                        <div className="flex items-center space-x-1 text-[11px] text-[#888]">
                          <MapPin className="w-3 h-3 text-rose-400 shrink-0" />
                          <span>{story.locationName || `${story.userCity}, ${story.userCountry}`}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#1A1A1A] text-amber-300 border border-[#2A2A2A] uppercase tracking-wider">
                        #{story.category}
                      </span>
                      {isOwner && (
                        <button
                          onClick={() => handleDeleteStory(story.id)}
                          className="p-1.5 rounded-lg text-[#666] hover:text-rose-400 transition"
                          title="Xoá bài viết"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Media Content (Image or Video) */}
                  <div className="relative bg-black max-h-[500px] overflow-hidden flex items-center justify-center">
                    {story.mediaType === 'video' ? (
                      <video
                        src={story.mediaUrl}
                        controls
                        playsInline
                        className="w-full max-h-[500px] object-cover"
                      />
                    ) : (
                      <img
                        src={story.mediaUrl}
                        alt={story.caption}
                        className="w-full max-h-[500px] object-cover"
                      />
                    )}
                  </div>

                  {/* Caption & Details */}
                  <div className="p-4 sm:p-5 space-y-3">
                    <p className="text-sm text-[#DDD] leading-relaxed font-normal">{story.caption}</p>

                    {/* Social Actions: Like, Comment, Share */}
                    <div className="pt-2 border-t border-[#1A1A1A] flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        {/* Like Button */}
                        <button
                          onClick={() => handleToggleLike(story.id)}
                          className={`flex items-center space-x-1.5 text-xs font-bold transition active:scale-125 duration-150 ${
                            story.likedByMe
                              ? 'text-rose-500'
                              : 'text-[#888] hover:text-rose-400'
                          }`}
                        >
                          <Heart
                            className={`w-5 h-5 ${story.likedByMe ? 'fill-rose-500' : ''}`}
                          />
                          <span>{story.likesCount} Thích</span>
                        </button>

                        {/* Comment Button */}
                        <button
                          onClick={() => toggleCommentsView(story.id)}
                          className="flex items-center space-x-1.5 text-xs font-bold text-[#888] hover:text-white transition"
                        >
                          <MessageCircle className="w-5 h-5" />
                          <span>{commentsList.length} Bình luận</span>
                        </button>

                        {/* Share Button */}
                        <button
                          onClick={() => handleShareStory(story)}
                          className="flex items-center space-x-1.5 text-xs font-bold text-[#888] hover:text-amber-400 transition"
                        >
                          <Share2 className="w-5 h-5" />
                          <span>{shares > 0 ? `${shares} Chia sẻ` : 'Chia sẻ'}</span>
                        </button>
                      </div>

                      <span className="text-[10px] text-[#666]">
                        {story.likedByMe ? '❤️ Bạn đã thích bài viết này' : ''}
                      </span>
                    </div>

                    {/* COMMENTS SECTION */}
                    {isCommentsOpen && (
                      <div className="pt-3 mt-3 border-t border-[#1A1A1A] space-y-3 animate-in fade-in duration-200">
                        {/* Comments list */}
                        {commentsList.length > 0 ? (
                          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                            {commentsList.map(c => (
                              <div key={c.id} className="flex items-start space-x-2.5 p-2 rounded-2xl bg-[#080808]">
                                <img
                                  src={c.userAvatar}
                                  alt={c.userName}
                                  className="w-7 h-7 rounded-full object-cover shrink-0 mt-0.5"
                                />
                                <div className="flex-1 text-xs">
                                  <div className="flex items-center space-x-1.5">
                                    <span className="font-bold text-white">{c.userName}</span>
                                    {c.isVerified && <CheckCircle2 className="w-3 h-3 text-sky-400 shrink-0" />}
                                    <span className="text-[10px] text-[#666]">{c.createdAt}</span>
                                  </div>
                                  <p className="text-[#CCC] mt-0.5 leading-snug">{c.content}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[11px] text-[#666] italic py-1">
                            Chưa có bình luận nào. Hãy là người đầu tiên để lại cảm nghĩ!
                          </p>
                        )}

                        {/* Add Comment Input Form */}
                        <div className="flex items-center space-x-2 pt-1">
                          <img
                            src={currentUser.photos[0]?.url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                            alt="Me"
                            className="w-7 h-7 rounded-full object-cover"
                          />
                          <input
                            type="text"
                            placeholder="Viết bình luận của bạn..."
                            value={commentInputs[story.id] || ''}
                            onChange={e => setCommentInputs({ ...commentInputs, [story.id]: e.target.value })}
                            onKeyDown={e => {
                              if (e.key === 'Enter') handleAddComment(story.id);
                            }}
                            className="flex-1 px-3.5 py-2 rounded-xl bg-[#141414] border border-[#252525] text-xs text-white placeholder:text-[#555] focus:outline-none focus:border-amber-500"
                          />
                          <button
                            onClick={() => handleAddComment(story.id)}
                            disabled={!commentInputs[story.id]?.trim()}
                            className="p-2 rounded-xl bg-amber-500 text-black font-bold disabled:opacity-30 transition"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. CITY HUBS */}
      {activeTab === 'cities' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {cityHubs.map(hub => (
            <div
              key={hub.id}
              onClick={() => setSelectedHub(hub)}
              className="rounded-3xl overflow-hidden bg-[#0E0E0E] border border-[#1F1F1F] shadow-xl cursor-pointer hover:border-indigo-500/50 transition group"
            >
              <div className="relative h-48 bg-slate-950 overflow-hidden">
                <img
                  src={hub.coverImage}
                  alt={hub.cityName}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

                <div className="absolute bottom-4 left-4 right-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-2xl font-black text-white">{hub.cityName}</h3>
                      <p className="text-xs text-slate-300">{hub.countryName}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-emerald-400 flex items-center space-x-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>{hub.safetyRating} Safety</span>
                      </div>
                      <div className="text-[10px] text-slate-300 mt-0.5">{hub.activeTravelersCount} visiting now</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4">
                <p className="text-xs text-slate-400 mb-3">{hub.tagline}</p>
                <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-2">Địa Điểm Nổi Bật Tuyển Chọn</div>
                <div className="space-y-1.5">
                  {hub.topRecommendations.slice(0, 2).map((rec, idx) => (
                    <div key={idx} className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                      <div className="font-bold text-slate-200">{rec.name}</div>
                      <div className="text-[10px] text-slate-400">{rec.description}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE NEW POST MODAL (PHOTO & VIDEO) */}
      {showAddStoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*,video/*"
            className="hidden"
          />

          <div className="bg-[#121212] border border-amber-500/40 rounded-3xl p-6 max-w-md w-full shadow-2xl relative text-slate-100 space-y-4">
            <button
              onClick={() => setShowAddStoryModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-[#222] text-[#888] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <h3 className="text-lg font-black text-white">Đăng Bài Viết Mới</h3>
              <p className="text-xs text-[#888] mt-0.5">Chia sẻ khoảnh khắc với ảnh, video, chú thích và địa điểm.</p>
            </div>

            <form onSubmit={handleCreateStory} className="space-y-3.5">
              {/* Media Upload Options */}
              <div>
                <label className="block text-xs font-bold text-[#CCC] mb-1.5">Hình ảnh hoặc Video</label>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 py-2.5 rounded-xl bg-[#1A1A1A] border border-[#2A2A2A] hover:border-amber-500 text-xs font-bold text-[#DDD] flex items-center justify-center space-x-1.5 transition"
                  >
                    <Upload className="w-3.5 h-3.5 text-amber-400" />
                    <span>Tải tệp từ thiết bị</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewMediaType(newMediaType === 'image' ? 'video' : 'image')}
                    className="px-3 py-2.5 rounded-xl bg-[#1A1A1A] border border-[#2A2A2A] text-xs font-semibold text-amber-400"
                  >
                    {newMediaType === 'video' ? '📹 Video' : '📷 Ảnh'}
                  </button>
                </div>

                <input
                  type="text"
                  placeholder="Hoặc dán URL ảnh / video..."
                  value={newMediaUrl}
                  onChange={e => setNewMediaUrl(e.target.value)}
                  className="w-full mt-2 p-2.5 rounded-xl bg-[#0A0A0A] border border-[#252525] text-xs text-white placeholder:text-[#555] focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-bold text-[#CCC] mb-1.5">Chủ đề bài viết</label>
                <select
                  value={newStoryCategory}
                  onChange={e => setNewStoryCategory(e.target.value as Story['category'])}
                  className="w-full p-2.5 rounded-xl bg-[#0A0A0A] border border-[#252525] text-xs text-white"
                >
                  <option value="lifestyle">☕ Phong Cách Sống (Lifestyle & Downtime)</option>
                  <option value="travel">✈️ Du Lịch & Trải Nghiệm (Travel & Journey)</option>
                  <option value="food">🍷 Ẩm Thực & Dining (Culinary)</option>
                  <option value="culture">🎨 Nghệ Thuật & Văn Hoá (Culture & Art)</option>
                  <option value="event">🎉 Sự Kiện & Lễ Hội (Pride & Events)</option>
                </select>
              </div>

              {/* Location Check-in */}
              <div>
                <label className="block text-xs font-bold text-[#CCC] mb-1.5">Check-in Địa điểm</label>
                <input
                  type="text"
                  placeholder="ví dụ: Thảo Điền, Quận 2 / Bến Bạch Đằng / Tokyo..."
                  value={newLocationName}
                  onChange={e => setNewLocationName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#0A0A0A] border border-[#252525] text-xs text-white placeholder:text-[#555] focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Caption */}
              <div>
                <label className="block text-xs font-bold text-[#CCC] mb-1.5">Nội dung bài viết</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Hãy chia sẻ câu chuyện của bạn..."
                  value={newStoryCaption}
                  onChange={e => setNewStoryCaption(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[#0A0A0A] border border-[#252525] text-xs text-white resize-none focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-black font-black text-xs shadow-lg shadow-amber-500/20 active:scale-95 transition"
              >
                Đăng Lên Bảng Tin
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CITY DETAIL MODAL */}
      {selectedHub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl relative text-slate-100">
            <button
              onClick={() => setSelectedHub(null)}
              className="sticky top-0 float-right z-20 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-4">
              <div>
                <h2 className="text-3xl font-black text-white">{selectedHub.cityName} Hub</h2>
                <p className="text-xs text-slate-400">{selectedHub.countryName} • {selectedHub.memberCount} members</p>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{selectedHub.tagline}</p>

              <div className="space-y-2.5 pt-2">
                <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  LGBTQ+ Curated Safe Recommendations
                </div>
                {selectedHub.topRecommendations.map((rec, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-0.5">
                    <div className="flex items-center justify-between font-bold text-xs text-indigo-300">
                      <span>{rec.name}</span>
                      <span className="text-[10px] uppercase font-semibold text-slate-500">{rec.category}</span>
                    </div>
                    <p className="text-[11px] text-slate-400">{rec.description}</p>
                  </div>
                ))}
              </div>

              <button
                onClick={() => {
                  onOpenTravelCity(selectedHub.cityName);
                  setSelectedHub(null);
                }}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition mt-4"
              >
                Find Travelers & Locals in {selectedHub.cityName} →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

