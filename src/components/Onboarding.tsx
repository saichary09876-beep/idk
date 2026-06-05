import { useState, FormEvent } from "react";
import { UserProfile } from "../types";
import { mockUsers } from "../mockData";
import { Shield, Briefcase, Award, Rocket, Check, AlertCircle, Upload, Image } from "lucide-react";
import { generateKeyHash } from "../utils/crypto";

interface OnboardingProps {
  onComplete: (user: UserProfile) => void;
  onboardedUsers: UserProfile[];
}

export default function Onboarding({ onComplete, onboardedUsers }: OnboardingProps) {
  const [isLogin, setIsLogin] = useState(false);
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPasscode, setLoginPasscode] = useState("");
  
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [passcode, setPasscode] = useState("");
  const [headline, setHeadline] = useState("");
  const [industry, setIndustry] = useState("Computer Software");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [isPremium, setIsPremium] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState("https://api.dicebear.com/7.x/lorelei/svg?seed=Felix");
  const [isDragging, setIsDragging] = useState(false);

  const handleImageFileChange = (file: File) => {
    setErrorMsg("");
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Please upload a valid image file (PNG, JPG, WebP).");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg("Profile images must be under 2MB to ensure secure offline storage.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setAvatarUrl(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const [errorMsg, setErrorMsg] = useState("");

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const cleanUsername = loginUsername.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
    if (!cleanUsername) {
      setErrorMsg("Please enter your profile handle.");
      return;
    }
    if (!loginPasscode) {
      setErrorMsg("Please enter your decryption passcode / password.");
      return;
    }

    // Check if user is in onboardedUsers
    const savedUser = onboardedUsers.find(u => u.username.toLowerCase() === cleanUsername);
    if (savedUser) {
      const activeHash = generateKeyHash(loginPasscode);
      if (savedUser.encryptedPasswordHash === activeHash || savedUser.secretKeyPhrase === loginPasscode) {
        onComplete(savedUser);
        return;
      } else {
        setErrorMsg("Incorrect passcode / password for this profile handle.");
        return;
      }
    }

    // Check if user is in mockUsers
    const mockUser = mockUsers.find(u => u.username.toLowerCase() === cleanUsername);
    if (mockUser) {
      const activeHash = generateKeyHash(loginPasscode);
      const authorizedMockUser: UserProfile = {
        ...mockUser,
        encryptedPasswordHash: activeHash,
        secretKeyPhrase: loginPasscode, // Bind custom typed passcode for session use
      };
      onComplete(authorizedMockUser);
      return;
    }

    setErrorMsg("Profile handle not found in professional index. Please verify or register a new profile.");
  };

  const industries = [
    "Computer Software",
    "Information Security",
    "Financial Services",
    "Venture Capital & Private Equity",
    "Marketing & Advertising",
    "Biotechnology",
    "Design & Creative"
  ];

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

  const handleNextStep = () => {
    setErrorMsg("");

    if (!fullName.trim()) {
      setErrorMsg("Full Name is required.");
      return;
    }
    if (!username.trim()) {
      setErrorMsg("Username is required.");
      return;
    }

    // Check unique usernames (no similar or overlapping names allowed)
    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
    if (cleanUsername.length < 3) {
      setErrorMsg("Username must be at least 3 characters long.");
      return;
    }

    const allExistingNames = [...mockUsers, ...onboardedUsers].map(u => u.username.toLowerCase());
    
    // Strict similarity check - exact, or starting with same characters, or very close (sub-strings)
    const isTaken = allExistingNames.some(existing => {
      if (existing === cleanUsername) return true;
      // Check if there is highly overlapping/similar names (e.g. jessica vs jessicaz)
      if (cleanUsername.startsWith(existing) || existing.startsWith(cleanUsername)) {
        return true;
      }
      // Simplified Levenshtein approximation for small edits
      let distance = 0;
      const minL = Math.min(cleanUsername.length, existing.length);
      for (let i = 0; i < minL; i++) {
        if (cleanUsername[i] !== existing[i]) distance++;
      }
      distance += Math.abs(cleanUsername.length - existing.length);
      if (distance <= 2) return true; // Very high similarity

      return false;
    });

    if (isTaken) {
      setErrorMsg("This username or a highly similar one is already registered in our professional index.");
      return;
    }

    if (!passcode || passcode.length < 4) {
      setErrorMsg("Please choose a secure transaction key code (at least 4 characters).");
      return;
    }

    handleComplete();
  };

  const handleComplete = () => {
    const listSkills = skillsText
      .split(",")
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const finalSkills = listSkills.length > 0 ? listSkills : ["Professional Networking", "Secured Collaboration"];

    const keyHash = generateKeyHash(passcode);

    const newUser: UserProfile = {
      id: "user-onboarded-" + Date.now(),
      username: username.trim().toLowerCase().replace(/[^a-z0-9_]/g, ""),
      fullName: fullName.trim(),
      headline: headline.trim() || "Technology Specialist & Secured Exchange Advocate",
      skills: finalSkills,
      industry: "Computer Software",
      bio: bio.trim() || "Experienced software expect focused on zero-knowledge encryption patterns, clean networking, and decentralized profiles. Let's collaborate.",
      avatarUrl,
      isPremium: true,
      connectionsCount: Math.floor(Math.random() * 80) + 12,
      location: location.trim() || "Remote Space",
      encryptedPasswordHash: keyHash,
      secretKeyPhrase: passcode,
      joinedAt: new Date().toISOString()
    };

    onComplete(newUser);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col md:flex-row font-sans selection:bg-blue-600/10 selection:text-blue-900">
      
      {/* Brand panel on PC (Desktops/Laptops) */}
      <div className="hidden md:flex md:w-5/12 bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 p-12 flex-col justify-between text-white relative">
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:30px_30px] opacity-10" />
        
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-white text-lg shadow-lg shadow-blue-500/20">
            N
          </div>
          <div>
            <h1 className="text-sm font-mono font-bold tracking-wider uppercase">Network Hub</h1>
            <p className="text-[9px] font-mono text-blue-400 tracking-widest uppercase leading-none mt-0.5">SECURE DISCOVERY</p>
          </div>
        </div>

        <div className="relative z-10 space-y-6 max-w-sm">
          <h2 className="text-3xl font-extrabold font-sans tracking-tight leading-tight text-white">
            Connect securely inside our professional index.
          </h2>
          <p className="text-slate-300 text-xs leading-relaxed font-sans">
            Build closer connections, discuss technological innovations with certified professionals, and access fully peer-to-peer sandboxed workspaces.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <div className="text-[10px] bg-slate-800/80 border border-slate-700/30 px-3 py-1.5 rounded-lg text-slate-200 font-mono">
              ✓ Symmetric Text Encryption
            </div>
            <div className="text-[10px] bg-slate-800/80 border border-slate-700/30 px-3 py-1.5 rounded-lg text-slate-200 font-mono">
              ✓ Client-Side Verification
            </div>
          </div>
        </div>

        <div className="relative z-10 text-[10px] text-slate-400 font-mono uppercase tracking-wider">
          Secured Platform Sandbox • v3.4.1
        </div>
      </div>

      {/* Onboarding Form Container (Fluid natural page on PC and Mobile) */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 md:px-16 lg:px-24 bg-white relative">
        <div className="w-full max-w-sm space-y-6 relative">
          
          {/* Header on mobile viewports */}
          <div className="flex md:hidden items-center gap-3 mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-200/60">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-white text-lg">
              N
            </div>
            <div>
              <h1 className="text-xs font-mono font-bold tracking-wider text-slate-900 uppercase">Network Hub</h1>
              <p className="text-[8px] font-mono text-blue-600 tracking-widest uppercase">SECURE DISCOVERY</p>
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              {isLogin ? "Sign In to Sandbox" : "Create Cryptographic Profile"}
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {isLogin 
                ? "Insert your unique registered nickname and local cryptographic passcode to decrypt message streams." 
                : "Fill out your details to generate a decentralized client-side profile stored securely on your browser."}
            </p>
          </div>

          {/* Switcher Tabs */}
          <div className="flex border-b border-slate-100 pb-1.5 gap-2">
            <button
              type="button"
              onClick={() => {
                setIsLogin(false);
                setErrorMsg("");
                setStep(1);
              }}
              className={`flex-1 pb-2 text-xs font-bold uppercase tracking-wider font-mono border-b-2 transition-all ${
                !isLogin
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => {
                setIsLogin(true);
                setErrorMsg("");
              }}
              className={`flex-1 pb-2 text-xs font-bold uppercase tracking-wider font-mono border-b-2 transition-all ${
                isLogin
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              Sign In
            </button>
          </div>

          {errorMsg && (
            <div className="p-3.5 bg-rose-50 rounded-xl border border-rose-100 text-rose-700 text-xs flex items-start gap-2.5 animate-fadeIn">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
              <span className="leading-relaxed">{errorMsg}</span>
            </div>
          )}

          {isLogin ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4 animate-fadeIn">
              <div className="space-y-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 tracking-wider mb-1.5 uppercase font-mono">Professional Handle</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-3 text-slate-400 text-sm font-mono select-none">@</span>
                    <input
                      type="text"
                      placeholder="sarah_jenkins"
                      value={loginUsername}
                      onChange={(e) => {
                        const clean = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "");
                        setLoginUsername(clean);
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-4 py-2.5 text-slate-800 placeholder-slate-400 text-xs focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20 transition-all font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 tracking-wider mb-1.5 uppercase font-mono">Decryption passcode</label>
                  <input
                    type="password"
                    placeholder="Insert secure passcode"
                    value={loginPasscode}
                    onChange={(e) => setLoginPasscode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 placeholder-slate-400 text-xs focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20 transition-all font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold py-3 px-4 rounded-xl transition-all shadow-md shadow-blue-500/10 flex items-center justify-center gap-1.5 mt-2"
              >
                Decrypt & Connect Profile
                <Shield className="w-3.5 h-3.5" />
              </button>

              {/* Quick-test helper info */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 text-[10.5px] text-slate-600 space-y-2">
                <span className="text-slate-700 font-bold font-mono text-[9px] block uppercase tracking-wider">QUICK SEED PROFILES IN THE DIRECTORY:</span>
                <p className="leading-relaxed text-[10px] font-sans">
                  Instantly access existing simulated profiles using default passphrase <code className="font-mono text-blue-600 bg-white border border-slate-200 px-1 py-0.5 rounded">pass123</code>:
                </p>
                <div className="flex flex-wrap gap-1 pt-1 font-mono text-[9.5px]">
                  {["sarah_jenkins", "jessica_pms", "marcus_venture", "alex_security", "david_codes"].map((un) => (
                    <button
                      key={un}
                      type="button"
                      onClick={() => {
                        setLoginUsername(un);
                        setLoginPasscode("pass123");
                      }}
                      className="bg-white hover:bg-slate-100 border border-slate-200 px-2 py-1 rounded text-blue-600 transition tracking-tight"
                    >
                      @{un}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          ) : (
            <div className="space-y-5 animate-fadeIn">
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 tracking-wider mb-1.5 uppercase font-mono">Full Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Jessica Lawson"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 placeholder-slate-400 text-xs focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20 transition-all font-sans"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 tracking-wider mb-1.5 uppercase font-mono">Unique Member Handle</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-3 text-slate-400 text-sm font-mono select-none">@</span>
                    <input
                      type="text"
                      placeholder="jessica_tech"
                      value={username}
                      onChange={(e) => {
                        const clean = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "");
                        setUsername(clean);
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-4 py-2.5 text-slate-800 placeholder-slate-400 text-xs focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20 transition-all font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 tracking-wider mb-1.5 uppercase font-mono">Passcode (Encryption Phrase)</label>
                  <input
                    type="password"
                    placeholder="Choose a dynamic passphrase key"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 placeholder-slate-400 text-xs focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20 transition-all font-mono"
                  />
                  <p className="text-[9px] text-slate-400 mt-1 leading-relaxed font-sans">
                    Minimum 4 alphanumeric symbols. Kept strictly offline to enable custom cryptographic handshakes.
                  </p>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 tracking-wider mb-1.5 uppercase font-mono">Profile Portrait Picture</label>
                  <div className="flex flex-col sm:flex-row gap-4 items-center pt-1">
                    {/* Avatar Preview */}
                    <div className="relative w-16 h-16 rounded-xl border border-slate-200 overflow-hidden flex-shrink-0 bg-slate-50 shadow-sm">
                      {avatarUrl ? (
                        <img src={avatarUrl} alt="Avatar Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          <Image className="w-6 h-6" />
                        </div>
                      )}
                    </div>

                    {/* Drag & Drop File Upload area */}
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragging(false);
                        const file = e.dataTransfer.files?.[0];
                        if (file) handleImageFileChange(file);
                      }}
                      onClick={() => document.getElementById("avatar-upload-input")?.click()}
                      className={`flex-1 w-full border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 ${
                        isDragging
                          ? "border-blue-600 bg-blue-50/50 scale-[1.01]"
                          : "border-slate-200 hover:border-slate-350 bg-slate-50 hover:bg-slate-100/50"
                      }`}
                    >
                      <input
                        id="avatar-upload-input"
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageFileChange(file);
                        }}
                        className="hidden"
                      />
                      <Upload className="w-5 h-5 text-slate-400 mb-1" />
                      <span className="text-[11px] font-semibold text-slate-700">
                        Drag & drop or <span className="text-blue-600 underline">browse</span> picture
                      </span>
                      <span className="text-[9px] text-slate-400 font-mono mt-0.5">PNG, JPG, WebP up to 2MB</span>
                    </div>
                  </div>

                  {/* Cartoon Presets Quick-Select */}
                  <div className="mt-3.5 space-y-2.5 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="space-y-1">
                      <span className="block text-[9px] font-bold text-slate-400 tracking-wider uppercase font-mono">Select Boy Cartoon Avatar</span>
                      <div className="flex flex-wrap gap-2">
                        {boyCartoonPresets.map((url, i) => (
                          <button
                            key={`boy-${i}`}
                            type="button"
                            onClick={() => {
                              setAvatarUrl(url);
                              setErrorMsg("");
                            }}
                            className={`relative w-10 h-10 rounded-lg overflow-hidden border-2 bg-white transition-all ${
                              avatarUrl === url ? "border-blue-600 scale-105 shadow-sm shadow-blue-500/20" : "border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            <img src={url} alt={`Boy Cartoon ${i}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            {avatarUrl === url && (
                              <div className="absolute inset-0 bg-blue-600/10 flex items-center justify-center">
                                <Check className="w-3.5 h-3.5 text-blue-600 font-bold" />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1 pt-1.5 border-t border-slate-200">
                      <span className="block text-[9px] font-bold text-slate-400 tracking-wider uppercase font-mono">Select Girl Cartoon Avatar</span>
                      <div className="flex flex-wrap gap-2">
                        {girlCartoonPresets.map((url, i) => (
                          <button
                            key={`girl-${i}`}
                            type="button"
                            onClick={() => {
                              setAvatarUrl(url);
                              setErrorMsg("");
                            }}
                            className={`relative w-10 h-10 rounded-lg overflow-hidden border-2 bg-white transition-all ${
                              avatarUrl === url ? "border-blue-600 scale-105 shadow-sm shadow-blue-500/20" : "border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            <img src={url} alt={`Girl Cartoon ${i}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            {avatarUrl === url && (
                              <div className="absolute inset-0 bg-blue-600/10 flex items-center justify-center">
                                <Check className="w-3.5 h-3.5 text-blue-600 font-bold" />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleNextStep}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold py-3 px-4 rounded-xl transition-all shadow-md shadow-blue-500/10 flex items-center justify-center gap-1.5 mt-2 font-mono uppercase tracking-wider"
                >
                  launch profile !
                  <Rocket className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
