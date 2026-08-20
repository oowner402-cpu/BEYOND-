import { SEED_CITY_HUBS, SEED_GROUP_CHATS, SEED_LIVE_STREAMS, SEED_PROFILES, SEED_STORIES, SEED_TRIPS } from '../data/seedData';
import { calculateCompatibility } from './compatibilityEngine';
import {
  AppNotification,
  Block,
  CallSession,
  CallType,
  CityHub,
  GroupChat,
  GroupMessage,
  LiveComment,
  LiveStream,
  Match,
  Message,
  PostComment,
  Report,
  SafeDate,
  Story,
  Trip,
  UserProfile,
  VirtualGift,
} from '../types';

const STORAGE_KEYS = {
  CURRENT_USER: 'beyond_current_user',
  ALL_PROFILES: 'beyond_all_profiles',
  LIKES: 'beyond_likes',
  PASSES: 'beyond_passes',
  MATCHES: 'beyond_matches',
  MESSAGES: 'beyond_messages',
  TRIPS: 'beyond_trips',
  SAFE_DATES: 'beyond_safe_dates',
  REPORTS: 'beyond_reports',
  BLOCKS: 'beyond_blocks',
  STORIES: 'beyond_stories',
  LIVE_STREAMS: 'beyond_live_streams',
  GROUP_CHATS: 'beyond_group_chats',
  NOTIFICATIONS: 'beyond_notifications',
};

class StorageService {
  private currentUser: UserProfile | null = null;
  private profiles: UserProfile[] = [];
  private matches: Match[] = [];
  private messages: Message[] = [];
  private trips: Trip[] = [];
  private safeDates: SafeDate[] = [];
  private reports: Report[] = [];
  private blocks: Block[] = [];
  private stories: Story[] = [];
  private liveStreams: LiveStream[] = [];
  private groupChats: GroupChat[] = [];
  private activeCall: CallSession | null = null;
  private notifications: AppNotification[] = [];
  private listeners: (() => void)[] = [];

  constructor() {
    this.init();
  }

  private init() {
    try {
      // 1. Profiles
      const storedProfiles = localStorage.getItem(STORAGE_KEYS.ALL_PROFILES);
      if (storedProfiles) {
        this.profiles = JSON.parse(storedProfiles);
      } else {
        this.profiles = [...SEED_PROFILES];
      }

      // Ensure Supreme Owner Owen is always present with full owner credentials
      const owenIndex = this.profiles.findIndex(
        p => p.id === 'user_owen_supreme_owner' || p.email.toLowerCase() === 'oowner402@gmail.com'
      );
      const owenProfile = SEED_PROFILES[0];
      if (owenIndex === -1) {
        this.profiles.unshift(owenProfile);
      } else {
        this.profiles[owenIndex] = {
          ...this.profiles[owenIndex],
          role: 'owner',
          phone: '0877 06 5534',
          email: 'oowner402@gmail.com',
          firstName: 'Owen',
          plan: 'PREMIUM',
          isVerified: true,
          customTitle: 'Chủ App Tối Cao (Supreme App Owner)',
        };
      }
      this.saveProfiles();

      // 2. Current User
      const storedUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      if (storedUser) {
        this.currentUser = JSON.parse(storedUser);
        if (this.currentUser && (this.currentUser.id === 'user_owen_supreme_owner' || this.currentUser.email === 'oowner402@gmail.com')) {
          this.currentUser.role = 'owner';
          this.currentUser.phone = '0877 06 5534';
          this.currentUser.plan = 'PREMIUM';
          this.currentUser.isVerified = true;
          this.currentUser.customTitle = 'Chủ App Tối Cao (Supreme App Owner)';
        }
      } else {
        // Default logged-in user: Owen (Supreme App Owner)
        this.currentUser = this.profiles[0];
        this.saveCurrentUser();
      }

      // 3. Matches
      const storedMatches = localStorage.getItem(STORAGE_KEYS.MATCHES);
      if (storedMatches) {
        this.matches = JSON.parse(storedMatches);
      } else {
        // Create initial default matches between Alex & Daniel, and Alex & Natt
        if (this.profiles.length >= 4) {
          const compat1 = calculateCompatibility(this.profiles[0], this.profiles[1]);
          const compat2 = calculateCompatibility(this.profiles[0], this.profiles[3]);
          this.matches = [
            {
              id: 'match_alex_daniel',
              userAId: this.profiles[0].id,
              userBId: this.profiles[1].id,
              matchedAt: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
              compatibilityScore: compat1.score,
              compatibilityReasons: compat1.reasons,
              lastMessage: 'Hey Alex! Would love to show you some surf coffee spots when you visit.',
              lastMessageAt: '2h ago',
              unreadCount: 1,
            },
            {
              id: 'match_alex_natt',
              userAId: this.profiles[0].id,
              userBId: this.profiles[3].id,
              matchedAt: new Date(Date.now() - 3600 * 1000 * 48).toISOString(),
              compatibilityScore: compat2.score,
              compatibilityReasons: compat2.reasons,
              lastMessage: 'Saw your trip to Bangkok next month! Let me know if you want dessert recs 🍰',
              lastMessageAt: '1d ago',
            },
          ];
          this.saveMatches();
        }
      }

      // 4. Messages
      const storedMessages = localStorage.getItem(STORAGE_KEYS.MESSAGES);
      if (storedMessages) {
        this.messages = JSON.parse(storedMessages);
      } else {
        this.messages = [
          {
            id: 'msg_1',
            conversationId: 'match_alex_daniel',
            senderId: 'user_daniel_danang',
            receiverId: 'user_alex_tokyo',
            content: 'Chào bạn! Your architecture work in Tokyo looks incredible ✨',
            translatedContent: {
              en: 'Hello! Your architecture work in Tokyo looks incredible ✨',
            },
            createdAt: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
          },
          {
            id: 'msg_2',
            conversationId: 'match_alex_daniel',
            senderId: 'user_alex_tokyo',
            receiverId: 'user_daniel_danang',
            content: 'Thank you Daniel! I really want to visit Da Nang and catch sunrise waves soon ☕🌊',
            translatedContent: {
              vi: 'Cảm ơn Daniel! Mình thực sự muốn đến thăm Đà Nẵng và đón bình minh lướt sóng sớm ☕🌊',
            },
            createdAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
          },
          {
            id: 'msg_3',
            conversationId: 'match_alex_daniel',
            senderId: 'user_daniel_danang',
            receiverId: 'user_alex_tokyo',
            content: 'Hey Alex! Would love to show you some surf coffee spots when you visit.',
            translatedContent: {
              en: 'Hey Alex! Would love to show you some surf coffee spots when you visit.',
            },
            createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
          },
          {
            id: 'msg_4',
            conversationId: 'match_alex_natt',
            senderId: 'user_natt_bangkok',
            receiverId: 'user_alex_tokyo',
            content: 'Saw your trip to Bangkok next month! Let me know if you want dessert recs 🍰',
            createdAt: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
          },
        ];
        this.saveMessages();
      }

      // 5. Trips
      const storedTrips = localStorage.getItem(STORAGE_KEYS.TRIPS);
      if (storedTrips) {
        this.trips = JSON.parse(storedTrips);
      } else {
        this.trips = [...SEED_TRIPS];
        this.saveTrips();
      }

      // 6. Safe Dates
      const storedSafeDates = localStorage.getItem(STORAGE_KEYS.SAFE_DATES);
      if (storedSafeDates) {
        this.safeDates = JSON.parse(storedSafeDates);
      } else {
        this.safeDates = [
          {
            id: 'safedate_1',
            userId: 'user_alex_tokyo',
            partnerName: 'Daniel',
            partnerPhoto: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80',
            meetingTime: new Date(Date.now() + 3600 * 1000 * 48).toISOString(),
            locationName: 'Fuglen Tokyo (Yoyogi Park cafe)',
            durationHours: 2,
            emergencyContact: {
              name: 'Kenji S.',
              phoneOrEmail: '+81 90-1234-5678',
            },
            notes: 'Sitting at the outdoor terrace. Check in after 2 hours.',
            status: 'active',
            createdAt: new Date().toISOString(),
          },
        ];
        this.saveSafeDates();
      }

      // 7. Stories
      const storedStories = localStorage.getItem(STORAGE_KEYS.STORIES);
      if (storedStories) {
        this.stories = JSON.parse(storedStories);
      } else {
        this.stories = [...SEED_STORIES];
        this.saveStories();
      }

      // 8. Live Streams
      const storedStreams = localStorage.getItem(STORAGE_KEYS.LIVE_STREAMS);
      if (storedStreams) {
        this.liveStreams = JSON.parse(storedStreams);
      } else {
        this.liveStreams = [...SEED_LIVE_STREAMS];
        this.saveLiveStreams();
      }

      // 9. Group Chats
      const storedGroupChats = localStorage.getItem(STORAGE_KEYS.GROUP_CHATS);
      if (storedGroupChats) {
        this.groupChats = JSON.parse(storedGroupChats);
      } else {
        this.groupChats = [...SEED_GROUP_CHATS];
        this.saveGroupChats();
      }

      // 10. Notifications
      const storedNotifs = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
      if (storedNotifs) {
        this.notifications = JSON.parse(storedNotifs);
      } else {
        this.notifications = [
          {
            id: 'notif_1',
            userId: 'user_alex_tokyo',
            type: 'match',
            title: "It's a Match! ✨",
            body: "You and Daniel matched with a 94% compatibility score.",
            relatedUserId: 'user_daniel_danang',
            relatedUserName: 'Daniel',
            relatedUserAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80',
            read: false,
            createdAt: '2h ago',
          },
          {
            id: 'notif_2',
            userId: 'user_alex_tokyo',
            type: 'travel_match',
            title: 'Traveler in Bangkok ✈️',
            body: 'Daniel is also traveling to Tokyo during your dates in October.',
            relatedUserId: 'user_daniel_danang',
            relatedUserName: 'Daniel',
            read: true,
            createdAt: '1d ago',
          },
        ];
        this.saveNotifications();
      }
    } catch (e) {
      console.warn('LocalStorage error, using memory fallback:', e);
    }
  }

  // Subscribe to updates
  subscribe(callback: () => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  // Current User
  getCurrentUser(): UserProfile | null {
    return this.currentUser;
  }

  setCurrentUser(user: UserProfile | null) {
    this.currentUser = user;
    this.saveCurrentUser();
    if (user) {
      // also update in profiles list
      const idx = this.profiles.findIndex(p => p.id === user.id);
      if (idx >= 0) {
        this.profiles[idx] = user;
      } else {
        this.profiles.push(user);
      }
      this.saveProfiles();
    }
    this.notify();
  }

  updateCurrentUser(updates: Partial<UserProfile>) {
    if (!this.currentUser) return;
    this.currentUser = { ...this.currentUser, ...updates, updatedAt: new Date().toISOString() };
    this.setCurrentUser(this.currentUser);
  }

  // Profiles
  getAllProfiles(): UserProfile[] {
    const blockedIds = new Set(this.blocks.filter(b => b.blockerId === this.currentUser?.id).map(b => b.blockedUserId));
    return this.profiles.filter(p => !blockedIds.has(p.id) && !p.isBanned && !p.isSuspended);
  }

  getProfileById(id: string): UserProfile | undefined {
    return this.profiles.find(p => p.id === id);
  }

  // Matches & Swiping
  likeUser(targetUserId: string): { isMatch: boolean; match?: Match } {
    if (!this.currentUser) return { isMatch: false };

    // Record like
    const rawLikes = localStorage.getItem(STORAGE_KEYS.LIKES);
    const likes: { senderId: string; receiverId: string }[] = rawLikes ? JSON.parse(rawLikes) : [];
    likes.push({ senderId: this.currentUser.id, receiverId: targetUserId });
    localStorage.setItem(STORAGE_KEYS.LIKES, JSON.stringify(likes));

    // Check if target user already liked current user (mutual like)
    const targetUser = this.getProfileById(targetUserId);
    const targetLikesMe = likes.some(l => l.senderId === targetUserId && l.receiverId === this.currentUser?.id) ||
      // Seed profiles auto reciprocate if target is Alex, Daniel, Natt, Michael for demo magic
      ['user_daniel_danang', 'user_natt_bangkok', 'user_michael_nyc', 'user_mateo_madrid'].includes(targetUserId);

    if (targetLikesMe && targetUser) {
      // Check if match already exists
      let match = this.matches.find(
        m => (m.userAId === this.currentUser?.id && m.userBId === targetUserId) ||
             (m.userBId === this.currentUser?.id && m.userAId === targetUserId)
      );

      if (!match) {
        const compat = calculateCompatibility(this.currentUser, targetUser);
        match = {
          id: `match_${Date.now()}`,
          userAId: this.currentUser.id,
          userBId: targetUserId,
          matchedAt: new Date().toISOString(),
          compatibilityScore: compat.score,
          compatibilityReasons: compat.reasons,
          unreadCount: 0,
        };
        this.matches.unshift(match);
        this.saveMatches();

        // Send push notification
        this.addNotification({
          id: `notif_${Date.now()}`,
          userId: this.currentUser.id,
          type: 'match',
          title: "It's a Match! ✨",
          body: `You and ${targetUser.firstName} matched with ${compat.score}% compatibility!`,
          relatedUserId: targetUser.id,
          relatedUserName: targetUser.firstName,
          relatedUserAvatar: targetUser.photos[0]?.url,
          read: false,
          createdAt: 'Just now',
        });
      }

      this.notify();
      return { isMatch: true, match };
    }

    this.notify();
    return { isMatch: false };
  }

  passUser(targetUserId: string) {
    if (!this.currentUser) return;
    const rawPasses = localStorage.getItem(STORAGE_KEYS.PASSES);
    const passes: { senderId: string; receiverId: string }[] = rawPasses ? JSON.parse(rawPasses) : [];
    passes.push({ senderId: this.currentUser.id, receiverId: targetUserId });
    localStorage.setItem(STORAGE_KEYS.PASSES, JSON.stringify(passes));
    this.notify();
  }

  getMatches(): Match[] {
    if (!this.currentUser) return [];
    return this.matches.filter(m => m.userAId === this.currentUser?.id || m.userBId === this.currentUser?.id);
  }

  getMatchById(id: string): Match | undefined {
    return this.matches.find(m => m.id === id);
  }

  // Messages
  getMessagesForMatch(matchId: string): Message[] {
    return this.messages.filter(m => m.conversationId === matchId);
  }

  sendMessage(params: { matchId: string; content: string; receiverId: string; imageUrl?: string }): Message {
    if (!this.currentUser) throw new Error('Not authenticated');

    const newMsg: Message = {
      id: `msg_${Date.now()}`,
      conversationId: params.matchId,
      senderId: this.currentUser.id,
      receiverId: params.receiverId,
      content: params.content,
      imageUrl: params.imageUrl,
      createdAt: new Date().toISOString(),
    };

    this.messages.push(newMsg);
    this.saveMessages();

    // Update match last message
    const match = this.matches.find(m => m.id === params.matchId);
    if (match) {
      match.lastMessage = params.content;
      match.lastMessageAt = 'Just now';
      this.saveMatches();
    }

    this.notify();
    return newMsg;
  }

  // Trips
  getTrips(): Trip[] {
    return this.trips;
  }

  createTrip(tripData: Omit<Trip, 'id' | 'createdAt'>): Trip {
    const newTrip: Trip = {
      ...tripData,
      id: `trip_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    this.trips.unshift(newTrip);
    this.saveTrips();
    this.notify();
    return newTrip;
  }

  deleteTrip(tripId: string) {
    this.trips = this.trips.filter(t => t.id !== tripId);
    this.saveTrips();
    this.notify();
  }

  // Safe Dates
  getSafeDates(): SafeDate[] {
    if (!this.currentUser) return [];
    return this.safeDates.filter(s => s.userId === this.currentUser?.id);
  }

  createSafeDate(data: Omit<SafeDate, 'id' | 'createdAt'>): SafeDate {
    const newSafeDate: SafeDate = {
      ...data,
      id: `safedate_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    this.safeDates.unshift(newSafeDate);
    this.saveSafeDates();
    this.notify();
    return newSafeDate;
  }

  updateSafeDateStatus(id: string, status: SafeDate['status']) {
    const sd = this.safeDates.find(s => s.id === id);
    if (sd) {
      sd.status = status;
      this.saveSafeDates();
      this.notify();
    }
  }

  // Moderation & Safety
  reportUser(reportData: Omit<Report, 'id' | 'createdAt' | 'status'>): Report {
    const newReport: Report = {
      ...reportData,
      id: `rep_${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    this.reports.unshift(newReport);
    localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(this.reports));
    this.notify();
    return newReport;
  }

  getAllReports(): Report[] {
    return this.reports;
  }

  getReports(): Report[] {
    return this.reports;
  }

  updateReportStatus(reportId: string, status: Report['status']) {
    const rep = this.reports.find(r => r.id === reportId);
    if (rep) {
      rep.status = status;
      localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(this.reports));
      this.notify();
    }
  }

  resolveReport(reportId: string, status: Report['status']) {
    this.updateReportStatus(reportId, status);
  }

  setUserStatus(userId: string, status: 'active' | 'banned' | 'pending') {
    const profile = this.profiles.find(p => p.id === userId);
    if (profile) {
      profile.isBanned = status === 'banned';
      this.saveProfiles();
      this.notify();
    }
  }

  updateUserRole(userId: string, role: 'user' | 'moderator' | 'admin' | 'owner') {
    const profile = this.profiles.find(p => p.id === userId);
    if (profile) {
      profile.role = role;
      if (this.currentUser?.id === userId) {
        this.currentUser.role = role;
        this.saveCurrentUser();
      }
      this.saveProfiles();
      this.notify();
    }
  }

  updateUserPlan(userId: string, plan: 'FREE' | 'PLUS' | 'PREMIUM') {
    const profile = this.profiles.find(p => p.id === userId);
    if (profile) {
      profile.plan = plan;
      if (this.currentUser?.id === userId) {
        this.currentUser.plan = plan;
        this.saveCurrentUser();
      }
      this.saveProfiles();
      this.notify();
    }
  }

  broadcastSystemNotification(title: string, body: string) {
    const newNotif: AppNotification = {
      id: 'notif_sys_' + Date.now(),
      userId: 'all',
      type: 'system',
      title,
      body,
      createdAt: 'Just now',
      read: false,
    };
    this.notifications.unshift(newNotif);
    this.saveNotifications();
    this.notify();
  }

  isSupremeOwner(user?: UserProfile | null): boolean {
    const u = user || this.currentUser;
    if (!u) return false;
    return (
      u.role === 'owner' ||
      u.email.toLowerCase() === 'oowner402@gmail.com' ||
      u.id === 'user_owen_supreme_owner' ||
      (u.phone && u.phone.replace(/\s+/g, '') === '0877065534')
    );
  }

  isAdminOrOwner(user?: UserProfile | null): boolean {
    const u = user || this.currentUser;
    if (!u) return false;
    return u.role === 'owner' || u.role === 'admin' || this.isSupremeOwner(u);
  }

  blockUser(blockedUserId: string) {
    if (!this.currentUser) return;
    const newBlock: Block = {
      id: `block_${Date.now()}`,
      blockerId: this.currentUser.id,
      blockedUserId,
      createdAt: new Date().toISOString(),
    };
    this.blocks.push(newBlock);
    localStorage.setItem(STORAGE_KEYS.BLOCKS, JSON.stringify(this.blocks));
    // Also remove any active matches with blocked user
    this.matches = this.matches.filter(
      m => !(
        (m.userAId === this.currentUser?.id && m.userBId === blockedUserId) ||
        (m.userBId === this.currentUser?.id && m.userAId === blockedUserId)
      )
    );
    this.saveMatches();
    this.notify();
  }

  unblockUser(blockedUserId: string) {
    if (!this.currentUser) return;
    this.blocks = this.blocks.filter(b => !(b.blockerId === this.currentUser?.id && b.blockedUserId === blockedUserId));
    localStorage.setItem(STORAGE_KEYS.BLOCKS, JSON.stringify(this.blocks));
    this.notify();
  }

  getBlockedUsers(): string[] {
    if (!this.currentUser) return [];
    return this.blocks.filter(b => b.blockerId === this.currentUser?.id).map(b => b.blockedUserId);
  }

  // City Hubs & Stories / Feed Posts
  getCityHubs(): CityHub[] {
    return SEED_CITY_HUBS;
  }

  getStories(): Story[] {
    return this.stories;
  }

  createStory(data: Omit<Story, 'id' | 'createdAt' | 'likesCount'>): Story {
    const newStory: Story = {
      ...data,
      id: `story_${Date.now()}`,
      likesCount: 0,
      sharesCount: 0,
      comments: [],
      createdAt: 'Just now',
    };
    this.stories.unshift(newStory);
    this.saveStories();
    this.notify();
    return newStory;
  }

  toggleStoryLike(storyId: string): boolean {
    const story = this.stories.find(s => s.id === storyId);
    if (story) {
      if (story.likedByMe) {
        story.likedByMe = false;
        story.likesCount = Math.max(0, story.likesCount - 1);
      } else {
        story.likedByMe = true;
        story.likesCount += 1;

        // If not author, send notification
        if (this.currentUser && story.userId !== this.currentUser.id) {
          this.addNotification({
            id: 'notif_like_' + Date.now(),
            userId: story.userId,
            type: 'post_like',
            title: 'Lượt thích bài viết mới ❤️',
            body: `${this.currentUser.firstName} đã thích bài viết của bạn.`,
            relatedUserId: this.currentUser.id,
            relatedUserName: this.currentUser.firstName,
            relatedUserAvatar: this.currentUser.photos[0]?.url,
            read: false,
            createdAt: 'Just now',
          });
        }
      }
      this.saveStories();
      this.notify();
      return !!story.likedByMe;
    }
    return false;
  }

  addStoryComment(storyId: string, content: string): PostComment | null {
    if (!this.currentUser) return null;
    const story = this.stories.find(s => s.id === storyId);
    if (!story) return null;

    if (!story.comments) {
      story.comments = [];
    }

    const comment: PostComment = {
      id: 'sc_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      userId: this.currentUser.id,
      userName: this.currentUser.firstName,
      userAvatar: this.currentUser.photos[0]?.url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      content,
      createdAt: 'Just now',
      isVerified: this.currentUser.isVerified,
    };

    story.comments.push(comment);
    this.saveStories();

    // Send notification to post creator
    if (story.userId !== this.currentUser.id) {
      this.addNotification({
        id: 'notif_comment_' + Date.now(),
        userId: story.userId,
        type: 'post_like',
        title: 'Bình luận mới trên bài viết 💬',
        body: `${this.currentUser.firstName}: "${content.length > 40 ? content.slice(0, 40) + '...' : content}"`,
        relatedUserId: this.currentUser.id,
        relatedUserName: this.currentUser.firstName,
        relatedUserAvatar: this.currentUser.photos[0]?.url,
        read: false,
        createdAt: 'Just now',
      });
    }

    this.notify();
    return comment;
  }

  shareStory(storyId: string): number {
    const story = this.stories.find(s => s.id === storyId);
    if (story) {
      story.sharesCount = (story.sharesCount || 0) + 1;
      this.saveStories();
      this.notify();
      return story.sharesCount;
    }
    return 0;
  }

  deleteStory(storyId: string): boolean {
    const prevLen = this.stories.length;
    this.stories = this.stories.filter(s => s.id !== storyId);
    if (this.stories.length !== prevLen) {
      this.saveStories();
      this.notify();
      return true;
    }
    return false;
  }

  // --- LOCATION & NEARBY SEARCH (QUANH TA BẰNG ĐỊNH VỊ) ---
  calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c;
    return Math.round(d * 10) / 10;
  }

  updateCurrentUserLocation(lat: number, lon: number, cityName?: string, districtName?: string) {
    if (!this.currentUser) return;
    this.currentUser.latitude = lat;
    this.currentUser.longitude = lon;
    if (cityName) this.currentUser.city = cityName;
    if (districtName) this.currentUser.approximateLocationName = districtName;

    // Update in profiles array too
    const idx = this.profiles.findIndex(p => p.id === this.currentUser?.id);
    if (idx !== -1) {
      this.profiles[idx] = { ...this.currentUser };
      this.saveProfiles();
    }
    this.saveCurrentUser();
    this.notify();
  }

  getNearbyProfiles(params?: {
    userLat?: number;
    userLon?: number;
    maxRadiusKm?: number;
    onlineOnly?: boolean;
    hasPhotoOnly?: boolean;
  }): (UserProfile & { distanceKm: number })[] {
    const currentLat = params?.userLat ?? this.currentUser?.latitude ?? 10.7769;
    const currentLon = params?.userLon ?? this.currentUser?.longitude ?? 106.7009;
    const maxRadius = params?.maxRadiusKm ?? 50000;
    const blocked = this.getBlockedUsers();

    return this.profiles
      .filter(p => {
        if (p.id === this.currentUser?.id) return false;
        if (blocked.includes(p.id)) return false;
        if (p.isBanned || p.isSuspended) return false;
        if (params?.onlineOnly && !p.isOnline) return false;
        if (params?.hasPhotoOnly && (!p.photos || p.photos.length === 0)) return false;
        return true;
      })
      .map(p => {
        const pLat = p.latitude ?? (p.city === 'Ho Chi Minh City' ? 10.7769 : p.city === 'Da Nang' ? 16.0544 : p.city === 'Bangkok' ? 13.7563 : 35.6762);
        const pLon = p.longitude ?? (p.city === 'Ho Chi Minh City' ? 106.7009 : p.city === 'Da Nang' ? 108.2022 : p.city === 'Bangkok' ? 100.5018 : 139.6503);
        const distanceKm = this.calculateDistanceKm(currentLat, currentLon, pLat, pLon);
        return {
          ...p,
          latitude: pLat,
          longitude: pLon,
          distanceKm,
        };
      })
      .filter(p => p.distanceKm <= maxRadius)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }

  // --- PROFILE PHOTO & AVATAR MANAGEMENT ---
  addProfilePhoto(url: string, setPrimary: boolean = false) {
    if (!this.currentUser) return;
    const newPhoto = {
      id: 'photo_' + Date.now(),
      url,
      isPrimary: setPrimary || this.currentUser.photos.length === 0,
      order: this.currentUser.photos.length + 1,
      moderationStatus: 'approved' as const,
    };

    if (setPrimary) {
      this.currentUser.photos.forEach(p => (p.isPrimary = false));
    }

    this.currentUser.photos.push(newPhoto);
    this.updateUserInAllList(this.currentUser);
    this.saveCurrentUser();
    this.notify();
  }

  setPrimaryAvatar(photoId: string) {
    if (!this.currentUser) return;
    let found = false;
    this.currentUser.photos.forEach(p => {
      if (p.id === photoId) {
        p.isPrimary = true;
        found = true;
      } else {
        p.isPrimary = false;
      }
    });

    if (found) {
      // Re-order so primary is first
      this.currentUser.photos.sort((a, b) => (b.isPrimary ? 1 : 0) - (a.isPrimary ? 1 : 0));
      this.updateUserInAllList(this.currentUser);
      this.saveCurrentUser();
      this.notify();
    }
  }

  deleteProfilePhoto(photoId: string) {
    if (!this.currentUser || this.currentUser.photos.length <= 1) return;
    this.currentUser.photos = this.currentUser.photos.filter(p => p.id !== photoId);
    if (!this.currentUser.photos.some(p => p.isPrimary) && this.currentUser.photos.length > 0) {
      this.currentUser.photos[0].isPrimary = true;
    }
    this.updateUserInAllList(this.currentUser);
    this.saveCurrentUser();
    this.notify();
  }

  private updateUserInAllList(user: UserProfile) {
    const idx = this.profiles.findIndex(p => p.id === user.id);
    if (idx !== -1) {
      this.profiles[idx] = { ...user };
      this.saveProfiles();
    }
  }

  // --- MATCHES & MESSAGES ---
  createMatch(
    userAId: string,
    userBId: string,
    compatibilityScore: number = 95,
    reasons: string[] = ['Tương thích phong cách sống và sở thích']
  ): Match {
    const existing = this.matches.find(
      m => (m.userAId === userAId && m.userBId === userBId) || (m.userAId === userBId && m.userBId === userAId)
    );
    if (existing) return existing;

    const newMatch: Match = {
      id: 'match_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      userAId,
      userBId,
      matchedAt: new Date().toISOString(),
      compatibilityScore,
      compatibilityReasons: reasons,
      lastMessage: 'Đã ghép đôi! Hãy gửi lời chào ✨',
      lastMessageAt: 'Vừa xong',
    };
    this.matches.unshift(newMatch);
    this.saveMatches();
    this.notify();
    return newMatch;
  }

  // --- GROUP CHATS MANAGEMENT (TRÒ CHUYỆN NHÓM) ---
  getGroupChats(): GroupChat[] {
    return this.groupChats;
  }

  getGroupChatById(id: string): GroupChat | undefined {
    return this.groupChats.find(g => g.id === id);
  }

  createGroupChat(params: {
    name: string;
    description: string;
    avatarUrl?: string;
    topic?: string;
    city?: string;
    category?: string;
    isPublic?: boolean;
    initialMemberIds?: string[];
  }): GroupChat {
    if (!this.currentUser) throw new Error('Not authenticated');

    const memberIds = Array.from(new Set([this.currentUser.id, ...(params.initialMemberIds || [])]));

    const newGroup: GroupChat = {
      id: 'group_' + Date.now(),
      name: params.name,
      description: params.description,
      avatarUrl: params.avatarUrl || 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=600&q=80',
      creatorId: this.currentUser.id,
      creatorName: this.currentUser.firstName,
      city: params.city,
      category: params.category,
      topic: params.topic || 'General Discussion',
      isPublic: params.isPublic !== undefined ? params.isPublic : true,
      memberIds,
      createdAt: new Date().toISOString(),
      lastMessage: 'Nhóm chat đã được tạo thành công!',
      lastMessageAt: 'Just now',
      messages: [
        {
          id: 'gm_' + Date.now(),
          groupId: 'group_' + Date.now(),
          senderId: this.currentUser.id,
          senderName: this.currentUser.firstName,
          senderAvatar: this.currentUser.photos[0]?.url || '',
          content: `🎉 ${this.currentUser.firstName} đã tạo nhóm trò chuyện "${params.name}". Chào mừng mọi người tham gia!`,
          createdAt: 'Just now',
        },
      ],
    };

    this.groupChats.unshift(newGroup);
    this.saveGroupChats();

    // Broadcast notification to invited members
    memberIds.forEach(mId => {
      if (mId !== this.currentUser?.id) {
        this.addNotification({
          id: 'notif_grp_' + Date.now() + '_' + mId,
          userId: mId,
          type: 'group_chat',
          title: 'Lời mời tham gia nhóm 👥',
          body: `${this.currentUser?.firstName} đã thêm bạn vào nhóm "${params.name}".`,
          relatedUserId: this.currentUser?.id,
          relatedUserName: this.currentUser?.firstName,
          relatedUserAvatar: this.currentUser?.photos[0]?.url,
          read: false,
          createdAt: 'Just now',
        });
      }
    });

    this.notify();
    return newGroup;
  }

  sendGroupMessage(
    paramsOrGroupId: string | { groupId: string; content: string; mediaUrl?: string; mediaType?: 'image' | 'video' },
    maybeContent?: string
  ): GroupChat | null {
    if (!this.currentUser) throw new Error('Not authenticated');

    const groupId = typeof paramsOrGroupId === 'string' ? paramsOrGroupId : paramsOrGroupId.groupId;
    const content = typeof paramsOrGroupId === 'string' ? (maybeContent || '') : paramsOrGroupId.content;
    const mediaUrl = typeof paramsOrGroupId === 'object' ? paramsOrGroupId.mediaUrl : undefined;
    const mediaType = typeof paramsOrGroupId === 'object' ? paramsOrGroupId.mediaType : undefined;

    const group = this.groupChats.find(g => g.id === groupId);
    if (!group) return null;

    if (!group.memberIds.includes(this.currentUser.id)) {
      group.memberIds.push(this.currentUser.id);
    }

    const newMsg: GroupMessage = {
      id: 'gm_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      groupId,
      senderId: this.currentUser.id,
      senderName: this.currentUser.firstName,
      senderAvatar: this.currentUser.photos[0]?.url || '',
      content,
      mediaUrl,
      mediaType,
      createdAt: 'Just now',
    };

    group.messages.push(newMsg);
    group.lastMessage = content || (mediaType === 'video' ? '📹 Đã gửi một video' : '📷 Đã gửi một ảnh');
    group.lastMessageAt = 'Just now';

    this.saveGroupChats();
    this.notify();
    return group;
  }

  joinGroupChat(groupId: string) {
    if (!this.currentUser) return;
    const group = this.groupChats.find(g => g.id === groupId);
    if (group && !group.memberIds.includes(this.currentUser.id)) {
      group.memberIds.push(this.currentUser.id);
      this.sendGroupMessage({
        groupId,
        content: `👋 ${this.currentUser.firstName} đã tham gia nhóm chat!`,
      });
      this.saveGroupChats();
      this.notify();
    }
  }

  leaveGroupChat(groupId: string) {
    if (!this.currentUser) return;
    const group = this.groupChats.find(g => g.id === groupId);
    if (group) {
      group.memberIds = group.memberIds.filter(id => id !== this.currentUser?.id);
      this.saveGroupChats();
      this.notify();
    }
  }

  // Notifications
  getNotifications(): AppNotification[] {
    if (!this.currentUser) return [];
    return this.notifications.filter(n => n.userId === this.currentUser?.id);
  }

  addNotification(notif: AppNotification) {
    this.notifications.unshift(notif);
    this.saveNotifications();
    this.notify();
  }

  markAllNotificationsRead() {
    this.notifications.forEach(n => {
      if (n.userId === this.currentUser?.id) n.read = true;
    });
    this.saveNotifications();
    this.notify();
  }

  // Admin operations
  setUserSuspended(userId: string, suspended: boolean) {
    const p = this.profiles.find(u => u.id === userId);
    if (p) {
      p.isSuspended = suspended;
      this.saveProfiles();
      this.notify();
    }
  }

  setUserBanned(userId: string, banned: boolean) {
    const p = this.profiles.find(u => u.id === userId);
    if (p) {
      p.isBanned = banned;
      this.saveProfiles();
      this.notify();
    }
  }

  setUserVerified(userId: string, verified: boolean) {
    const p = this.profiles.find(u => u.id === userId);
    if (p) {
      p.isVerified = verified;
      if (this.currentUser?.id === userId) {
        this.currentUser.isVerified = verified;
        this.saveCurrentUser();
      }
      this.saveProfiles();
      this.notify();
    }
  }

  // --- LIVE STREAMING METHODS ---
  getLiveStreams(): LiveStream[] {
    return this.liveStreams.filter(s => s.status === 'live');
  }

  getLiveStreamById(id: string): LiveStream | undefined {
    return this.liveStreams.find(s => s.id === id);
  }

  createLiveStream(params: {
    title: string;
    category: 'travel' | 'chat' | 'party' | 'qna' | 'music' | 'dating';
    tags: string[];
    coverImage?: string;
  }): LiveStream {
    if (!this.currentUser) throw new Error('No user logged in');
    
    const newStream: LiveStream = {
      id: 'stream_' + Date.now(),
      streamerId: this.currentUser.id,
      streamerName: this.currentUser.firstName,
      streamerAvatar: this.currentUser.photos[0]?.url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      streamerCity: this.currentUser.city,
      streamerCountry: this.currentUser.country,
      isVerified: this.currentUser.isVerified,
      title: params.title,
      category: params.category,
      coverImage: params.coverImage || this.currentUser.photos[0]?.url || 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80',
      viewersCount: 1,
      likesCount: 0,
      tags: params.tags,
      startedAt: 'Just now',
      status: 'live',
      isHost: true,
      comments: [
        {
          id: 'c_welcome',
          userId: 'system',
          userName: 'BEYOND Live',
          userAvatar: '',
          content: '✨ Welcome to your live broadcast! Maintain safety and follow community guidelines.',
          createdAt: 'Just now',
        },
      ],
    };

    this.liveStreams = [newStream, ...this.liveStreams];
    this.saveLiveStreams();
    this.notify();
    return newStream;
  }

  endLiveStream(id: string) {
    const stream = this.liveStreams.find(s => s.id === id);
    if (stream) {
      stream.status = 'ended';
      this.saveLiveStreams();
      this.notify();
    }
  }

  addLiveComment(streamId: string, content: string, gift?: { icon: string; name: string }) {
    if (!this.currentUser) return;
    const stream = this.liveStreams.find(s => s.id === streamId);
    if (stream) {
      const comment: LiveComment = {
        id: 'lc_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        userId: this.currentUser.id,
        userName: this.currentUser.firstName,
        userAvatar: this.currentUser.photos[0]?.url || '',
        content,
        isGift: !!gift,
        giftIcon: gift?.icon,
        giftName: gift?.name,
        createdAt: 'Just now',
      };
      stream.comments.push(comment);
      if (gift) {
        stream.likesCount += 25;
      }
      this.saveLiveStreams();
      this.notify();
    }
  }

  likeLiveStream(streamId: string) {
    const stream = this.liveStreams.find(s => s.id === streamId);
    if (stream) {
      stream.likesCount += 1;
      this.saveLiveStreams();
      this.notify();
    }
  }

  // --- CALLING (VOICE & VIDEO) METHODS ---
  getActiveCall(): CallSession | null {
    return this.activeCall;
  }

  startCall(receiver: UserProfile, type: CallType): CallSession {
    if (!this.currentUser) throw new Error('No user logged in');

    const session: CallSession = {
      id: 'call_' + Date.now(),
      type,
      caller: this.currentUser,
      receiver,
      status: 'initiating',
      startedAt: new Date().toISOString(),
      durationSeconds: 0,
      isMuted: false,
      isVideoOff: false,
      isFrontCamera: true,
      isSpeakerOn: true,
      liveCaptionsEnabled: true,
    };

    this.activeCall = session;
    this.notify();
    return session;
  }

  updateActiveCall(updates: Partial<CallSession>) {
    if (this.activeCall) {
      this.activeCall = { ...this.activeCall, ...updates };
      this.notify();
    }
  }

  endActiveCall() {
    if (this.activeCall) {
      this.activeCall.status = 'ended';
      this.activeCall.endedAt = new Date().toISOString();
      const ended = this.activeCall;
      this.activeCall = null;
      this.notify();
      return ended;
    }
    return null;
  }

  // Helpers
  private saveLiveStreams() {
    try {
      localStorage.setItem(STORAGE_KEYS.LIVE_STREAMS, JSON.stringify(this.liveStreams));
    } catch {}
  }
  private saveProfiles() {
    try {
      localStorage.setItem(STORAGE_KEYS.ALL_PROFILES, JSON.stringify(this.profiles));
    } catch {}
  }

  private saveCurrentUser() {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(this.currentUser));
    } catch {}
  }

  private saveMatches() {
    try {
      localStorage.setItem(STORAGE_KEYS.MATCHES, JSON.stringify(this.matches));
    } catch {}
  }

  private saveMessages() {
    try {
      localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(this.messages));
    } catch {}
  }

  private saveTrips() {
    try {
      localStorage.setItem(STORAGE_KEYS.TRIPS, JSON.stringify(this.trips));
    } catch {}
  }

  private saveSafeDates() {
    try {
      localStorage.setItem(STORAGE_KEYS.SAFE_DATES, JSON.stringify(this.safeDates));
    } catch {}
  }

  private saveStories() {
    try {
      localStorage.setItem(STORAGE_KEYS.STORIES, JSON.stringify(this.stories));
    } catch {}
  }

  private saveGroupChats() {
    try {
      localStorage.setItem(STORAGE_KEYS.GROUP_CHATS, JSON.stringify(this.groupChats));
    } catch {}
  }

  private saveNotifications() {
    try {
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(this.notifications));
    } catch {}
  }
}

export const storageService = new StorageService();
