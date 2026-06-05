export interface UserProfile {
  id: string;
  username: string;
  fullName: string;
  headline: string;
  skills: string[];
  industry: string;
  bio: string;
  avatarUrl: string;
  isPremium: boolean;
  connectionsCount: number;
  location: string;
  encryptedPasswordHash?: string; // Encrypted password/phrase
  secretKeyPhrase?: string; // Phrase used to encrypt/decrypt sensitive data
  joinedAt: string;
}

export interface Attachment {
  name: string;
  size: number;
  type: string;
  encryptedData: string; // Base64 simulated/real encrypted data
  encryptionKeyHint: string; // Hint for decryption
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: string;
  isEncrypted: boolean;
  attachment?: Attachment;
  read: boolean;
}

export interface Chat {
  id: string;
  participantId: string; // The other user
  messages: Message[];
  lastInteraction: string;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userHeadline: string;
  userAvatar: string;
  content: string;
  timestamp: string;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userHeadline: string;
  userAvatar: string;
  isPremiumUser: boolean;
  content: string;
  mediaUrl?: string;
  mediaType?: "image" | "video";
  likes: string[]; // List of userIds who liked
  comments: Comment[];
  timestamp: string;
}

export interface DailyStat {
  date: string;
  views: number;
  impressions: number;
  searchAppearances: number;
}

export interface AnalyticsData {
  totalViews: number;
  viewsGrowth: number; // percentage
  totalImpressions: number;
  impressionsGrowth: number;
  searchAppearances: number;
  appearancesGrowth: number;
  weeklyEngagement: DailyStat[];
  industryDemographics: { name: string; percentage: number }[];
  visitorTopJobTitles: { title: string; count: number }[];
}

export interface PushNotification {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  type: "message" | "like" | "comment" | "view";
  read: boolean;
  senderName?: string;
  senderAvatar?: string;
}
