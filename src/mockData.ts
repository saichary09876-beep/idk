import { UserProfile, Post, Message, AnalyticsData, PushNotification } from "./types";

export const mockUsers: UserProfile[] = [
  {
    id: "user-sarah",
    username: "sarah_jenkins",
    fullName: "Sarah Jenkins",
    headline: "Chief Technology Officer at CloudScale AI Labs 🚀 | Ex-Google Fellow",
    skills: ["Artificial Intelligence", "System Architecture", "TypeScript", "Cloud Computing", "Cyber Security"],
    industry: "Computer Software",
    bio: "Pioneering the future of scalable ML pipelines. Passionate about software craftsmanship, decentralized security, and building global high-performing engineering organizations.",
    avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    isPremium: true,
    connectionsCount: 1420,
    location: "San Francisco Bay Area",
    joinedAt: "2024-01-15T08:30:00Z"
  },
  {
    id: "user-jessica",
    username: "jessica_pms",
    fullName: "Jessica Zhang",
    headline: "Lead Product Manager at FinTech Flow - Passionate about UX & Digital Payments",
    skills: ["Product Roadmap", "UX Research", "Metrics", "Payments API", "Agile Leadership"],
    industry: "Financial Services",
    bio: "Building delightful, secure payment experiences for 10M+ daily active merchants worldwide. Occasional angel investor and speaker at Women In Tech summits.",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    isPremium: true,
    connectionsCount: 890,
    location: "Greater New York City Area",
    joinedAt: "2024-03-10T12:00:00Z"
  },
  {
    id: "user-marcus",
    username: "marcus_venture",
    fullName: "Marcus Vance",
    headline: "Managing Partner at Apex Venture Capital | Tech Investor & Board Advisor",
    skills: ["Venture Capital", "Growth Equity", "Mergers & Acquisitions", "Startups Scaling"],
    industry: "Investment Banking",
    bio: "Looking to fund early-stage Series A founders in deep-tech, security infra, and green-energy. Reach out with a solid deck or encrypted memo.",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    isPremium: true,
    connectionsCount: 4210,
    location: "London, United Kingdom",
    joinedAt: "2023-09-01T15:45:00Z"
  },
  {
    id: "user-alex",
    username: "alex_security",
    fullName: "Alex Rivers",
    headline: "Principal Security Architect @ CyberLock | Cryptographer & Open-Source Contributor",
    skills: ["AES & RSA Encryption", "Zero Trust Architecture", "Rust", "Network Forensics", "Docker"],
    industry: "Information Security",
    bio: "Obsessed with keeping human data secret and intact. Maintaining multiple popular crypto libraries. Standard and dynamic encryption researcher.",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    isPremium: false,
    connectionsCount: 560,
    location: "Austin, Texas Area",
    joinedAt: "2024-05-18T10:00:00Z"
  },
  {
    id: "user-david",
    username: "david_codes",
    fullName: "David Kim",
    headline: "Creative Full-Stack Developer | UX Designer | Creating pixel-perfect responsive web apps",
    skills: ["React & Vue", "Tailwind CSS", "Node.js", "Motion Animations", "Database Performance"],
    industry: "Computer Software",
    bio: "Crafting fast web applications with high visual polish. Believer in negative space, smooth entry animations, and accessible web systems.",
    avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
    isPremium: false,
    connectionsCount: 310,
    location: "Seattle, Washington Area",
    joinedAt: "2024-08-22T09:12:00Z"
  }
];

export const mockPosts: Post[] = [
  {
    id: "post-1",
    userId: "user-sarah",
    userName: "Sarah Jenkins",
    userHeadline: "Chief Technology Officer at CloudScale AI Labs 🚀 | Ex-Google Fellow",
    userAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    isPremiumUser: true,
    content: "Just published our deep dive on building fault-tolerant distributed networks utilizing cryptography at scale! Implementing zero-trust frameworks is no longer an option, it is a business imperative. What is your team doing to secure server-side message relays and file systems? 👇",
    mediaUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80",
    mediaType: "image",
    likes: ["user-jessica", "user-david", "user-marcus"],
    comments: [
      {
        id: "c-1",
        userId: "user-alex",
        userName: "Alex Rivers",
        userHeadline: "Principal Security Architect @ CyberLock",
        userAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
        content: "Couldn't agree more, Sarah! We recently implemented public-key end-to-end encryption for message handshakes. Securing the transport layer is only half the battle; encrypted database states are where the real work begins.",
        timestamp: "2026-06-01T10:15:00Z"
      },
      {
        id: "c-2",
        userId: "user-david",
        userName: "David Kim",
        userHeadline: "Creative Full-Stack Developer",
        userAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
        content: "Looking forward to this read! The architecture diagram looks beautiful too. Responsive performance is great even with cryptography overhead.",
        timestamp: "2026-06-01T11:42:00Z"
      }
    ],
    timestamp: "2026-06-01T08:00:00Z"
  },
  {
    id: "post-2",
    userId: "user-marcus",
    userName: "Marcus Vance",
    userHeadline: "Managing Partner at Apex Venture Capital | Tech Investor & Board Advisor",
    userAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    isPremiumUser: true,
    content: "We are officially launching our $150M Deep-Tech and Web Security Seed Fund today! 💸 If you are an early-stage founder building end-to-end encrypted chat solutions, custom crypto chips, or secure AI infrastructures – our doors are wide open. Drop a pitch, or better yet, invite me to an encrypted direct message queue to share your executive brief securely.",
    mediaUrl: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=800&auto=format&fit=crop&q=80",
    mediaType: "image",
    likes: ["user-sarah", "user-jessica"],
    comments: [
      {
        id: "c-3",
        userId: "user-jessica",
        userName: "Jessica Zhang",
        userHeadline: "Lead Product Manager at FinTech Flow",
        userAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        content: "Incredible news! Huge congrats, Marcus. This capital injection is exactly what early security infrastructures need to thrive under current regulations.",
        timestamp: "2026-06-01T12:10:00Z"
      }
    ],
    timestamp: "2026-05-31T14:30:00Z"
  },
  {
    id: "post-3",
    userId: "user-jessica",
    userName: "Jessica Zhang",
    userHeadline: "Lead Product Manager at FinTech Flow - Passionate about UX & Digital Payments",
    userAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    isPremiumUser: true,
    content: "Sleek, minimalist user interfaces are not just aesthetic; they are incredibly functional. When we reduce clutter, we reduce user cognitive load and naturally guide them through critical actions, like verifying private keys or downloading encrypted file logs. Delight in details!",
    likes: ["user-david", "user-sarah"],
    comments: [],
    timestamp: "2026-05-30T16:00:00Z"
  }
];

export const mockChats = (currentUserId: string): Message[] => [
  {
    id: "msg-1",
    senderId: "user-sarah",
    receiverId: currentUserId,
    content: "Hello! Thanks for connecting. I noticed your profile and thought we should collaborate on cloud architecture strategies.",
    timestamp: "2026-06-01T12:00:00Z",
    isEncrypted: false,
    read: true
  },
  {
    id: "msg-2",
    senderId: currentUserId,
    receiverId: "user-sarah",
    content: "That sounds excellent, Sarah! Love what you are building with AI scaling and safe message distribution.",
    timestamp: "2026-06-01T12:05:00Z",
    isEncrypted: false,
    read: true
  },
  {
    id: "msg-3",
    senderId: "user-sarah",
    receiverId: currentUserId,
    content: "Fantastic. Let me send you our encrypted architecture diagram. Use your secret key passcode to unlock it safely in the chat window!",
    timestamp: "2026-06-01T12:10:00Z",
    isEncrypted: false,
    read: true
  }
];

export const generateMockAnalytics = (): AnalyticsData => {
  const currentDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toLocaleDateString("en-US", { weekday: "short" });
  });

  return {
    totalViews: 482,
    viewsGrowth: 24.5,
    totalImpressions: 1840,
    impressionsGrowth: 15.2,
    searchAppearances: 124,
    appearancesGrowth: 8.9,
    weeklyEngagement: [
      { date: currentDays[0], views: 32, impressions: 140, searchAppearances: 10 },
      { date: currentDays[1], views: 45, impressions: 190, searchAppearances: 15 },
      { date: currentDays[2], views: 55, impressions: 210, searchAppearances: 12 },
      { date: currentDays[3], views: 42, impressions: 180, searchAppearances: 18 },
      { date: currentDays[4], views: 76, impressions: 320, searchAppearances: 24 },
      { date: currentDays[5], views: 112, impressions: 410, searchAppearances: 25 },
      { date: currentDays[6], views: 120, impressions: 390, searchAppearances: 20 },
    ],
    industryDemographics: [
      { name: "Computer Software", percentage: 38 },
      { name: "Financial Services", percentage: 22 },
      { name: "Information Security", percentage: 18 },
      { name: "Investment Management", percentage: 12 },
      { name: "Consulting", percentage: 10 }
    ],
    visitorTopJobTitles: [
      { title: "Software Engineer", count: 48 },
      { title: "Product Manager", count: 32 },
      { title: "Security Architect", count: 24 },
      { title: "Engineering Director", count: 18 },
      { title: "Venture Associate", count: 12 }
    ]
  };
};

export const autoReplies: Record<string, string[]> = {
  "user-sarah": [
    "Thank you for reaching out! Regarding security, I highly recommend standard encryption at rest before cloud scaling.",
    "Our AI systems take end-to-end security very seriously. Did you see the encrypted whitepaper I sent over?",
    "That is highly intellectual. Let me review that when I am back from our engineering sprint!"
  ],
  "user-jessica": [
    "Absolutely gorgeous approach to design! Have you considered the onboarding conversion metrics for this system?",
    "In FinTech, clean visual grids and secret code verification keep user trust at an all-time high.",
    "Fascinating. We should hop on a premium session later this week to talk product roadmaps."
  ],
  "user-marcus": [
    "This sounds like a fundable operation! What is your current annual recurring revenue and growth curve?",
    "Send over your encrypted executive dashboard deck or pitch summary in this chat queue.",
    "VC scaling requires high-security integrity. We prioritize founders who encrypt communication."
  ],
  "user-alex": [
    "Fascinating encryption strategy! If you need suggestions on hashing algorithms or zero-trust models, let me know.",
    "Remember to always verify passcodes local-only, never leak private keys to third-party endpoints.",
    "Secure architectures are beautiful architectures. Clean code runs smoothly and safely."
  ],
  "user-david": [
    "That UX transition is incredibly responsive! Are you styling with tailwind utilities and clean motion headers?",
    "Always check contrast ratios and touch target margins for perfect accessibility compliance.",
    "Awesome! Feel free to check my public codebases if you want to optimize your DOM tree."
  ]
};
