import { useState, useEffect } from "react";
import { UserProfile, PushNotification } from "../types";
import {
  Home,
  MessageSquare,
  Users,
  Bell,
  Settings,
  Shield,
  LogOut,
  Sparkles,
  Zap,
  Info,
  Menu,
  X,
  Compass,
  Moon,
  Sun
} from "lucide-react";

interface NavbarProps {
  currentUser: UserProfile;
  activeTab: "feed" | "network" | "chat" | "profile" | "notifications";
  onTabChange: (tab: "feed" | "network" | "chat" | "profile" | "notifications") => void;
  onLogout: () => void;
  notifications: PushNotification[];
  onClearNotifications: () => void;
  pushNotificationsEnabled: boolean;
  onTogglePushNotifications: () => void;
}

export default function Navbar({
  currentUser,
  activeTab,
  onTabChange,
  onLogout,
  notifications,
  onClearNotifications,
  pushNotificationsEnabled,
  onTogglePushNotifications,
}: NavbarProps) {
  const [showNotificationsDrawer, setShowNotificationsDrawer] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem("theme") === "dark" ||
      (!("theme" in localStorage) && window.matchMedia("(prefers-color-scheme: dark)").matches);
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDarkMode]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const tabs: { id: "feed" | "network" | "chat" | "profile" | "notifications"; label: string; icon: any }[] = [
    { id: "feed", label: "Home Feed", icon: Home },
    { id: "chat", label: "Messages", icon: MessageSquare },
    { id: "notifications", label: `Notifications${unreadCount > 0 ? ` (${unreadCount})` : ""}`, icon: Bell },
    { id: "profile", label: "My Profile", icon: Settings }
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 font-sans text-slate-700 dark:text-slate-200">
      <div className="max-w-full px-4 sm:px-6 md:px-8 h-18 flex items-center justify-between">
        
        {/* Network Logo identity banner */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-white text-base shadow-sm shadow-blue-500/10 animate-pulse">
            N
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-wide text-slate-900 dark:text-slate-100">NETWORK HUB</h1>
            <p className="text-[9px] font-mono tracking-wider text-blue-600 dark:text-blue-400">SECURE DISCOVERY</p>
          </div>
        </div>

        {/* Minimalist Desktop Navigation Menus */}
        <nav className="hidden md:flex items-center gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  onTabChange(tab.id);
                  setShowNotificationsDrawer(false);
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                  isActive
                    ? "bg-blue-50 text-blue-700 shadow-inner font-bold border border-blue-100"
                    : "text-slate-500 hover:text-slate-800 hover:bg-slate-50 bg-transparent"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-blue-600" : ""}`} />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Dynamic Quick actions (Push controller, notifications bell, profile badge) */}
        <div className="flex items-center gap-3">
          
          {/* Dark mode toggle */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-550 transition cursor-pointer dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:text-amber-400"
            title="Toggle theme"
          >
            {isDarkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
          </button>

          {/* Push notification Sandbox toggle button */}
          <button
            onClick={onTogglePushNotifications}
            className={`p-2 rounded-xl border transition-all pointer-events-auto cursor-pointer ${
              pushNotificationsEnabled
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-650"
            }`}
            title="Toggle simulated push alerts permissions"
          >
            <Bell className={`w-4.5 h-4.5 ${pushNotificationsEnabled ? "animate-pulse" : ""}`} />
          </button>

          {/* Action Notification bell slider */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotificationsDrawer(!showNotificationsDrawer);
                setShowMobileMenu(false);
              }}
              className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl relative hover:text-slate-900 transition cursor-pointer"
            >
              <Bell className="w-4.5 h-4.5 text-slate-550" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white font-mono font-bold text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center animate-bounce">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Simulated Notifications dropdown slide */}
            {showNotificationsDrawer && (
              <div className="fixed left-4 right-4 mt-3 sm:absolute sm:left-auto sm:right-0 sm:w-80 bg-white border border-slate-205 rounded-2xl shadow-xl overflow-hidden z-50 animate-fadeIn">
                <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-900">Push Alert Dispatcher</h4>
                    <p className="text-[9px] text-slate-500 mt-0.5">Simulated security channel records</p>
                  </div>
                  <button
                    onClick={onClearNotifications}
                    className="text-[9px] font-mono text-blue-600 hover:text-blue-500 tracking-wider cursor-pointer font-semibold"
                  >
                    CLEAR ALL
                  </button>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-[11px] text-slate-450">
                      No matching handshake logs found.
                    </div>
                  ) : (
                    notifications.map(n => (
                      <div
                        key={n.id}
                        onClick={() => {
                          onTabChange("notifications");
                          setShowNotificationsDrawer(false);
                        }}
                        className="p-3.5 hover:bg-slate-50 transition-colors flex gap-3 cursor-pointer group"
                      >
                        <div className="p-1 px-2 border border-blue-100 rounded bg-blue-50 text-blue-700 font-mono text-[9px] h-fit group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-colors">
                          {n.type.toUpperCase()}
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-xs text-slate-600 leading-snug font-sans group-hover:text-blue-700 transition-colors">{n.body}</p>
                          <span className="text-[8px] font-mono text-slate-400">
                            {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="p-3.5 bg-slate-50 text-center border-t border-slate-150 text-[10px] font-mono text-slate-500 flex items-center justify-center gap-1.5 leading-relaxed">
                  <Shield className="w-3.5 h-3.5 text-blue-650" />
                  <span>Push channels running locally</span>
                </div>
              </div>
            )}
          </div>

          {/* Quick desktop credentials exit */}
          <button
            onClick={onLogout}
            className="hidden md:flex p-2 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-xl text-slate-400 hover:text-rose-600 transition cursor-pointer"
            title="Log out of sandbox profile"
          >
            <LogOut className="w-4.5 h-4.5" />
          </button>

          {/* Mobile hamburger navigation click */}
          <button
            onClick={() => {
              setShowMobileMenu(!showMobileMenu);
              setShowNotificationsDrawer(false);
            }}
            className="md:hidden p-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

        </div>
      </div>

      {/* Mobile drawer slider tabs */}
      {showMobileMenu && (
        <div className="md:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-2 animate-fadeIn shadow-sm">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  onTabChange(tab.id);
                  setShowMobileMenu(false);
                }}
                className={`w-full flex items-center gap-3.5 p-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? "bg-blue-50 text-blue-700 border border-blue-150"
                    : "text-slate-500 hover:text-slate-805 hover:bg-slate-50"
                }`}
              >
                <Icon className="w-4.5 h-4.5 text-blue-600" />
                {tab.label}
              </button>
            );
          })}
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3.5 p-3 rounded-xl text-xs text-rose-600 hover:bg-rose-50 transition-all font-semibold cursor-pointer border border-transparent hover:border-rose-100"
          >
            <LogOut className="w-4.5 h-4.5" />
            Logout Profile
          </button>
        </div>
      )}

    </header>
  );
}
