import { useState, useRef, FormEvent, ChangeEvent } from "react";
import { Post, UserProfile, Comment } from "../types";
import { mockUsers } from "../mockData";
import { ThumbsUp, MessageSquare, Send, Image, Award, MapPin, ExternalLink, ShieldCheck, CornerDownRight, X, Heart, Search, Users } from "lucide-react";

interface FeedProps {
  currentUser: UserProfile;
  posts: Post[];
  onUpdatePosts: (updatedPosts: Post[]) => void;
  onOpenDirectChat: (targetUserId: string) => void;
  onTriggerNotification: (title: string, body: string, type: "like" | "comment" | "message" | "view") => void;
  onboardedUsers?: UserProfile[];
}

export default function Feed({
  currentUser,
  posts,
  onUpdatePosts,
  onOpenDirectChat,
  onTriggerNotification,
  onboardedUsers = [],
}: FeedProps) {
  const [newPostContent, setNewPostContent] = useState("");
  const [mediaUrlInput, setMediaUrlInput] = useState("");
  const [showCreator, setShowCreator] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Selected Profile Modal State
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  // Active Comments Input state: postID -> comment string
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  // Local media uploads simulation
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreatePost = (e: FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    const newPost: Post = {
      id: "post-" + Date.now(),
      userId: currentUser.id,
      userName: currentUser.fullName,
      userHeadline: currentUser.headline,
      userAvatar: currentUser.avatarUrl,
      isPremiumUser: currentUser.isPremium,
      content: newPostContent.trim(),
      mediaUrl: mediaUrlInput.trim() || undefined,
      mediaType: mediaUrlInput.trim() ? "image" : undefined,
      likes: [],
      comments: [],
      timestamp: new Date().toISOString()
    };

    onUpdatePosts([newPost, ...posts]);
    setNewPostContent("");
    setMediaUrlInput("");
    setShowCreator(false);
    onTriggerNotification(
      "Post Published Successfully",
      "Your network has been updated with your new crypto/tech memo.",
      "view"
    );
  };

  const handleLocalImageSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setMediaUrlInput(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLikePost = (postId: string) => {
    const updated = posts.map(post => {
      if (post.id === postId) {
        let updatedLikes = [...post.likes];
        const hasLiked = updatedLikes.includes(currentUser.id);

        if (hasLiked) {
          updatedLikes = updatedLikes.filter(id => id !== currentUser.id);
        } else {
          updatedLikes.push(currentUser.id);
          // Trigger notification to user if the post belongs to mock members
          if (post.userId !== currentUser.id) {
            setTimeout(() => {
              onTriggerNotification(
                "Engagement Received!",
                `${currentUser.fullName} reacted to your status update.`,
                "like"
              );
            }, 600);
          }
        }
        return { ...post, likes: updatedLikes };
      }
      return post;
    });

    onUpdatePosts(updated);
  };

  const handleAddComment = (postId: string) => {
    const commentText = commentInputs[postId];
    if (!commentText || !commentText.trim()) return;

    const updated = posts.map(post => {
      if (post.id === postId) {
        const newComment: Comment = {
          id: "comment-" + Date.now(),
          userId: currentUser.id,
          userName: currentUser.fullName,
          userHeadline: currentUser.headline,
          userAvatar: currentUser.avatarUrl,
          content: commentText.trim(),
          timestamp: new Date().toISOString()
        };

        // Notify simulated post author
        if (post.userId !== currentUser.id) {
          setTimeout(() => {
            onTriggerNotification(
              "New Discussion Activity",
              `${currentUser.fullName} commented: "${commentText.substring(0, 30)}..."`,
              "comment"
            );
          }, 1200);
        }

        return {
          ...post,
          comments: [...post.comments, newComment]
        };
      }
      return post;
    });

    onUpdatePosts(updated);
    setCommentInputs({ ...commentInputs, [postId]: "" });
  };

  const openProfileView = (userId: string) => {
    // Search in mockUsers, onboardedUsers and current user
    const found = [currentUser, ...mockUsers, ...onboardedUsers].find(u => u.id === userId);
    if (found) {
      setSelectedUser(found);
    }
  };

  const formatTime = (isoString: string) => {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  // Combine all professionals on the platform
  const discoverableUsers = [...mockUsers, ...onboardedUsers].filter(u => u.id !== currentUser.id);

  // Filter matched users based on query
  const searchableQueryClean = searchQuery.toLowerCase().trim();
  const foundUsers = discoverableUsers.filter(u => {
    if (!searchableQueryClean) return false;
    return (
      u.fullName.toLowerCase().includes(searchableQueryClean) ||
      u.username.toLowerCase().includes(searchableQueryClean) ||
      u.headline.toLowerCase().includes(searchableQueryClean) ||
      u.location.toLowerCase().includes(searchableQueryClean) ||
      u.skills.some(s => s.toLowerCase().includes(searchableQueryClean))
    );
  });

  const displayedUsers = searchQuery.trim() 
    ? foundUsers 
    : discoverableUsers.slice(0, 3); // 3 suggested professionals

  return (
    <div className="w-full space-y-8 pb-24 font-sans text-slate-800">
      
      {/* Search Network Professionals Bar */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-4 animate-fadeIn">
        <div className="flex items-center gap-2">
          <Search className="w-4.5 h-4.5 text-blue-600 animate-pulse" />
          <h3 className="text-xs font-bold text-slate-800 font-mono tracking-wider uppercase">Search Network Professionals</h3>
        </div>
        <div className="relative">
          <Search className="absolute left-3.5 top-3 w-4.5 h-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search verified members by name, username, title, skills, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-100 focus:border-blue-500 rounded-xl pl-10 pr-12 py-2.5 text-xs text-slate-800 placeholder-slate-450 focus:outline-none focus:ring-1 focus:ring-blue-500/20 transition-all font-sans"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-4 top-3 text-[10px] font-mono text-slate-400 hover:text-slate-800 transition uppercase font-bold"
            >
              Clear
            </button>
          )}
        </div>

        {/* Live Inline Search Results */}
        {searchQuery.trim() && (
          <div className="pt-3 border-t border-slate-100 animate-fadeIn space-y-3">
            <h4 className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">
              Matched Connections ({foundUsers.length})
            </h4>
            {foundUsers.length === 0 ? (
              <div className="text-center py-6 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-500 font-sans">
                No matching professionals found for "{searchQuery}"
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {foundUsers.map((user) => (
                  <div
                    key={user.id}
                    className="bg-slate-50 hover:bg-white border border-slate-100 hover:border-blue-500/20 rounded-xl p-4 transition-all flex flex-col justify-between group duration-200"
                  >
                    <div className="space-y-3">
                      <div className="flex gap-2.5">
                        <img
                          src={user.avatarUrl}
                          alt=""
                          className="w-10 h-10 rounded-full object-cover border border-slate-100 group-hover:border-blue-500/30 transition-colors shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0">
                          <h5 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                            {user.fullName}
                          </h5>
                          <p className="text-[9px] font-mono text-slate-400">@{user.username}</p>
                        </div>
                      </div>
                      
                      <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed min-h-[32px]">
                        {user.headline}
                      </p>

                      <div className="flex flex-wrap gap-1">
                        {user.skills.slice(0, 3).map((skill, idx) => (
                          <span
                            key={idx}
                            className="text-[8px] bg-white border border-slate-150 text-slate-500 font-mono px-1.5 py-0.5 rounded"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2 pt-3 mt-3 border-t border-slate-100">
                      <button
                        onClick={() => openProfileView(user.id)}
                        className="flex-1 text-center bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-[10px] font-semibold py-1.5 rounded-lg transition-all cursor-pointer"
                      >
                        Profile
                      </button>
                      <button
                        onClick={() => onOpenDirectChat(user.id)}
                        className="flex-1 text-center bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-semibold py-1.5 rounded-lg transition-all cursor-pointer"
                      >
                        Message
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Onboarding Welcome Header - FLAT styled, zero popup shadow */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 animate-fadeIn">
        <div className="flex items-center gap-4 text-center sm:text-left">
          <div className="relative">
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.fullName}
              className="w-14 h-14 rounded-full object-cover border-2 border-blue-500 shadow-md shadow-blue-500/10"
              referrerPolicy="no-referrer"
            />
            {currentUser.isPremium && (
              <span className="absolute bottom-0 right-0 bg-emerald-50 text-emerald-800 font-extrabold text-[8px] px-1.5 py-0.5 rounded border border-emerald-250 font-mono">
                PREMIUM
              </span>
            )}
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 flex items-center justify-center sm:justify-start gap-1.5 leading-none">
              Welcome, {currentUser.fullName}
              <ShieldCheck className="w-4.5 h-4.5 text-blue-600 shrink-0" />
            </h2>
            <p className="text-xs text-slate-450 font-mono mt-0.5">@{currentUser.username}</p>
            <p className="text-xs text-slate-500 line-clamp-1 mt-1 font-sans">{currentUser.headline}</p>
          </div>
        </div>

        <button
          onClick={() => setShowCreator(true)}
          className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4.5 py-2.5 rounded-xl transition-all shadow-md shadow-blue-600/10 shrink-0 w-full sm:w-auto cursor-pointer"
        >
          Create Post
        </button>
      </div>

      {/* Two-Column Responsive Layout to solve left/right margin limits and pop-up feel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Main Post Feed Stream (8 columns on large screens) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-xs font-bold text-slate-800 font-mono tracking-wider uppercase">COMMUNITY SECURITY MEMOS</h3>
            <span className="text-[10px] font-mono text-slate-400 bg-slate-50 border border-slate-150 px-2.5 py-1 rounded">
              {posts.length} streams synced
            </span>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-6 divide-y divide-slate-100">
            {posts.map(post => {
              const hasLiked = post.likes.includes(currentUser.id);
              return (
                <div
                  key={post.id}
                  className="py-6 first:pt-0 last:pb-0 transition-all"
                >
              {/* Post author header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => openProfileView(post.userId)}
                    className="relative block shrink-0 text-left focus:outline-none group cursor-pointer"
                  >
                    <img
                      src={post.userAvatar}
                      alt={post.userName}
                      className="w-11 h-11 rounded-full object-cover border border-slate-200 group-hover:border-blue-500/50 transition-all"
                      referrerPolicy="no-referrer"
                    />
                    {post.isPremiumUser && (
                      <span className="absolute -bottom-1 -right-1 bg-emerald-50 text-emerald-800 font-extrabold text-[8px] px-1 py-0.5 rounded border border-emerald-250">
                        P
                      </span>
                    )}
                  </button>
                  <div>
                    <button
                      onClick={() => openProfileView(post.userId)}
                      className="text-xs font-semibold text-slate-900 hover:text-blue-600 transition-colors block text-left cursor-pointer"
                    >
                      {post.userName}
                    </button>
                    <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">{post.userHeadline}</p>
                    <p className="text-[9px] font-mono text-slate-400 mt-1">{formatTime(post.timestamp)}</p>
                  </div>
                </div>

                <button
                  onClick={() => openProfileView(post.userId)}
                  className="p-1 px-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-505 hover:text-slate-800 transition-all text-[10px] flex items-center gap-1 font-mono border border-slate-200 cursor-pointer"
                >
                  Inspect Profile
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </button>
              </div>

              {/* Post body content */}
              <p className="text-slate-700 text-xs mt-4 leading-relaxed whitespace-pre-wrap font-sans">
                {post.content}
              </p>

              {/* Attached Media Asset */}
              {post.mediaUrl && (
                <div className="mt-4 rounded-xl overflow-hidden border border-slate-200 max-h-96 bg-slate-50 flex items-center justify-center">
                  <img
                    src={post.mediaUrl}
                    alt="Shared asset"
                    className="object-cover max-h-96 w-full hover:scale-[1.01] transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}

              {/* Feed Reactions & Comments totals */}
              <div className="flex items-center justify-between border-b border-slate-100 py-3 mt-4 text-[10px] text-slate-450 font-mono">
                <span className="flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500/20" />
                  {post.likes.length} professional reactions
                </span>
                <span>{post.comments.length} discussion segments</span>
              </div>

              {/* Reaction and comment interactive action buttons */}
              <div className="grid grid-cols-2 gap-2 mt-2 py-0.5 border-b border-slate-100">
                <button
                  onClick={() => handleLikePost(post.id)}
                  className={`py-2 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    hasLiked
                      ? "bg-rose-50 text-rose-600 border border-rose-100"
                      : "hover:bg-slate-50 text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <ThumbsUp className={`w-4 h-4 ${hasLiked ? "fill-rose-550 text-rose-500" : ""}`} />
                  {hasLiked ? "Endorsed" : "Endorse"}
                </button>

                <button
                  onClick={() => {
                    const el = document.getElementById(`comments-panel-${post.id}`);
                    el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
                  }}
                  className="py-2 px-4 rounded-xl text-xs font-semibold hover:bg-slate-50 text-slate-500 hover:text-slate-800 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  Comment
                </button>
              </div>

              {/* Comments Section */}
              <div id={`comments-panel-${post.id}`} className="mt-4 space-y-3">
                {post.comments.length > 0 && (
                  <div className="space-y-3.5">
                    {post.comments.map(comm => (
                      <div key={comm.id} className="flex gap-3 bg-slate-50 rounded-xl p-3 border border-slate-150">
                        <img
                          src={comm.userAvatar}
                          alt=""
                          className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-200"
                          referrerPolicy="no-referrer"
                        />
                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h5 className="text-[11px] font-semibold text-slate-900">{comm.userName}</h5>
                            <span className="text-[8px] font-mono text-slate-400">{formatTime(comm.timestamp)}</span>
                          </div>
                          <p className="text-[9px] text-slate-500 truncate">{comm.userHeadline}</p>
                          <p className="text-xs text-slate-700 mt-1 leading-relaxed font-sans">{comm.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* New Comment Submission Line */}
                <div className="flex items-center gap-2.5 pt-2">
                  <img
                    src={currentUser.avatarUrl}
                    alt=""
                    className="w-7 h-7 rounded-full object-cover shrink-0 border border-slate-200"
                    referrerPolicy="no-referrer"
                  />
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Contribute your professional remark..."
                      value={commentInputs[post.id] || ""}
                      onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleAddComment(post.id);
                      }}
                      className="w-full bg-slate-55 bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-10 py-2 text-xs text-slate-803 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-all font-sans"
                    />
                    <button
                      onClick={() => handleAddComment(post.id)}
                      className="absolute right-2.5 top-1.5 p-1 text-slate-400 hover:text-blue-600 transition cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
          </div>
        </div>

        {/* RIGHT COLUMN: Secure Directory and Search Sidebar widget - STYLED FLAT */}
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <div className="bg-white border border-slate-100 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-600" />
                <h3 className="text-xs font-bold text-slate-800 font-mono tracking-wider uppercase">SECURE DIRECTORY</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-150">
                {discoverableUsers.length} TRUSTED
              </span>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search professionals by skills..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl pl-9 pr-6 py-2 text-xs text-slate-800 placeholder-slate-450 focus:outline-none focus:border-blue-500 transition-all font-sans"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3.5 top-2 text-[9px] font-mono text-slate-400 hover:text-slate-800 uppercase font-bold"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="space-y-3">
              <div className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400">
                {searchQuery.trim() ? `Search Matches (${foundUsers.length})` : "Recommended Handshakes"}
              </div>

              {searchQuery.trim() && foundUsers.length === 0 ? (
                <div className="text-center py-6 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-500 font-sans">
                  No verified professionals found matching "{searchQuery}"
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {displayedUsers.map((user) => (
                    <div
                      key={user.id}
                      className="bg-white border border-slate-100 rounded-xl p-3.5 flex flex-col justify-between hover:bg-slate-50 transition-all group duration-200 relative"
                    >
                      <div className="space-y-2">
                        <div className="flex gap-2.5">
                          <img
                            src={user.avatarUrl}
                            alt=""
                            className="w-8 h-8 rounded-full object-cover border border-slate-100 group-hover:border-blue-500/40 transition-colors shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                              {user.fullName}
                            </h4>
                            <p className="text-[8px] font-mono text-slate-400">@{user.username}</p>
                          </div>
                        </div>

                        <p className="text-[10px] text-slate-600 line-clamp-2 leading-relaxed">
                          {user.headline}
                        </p>
                      </div>

                      <div className="flex gap-2 mt-3 pt-2.5 border-t border-slate-100">
                        <button
                          onClick={() => openProfileView(user.id)}
                          className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-800 text-[10px] font-mono py-1 rounded-lg border border-slate-200 transition duration-150 cursor-pointer"
                        >
                          Bio
                        </button>
                        <button
                          onClick={() => onOpenDirectChat(user.id)}
                          className="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-semibold py-1 rounded-lg transition duration-150 flex items-center justify-center gap-1 cursor-pointer"
                        >
                          Message
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Selected Profile Inspector Modal Card overlay */}
      {selectedUser && (
        <div className="fixed inset-0 bg-slate-950/40 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white border border-slate-100 rounded-2xl p-6 relative">
            <button
              onClick={() => setSelectedUser(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 p-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-150 transition-all z-20 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-4 text-left">
              <div className="flex items-start gap-4">
                <img
                  src={selectedUser.avatarUrl}
                  alt={selectedUser.fullName}
                  className="w-16 h-16 rounded-full object-cover border border-slate-200"
                  referrerPolicy="no-referrer"
                />

                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-slate-900 leading-snug">{selectedUser.fullName}</h3>
                    {selectedUser.isPremium && (
                      <span className="text-[9px] font-mono uppercase bg-emerald-50 text-emerald-800 border border-emerald-150 font-extrabold px-2 py-0.5 rounded">
                        Premium
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-mono text-slate-450">@{selectedUser.username}</p>
                  <p className="text-xs text-slate-600 mt-1 leading-snug">{selectedUser.headline}</p>
                  
                  <div className="flex flex-wrap items-center gap-3 mt-3 text-[11px] font-mono text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {selectedUser.location}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span>{selectedUser.connectionsCount}+ connections</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-2">
                <div className="border-t border-slate-100 pt-3">
                  <h4 className="text-[11px] font-semibold uppercase text-slate-500 tracking-wider font-mono">Expert Bio</h4>
                  <p className="text-xs text-slate-650 mt-1.5 leading-relaxed font-sans">
                    {selectedUser.bio}
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <h4 className="text-[11px] font-semibold uppercase text-slate-500 tracking-wider font-mono mb-2">Verified Skill Tokens</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedUser.skills.map((skill, index) => (
                      <span
                        key={index}
                        className="text-[10px] font-mono px-2.5 py-1 bg-slate-50 rounded-lg text-blue-700 border border-slate-200 font-semibold"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Direct Action */}
                {selectedUser.id !== currentUser.id ? (
                  <button
                    onClick={() => {
                      onOpenDirectChat(selectedUser.id);
                      setSelectedUser(null);
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-1.5 mt-2 cursor-pointer"
                  >
                    Send Direct Message
                    <Send className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <div className="text-center py-2 text-[11px] font-mono text-slate-450">
                    This is your personal professional profile
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Post Creator Modal Overlay - Flat, integrated visual style */}
      {showCreator && (
        <div className="fixed inset-0 bg-slate-950/40 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-100 p-6 relative">
            <button
              onClick={() => setShowCreator(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 p-1.5 rounded-full hover:bg-slate-50 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4 text-left">
              <img src={currentUser.avatarUrl} alt="" className="w-10 h-10 rounded-full object-cover border border-slate-200" referrerPolicy="no-referrer" />
              <div>
                <h4 className="text-xs font-semibold text-slate-900">{currentUser.fullName}</h4>
                <p className="text-[10px] text-slate-500 font-mono">Publish update to your professional feed</p>
              </div>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-4">
              <textarea
                placeholder="Share your thoughts, tech insights, or project updates with other professionals..."
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                rows={4}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl p-4 text-slate-800 placeholder-slate-400 text-xs focus:outline-none focus:border-blue-500 transition-all resize-none"
                required
              />

              <div className="space-y-1.5 text-left">
                <label className="block text-[10px] font-mono uppercase text-slate-500 tracking-wider">
                  Post Media Link (Image URL) or Upload Below
                </label>
                <input
                  type="text"
                  placeholder="Paste any high contrast image link (optional)"
                  value={mediaUrlInput}
                  onChange={(e) => setMediaUrlInput(e.target.value)}
                  className="w-full bg-slate-55 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-slate-800 placeholder-slate-400 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 px-3 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-850 transition-all flex items-center gap-1.5 text-[11px] cursor-pointer font-mono"
                  >
                    <Image className="w-4 h-4 text-emerald-600" />
                    Upload Image File
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleLocalImageSelect}
                    accept="image/*"
                    className="hidden"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreator(false)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs py-2 px-4 rounded-xl transition-all cursor-pointer font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-500 text-white text-xs py-2 px-5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer font-semibold"
                  >
                    Publish Post
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {mediaUrlInput && (
                <div className="mt-4 relative rounded-xl overflow-hidden border border-slate-100 max-h-40 bg-slate-50 flex items-center justify-center">
                  <img src={mediaUrlInput} alt="Upload preview" className="object-contain max-h-40 w-full" referrerPolicy="no-referrer" />
                  <button
                    type="button"
                    onClick={() => setMediaUrlInput("")}
                    className="absolute top-2 right-2 bg-slate-900/80 text-white p-1 rounded-full hover:bg-slate-900 transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
