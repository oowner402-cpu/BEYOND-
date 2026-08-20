import React, { useState } from 'react';
import {
  Settings,
  Shield,
  UserX,
  UserCheck,
  Flag,
  CheckCircle2,
  Trash2,
  X,
  AlertTriangle,
  Users,
  Activity,
  Crown,
  Sparkles,
  Megaphone,
  Search,
  Key,
  Radio,
  RefreshCw,
  Phone,
  Mail,
  Zap,
} from 'lucide-react';
import { storageService } from '../../services/storageService';
import { Report, UserProfile } from '../../types';

interface AdminConsoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: UserProfile | null;
}

export const AdminConsoleModal: React.FC<AdminConsoleModalProps> = ({
  isOpen,
  onClose,
  currentUser,
}) => {
  const [activeTab, setActiveTab] = useState<'users' | 'reports' | 'broadcast' | 'metrics'>('users');
  const [reports, setReports] = useState<Report[]>(storageService.getReports());
  const [users, setUsers] = useState<UserProfile[]>(storageService.getAllProfiles());
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  // Broadcast Notification Form
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastSuccess, setBroadcastSuccess] = useState(false);

  // Status message
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleResolveReport = (reportId: string, action: 'ban' | 'dismiss') => {
    storageService.resolveReport(reportId, action === 'ban' ? 'resolved' : 'dismissed');
    setReports(storageService.getReports());
    setUsers(storageService.getAllProfiles());
    showToast(action === 'ban' ? 'User banned & report resolved.' : 'Report dismissed.');
  };

  const handleToggleBan = (userId: string) => {
    const u = users.find(x => x.id === userId);
    if (!u) return;
    const newStatus = u.isBanned ? 'active' : 'banned';
    storageService.setUserStatus(userId, newStatus);
    setUsers(storageService.getAllProfiles());
    showToast(newStatus === 'banned' ? `Suspended ${u.firstName}` : `Reactivated ${u.firstName}`);
  };

  const handleToggleVerification = (userId: string) => {
    const u = users.find(x => x.id === userId);
    if (!u) return;
    storageService.setUserVerified(userId, !u.isVerified);
    setUsers(storageService.getAllProfiles());
    showToast(`Verification status updated for ${u.firstName}`);
  };

  const handleChangeRole = (userId: string, newRole: 'user' | 'moderator' | 'admin' | 'owner') => {
    storageService.updateUserRole(userId, newRole);
    setUsers(storageService.getAllProfiles());
    showToast(`Role updated to ${newRole.toUpperCase()} for user`);
  };

  const handleChangePlan = (userId: string, newPlan: 'FREE' | 'PLUS' | 'PREMIUM') => {
    storageService.updateUserPlan(userId, newPlan);
    setUsers(storageService.getAllProfiles());
    showToast(`Subscription plan updated to ${newPlan}`);
  };

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle.trim() || !broadcastMessage.trim()) return;

    storageService.broadcastSystemNotification(broadcastTitle.trim(), broadcastMessage.trim());
    setBroadcastSuccess(true);
    setBroadcastTitle('');
    setBroadcastMessage('');
    setTimeout(() => setBroadcastSuccess(false), 3500);
    showToast('Global system announcement sent to all users!');
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch =
      u.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.phone && u.phone.includes(searchQuery));
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in overflow-y-auto">
      <div className="bg-[#0D0D0D] border border-[#262626] rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl relative text-slate-100 overflow-hidden">
        {/* Supreme Founder Banner */}
        <div className="p-5 border-b border-[#1F1F1F] bg-gradient-to-r from-amber-950/40 via-[#111] to-indigo-950/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 border border-amber-300/40 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-950/50">
              <Crown className="w-7 h-7 fill-slate-950" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  Supreme App Owner Console
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 font-extrabold border border-amber-400/30 uppercase tracking-widest">
                  GOD-MODE ALL ACCESS
                </span>
              </div>
              <p className="text-xs text-amber-200/80 mt-0.5 flex items-center gap-2">
                <span>👑 Chủ App Tối Cao: <strong>Owen</strong></span>
                <span>•</span>
                <span className="text-[#AAA]">oowner402@gmail.com</span>
                <span>•</span>
                <span className="text-emerald-400">0877 06 5534</span>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 self-end sm:self-auto">
            <button
              onClick={onClose}
              className="p-2.5 rounded-full bg-[#1A1A1A] border border-[#333] text-slate-400 hover:text-white hover:bg-[#222] transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Toast Alert */}
        {toastMessage && (
          <div className="bg-indigo-600 text-white px-4 py-2 text-xs font-semibold flex items-center justify-between animate-fade-in">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4" />
              <span>{toastMessage}</span>
            </div>
            <button onClick={() => setToastMessage(null)} className="text-white/80 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Tab Headers */}
        <div className="flex border-b border-[#1F1F1F] bg-[#080808] px-4 text-xs font-bold overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('users')}
            className={`py-3.5 px-4 border-b-2 whitespace-nowrap transition flex items-center space-x-2 ${
              activeTab === 'users' ? 'border-amber-500 text-amber-300' : 'border-transparent text-[#888] hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Phân Quyền & Tài Khoản ({users.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className={`py-3.5 px-4 border-b-2 whitespace-nowrap transition flex items-center space-x-2 ${
              activeTab === 'reports' ? 'border-rose-500 text-rose-300' : 'border-transparent text-[#888] hover:text-white'
            }`}
          >
            <Flag className="w-4 h-4" />
            <span>Kiểm Duyệt Báo Cáo ({reports.filter(r => r.status === 'pending').length})</span>
          </button>

          <button
            onClick={() => setActiveTab('broadcast')}
            className={`py-3.5 px-4 border-b-2 whitespace-nowrap transition flex items-center space-x-2 ${
              activeTab === 'broadcast' ? 'border-indigo-500 text-indigo-300' : 'border-transparent text-[#888] hover:text-white'
            }`}
          >
            <Megaphone className="w-4 h-4" />
            <span>Phát Thông Báo Toàn Cầu</span>
          </button>

          <button
            onClick={() => setActiveTab('metrics')}
            className={`py-3.5 px-4 border-b-2 whitespace-nowrap transition flex items-center space-x-2 ${
              activeTab === 'metrics' ? 'border-emerald-500 text-emerald-300' : 'border-transparent text-[#888] hover:text-white'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Hệ Thống & AI Analytics</span>
          </button>
        </div>

        {/* TAB BODY */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4 bg-[#0A0A0A]">
          {/* TAB 1: USERS & ROLES */}
          {activeTab === 'users' && (
            <div className="space-y-4">
              {/* Search & Filter Bar */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#666] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    placeholder="Tìm theo tên, email, thành phố, số điện thoại..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white placeholder-[#555] focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-[11px] text-[#777]">Vai trò:</span>
                  <select
                    value={roleFilter}
                    onChange={e => setRoleFilter(e.target.value)}
                    className="py-2 px-3 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="all">Tất cả ({users.length})</option>
                    <option value="owner">👑 Chủ App (Owner)</option>
                    <option value="admin">🛡️ Quản Trị (Admin)</option>
                    <option value="moderator">⚖️ Kiểm Duyệt (Moderator)</option>
                    <option value="user">👤 Thành Viên (User)</option>
                  </select>
                </div>
              </div>

              {/* Users List */}
              <div className="space-y-3">
                {filteredUsers.map(u => {
                  const isOwen = u.id === 'user_owen_supreme_owner' || u.email === 'oowner402@gmail.com';
                  return (
                    <div
                      key={u.id}
                      className={`p-4 rounded-2xl border transition flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs ${
                        isOwen
                          ? 'bg-amber-950/20 border-amber-500/40 shadow-lg shadow-amber-950/20'
                          : 'bg-[#111] border-[#1F1F1F] hover:border-[#333]'
                      }`}
                    >
                      {/* User Info */}
                      <div className="flex items-center space-x-3.5">
                        <div className="relative">
                          <img
                            src={u.photos[0]?.url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80'}
                            alt={u.firstName}
                            className="w-12 h-12 rounded-2xl object-cover ring-2 ring-white/10"
                          />
                          {u.role === 'owner' && (
                            <span className="absolute -top-1.5 -right-1.5 p-1 rounded-full bg-amber-400 text-slate-950 shadow">
                              <Crown className="w-3 h-3 fill-current" />
                            </span>
                          )}
                        </div>

                        <div>
                          <div className="flex items-center space-x-2 font-bold text-white text-sm">
                            <span>{u.firstName}, {u.age}</span>
                            {u.isVerified && (
                              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded-full border border-emerald-500/30">
                                ✓ Verified
                              </span>
                            )}
                            {u.isBanned && (
                              <span className="text-[10px] bg-rose-950 text-rose-400 px-2 py-0.5 rounded-full border border-rose-800 font-bold">
                                BANNED
                              </span>
                            )}
                            {isOwen && (
                              <span className="text-[9px] bg-amber-400/30 text-amber-300 font-extrabold px-2 py-0.5 rounded-full border border-amber-400/40 uppercase">
                                SUPREME OWNER
                              </span>
                            )}
                          </div>

                          <div className="text-[11px] text-[#888] flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                            <span>📍 {u.city}, {u.country}</span>
                            <span>•</span>
                            <span className="text-[#AAA]">{u.email}</span>
                            {u.phone && (
                              <>
                                <span>•</span>
                                <span className="text-emerald-400">📞 {u.phone}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Controls: Role selector, Plan switcher, Verify toggle, Ban button */}
                      <div className="flex flex-wrap items-center gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-[#222]">
                        {/* Role Selector */}
                        <div className="flex items-center space-x-1">
                          <span className="text-[10px] text-[#666]">Quyền:</span>
                          <select
                            value={u.role}
                            disabled={isOwen}
                            onChange={e => handleChangeRole(u.id, e.target.value as any)}
                            className="py-1 px-2 rounded-lg bg-[#181818] border border-[#333] text-xs text-amber-300 font-bold focus:outline-none disabled:opacity-80"
                          >
                            <option value="owner">👑 Owner</option>
                            <option value="admin">🛡️ Admin</option>
                            <option value="moderator">⚖️ Mod</option>
                            <option value="user">👤 User</option>
                          </select>
                        </div>

                        {/* Plan Selector */}
                        <div className="flex items-center space-x-1">
                          <span className="text-[10px] text-[#666]">Gói:</span>
                          <select
                            value={u.plan}
                            onChange={e => handleChangePlan(u.id, e.target.value as any)}
                            className="py-1 px-2 rounded-lg bg-[#181818] border border-[#333] text-xs text-indigo-300 font-bold focus:outline-none"
                          >
                            <option value="PREMIUM">💎 PREMIUM</option>
                            <option value="PLUS">⭐ PLUS</option>
                            <option value="FREE">🌱 FREE</option>
                          </select>
                        </div>

                        {/* Verification toggle */}
                        <button
                          onClick={() => handleToggleVerification(u.id)}
                          className={`p-1.5 rounded-xl border transition ${
                            u.isVerified
                              ? 'bg-emerald-950 border-emerald-800 text-emerald-400'
                              : 'bg-[#181818] border-[#333] text-[#777] hover:text-white'
                          }`}
                          title="Cấp/Hủy tích xanh xác minh"
                        >
                          <UserCheck className="w-4 h-4" />
                        </button>

                        {/* Ban / Unban */}
                        {!isOwen && (
                          <button
                            onClick={() => handleToggleBan(u.id)}
                            className={`p-1.5 rounded-xl border transition ${
                              u.isBanned
                                ? 'bg-rose-950 border-rose-800 text-rose-400'
                                : 'bg-[#181818] border-[#333] text-[#777] hover:text-rose-400'
                            }`}
                            title={u.isBanned ? 'Khôi phục tài khoản' : 'Khóa tài khoản'}
                          >
                            <UserX className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: MODERATION REPORTS */}
          {activeTab === 'reports' && (
            <div className="space-y-3">
              {reports.length === 0 ? (
                <div className="text-center py-12 text-[#666] text-xs bg-[#111] rounded-3xl border border-[#1F1F1F]">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                  <p className="text-white font-bold">Tất cả an toàn!</p>
                  <p className="text-[#666] mt-0.5">Không có báo cáo vi phạm nào đang chờ xử lý.</p>
                </div>
              ) : (
                reports.map(rep => (
                  <div
                    key={rep.id}
                    className="p-4 rounded-2xl bg-[#111] border border-[#1F1F1F] space-y-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-rose-950 border border-rose-800 text-rose-400 font-bold uppercase text-[10px]">
                          {rep.category.replace(/_/g, ' ')}
                        </span>
                        <span className="font-bold text-white text-sm">
                          Mục tiêu bị báo cáo: {rep.reportedUserName}
                        </span>
                      </div>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        rep.status === 'pending'
                          ? 'bg-amber-950 text-amber-300 border border-amber-800'
                          : 'bg-[#181818] text-[#888]'
                      }`}>
                        {rep.status.toUpperCase()}
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-[#080808] border border-[#222] text-[#CCC] italic">
                      &quot;{rep.details}&quot;
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-[#666] pt-1">
                      <span>Báo cáo vào: {new Date(rep.createdAt).toLocaleString()}</span>
                      {rep.status === 'pending' && (
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleResolveReport(rep.id, 'dismiss')}
                            className="px-3 py-1.5 rounded-xl bg-[#1F1F1F] hover:bg-[#2A2A2A] text-[#AAA] hover:text-white font-semibold transition"
                          >
                            Bỏ Qua Báo Cáo
                          </button>
                          <button
                            onClick={() => handleResolveReport(rep.id, 'ban')}
                            className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold transition shadow-lg shadow-rose-950/40"
                          >
                            Khóa Người Dùng (Ban)
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 3: BROADCAST NOTIFICATION */}
          {activeTab === 'broadcast' && (
            <div className="space-y-5 max-w-2xl mx-auto py-2">
              <div className="p-5 rounded-3xl bg-[#111] border border-[#1F1F1F]">
                <div className="flex items-center space-x-2.5 mb-2">
                  <Megaphone className="w-5 h-5 text-indigo-400" />
                  <h3 className="text-base font-bold text-white">Gửi Thông Báo Hệ Thống Toàn Cầu</h3>
                </div>
                <p className="text-xs text-[#888] mb-4">
                  Gửi thông báo trực tiếp đến hộp thư của tất cả người dùng trên toàn thế giới với quyền hạn Chủ App Tối Cao.
                </p>

                {broadcastSuccess && (
                  <div className="mb-4 p-3 rounded-2xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Thông báo đã được phát thành công tới toàn bộ người dùng!</span>
                  </div>
                )}

                <form onSubmit={handleSendBroadcast} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                      Tiêu đề thông báo
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 🌟 Cập nhật BEYOND: Tính năng Live Stream & Gọi Video đã mở!"
                      value={broadcastTitle}
                      onChange={e => setBroadcastTitle(e.target.value)}
                      className="w-full p-3 rounded-xl bg-[#0A0A0A] border border-[#2A2A2A] text-xs text-white placeholder-[#555] focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                      Nội dung thông báo
                    </label>
                    <textarea
                      rows={4}
                      placeholder="e.g. Chào mừng các bạn đến với bản cập nhật mới nhất từ Founder Owen..."
                      value={broadcastMessage}
                      onChange={e => setBroadcastMessage(e.target.value)}
                      className="w-full p-3 rounded-xl bg-[#0A0A0A] border border-[#2A2A2A] text-xs text-white placeholder-[#555] focus:outline-none focus:border-indigo-500 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-amber-600 hover:from-indigo-500 hover:to-amber-500 text-white font-bold text-xs shadow-xl shadow-indigo-950/40 transition flex items-center justify-center space-x-2"
                  >
                    <Megaphone className="w-4 h-4" />
                    <span>Phát Thông Báo Toàn Hệ Thống</span>
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 4: METRICS & SYSTEM HEALTH */}
          {activeTab === 'metrics' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-[#111] border border-[#1F1F1F] text-center">
                  <div className="text-[10px] text-[#888] uppercase font-bold tracking-wider">Tổng Tài Khoản</div>
                  <div className="text-2xl font-black text-amber-400 mt-1">{users.length}</div>
                </div>

                <div className="p-4 rounded-2xl bg-[#111] border border-[#1F1F1F] text-center">
                  <div className="text-[10px] text-[#888] uppercase font-bold tracking-wider">VIP Premium</div>
                  <div className="text-2xl font-black text-indigo-400 mt-1">
                    {users.filter(u => u.plan === 'PREMIUM').length}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#111] border border-[#1F1F1F] text-center">
                  <div className="text-[10px] text-[#888] uppercase font-bold tracking-wider">Live Streams</div>
                  <div className="text-2xl font-black text-rose-400 mt-1">
                    {storageService.getLiveStreams().length}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#111] border border-[#1F1F1F] text-center">
                  <div className="text-[10px] text-[#888] uppercase font-bold tracking-wider">Tương Thích Ghép Đôi</div>
                  <div className="text-2xl font-black text-emerald-400 mt-1">
                    {storageService.getMatches().length}
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-3xl bg-[#111] border border-[#1F1F1F] space-y-3 text-xs">
                <div className="flex items-center space-x-2 font-bold text-white text-sm">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span>Trí Tuệ Nhân Tạo AI Engine & Security Guardian</span>
                </div>
                <div className="flex items-center space-x-2 text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Gemini 2.5 Flash API active with local fallback heuristics</span>
                </div>
                <p className="text-[11px] text-[#888] leading-relaxed">
                  Thuật toán tương thích 8 chiều (8-factor multi-dimensional weighted scoring) phân tích tính cách, mức độ hướng ngoại, sở thích du lịch, và ngôn ngữ với độ chính xác cao.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
