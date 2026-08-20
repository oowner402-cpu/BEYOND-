export type RelationshipGoal =
  | 'serious'
  | 'open_to_relationship'
  | 'casual'
  | 'friendship'
  | 'travel_buddy'
  | 'not_sure';

export type PersonalityDimension =
  | 'extrovert_introvert' // 1 (introvert) to 5 (extrovert)
  | 'spontaneous_planner'
  | 'communication_frequency' // 1 (occasional) to 5 (constant)
  | 'travel_importance'
  | 'depth_preference'
  | 'social_energy'
  | 'affection_style'
  | 'conflict_style';

export interface PersonalityAnswer {
  questionId: string;
  dimension: PersonalityDimension;
  value: number; // 1 to 5
}

export interface UserPhoto {
  id: string;
  url: string;
  isPrimary: boolean;
  order: number;
  moderationStatus: 'approved' | 'pending' | 'flagged';
  moderationLabels?: string[];
}

export interface Lifestyle {
  drinking?: 'frequently' | 'socially' | 'rarely' | 'never';
  smoking?: 'frequently' | 'socially' | 'rarely' | 'never';
  workout?: 'daily' | 'often' | 'sometimes' | 'never';
  pets?: string[];
  diet?: 'omnivore' | 'vegetarian' | 'vegan' | 'pescatarian' | 'other';
  sleepHabit?: 'early_bird' | 'night_owl' | 'flexible';
}

export interface CompatibilityBreakdown {
  relationshipGoal: number; // 0-100
  personality: number;
  lifestyle: number;
  interests: number;
  communication: number;
  age: number;
  location: number;
  languages: number;
}

export interface CompatibilityResult {
  score: number; // 0-100
  breakdown: CompatibilityBreakdown;
  reasons: string[];
}

export interface Trip {
  id: string;
  userId: string;
  destinationCity: string;
  destinationCountry: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  note?: string;
  isPublic: boolean;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  birthDate: string; // YYYY-MM-DD
  age: number;
  country: string;
  countryCode: string;
  city: string;
  approximateLocationName?: string;
  bio: string;
  relationshipGoal: RelationshipGoal;
  interests: string[];
  languages: string[];
  photos: UserPhoto[];
  personalityAnswers: PersonalityAnswer[];
  personalityTraits: {
    social: number; // 0-100
    spontaneity: number;
    communication: number;
    adventure: number;
    depth: number;
  };
  lifestyle: Lifestyle;
  occupation?: string;
  education?: string;
  height?: number; // cm
  isVerified: boolean;
  verificationPhotoUrl?: string;
  isOnline: boolean;
  lastActive: string;
  incognitoMode: boolean;
  hideExactDistance: boolean;
  hideOnlineStatus: boolean;
  phone?: string;
  customTitle?: string;
  latitude?: number;
  longitude?: number;
  distanceKm?: number;
  plan: 'FREE' | 'PLUS' | 'PREMIUM';
  createdAt: string;
  updatedAt: string;
  role: 'user' | 'admin' | 'moderator' | 'owner';
  isSuspended?: boolean;
  isBanned?: boolean;
}

export interface Match {
  id: string;
  userAId: string;
  userBId: string;
  matchedAt: string;
  compatibilityScore: number;
  compatibilityReasons: string[];
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount?: number;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  content: string;
  translatedContent?: {
    [targetLang: string]: string;
  };
  imageUrl?: string;
  audioDuration?: number;
  createdAt: string;
  readAt?: string;
  isSlangExplained?: boolean;
  slangExplanation?: string;
}

export interface SafeDate {
  id: string;
  userId: string;
  partnerName: string;
  partnerPhoto?: string;
  meetingTime: string; // ISO date string
  locationName: string;
  durationHours: number;
  emergencyContact: {
    name: string;
    phoneOrEmail: string;
  };
  notes?: string;
  status: 'active' | 'completed' | 'triggered_reminder' | 'cancelled';
  createdAt: string;
}

export interface Report {
  id: string;
  reporterId: string;
  reportedUserId: string;
  reportedUserName?: string;
  category:
    | 'fake_profile'
    | 'scam'
    | 'harassment'
    | 'threat'
    | 'blackmail'
    | 'hate_speech'
    | 'sexual_harassment'
    | 'spam'
    | 'underage'
    | 'other';
  details: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string;
}

export interface Block {
  id: string;
  blockerId: string;
  blockedUserId: string;
  createdAt: string;
}

export interface PostComment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  createdAt: string;
  isVerified?: boolean;
}

export interface FeedPost {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userCity: string;
  userCountry: string;
  isVerified?: boolean;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  caption: string;
  category: 'travel' | 'lifestyle' | 'food' | 'culture' | 'event' | 'dating';
  locationName?: string;
  tags: string[];
  likesCount: number;
  likedByMe?: boolean;
  comments: PostComment[];
  sharesCount: number;
  createdAt: string;
}

export interface Story {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userCity: string;
  userCountry: string;
  mediaUrl: string;
  caption: string;
  category: 'travel' | 'lifestyle' | 'food' | 'culture' | 'event';
  mediaType?: 'image' | 'video';
  locationName?: string;
  likesCount: number;
  createdAt: string;
  likedByMe?: boolean;
  comments?: PostComment[];
  sharesCount?: number;
}

export interface GroupMessage {
  id: string;
  groupId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  createdAt: string;
}

export type GroupChatMessage = GroupMessage;

export interface GroupChat {
  id: string;
  name: string;
  description: string;
  avatarUrl: string;
  city?: string;
  creatorId: string;
  creatorName?: string;
  memberIds: string[];
  members?: UserProfile[];
  messages: GroupMessage[];
  lastMessage?: string;
  lastMessageAt?: string;
  topic?: string;
  category?: string;
  createdAt: string;
  isPublic?: boolean;
}

export interface CityHub {
  id: string;
  cityName: string;
  countryName: string;
  coverImage: string;
  memberCount: number;
  activeTravelersCount: number;
  tagline: string;
  safetyRating: number; // 1-5
  topRecommendations: {
    category: 'cafe' | 'nightlife' | 'culture' | 'neighborhood';
    name: string;
    description: string;
  }[];
}

export interface AppNotification {
  id: string;
  userId: string;
  type: 'like' | 'match' | 'message' | 'travel_match' | 'safe_date' | 'verification' | 'system' | 'call' | 'livestream' | 'group_chat' | 'post_like';
  title: string;
  body: string;
  relatedUserId?: string;
  relatedUserName?: string;
  relatedUserAvatar?: string;
  read: boolean;
  createdAt: string;
}

export type CallType = 'voice' | 'video';
export type CallStatus = 'initiating' | 'ringing' | 'connected' | 'ended' | 'declined' | 'missed';

export interface CallSession {
  id: string;
  type: CallType;
  caller: UserProfile;
  receiver: UserProfile;
  status: CallStatus;
  startedAt: string;
  connectedAt?: string;
  endedAt?: string;
  durationSeconds: number;
  isMuted: boolean;
  isVideoOff: boolean;
  isFrontCamera: boolean;
  isSpeakerOn: boolean;
  liveCaptionsEnabled: boolean;
  currentCaption?: string;
  translatedCaption?: string;
}

export interface LiveComment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  isGift?: boolean;
  giftIcon?: string;
  giftName?: string;
  createdAt: string;
}

export interface VirtualGift {
  id: string;
  name: string;
  icon: string;
  coinCost: number;
  description: string;
}

export interface LiveStream {
  id: string;
  streamerId: string;
  streamerName: string;
  streamerAvatar: string;
  streamerCity: string;
  streamerCountry: string;
  isVerified: boolean;
  title: string;
  category: 'travel' | 'chat' | 'party' | 'qna' | 'music' | 'dating';
  coverImage: string;
  streamVideoUrl?: string;
  viewersCount: number;
  likesCount: number;
  tags: string[];
  startedAt: string;
  status: 'live' | 'ended';
  isHost?: boolean;
  comments: LiveComment[];
}
