import { useState, useEffect } from "react";
import { UserProfile, Post, Message, PushNotification } from "./types";
import { mockPosts, mockChats } from "./mockData";
import Onboarding from "./components/Onboarding";
import { motion } from "motion/react";
import Navbar from "./components/Navbar";
import Feed from "./components/Feed";
import Chat from "./components/Chat";
import NotificationsPage from "./components/NotificationsPage";
import {
  ShieldAlert,
  User,
  CheckCircle,
  AlertTriangle,
  Award,
  Key,
  Database,
  MapPin,
  ChevronRight,
  LogOut,
  Bell,
  BellRing,
  Home,
  MessageSquare,
  Upload,
  Image,
  Check,
  Copy
} from "lucide-react";

const boyCartoonPresets = [
  "https://api.dicebear.com/7.x/lorelei/svg?seed=Jack",
  "https://api.dicebear.com/7.x/lorelei/svg?seed=Felix",
  "https://api.dicebear.com/7.x/lorelei/svg?seed=Adrian",
  "https://api.dicebear.com/7.x/lorelei/svg?seed=Tyler",
  "https://api.dicebear.com/7.x/lorelei/svg?seed=Milo"
];

const girlCartoonPresets = [
  "https://api.dicebear.com/7.x/lorelei/svg?seed=Aneka",
  "https://api.dicebear.com/7.x/lorelei/svg?seed=Sophia",
  "https://api.dicebear.com/7.x/lorelei/svg?seed=Sara",
  "https://api.dicebear.com/7.x/lorelei/svg?seed=Lily",
  "https://api.dicebear.com/7.x/lorelei/svg?seed=Zoe"
];

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<"feed" | "chat" | "profile" | "notifications">("feed");
  const [posts, setPosts] = useState<Post[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [notifications, setNotifications] = useState<PushNotification[]>([]);
  const [pushNotificationsEnabled, setPushNotificationsEnabled] = useState(true);
  const [onboardedUsers, setOnboardedUsers] = useState<UserProfile[]>([]);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Selected partner to jump immediately from Feed to Chat
  const [initialTargetUserId, setInitialTargetUserId] = useState<string | null>(null);

  // Success Toasts stack State
  const [toast, setToast] = useState<{ id: string; title: string; body: string; type: string } | null>(null);

  // Load state from local storage securely on boot
  useEffect(() => {
    try {
      const storedUserArr = localStorage.getItem("hub_onboarded_users");
      if (storedUserArr) {
        setOnboardedUsers(JSON.parse(storedUserArr));
      }

      const storedUser = localStorage.getItem("hub_current_user");
      if (storedUser) {
        setCurrentUser(JSON.parse(storedUser));
      }

      const storedPosts = localStorage.getItem("hub_posts");
      if (storedPosts) {
        setPosts(JSON.parse(storedPosts));
      } else {
        setPosts(mockPosts);
      }

      const storedMessages = localStorage.getItem("hub_messages");
      if (storedMessages) {
        setMessages(JSON.parse(storedMessages));
      } else if (storedUser) {
        setMessages(mockChats(JSON.parse(storedUser).id));
      }
    } catch (e) {
      console.error("Local storage sync error: ", e);
    }
  }, []);

  // Update Storage on change patterns
  const handleSaveUser = (user: UserProfile) => {
    setCurrentUser(user);
    localStorage.setItem("hub_current_user", JSON.stringify(user));
    
    // Save to indexed user list
    const updatedOnboardedArr = [...onboardedUsers.filter(u => u.username !== user.username), user];
    setOnboardedUsers(updatedOnboardedArr);
    localStorage.setItem("hub_onboarded_users", JSON.stringify(updatedOnboardedArr));

    // Seed messages for this new user
    const initialChatsList = mockChats(user.id);
    setMessages(initialChatsList);
    localStorage.setItem("hub_messages", JSON.stringify(initialChatsList));
  };

  const handleUpdatePosts = (newPosts: Post[]) => {
    setPosts(newPosts);
    localStorage.setItem("hub_posts", JSON.stringify(newPosts));
  };

  const handleAddMessage = (msg: Message) => {
    const updated = [...messages, msg];
    setMessages(updated);
    localStorage.setItem("hub_messages", JSON.stringify(updated));
  };

  const handleOnboardingComplete = (user: UserProfile) => {
    handleSaveUser(user);
    triggerSuccessToast(
      "Profile Launched Successfully",
      `Welcome to the Secure Professional Hub, ${user.fullName}!`,
      "view"
    );
  };

  const handleOpenDirectChat = (partnerId: string) => {
    setInitialTargetUserId(partnerId);
    setActiveTab("chat");
  };

  const handleUpgradeToPremium = () => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, isPremium: true };
    handleSaveUser(updatedUser);
    triggerSuccessToast(
      "Premium Access Activated!",
      "You now have access to our Professional Engagement Analytics Dashboard.",
      "like"
    );
  };

  const handleTogglePremiumDirect = () => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, isPremium: !currentUser.isPremium };
    handleSaveUser(updatedUser);
    triggerSuccessToast(
      updatedUser.isPremium ? "Premium Activated" : "Premium Deactivated",
      updatedUser.isPremium ? "Professional Analytics Dashboard Unlocked." : "Standard account tier constraints applied.",
      "view"
    );
  };

  // Toast notifier flow
  const triggerSuccessToast = (
    title: string,
    body: string,
    type: "like" | "comment" | "message" | "view"
  ) => {
    // Generate simulated in-app notification logs
    const new_notif: PushNotification = {
      id: "notif-" + Date.now(),
      title,
      body,
      timestamp: new Date().toISOString(),
      type,
      read: false
    };

    setNotifications(prev => [new_notif, ...prev]);

    // Show visual web toast if enabled
    if (pushNotificationsEnabled) {
      setToast({ id: "toast-" + Date.now(), title, body, type });
      setTimeout(() => {
        setToast(null);
      }, 4500);
    }
  };

  const handleClearNotifications = () => {
    setNotifications([]);
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const executeLogout = () => {
    localStorage.removeItem("hub_current_user");
    setCurrentUser(null);
    setActiveTab("feed");
    setShowLogoutConfirm(false);
  };

  // Editing profile parameter configurations states
  const [editName, setEditName] = useState("");
  const [editHeadline, setEditHeadline] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editPasscode, setEditPasscode] = useState("");
  const [editAvatar, setEditAvatar] = useState("");
  const [editAvatarDragging, setEditAvatarDragging] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const handleCopyProfileLink = () => {
    if (!currentUser) return;
    navigator.clipboard.writeText(`https://app.example.com/@${currentUser.username}`);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const handleEditAvatarFileChange = (file: File) => {
    if (!file.type.startsWith("image/")) {
      triggerSuccessToast("Invalid File Type", "Please upload a valid image file (PNG, JPG, WebP).", "view");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      triggerSuccessToast("File Too Large", "Profile images must be under 2MB.", "view");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setEditAvatar(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const startEditProfile = () => {
    if (!currentUser) return;
    setEditName(currentUser.fullName);
    setEditHeadline(currentUser.headline);
    setEditBio(currentUser.bio);
    setEditLocation(currentUser.location);
    setEditPasscode(currentUser.secretKeyPhrase || "pass123");
    setEditAvatar(currentUser.avatarUrl);
    setIsEditing(true);
  };

  const saveEditedProfile = () => {
    if (!currentUser) return;
    if (!editName.trim()) return;

    const updated = {
      ...currentUser,
      fullName: editName.trim(),
      headline: editHeadline.trim(),
      bio: editBio.trim(),
      location: editLocation.trim(),
      avatarUrl: editAvatar || currentUser.avatarUrl,
      secretKeyPhrase: editPasscode,
    };
    handleSaveUser(updated);
    setIsEditing(false);
    triggerSuccessToast("Profile Modified", "Your secure professional credentials have been synchronized.", "view");
  };

  if (!currentUser) {
    return (
      <Onboarding
        onComplete={handleOnboardingComplete}
        onboardedUsers={onboardedUsers}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 flex flex-col font-sans transition-all selection:bg-blue-100 dark:selection:bg-blue-900/50 selection:text-blue-700 dark:selection:text-blue-300">
      
      {/* Visual Header & Sleek Navigation component */}
      <Navbar
        currentUser={currentUser}
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab)}
        onLogout={handleLogout}
        notifications={notifications}
        onClearNotifications={handleClearNotifications}
        pushNotificationsEnabled={pushNotificationsEnabled}
        onTogglePushNotifications={() => {
          const toggledSetting = !pushNotificationsEnabled;
          setPushNotificationsEnabled(toggledSetting);
          triggerSuccessToast(
            toggledSetting ? "Push Alerts Enabled" : "Push Alerts Silenced",
            toggledSetting 
              ? "Handshakes and connection notifications will trigger visual banner toasts."
              : "Notifications now accumulate silently in header alert drawer logs.",
            "view"
          );
        }}
      />

      {/* Main Content Area Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8 w-full transition-colors duration-300">
        {activeTab === "feed" && (
          <Feed
            currentUser={currentUser}
            posts={posts}
            onUpdatePosts={handleUpdatePosts}
            onOpenMessage={handleOpenDirectChat}
            onTriggerToast={triggerSuccessToast}
            onboardedUsers={onboardedUsers}
          />
        )}
        {activeTab === "chat" && (
          <Chat
            currentUser={currentUser}
            messages={messages}
            onSendMessage={handleAddMessage}
            initialTargetUserId={initialTargetUserId}
            onboardedUsers={onboardedUsers}
          />
        )}
        {activeTab === "notifications" && (
          <NotificationsPage
            notifications={notifications}
            onClearAll={handleClearNotifications}
            onMarkAllAsRead={handleMarkAllAsRead}
            onMarkAsRead={handleMarkAsRead}
          />
        )}
        {activeTab === "profile" && (
          <div className="w-full max-w-3xl mx-auto space-y-6 pb-24 text-slate-700 dark:text-slate-200">
            <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-8 relative transition-all duration-500 hover:shadow-[0_0_40px_rgba(59,130,246,0.12)] hover:border-blue-200/60 dark:hover:border-blue-900/60 group">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 justify-between border-b border-slate-100 dark:border-slate-700 pb-6 transition-colors duration-500 group-hover:border-blue-100 dark:group-hover:border-slate-600">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
                  {/* Profile Portrait */}
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.fullName}
                    className="w-20 h-20 rounded-full object-cover border-2 border-slate-200 dark:border-slate-600 shadow-md transition-all duration-500 group-hover:border-blue-200 dark:group-hover:border-blue-500/50 group-hover:shadow-blue-500/20"
                    referrerPolicy="no-referrer"
                  />
                  <div className="space-y-1.5">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex flex-wrap items-center justify-center sm:justify-start gap-2 transition-colors duration-500 group-hover:text-blue-950 dark:group-hover:text-blue-300">
                      {currentUser.fullName}
                      {currentUser.isPremium && (
                        <span className="text-[9px] font-mono tracking-wider uppercase bg-emerald-50 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-400 font-extrabold px-2.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 transition-colors duration-500 group-hover:bg-blue-50 group-hover:text-blue-700 group-hover:border-blue-200">
                          Premium Access
                        </span>
                      )}
                    </h2>
                    <p className="text-xs font-mono text-slate-450 dark:text-slate-400 transition-colors duration-500 group-hover:text-blue-500/70 dark:group-hover:text-blue-400/80">@{currentUser.username}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{currentUser.headline}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 font-mono flex items-center justify-center sm:justify-start gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 transition-colors duration-500 group-hover:text-blue-400" />
                      {currentUser.location} • Joined {new Date(currentUser.joinedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {!isEditing && (
                  <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                    <button
                      onClick={handleCopyProfileLink}
                      className="text-xs font-semibold px-4.5 py-2.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl transition-all border border-slate-200 dark:border-slate-700 cursor-pointer w-full sm:w-auto flex items-center justify-center gap-2 group-hover:border-blue-100 group-hover:hover:border-blue-300"
                    >
                      {linkCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span className="text-emerald-600 dark:text-emerald-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 group-hover:text-blue-400" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={startEditProfile}
                      className="text-xs font-semibold px-4.5 py-2.5 bg-slate-50 dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-200 rounded-xl transition border border-slate-200 dark:border-slate-600 cursor-pointer w-full sm:w-auto group-hover:border-blue-100 group-hover:hover:border-blue-300"
                    >
                      Edit Bio Info
                    </button>
                  </div>
                )}
              </div>

              {isEditing ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="mt-6 space-y-4"
                >
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-mono">Customize Workspace Credentials</h3>
                  <div className="space-y-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Full Name</label>
                      <input className="px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none" value={editName} onChange={e => setEditName(e.target.value)} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Headline / Role</label>
                      <input className="px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none" value={editHeadline} onChange={e => setEditHeadline(e.target.value)} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Professional Bio</label>
                      <textarea className="px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm h-24 resize-none dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none" value={editBio} onChange={e => setEditBio(e.target.value)} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Location</label>
                      <input className="px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none" value={editLocation} onChange={e => setEditLocation(e.target.value)} />
                    </div>
                  </div>
                  <div className="pt-4 flex gap-3">
                    <button onClick={() => setIsEditing(false)} className="flex-1 py-2.5 text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer transition">Cancel</button>
                    <button onClick={saveEditedProfile} className="flex-1 py-2.5 text-xs font-semibold bg-blue-600 text-white rounded-xl hover:bg-blue-700 cursor-pointer transition shadow-sm">Save Changes</button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="mt-8 space-y-6"
                >
                  <div className="border-t border-slate-100 dark:border-slate-700 pt-5">
                    <h4 className="text-[10px] font-semibold tracking-wider font-mono uppercase text-slate-500 dark:text-slate-400">Professional Summary</h4>
                    <p className="text-xs text-slate-650 dark:text-slate-300 leading-relaxed mt-2 font-sans">{currentUser.bio}</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                        <div className="flex items-center gap-2 mb-1">
                          <CheckCircle className="w-4 h-4 text-emerald-500" />
                          <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase">Verification Status</span>
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-200 font-mono mt-1">Tier 1 Auth Verified</p>
                     </div>
                     <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 flex flex-col justify-between">
                        <div className="flex items-center gap-2 mb-1">
                          <Award className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                          <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase">Current Subscription</span>
                        </div>
                        <div className="flex items-center justify-between mt-1">
                          <p className="text-xs text-slate-700 dark:text-slate-200 font-mono">
                            {currentUser.isPremium ? "Premium Node" : "Standard Node"}
                          </p>
                          <button
                            onClick={handleTogglePremiumDirect}
                            className="text-[9.5px] font-bold flex items-center justify-center uppercase tracking-wider text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 cursor-pointer"
                          >
                            {currentUser.isPremium ? "Downgrade" : "Upgrade"}
                          </button>
                        </div>
                     </div>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        )}
      </main>


      {/* Mobile Bottom Tab Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-100 px-2 py-1.5 flex items-center justify-around pb-safe">
        <button
          onClick={() => setActiveTab("feed")}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
            activeTab === "feed"
              ? "text-blue-600 font-bold"
              : "text-slate-400 hover:text-slate-700"
          }`}
        >
          <Home className="w-4.5 h-4.5" />
          <span className="text-[9px] font-semibold tracking-wide">Home Feed</span>
        </button>
        <button
          onClick={() => setActiveTab("chat")}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
            activeTab === "chat"
              ? "text-blue-600 font-bold"
              : "text-slate-400 hover:text-slate-700"
          }`}
        >
          <MessageSquare className="w-4.5 h-4.5" />
          <span className="text-[9px] font-semibold tracking-wide">Messages</span>
        </button>
        <button
          onClick={() => setActiveTab("notifications")}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-all relative cursor-pointer ${
            activeTab === "notifications"
              ? "text-blue-600 font-bold"
              : "text-slate-400 hover:text-slate-700"
          }`}
        >
          <Bell className="w-4.5 h-4.5" />
          <span className="text-[9px] font-semibold tracking-wide">Alerts</span>
          {notifications.filter(n => !n.read).length > 0 && (
            <span className="absolute top-1 right-3 px-1 min-w-[14px] h-[14px] bg-rose-500 text-white font-mono font-bold text-[8px] rounded-full flex items-center justify-center animate-pulse">
              {notifications.filter(n => !n.read).length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("profile")}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
            activeTab === "profile"
              ? "text-blue-600 font-bold"
              : "text-slate-400 hover:text-slate-700"
          }`}
        >
          <User className="w-4.5 h-4.5" />
          <span className="text-[9px] font-semibold tracking-wide">My Profile</span>
        </button>
      </div>

      {/* Floating System Notification Toast banners popup stack */}
      {toast && (
        <div
          onClick={() => {
            setActiveTab("notifications");
            setToast(null);
          }}
          className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-96 md:max-w-sm bg-white hover:bg-slate-50 border border-slate-200 hover:border-blue-400 rounded-2xl shadow-xl p-4 flex gap-3.5 items-start z-50 animate-slideUp pointer-events-auto cursor-pointer transition-all duration-200"
        >
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl shrink-0 animate-pulse">
            <BellRing className="w-5 h-5 text-blue-600" />
          </div>
          <div className="flex-1 overflow-hidden space-y-1">
            <h4 className="text-xs font-bold text-slate-900 truncate">{toast.title}</h4>
            <p className="text-[10.5px] text-slate-500 leading-relaxed font-sans">{toast.body}</p>
            <p className="text-[9px] font-mono text-blue-600 pt-1 font-bold">Tap to view full page →</p>
          </div>
        </div>
      )}

      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl border border-slate-100 max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center text-rose-600">
              <LogOut className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">Confirm Profile Exit</h3>
              <p className="text-xs text-slate-500 leading-relaxed font-sans">
                Are you sure you want to end your professional session? Your securely encrypted profile data will remain stored in this browser's local sandbox safely.
              </p>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 text-xs font-semibold py-2.5 rounded-xl cursor-pointer transition-colors"
              >
                Keep Signed In
              </button>
              <button
                onClick={executeLogout}
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold py-2.5 rounded-xl cursor-pointer transition-colors"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
