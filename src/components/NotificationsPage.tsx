import { useState } from "react";
import { PushNotification, UserProfile } from "../types";
import {
  Bell,
  MessageSquare,
  Heart,
  Eye,
  Trash2,
  CheckCheck,
  ChevronRight,
  Shield,
  Clock,
  Sparkles,
  ArrowRight,
  UserCheck
} from "lucide-react";

interface NotificationsPageProps {
  currentUser: UserProfile;
  notifications: PushNotification[];
  onClearNotifications: () => void;
  onMarkAllAsRead: () => void;
  onMarkAsRead: (id: string) => void;
  onNavigateToTab: (tab: "feed" | "network" | "chat" | "profile" | "notifications") => void;
  onOpenDirectChat: (partnerId: string) => void;
  onboardedUsers: UserProfile[];
}

export default function NotificationsPage({
  currentUser,
  notifications,
  onClearNotifications,
  onMarkAllAsRead,
  onMarkAsRead,
  onNavigateToTab,
  onOpenDirectChat,
  onboardedUsers
}: NotificationsPageProps) {
  const [filterType, setFilterType] = useState<"all" | "message" | "like" | "comment" | "view">("all");

  const filteredNotifications = notifications.filter((n) => {
    if (filterType === "all") return true;
    return n.type === filterType;
  });

  const getIcon = (type: "message" | "like" | "comment" | "view") => {
    switch (type) {
      case "message":
        return <MessageSquare className="w-5 h-5 text-blue-600" />;
      case "like":
        return <Heart className="w-5 h-5 text-rose-500 fill-rose-500/20" />;
      case "comment":
        return <MessageSquare className="w-5 h-5 text-emerald-600" />;
      case "view":
        return <Eye className="w-5 h-5 text-violet-600" />;
      default:
        return <Bell className="w-5 h-5 text-slate-500" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "message":
        return "Direct Message";
      case "like":
        return "Connection Handshake";
      case "comment":
        return "Network Memo Comment";
      case "view":
        return "Profile Security View";
      default:
        return "Security Dispatch";
    }
  };

  const handleNotificationClick = (n: PushNotification) => {
    onMarkAsRead(n.id);

    // Try to parse partner ID or find sender to trigger direct navigation
    if (n.type === "message") {
      // Find user matching senderName if available, or search standard pre-loaded user IDs
      const sender = onboardedUsers.find(
        (u) => 
          u.fullName.toLowerCase() === n.title.replace("New message from ", "").replace("New message", "").trim().toLowerCase() ||
          n.body.toLowerCase().includes(u.fullName.toLowerCase())
      );
      
      if (sender) {
        onOpenDirectChat(sender.id);
      } else {
        // Fallback to chat main tab
        onNavigateToTab("chat");
      }
    } else if (n.type === "like" || n.type === "comment") {
      onNavigateToTab("feed");
    } else if (n.type === "view") {
      onNavigateToTab("profile");
    }
  };

  return (
    <div id="notifications-page" className="w-full max-w-4xl mx-auto space-y-6 pb-24 font-sans text-slate-800 animate-fadeIn">
      
      {/* Header Panel */}
      {notifications.length > 0 && (
        <div className="flex justify-end gap-2">
          {notifications.some((n) => !n.read) && (
            <button
              onClick={onMarkAllAsRead}
              className="flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 text-xs font-semibold px-4 py-2 rounded-xl transition cursor-pointer shadow-sm"
            >
              <CheckCheck className="w-4 h-4 text-emerald-600" />
              Mark all read
            </button>
          )}
          <button
            onClick={onClearNotifications}
            className="flex items-center gap-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-semibold px-4 py-2 rounded-xl transition cursor-pointer shadow-sm"
          >
            <Trash2 className="w-4 h-4 text-rose-600" />
            Clear histories
          </button>
        </div>
      )}

      {/* Tabs / Filters row */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl">
        {(["all", "message", "like", "comment", "view"] as const).map((type) => {
          const count = type === "all" 
            ? notifications.length 
            : notifications.filter((n) => n.type === type).length;
          
          return (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`flex-1 min-w-[80px] text-center text-xs font-semibold py-2 px-3.5 rounded-lg transition-all capitalize cursor-pointer ${
                filterType === type
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800 hover:bg-white/40"
              }`}
            >
              {type === "message" ? "Messages" : type === "like" ? "Handshakes" : type === "comment" ? "Comments" : type === "view" ? "Views" : "All"} 
              <span className="ml-1 text-[10px] font-mono opacity-60">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Notifications Area */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden divide-y divide-slate-100">
        {filteredNotifications.length === 0 ? (
          <div className="p-16 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto border border-slate-150">
              <Bell className="w-5 h-5 text-slate-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">Clean slate!</p>
              <p className="text-xs text-slate-450 mt-1 max-w-xs mx-auto">
                No notifications logged under this filter selection. When other users handshake your network or send encrypted ciphers, they will show up here.
              </p>
            </div>
          </div>
        ) : (
          filteredNotifications.map((n) => (
            <div
              key={n.id}
              onClick={() => handleNotificationClick(n)}
              className={`p-5 transition-all flex items-start gap-4 hover:bg-slate-50/75 cursor-pointer relative group ${
                !n.read ? "bg-blue-50/20 pl-6 border-l-4 border-l-blue-600" : ""
              }`}
            >
              {/* Type indicator Icon bubble */}
              <div className={`p-2.5 rounded-xl border shrink-0 transition-all ${
                !n.read 
                  ? "bg-white border-blue-150 shadow-sm" 
                  : "bg-slate-50 border-slate-200"
              }`}>
                {getIcon(n.type)}
              </div>

              {/* Message Details content */}
              <div className="flex-1 space-y-1.5 min-w-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold tracking-wider uppercase font-mono px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-600">
                      {getTypeLabel(n.type)}
                    </span>
                    {!n.read && (
                      <span className="text-[8px] font-bold tracking-wider font-mono uppercase bg-blue-600 text-white px-1.5 py-0.5 rounded">
                        New
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {new Date(n.timestamp).toLocaleDateString()} {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  {n.title}
                </h4>
                <p className="text-xs text-slate-655 leading-relaxed font-sans max-w-2xl">
                  {n.body}
                </p>

                {/* Simulated contextual action hint */}
                <div className="pt-2 flex items-center gap-1 text-[10px] font-mono text-blue-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Go to source channel</span>
                  <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* End status chevron */}
              <div className="self-center p-1 hover:bg-slate-100 rounded text-slate-400">
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          ))
        )}
      </div>

      {/* Push security card info */}
      <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Shield className="w-5 h-5 text-blue-600 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-slate-900">Sandbox Push Alert Security Broker</p>
            <p className="text-[10px] text-slate-500 leading-snug">
              Notifications are kept securely within local storage cache limits. Real-world push servers are not required to proxy these messages.
            </p>
          </div>
        </div>
        <div className="text-[10px] font-mono bg-blue-50 text-blue-700 border border-blue-150 px-2.5 py-1 rounded">
          STATUS: LOCAL_LOGS_ACTIVE
        </div>
      </div>

    </div>
  );
}
