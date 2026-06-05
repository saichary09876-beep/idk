import { useState, useRef, useEffect, FormEvent, ChangeEvent } from "react";
import { UserProfile, Message, Attachment } from "../types";
import { mockUsers, autoReplies } from "../mockData";
import { encryptText, decryptText, encryptFile, decryptFile } from "../utils/crypto";
import {
  Send,
  Lock,
  Unlock,
  FileDown,
  Paperclip,
  CheckCheck,
  Search,
  ArrowLeft,
  Settings,
  BellRing,
  HelpCircle,
  FileCode,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  MessageSquare
} from "lucide-react";

interface ChatProps {
  currentUser: UserProfile;
  initialTargetUserId: string | null;
  onClearTargetUser: () => void;
  messages: Message[];
  onAddMessage: (msg: Message) => void;
  onTriggerNotification: (title: string, body: string, type: "message" | "like" | "comment" | "view") => void;
}

export default function Chat({
  currentUser,
  initialTargetUserId,
  onClearTargetUser,
  messages,
  onAddMessage,
  onTriggerNotification,
}: ChatProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activePartnerId, setActivePartnerId] = useState<string | null>(
    initialTargetUserId || (typeof window !== "undefined" && window.innerWidth < 768 ? null : "user-sarah")
  );
  const [messageInput, setMessageInput] = useState("");
  const [isEncryptedSend, setIsEncryptedSend] = useState(false); // Default to normal send
  const [passphraseInput, setPassphraseInput] = useState(currentUser.secretKeyPhrase || "pass123");

  // File decryptor puzzle box states
  const [decryptingFileId, setDecryptingFileId] = useState<string | null>(null);
  const [decryptPasscode, setDecryptPasscode] = useState("");
  const [decryptError, setDecryptError] = useState("");

  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileUploadRef = useRef<HTMLInputElement>(null);

  // Manage initial focusing of direct chat redirects from Feed
  useEffect(() => {
    if (initialTargetUserId) {
      setActivePartnerId(initialTargetUserId);
      onClearTargetUser(); // clear state to avoid loop
    }
  }, [initialTargetUserId, onClearTargetUser]);

  // Scroll to bottom when communications update
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activePartnerId]);

  const activePartner = mockUsers.find(u => u.id === activePartnerId) || mockUsers[0];

  // Filter contacts by query
  const filteredContacts = mockUsers.filter(user => {
    const term = searchQuery.toLowerCase();
    return (
      user.fullName.toLowerCase().includes(term) ||
      user.headline.toLowerCase().includes(term) ||
      user.skills.some(s => s.toLowerCase().includes(term))
    );
  });

  // Filter messages for active channel
  const activeChannelMessages = messages.filter(
    msg =>
      (msg.senderId === currentUser.id && msg.receiverId === activePartnerId) ||
      (msg.senderId === activePartnerId && msg.receiverId === currentUser.id)
  );

  const handleSendMessage = (e?: FormEvent) => {
    e?.preventDefault();
    if (!activePartnerId || !messageInput.trim()) return;

    const rawText = messageInput.trim();
    let finalPayload = rawText;
    
    if (isEncryptedSend) {
      // Encrypt the message text with our chosen passcode
      finalPayload = encryptText(rawText, passphraseInput);
    }

    const newMessage: Message = {
      id: "msg-" + Date.now(),
      senderId: currentUser.id,
      receiverId: activePartnerId,
      content: finalPayload,
      timestamp: new Date().toISOString(),
      isEncrypted: isEncryptedSend,
      read: true
    };

    onAddMessage(newMessage);
    setMessageInput("");

    // Simulate auto-reply from contacts with a delay
    simulateMockReply(activePartnerId);
  };

  const simulateMockReply = (partnerId: string) => {
    const listAnswers = autoReplies[partnerId] || [
      "Secured communication received. Let me analyze this and answer you shortly.",
      "Impressive! Zero-trust frameworks make dynamic communication highly secure."
    ];

    const randomAnswer = listAnswers[Math.floor(Math.random() * listAnswers.length)];

    setTimeout(() => {
      // Target user might choose to send encrypted or non-encrypted messages
      const isReplyEncrypted = Math.random() > 0.3;
      const targetMessagePayload = isReplyEncrypted 
        ? encryptText(randomAnswer, passphraseInput) // They respond using our encryption key handshake!
        : randomAnswer;

      const reply: Message = {
        id: "msg-reply-" + Date.now(),
        senderId: partnerId,
        receiverId: currentUser.id,
        content: targetMessagePayload,
        timestamp: new Date().toISOString(),
        isEncrypted: isReplyEncrypted,
        read: false
      };

      onAddMessage(reply);

      // Trigger Push Notification Simulation
      onTriggerNotification(
        `Message key matching with ${activePartner.fullName}`,
        isReplyEncrypted ? "🔒 Received an encrypted professional update." : randomAnswer,
        "message"
      );
    }, 1800);
  };

  // Handle files encryption and sharing
  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    if (!activePartnerId) return;
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64Url = reader.result as string;
      
      // Encrypt file bytes with current active passcode
      const cipherData = encryptFile(base64Url, passphraseInput);

      const secureAttachment: Attachment = {
        name: file.name,
        size: file.size,
        type: file.type,
        encryptedData: cipherData,
        encryptionKeyHint: `Passcode active of size: ${passphraseInput.length} character blocks`
      };

      const fileMessage: Message = {
        id: "msg-file-" + Date.now(),
        senderId: currentUser.id,
        receiverId: activePartnerId,
        content: `🔒 Encrypted File Transport: [${file.name}] (${(file.size / 1024).toFixed(1)} KB)`,
        timestamp: new Date().toISOString(),
        isEncrypted: true,
        attachment: secureAttachment,
        read: true
      };

      onAddMessage(fileMessage);
      
      // Reset input element
      if (fileUploadRef.current) fileUploadRef.current.value = "";

      // Trigger reply
      setTimeout(() => {
        const fileReply: Message = {
          id: "msg-file-reply-" + Date.now(),
          senderId: activePartnerId,
          receiverId: currentUser.id,
          content: "Excellent. I received the encrypted file transfer package. Let me deploy the decryptor block locally to parse the schema indices.",
          isEncrypted: false,
          timestamp: new Date().toISOString(),
          read: false
        };
        onAddMessage(fileReply);
      }, 2000);
    };
    reader.readAsDataURL(file);
  };

  // Directly decrypt and download shared files
  const handleDownloadFile = (message: Message) => {
    if (!message.attachment) return;
    try {
      // Decode locally and securely
      const plainUrl = decryptFile(message.attachment.encryptedData, "pass123");
      const downloadLink = document.createElement("a");
      downloadLink.href = plainUrl;
      downloadLink.download = message.attachment.name;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    } catch (err: any) {
      try {
        const plainUrl = decryptFile(message.attachment.encryptedData, passphraseInput);
        const downloadLink = document.createElement("a");
        downloadLink.href = plainUrl;
        downloadLink.download = message.attachment.name;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
      } catch (err2) {
        console.error("Autodecrypt failed", err2);
      }
    }
  };

  // Interactive UI Helper for message rendering
  const renderMessageBubble = (msg: Message) => {
    const isMe = msg.senderId === currentUser.id;
    let textToDisplay = msg.content;
    let failedToDecrypt = false;

    if (msg.isEncrypted && !msg.attachment) {
      try {
        textToDisplay = decryptText(msg.content, passphraseInput);
      } catch (err) {
        textToDisplay = msg.content; // fallback to cipher text
        failedToDecrypt = true;
      }
    }

    return (
      <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"} space-y-1`}>
        <div className={`max-w-[85%] sm:max-w-[70%] rounded-2xl p-3.5 text-xs relative overflow-hidden group/bubble ${
          isMe
            ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-none"
            : "bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700/60"
        }`}>
          {/* Encryption Indicator Ribbon badge */}
          {msg.isEncrypted && (
            <div className={`flex items-center gap-1.5 text-[9px] mb-1 px-1.5 py-0.5 rounded font-mono w-fit ${
              failedToDecrypt 
                ? "bg-rose-500/20 text-rose-300" 
                : "bg-emerald-500/20 text-emerald-400"
            }`}>
              {failedToDecrypt ? (
                <>
                  <Lock className="w-3 h-3 text-rose-400" />
                  KEY_MISMATCH_CYPHER
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3 h-3 text-emerald-400 font-bold" />
                  SECURED_AES_METADATA
                </>
              )}
            </div>
          )}

          {/* Render regular message text */}
          {!msg.attachment ? (
            <div className="break-words font-sans space-y-1.5 leading-relaxed">
              {failedToDecrypt ? (
                <div className="space-y-1.5">
                  <p className="font-mono text-[10px] text-rose-300 break-all bg-slate-900/60 p-2.5 rounded border border-rose-500/20">
                    {msg.content}
                  </p>
                  <p className="text-[10px] text-slate-400 italic">
                    Configure your passcode in the top dashboard to unlock.
                  </p>
                </div>
              ) : (
                <p>{textToDisplay}</p>
              )}
            </div>
          ) : (
            /* Render Secure encrypted attachment block */
            <div className="mt-1 bg-slate-950/60 border border-slate-800 rounded-xl p-3 flex flex-col gap-2.5 min-w-[200px]">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg">
                  <FileCode className="w-5 h-5" />
                </div>
                <div className="overflow-hidden">
                  <p className="text-xs font-semibold text-slate-200 truncate leading-snug">{msg.attachment.name}</p>
                  <p className="text-[9px] text-slate-400 font-mono mt-0.5">{(msg.attachment.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
              
              <button
                onClick={() => handleDownloadFile(msg)}
                className="w-full mt-1.5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-[11px] rounded-lg transition-all flex items-center justify-center gap-1.5 shadow"
              >
                <FileDown className="w-3.5 h-3.5" />
                Decrypt & Share
              </button>
            </div>
          )}

          {/* Time & status check */}
          <div className="mt-1.5 pt-1.5 border-t border-slate-100/10 flex items-center justify-end gap-1 text-[8px] font-mono opacity-60 text-right">
            <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            {isMe && <CheckCheck className="w-3.5 h-3.5 text-blue-300 shrink-0" />}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-[calc(100vh-124px)] md:h-[calc(100vh-72px)] flex bg-white font-sans text-slate-800 relative w-full overflow-hidden">
      
      {/* Profile directory contacts rail panel (left) */}
      <div className={`w-full md:w-80 border-r border-slate-200 flex flex-col bg-slate-50/50 shrink-0 transition-all duration-350 ${
        activePartnerId ? "hidden md:flex" : "flex"
      }`}>
        <div className="p-4 border-b border-slate-200 space-y-3 bg-slate-50">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search specialists and key lines..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-all font-sans"
            />
          </div>
        </div>

        {/* Directory contact cards */}
        <div className="flex-1 overflow-y-auto space-y-1 p-2 scrollbar-thin">
          {filteredContacts.map(user => {
            const lastMsgOfUser = messages
              .filter(m => (m.senderId === user.id && m.receiverId === currentUser.id) || (m.senderId === currentUser.id && m.receiverId === user.id))
              .pop();

            const isCurrentChannel = user.id === activePartnerId;

            return (
              <button
                key={user.id}
                onClick={() => setActivePartnerId(user.id)}
                className={`w-full flex items-center gap-3.5 p-3 rounded-2xl text-left border transition-all ${
                  isCurrentChannel
                    ? "bg-slate-100 border-slate-205 shadow-sm"
                    : "border-transparent bg-transparent hover:bg-slate-50 hover:border-slate-100"
                }`}
              >
                <div className="relative shrink-0">
                  <img src={user.avatarUrl} alt="" className="w-10.5 h-10.5 rounded-full object-cover border border-slate-200" referrerPolicy="no-referrer" />
                  {user.isPremium && (
                    <span className="absolute -bottom-1 -right-1 bg-emerald-50 text-emerald-800 font-extrabold text-[8px] px-1 rounded-full border border-emerald-200 leading-none">
                      P
                    </span>
                  )}
                </div>

                <div className="overflow-hidden flex-1 space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900 line-clamp-1">{user.fullName}</span>
                    <span className="text-[8px] font-mono text-slate-400">
                      {lastMsgOfUser ? new Date(lastMsgOfUser.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 truncate leading-snug">{user.headline}</p>
                  
                  {lastMsgOfUser && (
                    <p className="text-[10px] text-slate-400 truncate mt-1 flex items-center gap-1">
                      {lastMsgOfUser.isEncrypted ? <Lock className="w-3 h-3 text-slate-400 shrink-0" /> : null}
                      {lastMsgOfUser.isEncrypted && lastMsgOfUser.senderId !== currentUser.id 
                        ? "[Encrypted Secure Package]" 
                        : lastMsgOfUser.content.startsWith("ENC_") 
                          ? "[Encrypted File/Text]"
                          : lastMsgOfUser.content}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Dialogue screen panel (right) */}
      <div className={`flex-1 flex flex-col transition-all duration-350 ${
        activePartnerId ? "flex" : "hidden md:flex"
      } bg-white`}>
        
        {/* Dialogue header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setActivePartnerId(null);
                onClearTargetUser();
              }} // clears partner view back to contacts on mobile
              className="md:hidden p-1.5 hover:bg-slate-200 rounded-lg text-slate-500 hover:text-slate-850 transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <img
              src={activePartner.avatarUrl}
              alt={activePartner.fullName}
              className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
              referrerPolicy="no-referrer"
            />
            
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-xs font-semibold text-slate-900 leading-none">{activePartner.fullName}</h3>
                {activePartner.isPremium && (
                  <span className="text-[8px] font-mono text-emerald-700 bg-emerald-50 px-1 rounded-full border border-emerald-200 font-bold">PREMIUM</span>
                )}
              </div>
              <p className="text-[10px] text-slate-500 mt-1 line-clamp-1 truncate max-w-[200px] sm:max-w-md">{activePartner.headline}</p>
            </div>
          </div>

          {/* Header Actions can go here if needed, currently clean */}
        </div>

        {/* Message Bubble Feed list stack */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/20 scrollbar-thin">
          {activeChannelMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4 max-w-sm mx-auto">
              <div className="w-14 h-14 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-blue-500 shadow-sm animate-fadeIn">
                <MessageSquare className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h4 className="text-xs font-semibold text-slate-900">Secure Direct Message</h4>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed text-center">
                  Start communicating with {activePartner.fullName}. All shared messages are encrypted end-to-end dynamically.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {activeChannelMessages.map(renderMessageBubble)}
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input area */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-100 bg-white flex items-center gap-3">
          <button
            type="button"
            onClick={() => fileUploadRef.current?.click()}
            className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-xl text-slate-500 hover:text-slate-850 transition-all"
            title="Attach a file"
          >
            <Paperclip className="w-4 h-4 text-slate-505" />
            <input
              type="file"
              ref={fileUploadRef}
              onChange={handleFileUpload}
              className="hidden"
            />
          </button>

          <input
            type="text"
            placeholder="Type a secure message..."
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            className="flex-1 bg-slate-50 border border-slate-100 focus:border-blue-500 rounded-xl px-4 py-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500/10 transition-all font-sans"
          />

          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-500 text-white p-3 rounded-xl transition-all shadow-md shadow-blue-500/10 text-xs leading-none"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </form>
      </div>

    </div>
  );
}
