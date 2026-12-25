import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { 
  Lock, Unlock, ShieldAlert, Cpu, Users, Phone, Wifi, MoreVertical, 
  Send, Smile, Settings, LogOut, Trash2, ShieldCheck, UserPlus, 
  Sparkles, CheckCircle, XCircle, Info, Radio, UserCheck, X, WifiOff, Edit3,
  Laptop, Monitor, Smartphone, Tablet, CornerUpLeft, Maximize, Minimize, Search,
  MapPin, Eye, User, Upload, ArrowDown, ArrowLeft, Keyboard, Undo, Redo, Palette, Check,
  ChevronUp, ChevronDown, RotateCcw, Gauge, MoreHorizontal
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import EmojiSelector, { EMOJI_CATEGORIES } from "./components/EmojiSelector.jsx";
import CallScreen from "./components/CallScreen.jsx";
import TelegramAnimatedEmoji, { isSingleEmoji } from "./components/TelegramAnimatedEmoji.tsx";
import { getPureEmojiCount } from "./utils/emoji";
import DrawingReplayCanvas from "./components/DrawingReplayCanvas.js";
import { DrawingStroke, DrawingCanvasRef, DrawingCanvasState, TOOLS, PEN_TOOLS, SHAPE_TOOLS, PRESET_COLORS, isShapeTool } from "./components/DrawingCanvas.js";
import { DrawingToolIcon, StandingPenGraphic } from "./components/DrawingToolIcons.tsx";
import { Group, Member, Message, CallState, WifiInfo } from "./types.js";

interface DeviceProfile {
  deviceName: string;
  deviceModel: string;
  ipAddress: string;
  deviceType: 'laptop' | 'computer' | 'mobile' | 'tab';
}

function getOrCreateDeviceProfile(): DeviceProfile {
  const raw = localStorage.getItem("pg_chat_deviceProfile");
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch (e) {}
  }
  
  // High fidelity presets representing realistic client terminal architectures
  const presets: DeviceProfile[] = [
    { deviceName: "Zeta Mobile Node", deviceModel: "Apple iPhone 15 Pro Max", ipAddress: `192.168.22.${Math.floor(Math.random() * 253) + 2}`, deviceType: "mobile" },
    { deviceName: "Apex Portable Tablet", deviceModel: "Samsung Galaxy Tab S9 Ultra", ipAddress: `192.168.1.1${Math.floor(Math.random() * 9)}`, deviceType: "tab" },
    { deviceName: "Aero Slate Deck", deviceModel: "Apple iPad Pro M4", ipAddress: `192.168.10.${Math.floor(Math.random() * 90) + 10}`, deviceType: "tab" },
    { deviceName: "Quantum Core Workstation", deviceModel: "Dell XPS 15 9530 Core i9", ipAddress: `172.16.5.${Math.floor(Math.random() * 150) + 10}`, deviceType: "laptop" },
    { deviceName: "Rogue Blade Terminal", deviceModel: "Razer Blade 16 RTX 4090", ipAddress: `10.0.0.${Math.floor(Math.random() * 80) + 20}`, deviceType: "laptop" },
    { deviceName: "Spectre Matrix Laptop", deviceModel: "HP Spectre x360 Convertible", ipAddress: `192.168.86.${Math.floor(Math.random() * 200) + 20}`, deviceType: "laptop" },
    { deviceName: "Mainframe Host 01", deviceModel: "Custom Desk Tower AMD Ryzen 9", ipAddress: `198.51.100.${Math.floor(Math.random() * 100) + 5}`, deviceType: "computer" },
  ];
  
  const selected = presets[Math.floor(Math.random() * presets.length)];
  localStorage.setItem("pg_chat_deviceProfile", JSON.stringify(selected));
  return selected;
}

// Multi-user Local testing generator: We generate a stable unique user ID for simulated device tracking
function getOrCreateUserId() {
  let uId = localStorage.getItem("pg_chat_userId");
  if (!uId) {
    uId = `usr_${Math.random().toString(36).substring(2, 9)}`;
    localStorage.setItem("pg_chat_userId", uId);
  }
  return uId;
}

function playIncomingMessageSound() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    const osc1 = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc1.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc1.frequency.setValueAtTime(880, ctx.currentTime + 0.08); // A5 (two-tone beep)
    
    gainNode.gain.setValueAtTime(0.0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.03); // Low gain 12%
    gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35); // Quickly decay
    
    osc1.start(ctx.currentTime);
    osc1.stop(ctx.currentTime + 0.35);
  } catch (err) {
    console.warn("Audio Context sound failed:", err);
  }
}

interface RenderUserAvatarProps {
  avatarUrl?: string;
  name: string;
  sizeClassName?: string;
}

function getAvatarStyle(name: string) {
  const cleanName = (name || "Anonymous").trim();
  const firstChar = cleanName.charAt(0).toUpperCase() || "?";
  const charCode = firstChar.charCodeAt(0) || 0;
  
  // Cyberpunk-themed premium gradient palettes
  const palettes = [
    {
      bg: "from-amber-600/30 via-amber-900/10 to-transparent",
      border: "border-amber-500/40",
      text: "text-amber-400",
      glow: "bg-amber-500/10",
      subBg: "bg-amber-950/20"
    },
    {
      bg: "from-emerald-600/30 via-emerald-900/10 to-transparent",
      border: "border-emerald-500/40",
      text: "text-emerald-400",
      glow: "bg-emerald-500/10",
      subBg: "bg-emerald-950/20"
    },
    {
      bg: "from-cyan-600/30 via-cyan-900/10 to-transparent",
      border: "border-cyan-500/40",
      text: "text-cyan-400",
      glow: "bg-cyan-500/10",
      subBg: "bg-cyan-950/20"
    },
    {
      bg: "from-rose-600/30 via-rose-900/10 to-transparent",
      border: "border-rose-500/40",
      text: "text-rose-400",
      glow: "bg-rose-500/10",
      subBg: "bg-rose-950/20"
    },
    {
      bg: "from-violet-600/30 via-violet-900/10 to-transparent",
      border: "border-violet-500/40",
      text: "text-violet-400",
      glow: "bg-violet-500/10",
      subBg: "bg-violet-950/20"
    },
    {
      bg: "from-fuchsia-600/30 via-fuchsia-900/10 to-transparent",
      border: "border-fuchsia-500/40",
      text: "text-fuchsia-400",
      glow: "bg-fuchsia-500/10",
      subBg: "bg-fuchsia-950/20"
    },
    {
      bg: "from-blue-600/30 via-blue-900/10 to-transparent",
      border: "border-blue-500/40",
      text: "text-blue-400",
      glow: "bg-blue-500/10",
      subBg: "bg-blue-950/20"
    },
    {
      bg: "from-orange-600/30 via-orange-900/10 to-transparent",
      border: "border-orange-500/40",
      text: "text-orange-400",
      glow: "bg-orange-500/10",
      subBg: "bg-orange-950/20"
    }
  ];

  const paletteIndex = charCode % palettes.length;
  return {
    char: firstChar,
    ...palettes[paletteIndex]
  };
}

export function RenderUserAvatar({ avatarUrl, name, sizeClassName = "w-8 h-8" }: RenderUserAvatarProps) {
  const isBase64 = avatarUrl && avatarUrl.startsWith("data:image/");
  
  if (isBase64) {
    return (
      <div className={`relative rounded-full overflow-hidden border border-zinc-800 shrink-0 ${sizeClassName}`}>
        <img
          src={avatarUrl}
          alt={name}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  // Get style based on the first letter of nickname
  const style = getAvatarStyle(name);

  // Determine dynamic font sizes for various display context classes
  let textClass = "text-xs";
  if (sizeClassName.includes("w-14")) {
    textClass = "text-xl";
  } else if (sizeClassName.includes("w-10")) {
    textClass = "text-sm";
  } else if (sizeClassName.includes("w-8")) {
    textClass = "text-xs";
  } else if (sizeClassName.includes("w-7")) {
    textClass = "text-[10px]";
  }

  return (
    <div className={`relative rounded-full bg-gradient-to-br ${style.bg} ${style.subBg} ${style.border} border flex items-center justify-center shrink-0 overflow-hidden font-mono font-bold ${sizeClassName}`} title={`${name}'s Display Picture`}>
      {/* Circuit board grid pattern in background */}
      <div className="absolute inset-0 opacity-15 mix-blend-overlay pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.15)_0%,rgba(0,0,0,0.65)_100%)]" />
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px]" />
      
      {/* Dynamic letter based on nickname */}
      <span className={`select-none ${style.text} ${textClass} tracking-tighter`}>
        {style.char}
      </span>
      
      {/* Laser glow overlay */}
      <div className={`absolute inset-0 rounded-full ${style.glow} mix-blend-screen pointer-events-none`} />
    </div>
  );
}

export default function App() {
  const userId = getOrCreateUserId();
  
  // App routing and setup state
  const [deviceMode, setDeviceMode] = useState<"laptop" | "mobile" | null>(() => {
    try {
      const saved = localStorage.getItem("pg_chat_deviceMode");
      if (saved === "laptop" || saved === "mobile") return saved;
    } catch {}
    return null;
  });
  const isLaptopMode = deviceMode === "laptop";
  const [showDesktopSidebar, setShowDesktopSidebar] = useState<boolean>(true);
  const [laptopSettingsView, setLaptopSettingsView] = useState<"menu" | "wifi" | "lock" | "dp" | "device">("menu");
  const [sessionGroupId, setSessionGroupId] = useState<string>("");
  const [sessionPassword, setSessionPassword] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"join" | "create">("join");
  
  // Interactive slide dialog flags
  const [showEntranceModal, setShowEntranceModal] = useState<boolean>(false);
  const [groupSessionId, setGroupSessionId] = useState<string>(() => {
    return localStorage.getItem("pg_chat_sessionSec") || "";
  });
  
  // Member & Group synchronization States
  const [myMember, setMyMember] = useState<Member | null>(null);
  const [groupState, setGroupState] = useState<Group | null>(null);
  const [groupStateServerTime, setGroupStateServerTime] = useState<number>(Date.now());



  // UI state controllers
  const [inputText, setInputText] = useState("");
  const [editingStrokes, setEditingStrokes] = useState<DrawingStroke[] | null>(null);
  const [editingDrawingMessageId, setEditingDrawingMessageId] = useState<string | null>(null);
  const [drawingSpeedMap, setDrawingSpeedMap] = useState<Record<string, number>>({});
  const [replayTriggerMap, setReplayTriggerMap] = useState<Record<string, number>>({});
  const [playingDrawings, setPlayingDrawings] = useState<Record<string, boolean>>({});
  const longPressTimerRef = useRef<any>(null);
  const touchStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const longPressTriggeredRef = useRef<boolean>(false);
  const [chatSearchQuery, setChatSearchQuery] = useState("");
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [activeEmojiMode, setActiveEmojiMode] = useState<"emoji" | "draw">("emoji");
  const [isExpandedEmoji, setIsExpandedEmoji] = useState(false);
  const [isExpandedDraw, setIsExpandedDraw] = useState(false);

  // Always reset expansion states to normal size when opening emoji/draw section unless editing drawing
  useEffect(() => {
    if (!editingDrawingMessageId) {
      setIsExpandedEmoji(false);
      setIsExpandedDraw(false);
    }
  }, [showEmojiPicker, activeEmojiMode]);
  const drawingCanvasRef = useRef<DrawingCanvasRef | null>(null);
  const [drawingInfo, setDrawingInfo] = useState<DrawingCanvasState>(() => {
    let savedTool = "ballpen";
    let savedPen = "ballpen";
    let savedShape = "rectangle";
    let savedColor = "#ffcc00";
    try {
      savedTool = localStorage.getItem("pg_draw_selectedTool") || "ballpen";
      savedPen = localStorage.getItem("pg_draw_selectedPen") || "ballpen";
      savedShape = localStorage.getItem("pg_draw_selectedShape") || "rectangle";
      savedColor = localStorage.getItem("pg_draw_selectedColor") || "#ffcc00";
    } catch (e) {}
    const activeToolDef = TOOLS.find(t => t.id === savedTool) || TOOLS[0];
    return {
      canUndo: false,
      canRedo: false,
      hasStrokes: false,
      canSend: false,
      canClear: false,
      isEditingExisting: false,
      selectedTool: savedTool as any,
      selectedPen: savedPen as any,
      selectedShape: savedShape as any,
      isShapeMode: isShapeTool(savedTool),
      selectedColor: savedColor,
      activeToolDef,
      activeThickness: activeToolDef.defaultThickness,
      upperTapState: 0,
      shapeTapState: 0,
      isThicknessOpen: false,
      isColorPickerOpen: false,
      hue: 45,
      sat: 100,
      light: 50,
    };
  });

  const handleDrawingCanvasUpdate = useCallback((state: DrawingCanvasState) => {
    setDrawingInfo((prev) => {
      if (
        prev.canUndo === state.canUndo &&
        prev.canRedo === state.canRedo &&
        prev.hasStrokes === state.hasStrokes &&
        prev.canSend === state.canSend &&
        prev.canClear === state.canClear &&
        prev.isEditingExisting === state.isEditingExisting &&
        prev.selectedTool === state.selectedTool &&
        prev.selectedPen === state.selectedPen &&
        prev.selectedShape === state.selectedShape &&
        prev.isShapeMode === state.isShapeMode &&
        prev.selectedColor === state.selectedColor &&
        prev.activeThickness === state.activeThickness &&
        prev.upperTapState === state.upperTapState &&
        prev.shapeTapState === state.shapeTapState &&
        prev.isThicknessOpen === state.isThicknessOpen &&
        prev.isColorPickerOpen === state.isColorPickerOpen &&
        prev.hue === state.hue &&
        prev.sat === state.sat &&
        prev.light === state.light
      ) {
        return prev;
      }
      return state;
    });
  }, []);
  const [showAllReactEmojis, setShowAllReactEmojis] = useState(false);
  const [showThreeDots, setShowThreeDots] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [settingsTab, setSettingsTab] = useState<"wifi" | "lock" | "dp" | "device">("wifi");
  const [showWhoModal, setShowWhoModal] = useState(false);
  const [seenByMessageId, setSeenByMessageId] = useState<string | null>(null);
  const [readReceiptsActiveTab, setReadReceiptsActiveTab] = useState<"all" | "seen" | "sent">("all");
  const [tempNickname, setTempNickname] = useState("");
  const [renamingMemberId, setRenamingMemberId] = useState<string | null>(null);
  const [inspectMemberId, setInspectMemberId] = useState<string | null>(null);
  const [inspectEditNickname, setInspectEditNickname] = useState<string>("");
  const [showCallSummaryModal, setShowCallSummaryModal] = useState(false);
  const [mentionSearch, setMentionSearch] = useState<string | null>(null);
  const [mentionCursorIndex, setMentionCursorIndex] = useState<number>(-1);

  const processedMessageIdsRef = useRef<Set<string>>(new Set());
  const hasCompletedInitialSyncRef = useRef<boolean>(false);
  const freshAnimatedMsgIdsRef = useRef<Set<string>>(new Set());

  const [chromeNotificationPermission, setChromeNotificationPermission] = useState<string>(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      return Notification.permission;
    }
    return "unsupported";
  });

  const [isReadingActive, setIsReadingActive] = useState<boolean>(true);
  const isReadingActiveRef = useRef<boolean>(true);

  const evaluateReadingStatus = () => {
    const isFocused = document.hasFocus();
    const isHidden = document.hidden || (typeof document !== "undefined" && document.visibilityState === "hidden");
    
    const isActivelyReading = isFocused && !isHidden;
    if (isReadingActiveRef.current !== isActivelyReading) {
      isReadingActiveRef.current = isActivelyReading;
      setIsReadingActive(isActivelyReading);
    }
  };

  useEffect(() => {
    processedMessageIdsRef.current.clear();
    hasCompletedInitialSyncRef.current = false;
    freshAnimatedMsgIdsRef.current.clear();
  }, [groupSessionId]);

  const requestChromeNotificationPermission = () => {
    if (typeof window !== "undefined" && "Notification" in window) {
      Notification.requestPermission().then((perm) => {
        setChromeNotificationPermission(perm);
      });
    }
  };

  const triggerSystemPushNotification = (msg: Message) => {
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
      const senderName = msg.senderName || "Group Member";
      const formattedName = getRenderedLabel ? getRenderedLabel(msg.senderId, senderName) : senderName;
      
      try {
        const notification = new Notification(`SMS from ${formattedName}`, {
          body: msg.isEmojiSticker ? "🎬 Sent an emoji sticker" : msg.text,
          icon: "/favicon.ico",
          tag: msg.id,
          requireInteraction: false,
        });

        notification.onclick = () => {
          window.focus();
          notification.close();
        };
      } catch (err) {
        console.warn("Could not display browser Notification:", err);
      }
    }
  };

  // Track reading focus and conditions (scrolled up, checking other slides/modals, or page hidden)
  useEffect(() => {
    evaluateReadingStatus();

    const onFocus = () => evaluateReadingStatus();
    const onBlur = () => {
      isReadingActiveRef.current = false;
      setIsReadingActive(false);
    };
    const onVisibility = () => {
      if (document.hidden) {
        isReadingActiveRef.current = false;
        setIsReadingActive(false);
      } else {
        evaluateReadingStatus();
      }
    };

    window.addEventListener("focus", onFocus);
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisibility);

    const pollInterval = setInterval(evaluateReadingStatus, 600);

    return () => {
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
      clearInterval(pollInterval);
    };
  }, [
    showSettingsModal,
    showWhoModal,
    showCallSummaryModal,
    seenByMessageId,
    renamingMemberId,
    inspectMemberId,
    showEmojiPicker
  ]);
  
  // Auto-request chrome push notifications when entering or creating a group room
  useEffect(() => {
    if (groupSessionId && typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "default") {
        Notification.requestPermission().then((perm) => {
          setChromeNotificationPermission(perm);
        });
      }
    }
  }, [groupSessionId]);

  // Nicknames only visible "for me"
  const [customNames, setCustomNames] = useState<{ [id: string]: string }>(() => {
    const raw = localStorage.getItem("pg_custom_nicknames");
    return raw ? JSON.parse(raw) : {};
  });

  // Automatically prune custom nicknames and cache when anyone exits or is removed from the active group
  useEffect(() => {
    if (groupState && groupState.members) {
      let changed = false;
      const updatedNames = { ...customNames };
      for (const key of Object.keys(updatedNames)) {
        if (!groupState.members[key] && key !== userId) {
          delete updatedNames[key];
          changed = true;
        }
      }
      if (changed) {
        setCustomNames(updatedNames);
        localStorage.setItem("pg_custom_nicknames", JSON.stringify(updatedNames));
        window.dispatchEvent(new CustomEvent("pg-nicknames-updated"));
      }
    }
  }, [groupState, userId]);

  // Display picture upload state
  const [dpDragOver, setDpDragOver] = useState(false);

  // Scroll and unread messages count states
  const [showScrollDownBtn, setShowScrollDownBtn] = useState(false);
  const [unreadCountSinceScrolledUp, setUnreadCountSinceScrolledUp] = useState(0);
  const prevMessagesLength = useRef<number>(0);


  
  const handleAvatarImgUpload = (file: File) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert("File size exceeds 2MB limit. Please choose a smaller picture.");
      return;
    }
    
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      if (base64) {
        localStorage.setItem("pg_chat_myAvatar", base64);
        
        // Push update to the active group session
        if (groupSessionId && userId) {
          try {
            const res = await fetch("/api/group/update-member", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                groupSessionId,
                userId,
                avatarUrl: base64
              })
            });
            if (res.ok) {
              const data = await res.json();
              if (data.member) {
                setMyMember(data.member);
              }
            }
          } catch (err) {
            console.error("Error synchronizing profile picture to server:", err);
          }
        }
      }
    };
    reader.readAsDataURL(file);
  };

  // Simulated Wifi settings state
  const [wifiSsid, setWifiSsid] = useState("");
  const [wifiPassword, setWifiPassword] = useState("");
  
  // Lock group confirmation values
  const [lockVerifyPassword, setLockVerifyPassword] = useState("");

  // Real-time call logs/overlays
  const [activeCallLocal, setActiveCallLocal] = useState<CallState | null>(null);
  const [incomingCallRequest, setIncomingCallRequest] = useState<CallState | null>(null);
  const [outgoingCallDetails, setOutgoingCallDetails] = useState<CallState | null>(null);
  const [endedCallSummary, setEndedCallSummary] = useState<{
    answers: { [memberId: string]: string };
    groupCall: boolean;
  } | null>(null);

  // Group Lock Pop notification (5 second delay)
  const [lockNotification, setLockNotification] = useState<string | null>(null);
  const lockAlertLogged = useRef<boolean>(false);
  


  // Advanced Chat Feature States (typing, reply, editing, and reaction overlays)
  const [activeTypingUsers, setActiveTypingUsers] = useState<{ id: string; name: string }[]>([]);
  const [replyingMessage, setReplyingMessage] = useState<Message | null>(null);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [contextMessage, setContextMessage] = useState<Message | null>(null);
  const modalOpenedTimeRef = useRef<number>(0);

  const openContextMessage = (msg: Message) => {
    modalOpenedTimeRef.current = Date.now();
    setContextMessage(msg);
  };
  const [showQuickReactMsgId, setShowQuickReactMsgId] = useState<string | null>(null);
  const [highlightedMessageId, setHighlightedMessageId] = useState<string | null>(null);
  const [isTenBlinks, setIsTenBlinks] = useState<boolean>(false);

  // Tracks active playing emoji messages on this client's device to report "Seeing Motion"
  const [activePlayingEmojis, setActivePlayingEmojis] = useState<{ [messageId: string]: string }>({});

  // Swipe reply & Long press gesture tracks
  const touchStartX = useRef<number>(0);
  const pointerCapturedRef = useRef<boolean>(false);
  const [draggedMsgId, setDraggedMsgId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<number>(0);
  const longPressTimer = useRef<any | null>(null);
  const [reactCategory, setReactCategory] = useState<string>("emoji_people");

  useEffect(() => {
    if (!contextMessage) {
      setShowAllReactEmojis(false);
      setReactCategory("emoji_people");
    }
  }, [contextMessage]);



  // Fetch status message (join group / error feedback)
  const [entranceError, setEntranceError] = useState<string | null>(null);
  const [entranceSuccess, setEntranceSuccess] = useState<string | null>(null);

  // Fullscreen toggle state & listener
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showRestoreOverlay, setShowRestoreOverlay] = useState(false);
  const explicitExitRef = useRef<boolean>(false);
  const restoreTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const active = !!document.fullscreenElement;
      setIsFullscreen(active);
      if (!active) {
        // Unlock keyboard
        const nav = navigator as any;
        if (nav.keyboard && typeof nav.keyboard.unlock === "function") {
          try {
            nav.keyboard.unlock();
          } catch (err) {
            console.warn(err);
          }
        }
        if (!explicitExitRef.current) {
          if (restoreTimeoutRef.current !== null) {
            clearTimeout(restoreTimeoutRef.current);
          }
          // Attempt directory restore instantly without showing warning slide first
          document.documentElement.requestFullscreen()
            .then(() => {
              setShowRestoreOverlay(false);
            })
            .catch(() => {
              // Wait a buffer period to see if a popstate or gesture can restore it before showing slide
              restoreTimeoutRef.current = setTimeout(() => {
                if (!document.fullscreenElement) {
                  setShowRestoreOverlay(true);
                }
              }, 450) as any;
            });
        }
      } else {
        if (restoreTimeoutRef.current !== null) {
          clearTimeout(restoreTimeoutRef.current);
          restoreTimeoutRef.current = null;
        }
        setShowRestoreOverlay(false);
        explicitExitRef.current = false;
        // Lock the Escape key so that it doesn't trigger exit fullscreen
        const nav = navigator as any;
        if (nav.keyboard && typeof nav.keyboard.lock === "function") {
          nav.keyboard.lock(["Escape"]).catch((err: any) => {
            console.warn("Keyboard lock failed:", err);
          });
        }
      }
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      if (restoreTimeoutRef.current !== null) {
        clearTimeout(restoreTimeoutRef.current);
      }
    };
  }, []);

  // Active pages / slides reference list for back-gesture context mapping
  const activeViewsRef = useRef<any>({});
  activeViewsRef.current = {
    showSettingsModal,
    showWhoModal,
    showCallSummaryModal,
    inspectMemberId,
    renamingMemberId,
    showEntranceModal,
    contextMessage,
    editingMessage,
    replyingMessage,
    showEmojiPicker,
    activeCallLocal,
    seenByMessageId,
  };

  // Intercept keydown to inhibit spontaneous escape keys and back navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && (document.fullscreenElement || showRestoreOverlay)) {
        e.preventDefault();
        e.stopPropagation();
        
        if (!document.fullscreenElement) {
          explicitExitRef.current = false;
          document.documentElement.requestFullscreen()
            .then(() => {
              setShowRestoreOverlay(false);
            })
            .catch(() => {});
        }
      }
    };

    const handlePopState = (e: PopStateEvent) => {
      const views = activeViewsRef.current;
      
      if (views.activeCallLocal && !(window as any).__isCallScreenMinimized) {
        window.history.pushState({ isFs: true }, "", window.location.href);
        e.preventDefault();
        e.stopPropagation();

        // Dispatch minimize event to active call screen
        window.dispatchEvent(new CustomEvent("minimize-active-call"));
        return;
      }

      const isAnyModalOpen = 
        views.showSettingsModal ||
        views.showWhoModal ||
        views.showCallSummaryModal ||
        views.inspectMemberId !== null ||
        views.renamingMemberId !== null ||
        views.showEntranceModal ||
        views.contextMessage !== null ||
        views.editingMessage !== null ||
        views.replyingMessage !== null ||
        views.showEmojiPicker ||
        views.seenByMessageId !== null;

      if (isAnyModalOpen) {
        window.history.pushState({ isFs: true }, "", window.location.href);
        e.preventDefault();
        e.stopPropagation();

        if (views.showSettingsModal) setShowSettingsModal(false);
        if (views.showWhoModal) setShowWhoModal(false);
        if (views.showCallSummaryModal) setShowCallSummaryModal(false);
        if (views.inspectMemberId !== null) setInspectMemberId(null);
        if (views.renamingMemberId !== null) setRenamingMemberId(null);
        if (views.showEntranceModal) setShowEntranceModal(false);
        if (views.contextMessage !== null) setContextMessage(null);
        if (views.editingMessage !== null) setEditingMessage(null);
        if (views.replyingMessage !== null) setReplyingMessage(null);
        if (views.showEmojiPicker) setShowEmojiPicker(false);
        if (views.seenByMessageId !== null) setSeenByMessageId(null);
        return;
      }

      if (document.fullscreenElement || showRestoreOverlay) {
        window.history.pushState({ isFs: true }, "", window.location.href);
        e.preventDefault();
        e.stopPropagation();
        
        // Attempt to immediately restore fullscreen on back gesture if it exited
        if (!document.fullscreenElement) {
          explicitExitRef.current = false;
          if (restoreTimeoutRef.current !== null) {
            clearTimeout(restoreTimeoutRef.current);
          }
          document.documentElement.requestFullscreen()
            .then(() => {
              setShowRestoreOverlay(false);
            })
            .catch(() => {
              restoreTimeoutRef.current = setTimeout(() => {
                if (!document.fullscreenElement) {
                  setShowRestoreOverlay(true);
                }
              }, 450) as any;
            });
        }
      }
    };

    const handleMinimizeEvent = () => {
      explicitExitRef.current = true;
      // Keep fullscreen mode active when call is minimized per user request
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    window.addEventListener("popstate", handlePopState, { capture: true });
    window.addEventListener("minimize-active-call", handleMinimizeEvent);
    return () => {
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
      window.removeEventListener("popstate", handlePopState, { capture: true });
      window.removeEventListener("minimize-active-call", handleMinimizeEvent);
    };
  }, [showRestoreOverlay]);

  // Handling dismissal of slides and keyboard blur on free-screen press
  useEffect(() => {
    const handleFreeScreenPress = (e: MouseEvent | TouchEvent) => {
      if (!groupState) return;

      const target = e.target as HTMLElement;
      if (!target) return;

      // Check if any of our slides or panels are open
      const isAnySlideOpen = (!isLaptopMode && showEmojiPicker) ||
        contextMessage !== null ||
        showWhoModal ||
        inspectMemberId !== null ||
        seenByMessageId !== null ||
        (!isLaptopMode && showSettingsModal) ||
        showThreeDots ||
        showSearchBar ||
        replyingMessage !== null ||
        editingMessage !== null;

      // If no slides or panels are open, we do absolutely nothing and do not interfere (so keyboard stays focused)
      if (!isAnySlideOpen) return;

      // Identify if they clicked on our toggle/trigger buttons or inside open panels
      const isInsidePanel = target.closest('.modal-content');
      const isInsideEmojiPicker = !!target.closest('#emoji-keyboard-container') || !!target.closest('#drawing-toolbar-container') || !!target.closest('[data-trigger-emoji="true"]') || !!target.closest('footer');
      if (isInsidePanel) return;

      const isEmojiTrigger = !!target.closest('[data-trigger-emoji="true"]');
      const isThreeDotsTrigger = !!target.closest('[data-trigger-threedots="true"]');
      const isSearchTrigger = !!target.closest('[data-trigger-search="true"]');
      const isSettingsTrigger = !!target.closest('[data-trigger-settings="true"]');
      const isWhoTrigger = !!target.closest('[data-trigger-who="true"]');

      // Clear/close all open sliders and overlays based on what they clicked
      if (!isLaptopMode && showEmojiPicker && !isInsideEmojiPicker) setShowEmojiPicker(false);
      if (contextMessage !== null) setContextMessage(null);
      if (showWhoModal && !isWhoTrigger) setShowWhoModal(false);
      if (inspectMemberId !== null) {
        setInspectMemberId(null);
        setInspectEditNickname("");
      }
      if (seenByMessageId !== null) {
        setSeenByMessageId(null);
        setReadReceiptsActiveTab("all");
      }
      if (!isLaptopMode && showSettingsModal && !isSettingsTrigger) setShowSettingsModal(false);
      if (showThreeDots && !isThreeDotsTrigger) setShowThreeDots(false);
      if (showSearchBar && !isSearchTrigger) setShowSearchBar(false);
    };

    window.addEventListener("click", handleFreeScreenPress, { capture: true });
    window.addEventListener("touchstart", handleFreeScreenPress, { capture: true });
    return () => {
      window.removeEventListener("click", handleFreeScreenPress, { capture: true });
      window.removeEventListener("touchstart", handleFreeScreenPress, { capture: true });
    };
  }, [
    groupState,
    isLaptopMode,
    showEmojiPicker,
    contextMessage,
    showWhoModal,
    inspectMemberId,
    seenByMessageId,
    showSettingsModal,
    showThreeDots,
    showSearchBar,
    replyingMessage,
    editingMessage
  ]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      explicitExitRef.current = false;
      document.documentElement.requestFullscreen()
        .then(() => {
          window.history.pushState({ isFs: true }, "", window.location.href);
        })
        .catch((err: any) => {
          console.error(`Error attempting to enable fullscreen: ${err.message}`);
        });
    } else {
      explicitExitRef.current = true;
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => {
          if (window.history.state?.isFs) {
            window.history.back();
          }
        });
      }
    }
  };

  const handleRestoreFullscreen = () => {
    explicitExitRef.current = false;
    document.documentElement.requestFullscreen()
      .then(() => {
        setShowRestoreOverlay(false);
      })
      .catch((err: any) => {
        console.error("Failed to restore fullscreen:", err);
      });
  };

  // Scroll anchor for Chat Message Feed
  const chatMainRef = useRef<HTMLDivElement | null>(null);
  const isAtBottomRef = useRef<boolean>(true);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (inputText === "" && textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }, [inputText]);

  // Auto scroll triggers
  const scrollToBottom = () => {
    if (chatMainRef.current) {
      chatMainRef.current.scrollTo({
        top: chatMainRef.current.scrollHeight,
        behavior: "smooth"
      });
    }
  };

  // Track visual viewport dynamically for mobile soft-keyboard alignment
  const [viewportHeight, setViewportHeight] = useState<number | null>(null);

  useEffect(() => {
    if (!window.visualViewport) {
      const handleWindowResize = () => {
        setViewportHeight(window.innerHeight);
      };
      window.addEventListener("resize", handleWindowResize);
      setViewportHeight(window.innerHeight);
      return () => window.removeEventListener("resize", handleWindowResize);
    }

    const handleViewportChange = () => {
      const currentHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      
      setViewportHeight((prev) => {
        if (prev === null) return currentHeight;
        // Skip updating for subpixel micro-jitter and small browser bar expansions (<10px) to stop shaking completely
        const diff = Math.abs(prev - currentHeight);
        if (diff < 10) {
          return prev;
        }
        return currentHeight;
      });

      // Auto-scroll chat to bottom if keyboard open is detected
      if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA") {
        setTimeout(() => {
          scrollToBottom();
        }, 80);
      }
    };

    window.visualViewport.addEventListener("resize", handleViewportChange);
    // Initial sync
    setViewportHeight(window.visualViewport.height);
    
    return () => {
      window.visualViewport?.removeEventListener("resize", handleViewportChange);
    };
  }, []);

  const lastTypingPulse = useRef<number>(0);
  const typingTimeoutRef = useRef<any | null>(null);

  const mentionMatches = useMemo(() => {
    if (mentionSearch === null || !groupState || !groupState.members) return [];
    const searchLower = mentionSearch.toLowerCase();
    
    return Object.values(groupState.members)
      .map((m: any) => {
        const name = customNames[m.id] || m.name || "Peer";
        return { id: m.id, name };
      })
      .filter((m) => {
        if (m.id === userId) return false;
        return m.name.toLowerCase().includes(searchLower);
      });
  }, [mentionSearch, groupState, customNames, userId]);

  const selectMention = (memberId: string, name: string) => {
    if (mentionCursorIndex === -1 && mentionSearch === null) return;
    const textBeforeAt = inputText.substring(0, mentionCursorIndex);
    const textAfterAutocomplete = inputText.substring(mentionCursorIndex + 1 + (mentionSearch?.length || 0));
    const newText = `${textBeforeAt}@${name} ${textAfterAutocomplete}`;
    
    setInputText(newText);
    setMentionSearch(null);
    setMentionCursorIndex(-1);
    
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        const newCursorPos = textBeforeAt.length + name.length + 2;
        textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
        
        textareaRef.current.style.height = "auto";
        textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
      }
    }, 10);
  };

  const renderMessageTextWithMentions = (text: string, isMyMessage: boolean) => {
    if (!text.includes("@")) return text;
    
    const parts = text.split(/(\s+)/);
    return parts.map((part, index) => {
      if (part.startsWith("@") && part.length > 1) {
        const cleanName = part.substring(1).replace(/[,.:;!?~]*/, "");
        const punctuation = part.substring(1 + cleanName.length);
        
        return (
          <span key={index}>
            <span
              className={`px-1.5 py-0.5 rounded font-bold transition-all inline-block ${
                isMyMessage
                  ? "bg-black/20 text-black shadow-[inset_0_0_2px_rgba(0,0,0,0.15)]"
                  : "bg-amber-500/20 text-amber-400 border border-amber-500/15"
              }`}
            >
              @{cleanName}
            </span>
            {punctuation}
          </span>
        );
      }
      return part;
    });
  };

  const handleTypingPulse = (isTyping: boolean) => {
    if (!groupSessionId) return;

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    if (!isTyping) {
      fetch("/api/group/typing/clear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupSessionId, userId }),
      }).catch(() => {});
      lastTypingPulse.current = 0;
      return;
    }

    const now = Date.now();
    if (now - lastTypingPulse.current > 1000) {
      lastTypingPulse.current = now;
      fetch("/api/group/typing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupSessionId, userId }),
      }).catch((e) => console.error("Typing error:", e));
    }

    typingTimeoutRef.current = setTimeout(() => {
      handleTypingPulse(false);
    }, 2000);
  };

  // Tracks and holds reference of isSeeingMotion to avoid closure stale state in fast loops
  const isSeeingMotionRef = useRef<string | false>(false);
  const firstPlayingEmoji = Object.values(activePlayingEmojis).find(v => typeof v === 'string');
  isSeeingMotionRef.current = firstPlayingEmoji || false;

  // Sync state loops - regular polling every 1.0 second for instant updates (Wi-Fi, calling, settings, locks)
  useEffect(() => {
    if (!groupSessionId) return;

    let isSubscribed = true;

    const fetchState = () => {
      const motionActiveStr = isSeeingMotionRef.current ? encodeURIComponent(isSeeingMotionRef.current) : "false";
      const isReading = isReadingActiveRef.current;
      fetch(`/api/group/state/${groupSessionId}?userId=${userId}&markSeen=${isReading}&isSeeingMotion=${motionActiveStr}`)
        .then((res) => res.json())
        .then((data) => {
          if (!isSubscribed) return;

          // If group is deleted or user removed, take them back to main dashboard
          if (data.notCreated || data.evicted) {
            handleLocalExitWipe();
            return;
          }

          if (data.group) {
            const updatedGroup: Group = data.group;

            // Dispatch event for new messages during active syncs
            if (updatedGroup.messages) {
              const isFirstSync = !hasCompletedInitialSyncRef.current;
              updatedGroup.messages.forEach((msg) => {
                if (!processedMessageIdsRef.current.has(msg.id)) {
                  processedMessageIdsRef.current.add(msg.id);
                  if (!isFirstSync) {
                    if (isSingleEmoji(msg.text)) {
                      freshAnimatedMsgIdsRef.current.add(msg.id);
                    }
                    window.dispatchEvent(new CustomEvent("new-incoming-message", { detail: msg }));
                    if (msg.senderId !== userId) {
                      playIncomingMessageSound();
                      
                      // Vibrate if API is supported by the hardware/app
                      if (typeof navigator !== "undefined" && navigator.vibrate) {
                        try {
                          navigator.vibrate([100, 80, 100]);
                        } catch (err) {
                          // ignore vibration failures
                        }
                      }
                      
                      // Trigger System Chrome Notification if user is scrolled up, page hidden or in other slides/modals
                      if (!isReadingActiveRef.current) {
                        triggerSystemPushNotification(msg);
                      }
                    }
                  }
                }
              });
              hasCompletedInitialSyncRef.current = true;
            }

            setGroupState(updatedGroup);
            if (data.serverTime) {
              setGroupStateServerTime(data.serverTime);
            }

            if (data.activeTypingUsers) {
              setActiveTypingUsers(data.activeTypingUsers);
            }

            // Assign current member representation
            if (updatedGroup.members[userId]) {
              setMyMember(updatedGroup.members[userId]);
            }

            // Lock Alert Event Checker
            if (updatedGroup.isLocked && !lockAlertLogged.current) {
              setLockNotification(`🔒 SECURITY ALERT: Group is now LOCKED with Password! No one can Join or Leave.`);
              lockAlertLogged.current = true;
              setTimeout(() => {
                setLockNotification(null);
              }, 5000);
            }

            // Sync call status
            const activeCall = updatedGroup.call;
            
            // Check for incoming call
            if (activeCall && !activeCall.ended) {
              if (activeCall.callerId !== userId) {
                // If we haven't answered yet, show banner
                const myAnswerState = activeCall.answers[userId];
                if (!myAnswerState || myAnswerState.status === "pending") {
                  setIncomingCallRequest((prev) => {
                    if (prev && prev.createdAt === activeCall.createdAt && JSON.stringify(prev.answers) === JSON.stringify(activeCall.answers)) {
                      return prev;
                    }
                    return activeCall;
                  });
                  setActiveCallLocal((prev) => {
                    if (prev === null) return null;
                    return null;
                  });
                } else if (myAnswerState.status === "answered") {
                  setIncomingCallRequest(null);
                  setActiveCallLocal((prev) => {
                    if (prev && prev.createdAt === activeCall.createdAt && JSON.stringify(prev.answers) === JSON.stringify(activeCall.answers) && prev.ended === activeCall.ended) {
                      return prev;
                    }
                    return activeCall;
                  });
                } else {
                  // User rejected or auto-rejected
                  setIncomingCallRequest(null);
                  setActiveCallLocal((prev) => {
                    if (prev === null) return null;
                    return null;
                  });
                }
              } else {
                // We are the caller, sync call
                setOutgoingCallDetails((prev) => {
                  if (prev && prev.createdAt === activeCall.createdAt && JSON.stringify(prev.answers) === JSON.stringify(activeCall.answers) && prev.ended === activeCall.ended) {
                    return prev;
                  }
                  return activeCall;
                });
                setActiveCallLocal((prev) => {
                  if (prev && prev.createdAt === activeCall.createdAt && JSON.stringify(prev.answers) === JSON.stringify(activeCall.answers) && prev.ended === activeCall.ended) {
                    return prev;
                  }
                  return activeCall;
                });
              }
            } else {
              // No call is active
              setIncomingCallRequest(null);
              setOutgoingCallDetails(null);
              
              // If we were inside call view, and call is cleaned, exit call screen
              setActiveCallLocal((prev) => {
                if (prev === null) return null;
                return null;
              });
            }
          }
        })
        .catch((err) => console.warn("Sync update error:", err));
    };

    fetchState();
    const interval = setInterval(fetchState, 1000);

    return () => {
      isSubscribed = false;
      clearInterval(interval);
    };
  }, [groupSessionId, userId]);

  // Trigger tactile vibration pattern for incoming call request rings
  useEffect(() => {
    if (incomingCallRequest && !activeCallLocal) {
      const triggerVibration = () => {
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate([200, 100, 200]);
        }
      };
      triggerVibration();
      const intervalId = setInterval(triggerVibration, 2500);
      return () => clearInterval(intervalId);
    }
  }, [incomingCallRequest?.id, !!activeCallLocal]);

  // Cleanup typing timeout and clear active typing on exit/unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      if (groupSessionId && userId) {
        fetch("/api/group/typing/clear", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ groupSessionId, userId }),
        }).catch(() => {});
      }
    };
  }, [groupSessionId, userId]);

  // Register receiver to let nested CallScreen trigger group settings modal overlay
  useEffect(() => {
    const handleOpenSettings = () => {
      setShowSettingsModal(true);
      setSettingsTab("overlay");
    };
    window.addEventListener("open-group-settings", handleOpenSettings);
    return () => {
      window.removeEventListener("open-group-settings", handleOpenSettings);
    };
  }, []);

  // Sync scroll on room change
  useEffect(() => {
    isAtBottomRef.current = true;
    scrollToBottom();
  }, [groupSessionId]);

  // Synchronize browser tab favicon with user-uploaded custom DP
  useEffect(() => {
    const avatar = myMember?.avatarUrl || localStorage.getItem("pg_chat_myAvatar");
    if (avatar && avatar.startsWith("data:image/")) {
      const link: HTMLLinkElement | null = document.querySelector("link[rel~='icon']");
      if (link) {
        link.href = avatar;
      }
    }
  }, [myMember?.avatarUrl]);

  // Scroll to bottom on new messages or update unread count if scrolled up
  useEffect(() => {
    if (!groupState?.messages) return;
    const currentLength = groupState.messages.length;
    
    if (prevMessagesLength.current > 0 && currentLength > prevMessagesLength.current) {
      const diff = currentLength - prevMessagesLength.current;
      if (!isAtBottomRef.current) {
        setUnreadCountSinceScrolledUp((prev) => prev + diff);
      }
    }
    prevMessagesLength.current = currentLength;

    if (isAtBottomRef.current) {
      scrollToBottom();
      setUnreadCountSinceScrolledUp(0);
    }
  }, [groupState?.messages]);

  // Clean local presence records on exit
  const handleLocalExitWipe = () => {
    localStorage.removeItem("pg_chat_sessionSec");
    localStorage.removeItem("pg_chat_myAvatar"); // Automatically clear set DP on exit/removed
    setGroupSessionId("");
    setGroupState(null);
    setMyMember(null);
    setActiveCallLocal(null);
    setIncomingCallRequest(null);
    setOutgoingCallDetails(null);
    lockAlertLogged.current = false;
  };

  const updateDeviceMode = useCallback((mode: "laptop" | "mobile") => {
    setDeviceMode(mode);
    try {
      localStorage.setItem("pg_chat_deviceMode", mode);
      const rawProfile = localStorage.getItem("pg_chat_deviceProfile");
      if (rawProfile) {
        const parsed = JSON.parse(rawProfile);
        parsed.deviceType = mode;
        localStorage.setItem("pg_chat_deviceProfile", JSON.stringify(parsed));
      }
    } catch {}
    if (mode === "laptop") {
      setShowDesktopSidebar(true);
      setTimeout(() => textareaRef.current?.focus(), 60);
    } else {
      textareaRef.current?.blur();
      setShowEmojiPicker(false);
    }
    if (groupSessionId && userId) {
      fetch("/api/group/update-member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupSessionId, userId, deviceType: mode }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.member) setMyMember(data.member);
        })
        .catch(() => {});
    }
  }, [groupSessionId, userId]);

  // Keep typing space bar always active/focused in Laptop / Desktop mode
  useEffect(() => {
    if (!isLaptopMode || !groupState) return;
    const focusTimer = setTimeout(() => {
      const activeEl = document.activeElement;
      const isTypingElsewhere = activeEl && (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA" || activeEl.tagName === "SELECT");
      if (!isTypingElsewhere && !contextMessage && !showWhoModal && !inspectMemberId && !seenByMessageId && !showCallSummaryModal) {
        textareaRef.current?.focus();
      }
    }, 80);

    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (contextMessage || showWhoModal || inspectMemberId || seenByMessageId || showCallSummaryModal || showEntranceModal) return;
      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA" || activeEl.tagName === "SELECT" || (activeEl as HTMLElement).isContentEditable)) {
        return;
      }
      if (e.key.length === 1 || e.key === "Backspace") {
        textareaRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleGlobalKey);
    };
  }, [isLaptopMode, groupState?.id, contextMessage, showWhoModal, inspectMemberId, seenByMessageId, showCallSummaryModal, showEntranceModal]);

  // Group Creation
  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    setEntranceError(null);
    setEntranceSuccess(null);

    if (!deviceMode) {
      setEntranceError("Please select Laptop/Desktop or Mobile before creating a group.");
      return;
    }

    if (sessionGroupId.length !== 6 || !/^\d+$/.test(sessionGroupId)) {
      setEntranceError("Group ID must be exactly 6 numbers.");
      return;
    }

    const devProfile = getOrCreateDeviceProfile();
    const storedAvatar = localStorage.getItem("pg_chat_myAvatar") || "default_chip";

    fetch("/api/group/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        groupId: sessionGroupId,
        password: sessionPassword,
        creatorId: userId,
        deviceName: devProfile.deviceName,
        deviceModel: devProfile.deviceModel,
        ipAddress: devProfile.ipAddress,
        deviceType: deviceMode,
        avatarUrl: storedAvatar,
      }),
    })
      .then((res) => {
        if (!res.ok) {
          return res.json().then((d) => {
            throw new Error(d.error || "Could not spin up group.");
          });
        }
        return res.json();
      })
      .then((data) => {
        setEntranceSuccess("Group spun up securely! Directing you...");
        setTimeout(() => {
          localStorage.setItem("pg_chat_sessionSec", data.groupSessionId);
          setGroupSessionId(data.groupSessionId);
          setMyMember(data.member);
          setShowEntranceModal(false);
          setEntranceSuccess(null);
          // Auto clear forms
          setSessionGroupId("");
          setSessionPassword("");
        }, 1200);
      })
      .catch((err) => setEntranceError(err.message));
  };

  // Group Join
  const handleJoinGroup = (e: React.FormEvent) => {
    e.preventDefault();
    setEntranceError(null);
    setEntranceSuccess(null);

    if (!deviceMode) {
      setEntranceError("Please select Laptop/Desktop or Mobile before joining a group.");
      return;
    }

    if (sessionGroupId.length !== 6 || !/^\d+$/.test(sessionGroupId)) {
      setEntranceError("Group ID must be exactly 6 numbers.");
      return;
    }

    const devProfile = getOrCreateDeviceProfile();
    const storedAvatar = localStorage.getItem("pg_chat_myAvatar") || "default_chip";

    fetch("/api/group/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        groupId: sessionGroupId,
        password: sessionPassword,
        userId,
        deviceName: devProfile.deviceName,
        deviceModel: devProfile.deviceModel,
        ipAddress: devProfile.ipAddress,
        deviceType: deviceMode,
        avatarUrl: storedAvatar,
      }),
    })
      .then((res) => {
        if (!res.ok) {
          return res.json().then((d) => {
            throw new Error(d.error || "Join credentials rejected.");
          });
        }
        return res.json();
      })
      .then((data) => {
        setEntranceSuccess("Joining encrypted group room...");
        setTimeout(() => {
          localStorage.setItem("pg_chat_sessionSec", data.groupSessionId);
          setGroupSessionId(data.groupSessionId);
          setMyMember(data.member);
          setShowEntranceModal(false);
          setEntranceSuccess(null);
          // Auto clear forms
          setSessionGroupId("");
          setSessionPassword("");
        }, 1200);
      })
      .catch((err) => setEntranceError(err.message));
  };

  // Extract and save emojis present in text to localStorage for the 'recent' emoji category
  const extractAndSaveEmojis = (text: string) => {
    if (!text) return;
    const matches = text.match(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu);
    if (!matches) return;

    const uniqueEmojis = Array.from(new Set(matches)).filter(em => {
      const codePoint = em.codePointAt(0);
      if (!codePoint) return false;
      if (codePoint >= 48 && codePoint <= 57) return false; // Exclude numbers 0-9
      return true;
    });

    if (uniqueEmojis.length === 0) return;

    try {
      const saved = localStorage.getItem("recent_emojis_usage_v3");
      let usageObj: Record<string, number> = {};
      if (saved) {
        try {
          usageObj = JSON.parse(saved);
        } catch (e) {}
      }
      if (typeof usageObj !== "object" || usageObj === null) {
        usageObj = {};
      }

      uniqueEmojis.forEach((emoji) => {
        usageObj[emoji] = (usageObj[emoji] || 0) + 1;
      });

      localStorage.setItem("recent_emojis_usage_v3", JSON.stringify(usageObj));

      // Also update and re-sort persistent recent emojis list by lifetime usage count
      const recentsSaved = localStorage.getItem("persistent_recent_emojis_v2");
      let recentList: string[] = ["😀", "🔥", "👍", "❤️", "✨", "🎉", "👀", "😂", "🚀", "🌟"];
      if (recentsSaved) {
        try {
          const parsed = JSON.parse(recentsSaved);
          if (Array.isArray(parsed) && parsed.length > 0) recentList = parsed;
        } catch (e) {}
      }

      uniqueEmojis.forEach((emoji) => {
        if (!recentList.includes(emoji)) {
          recentList.push(emoji);
        }
      });

      const pool = Array.from(new Set(recentList));
      const sorted = pool.sort((a, b) => {
        const countA = usageObj[a] || 0;
        const countB = usageObj[b] || 0;
        if (countA !== countB) return countB - countA;
        return pool.indexOf(a) - pool.indexOf(b);
      });

      const updated = sorted.slice(0, 70);
      localStorage.setItem("persistent_recent_emojis_v2", JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("sync-recent-emojis"));
    } catch (err) {
      console.error("Error saving recent emojis:", err);
    }
  };

  // Chat message submission
  const sendMessageLocal = (emojiText?: string, isSticker: boolean = false) => {
    const textToSend = emojiText !== undefined ? emojiText : inputText;
    if (!textToSend.trim() && !isSticker) return;

    // Instantly wipe typing indicator on submit
    handleTypingPulse(false);
    setMentionSearch(null);
    setMentionCursorIndex(-1);

    if (!isSticker && textToSend) {
      extractAndSaveEmojis(textToSend);
    }

    const isInEmojiSection = !isLaptopMode && showEmojiPicker && activeEmojiMode === "emoji";

    if (isInEmojiSection) {
      // If we are in mobile emoji pad and send emoji, collapse back to normal size emoji pad
      setIsExpandedEmoji(false);
    } else if (isLaptopMode) {
      // Laptop mode: typing space bar stays always active/focused
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 0);
    }

    if (editingMessage && emojiText === undefined) {
      // Perform Message Edit rather than sending new
      fetch("/api/group/message/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          groupSessionId,
          messageId: editingMessage.id,
          userId,
          newText: textToSend,
        }),
      })
        .then((res) => res.json())
        .then(() => {
          setEditingMessage(null);
          setInputText("");
          if (textareaRef.current) textareaRef.current.style.height = "auto";
          if (isLaptopMode) {
            setTimeout(() => {
              textareaRef.current?.focus();
            }, 30);
          }
        })
        .catch((err) => console.error("Could not edit message:", err));
      return;
    }

    // Send Normal Message or Reply Message
    fetch("/api/group/message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        groupSessionId,
        senderId: userId,
        text: textToSend,
        isEmojiSticker: isSticker,
        replyTo: replyingMessage ? {
          id: replyingMessage.id,
          senderId: replyingMessage.senderId,
          senderName: replyingMessage.senderName,
          text: replyingMessage.text,
          isEmojiSticker: replyingMessage.isEmojiSticker,
        } : undefined,
      }),
    })
      .then((res) => res.json())
      .then(() => {
        if (emojiText === undefined) {
          setInputText("");
          if (textareaRef.current) textareaRef.current.style.height = "auto";
        }
        setReplyingMessage(null);
        if (isLaptopMode) {
          setTimeout(() => {
            textareaRef.current?.focus();
          }, 30);
        }
      })
      .catch((err) => console.error("Could not send msg:", err));
  };

  const sendDrawingLocal = (dataUrl: string, strokes: DrawingStroke[], drawnWidth?: number, drawnHeight?: number, initialStrokeCount?: number) => {
    if (!groupSessionId || !userId) {
      console.error("Cannot send drawing: missing group session or user ID.");
      return;
    }
    handleTypingPulse(false);

    const canvasWidth = drawnWidth || (isExpandedDraw ? 600 : 320);
    const canvasHeight = drawnHeight || (isExpandedDraw ? 400 : 210);

    if (editingDrawingMessageId) {
      // In-place drawing edit update! Calculate the edit starting index
      const editStartIdx = typeof initialStrokeCount === "number" && initialStrokeCount > 0 && initialStrokeCount < strokes.length
        ? initialStrokeCount
        : 0;

      fetch("/api/group/message/edit-drawing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          groupSessionId,
          userId,
          messageId: editingDrawingMessageId,
          newText: dataUrl,
          drawingData: {
            strokes,
            width: canvasWidth,
            height: canvasHeight,
            isExpanded: isExpandedDraw,
            editStartStrokeIndex: editStartIdx,
          },
        }),
      })
        .then((res) => res.json())
        .then(() => {
          setEditingDrawingMessageId(null);
          setEditingStrokes(null);
          setShowEmojiPicker(false);
        })
        .catch((err) => console.error("Could not edit drawing message:", err));
      return;
    }

    fetch("/api/group/message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        groupSessionId,
        senderId: userId,
        text: dataUrl,
        isDrawing: true,
        drawingData: {
          strokes,
          width: canvasWidth,
          height: canvasHeight,
          isExpanded: isExpandedDraw,
          editStartStrokeIndex: 0,
        },
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || `Server returned ${res.status}`);
        }
        return res.json();
      })
      .then(() => {
        setEditingStrokes(null);
        setEditingDrawingMessageId(null);
        setShowEmojiPicker(false);
      })
      .catch((err) => console.error("Could not send drawing:", err));
  };

  const deleteMessageLocal = (messageId: string) => {
    fetch("/api/group/message/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupSessionId, messageId, userId }),
    })
      .then((res) => res.json())
      .then(() => {
        if (contextMessage?.id === messageId) {
          setContextMessage(null);
        }
      })
      .catch((err) => console.error("Could not delete message:", err));
  };

  const reactMessageLocal = (messageId: string, emoji: string) => {
    fetch("/api/group/message/react", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupSessionId, messageId, userId, emoji }),
    })
      .then((res) => res.json())
      .then(() => {
        setShowQuickReactMsgId(null);
      })
      .catch((err) => console.error("Could not react to message:", err));
  };

  useEffect(() => {
    if (editingMessage) {
      setInputText(editingMessage.text);
    } else {
      setInputText("");
    }
  }, [editingMessage]);

  // Handle Nickname Custom Changes (saved locally)
  const handleSetNickname = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingMemberId) return;

    const updated = {
      ...customNames,
      [renamingMemberId]: tempNickname.trim(),
    };
    setCustomNames(updated);
    localStorage.setItem("pg_custom_nicknames", JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent("pg-nicknames-updated"));
    setRenamingMemberId(null);
    setTempNickname("");
  };

  const getRenderedLabel = (mId: string, defaultName: string) => {
    if (mId === userId) {
      return `${customNames[mId] || defaultName} (You)`;
    }
    return customNames[mId] || defaultName;
  };

  const isMemberOnline = (mId: string): boolean => {
    if (!groupState || !groupState.members) return false;
    const member = groupState.members[mId];
    if (!member) return false;
    const reference = groupStateServerTime || Date.now();
    return reference - member.lastActive <= 2200;
  };

  const getSeeingMotionNames = (): string[] => {
    if (!groupState || !groupState.members) return [];
    const referenceTime = groupStateServerTime || Date.now();
    const membersList = Object.values(groupState.members) as Member[];
    return membersList
      .filter((m) => m.lastMotionSeenAt && referenceTime - m.lastMotionSeenAt <= 3000)
      .map((m) => {
        if (m.id === userId) return "You";
        return customNames[m.id] || m.name || "Peer";
      });
  };

  const getSeeingMotionGroups = (): { emoji: string; names: string[] }[] => {
    if (!groupState || !groupState.members) return [];
    const referenceTime = groupStateServerTime || Date.now();
    const membersList = Object.values(groupState.members) as Member[];
    const groups: { [emoji: string]: string[] } = {};
    membersList
      .filter((m) => m.lastMotionSeenAt && referenceTime - m.lastMotionSeenAt <= 3000)
      .forEach((m) => {
        const name = m.id === userId ? "You" : (customNames[m.id] || m.name || "Peer");
        const emoji = m.lastMotionEmoji && m.lastMotionEmoji !== "true" ? m.lastMotionEmoji : "Motion";
        if (!groups[emoji]) {
          groups[emoji] = [];
        }
        groups[emoji].push(name);
      });
    return Object.entries(groups).map(([emoji, names]) => ({
      emoji,
      names,
    }));
  };

  const formatLastSeen = (lastActive: number): string => {
    if (!lastActive) return "never";
    const now = groupStateServerTime || Date.now();
    const diffMs = now - lastActive;
    if (diffMs < 0) return "just now";
    
    const diffSecs = Math.floor(diffMs / 1000);
    if (diffSecs < 60) {
      if (diffSecs <= 1) return "just now";
      return `${diffSecs}s ago`;
    }
    
    const diffMins = Math.floor(diffSecs / 60);
    if (diffMins < 60) return `${diffMins}m ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  const getNicknameByReplyTo = (replyTo: { id: string; senderId?: string; senderName: string }) => {
    let name = replyTo.senderName;
    let isMe = replyTo.senderId === userId;
    if (replyTo.senderId) {
      name = customNames[replyTo.senderId] || replyTo.senderName;
    } else if (groupState && groupState.members) {
      const match = (Object.values(groupState.members) as any[]).find(
        (m: any) => m.name === replyTo.senderName
      );
      if (match) {
        if (customNames[(match as any).id]) {
          name = customNames[(match as any).id];
        }
        if ((match as any).id === userId) {
          isMe = true;
        }
      }
    }
    return isMe ? `${name} (YOU)` : name;
  };

  const handleGoToOriginalMessage = (originalMsgId: string, keepSearchOpen = false, blinkTen = false) => {
    if (!keepSearchOpen || blinkTen) {
      if (chatSearchQuery) {
        setChatSearchQuery("");
      }
      setShowSearchBar(false);
    }
    
    // Smooth navigation means we scroll away from the bottom; turn off "auto scroll down"
    isAtBottomRef.current = false;
    setIsReadingActive(false);
    
    // We retry searching the DOM element to support slower renders or pending layout calculations
    let attempts = 0;
    const tryScroll = () => {
      const el = document.getElementById(`msg-${originalMsgId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setHighlightedMessageId(originalMsgId);
        setIsTenBlinks(blinkTen);
        const duration = blinkTen ? 4000 : 2500;
        setTimeout(() => {
          setHighlightedMessageId(null);
          setIsTenBlinks(false);
        }, duration);
      } else if (attempts < 15) {
        attempts++;
        setTimeout(tryScroll, 40);
      }
    };
    
    // Start trying scrolling after short delay to let react state update bubble up
    setTimeout(tryScroll, 40);
  };

  // Call management features
  const initiateCallAction = () => {
    if (!groupState) return;
    setShowThreeDots(false);
    
    fetch("/api/group/call/initiate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupSessionId, callerId: userId }),
    })
      .then((res) => res.json())
      .then((data) => {
        setActiveCallLocal(data.call);
        setOutgoingCallDetails(data.call);
      })
      .catch((err) => console.error(err));
  };

  const answerCallAction = () => {
    if (!incomingCallRequest) return;
    fetch("/api/group/call/respond", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupSessionId, userId, status: "answered" }),
    })
      .then((res) => res.json())
      .then((data) => {
        setActiveCallLocal(data.call);
        setIncomingCallRequest(null);
      });
  };

  const rejectCallAction = () => {
    if (!incomingCallRequest) return;
    fetch("/api/group/call/respond", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupSessionId, userId, status: "rejected" }),
    }).then(() => {
      setIncomingCallRequest(null);
    });
  };

  // Exit Group (allowed only if not locked)
  const exitGroupAction = () => {
    if (!groupState) return;
    if (groupState.isLocked) {
      alert("This secure group is currently LOCKED down. Exit is strictly blocked.");
      return;
    }
    
    fetch("/api/group/exit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupSessionId, userId }),
    })
      .then((res) => {
        if (!res.ok) {
          return res.json().then((d) => { alert(d.error); });
        }
        handleLocalExitWipe();
      })
      .catch((err) => console.error(err));
  };

  // Delete group
  const deleteGroupAction = () => {
    if (!window.confirm("Warning! This deletes the entire room database, chats, and files recursively. Proceed?")) return;
    fetch("/api/group/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupSessionId, actorId: userId }),
    }).then(() => {
      handleLocalExitWipe();
    });
  };

  // Wifi sharing simulation
  const addWifiSimulation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wifiSsid) return;

    fetch("/api/group/wifi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        groupSessionId,
        userId,
        ssid: wifiSsid,
        password: wifiPassword,
      }),
    })
      .then(() => {
        setWifiSsid("");
        setWifiPassword("");
        setShowSettingsModal(false);
      })
      .catch((err) => console.error(err));
  };

  // Group Lock Action
  const applyGroupLockAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupState) return;

    fetch("/api/group/lock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        groupSessionId,
        actorId: userId,
        password: lockVerifyPassword,
      }),
    })
      .then((res) => {
        if (!res.ok) {
          alert("Incorrect password verification. Lock rejected.");
          return;
        }
        setLockVerifyPassword("");
        setShowSettingsModal(false);
      })
      .catch((err) => console.error(err));
  };

  // Group Unlock Action (Creator or Admins only using password)
  const applyGroupUnlockAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupState) return;

    fetch("/api/group/unlock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        groupSessionId,
        actorId: userId,
        password: lockVerifyPassword,
      }),
    })
      .then((res) => {
        if (!res.ok) {
          alert("Incorrect password verification. Unlock rejected.");
          return;
        }
        setLockVerifyPassword("");
        setShowSettingsModal(false);
        // Refresh alert reference
        lockAlertLogged.current = false;
      })
      .catch((err) => console.error(err));
  };

  // Creator promoting Admin
  const handlePromoteAdmin = (targetId: string, currentAdmin: boolean) => {
    fetch("/api/group/change-role", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        groupSessionId,
        actorId: userId,
        targetId,
        isAdmin: !currentAdmin,
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json();
          alert(data.error || "Failed to update administrator role.");
          return;
        }
      })
      .catch((err) => console.error(err));
  };

  // Remove member action
  const handleKickMember = (targetId: string) => {
    if (!window.confirm("Do you want to extract/remove this member from the private room?")) return;
    fetch("/api/group/remove-member", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        groupSessionId,
        actorId: userId,
        targetId,
      }),
    });
  };

  // Computed Variables
  const listMembersArray = groupState ? (Object.values(groupState.members) as Member[]) : [];
  const isCreatorOfGroup = groupState?.creatorId === userId;
  const isCurrentlyAdmin = myMember?.isAdmin || (groupState && groupState.members[userId]?.isAdmin) || isCreatorOfGroup;
  
  // Simulated Wi-Fi connections: we check if group has shared Wifis
  const activeWifiConnections = groupState?.wifis || [];
  const hasSharedWifiTunnel = activeWifiConnections.length > 0;
  const topSsidShared = hasSharedWifiTunnel ? activeWifiConnections[activeWifiConnections.length - 1] : null;

  // Local filtered messages for chat search query
  const filteredMessages = groupState
    ? groupState.messages.filter((msg) => {
        if (!showSearchBar || !chatSearchQuery) return true;
        const senderName = getRenderedLabel(msg.senderId, msg.senderName);
        const query = chatSearchQuery.toLowerCase();
        return (
          msg.text.toLowerCase().includes(query) ||
          senderName.toLowerCase().includes(query)
        );
      })
    : [];

  const renderDeviceModeContent = () => (
    <div className="space-y-3.5 animate-fade-in text-left">
      <h3 className="text-xs font-bold text-zinc-100 uppercase tracking-widest flex items-center gap-1.5">
        {isLaptopMode ? <Laptop className="w-4 h-4 text-amber-500" /> : <Smartphone className="w-4 h-4 text-amber-500" />}
        <span>Device Mode</span>
      </h3>
      <p className="text-[11px] text-zinc-400 leading-relaxed font-mono">
        Switch layout and controls between Laptop / Desktop and Mobile anytime.
      </p>
      <div className="grid grid-cols-1 gap-2">
        <button
          type="button"
          onClick={() => updateDeviceMode("laptop")}
          className={`w-full p-3 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
            isLaptopMode
              ? "bg-amber-500/15 border-amber-500 text-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.15)]"
              : "bg-zinc-900/70 border-zinc-800 text-zinc-300 hover:border-amber-500/40"
          }`}
        >
          <Laptop className="w-5 h-5 shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold">Laptop / Desktop</div>
            <div className="text-[10px] text-zinc-400 font-mono leading-snug mt-0.5">
              Enter sends · Shift+Enter newline · Double-click replies · Right-click actions · Side panels
            </div>
          </div>
          {isLaptopMode && <Check className="w-4 h-4 text-amber-400 shrink-0" />}
        </button>

        <button
          type="button"
          onClick={() => updateDeviceMode("mobile")}
          className={`w-full p-3 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
            !isLaptopMode
              ? "bg-amber-500/15 border-amber-500 text-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.15)]"
              : "bg-zinc-900/70 border-zinc-800 text-zinc-300 hover:border-amber-500/40"
          }`}
        >
          <Smartphone className="w-5 h-5 shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold">Mobile</div>
            <div className="text-[10px] text-zinc-400 font-mono leading-snug mt-0.5">
              Send button only · Enter newline · Long-press actions · Swipe to reply
            </div>
          </div>
          {!isLaptopMode && <Check className="w-4 h-4 text-amber-400 shrink-0" />}
        </button>
      </div>
    </div>
  );

  const renderSettingsPanelBody = (tab: "wifi" | "lock" | "dp" | "device") => {
    if (tab === "device") return renderDeviceModeContent();
    if (tab === "wifi") {
      return (
        <div className="space-y-3.5 animate-fade-in">
          <h3 className="text-xs font-bold text-zinc-100 uppercase tracking-widest flex items-center gap-1.5">
            <Wifi className="w-4 h-4 text-amber-500" /> Share Local Wi-Fi Connection
          </h3>
          <p className="text-[11px] text-zinc-400 leading-relaxed font-mono">
            Configuring a local Wi-Fi router share creates a visual tunneling node allowing group participants to consume simulated local hotspot bandwidth completely.
          </p>

          <form onSubmit={addWifiSimulation} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-mono tracking-wider uppercase text-zinc-400">WiFi Network SSID</label>
              <input
                type="text"
                placeholder="e.g. Ephemeral_Router_5G"
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
                className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-mono tracking-wider uppercase text-zinc-400">Router WPA2 Hex Password</label>
              <input
                type="password"
                placeholder="Access security key"
                value={wifiPassword}
                onChange={(e) => setWifiPassword(e.target.value)}
                className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer"
            >
              Share High Speed Network
            </button>
          </form>
        </div>
      );
    }
    if (tab === "lock") {
      return (
        <div className="space-y-3.5 animate-fade-in">
          {groupState?.isLocked ? (
            <>
              <h3 className="text-xs font-bold text-zinc-100 uppercase tracking-widest flex items-center gap-1.5">
                <Unlock className="w-4 h-4 text-emerald-500" /> Unlock Group Terminal
              </h3>
              <p className="text-[11px] text-zinc-400 leading-relaxed font-mono">
                This group room is currently locked down. Only the group creator and group admins can unlock this space by verifying the group lock password.
              </p>

              {isCurrentlyAdmin ? (
                <form onSubmit={applyGroupUnlockAction} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono tracking-wider uppercase text-zinc-400">Group Password</label>
                    <input
                      type="password"
                      placeholder="Enter group password"
                      value={lockVerifyPassword}
                      onChange={(e) => setLockVerifyPassword(e.target.value)}
                      className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-black text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Unlock className="w-3.5 h-3.5" /> SECURE UNLOCK PROTOCOL
                  </button>
                </form>
              ) : (
                <div className="p-3 bg-red-950/20 border border-red-900/40 rounded-xl text-[10px] text-red-500 font-mono leading-relaxed">
                  ⚠️ ACCESS DENIED: Your current terminal node holds standard client privileges. Only creator & admins can unlock via password.
                </div>
              )}
            </>
          ) : (
            <>
              <h3 className="text-xs font-bold text-zinc-100 uppercase tracking-widest flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-red-500" /> Lock Group Completely
              </h3>
              <p className="text-[11px] text-zinc-400 leading-relaxed font-mono">
                Locking this space completely archives its routing keys from all public join lists. No outbound exits or inbound entry ports will be authorized.
              </p>

              {isCurrentlyAdmin ? (
                <form onSubmit={applyGroupLockAction} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono tracking-wider uppercase text-zinc-400">Enter Group Password to Confirm</label>
                    <input
                      type="password"
                      placeholder="Validate group password"
                      value={lockVerifyPassword}
                      onChange={(e) => setLockVerifyPassword(e.target.value)}
                      className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" /> SECURE LOCK PROTOCOL
                  </button>
                </form>
              ) : (
                <div className="p-3 bg-red-950/20 border border-red-900/40 rounded-xl text-[10px] text-red-500 font-mono leading-relaxed">
                  ⚠️ PRIVILEGE SHORTAGE: Only creator & admins can initiate secure lock protocols.
                </div>
              )}
            </>
          )}

          <div className="pt-3 border-t border-zinc-900 mt-2 space-y-2">
            <h4 className="text-[10px] font-bold text-zinc-300 uppercase tracking-widest flex items-center gap-1.5">
              🌐 Browser Push Notifications
            </h4>
            <p className="text-[10px] text-zinc-400 leading-normal font-mono">
              Receive instant system push alerts when a new message arrives while you are scrolled up, on other slides/menus, or if the chat tab is in the background.
            </p>
            <div className="flex items-center justify-between bg-zinc-900/40 p-2.5 rounded-xl border border-zinc-900">
              <div className="flex flex-col">
                <span className="text-[9px] font-mono uppercase tracking-wider text-zinc-500">System Permission:</span>
                <span className={`text-[10px] font-bold font-mono uppercase ${
                  chromeNotificationPermission === "granted" ? "text-emerald-500" :
                  chromeNotificationPermission === "denied" ? "text-red-500" : "text-amber-500"
                }`}>
                  {chromeNotificationPermission === "granted" ? "✓ Authorized" :
                   chromeNotificationPermission === "denied" ? "✗ Blocked by Browser" : "⚡ Ready to Connect"}
                </span>
              </div>
              {chromeNotificationPermission !== "granted" ? (
                <button
                  type="button"
                  onClick={requestChromeNotificationPermission}
                  className="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-black text-[9px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer"
                >
                  Authorize Alerts
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    try {
                      new Notification("System Alert Active", {
                        body: "Test notification complete! Alerts are fully operational.",
                        icon: "/favicon.ico",
                      });
                    } catch {
                      alert("Notification sent! (Please make sure Chrome allows notifications for this site)");
                    }
                  }}
                  className="px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[9px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer border border-zinc-700"
                >
                  Test Alert
                </button>
              )}
            </div>
          </div>
        </div>
      );
    }
    return (
      <div className="space-y-3.5 animate-fade-in text-left">
        <h3 className="text-xs font-bold text-zinc-100 uppercase tracking-widest flex items-center gap-1.5">
          <User className="w-4 h-4 text-amber-500" /> Member Identity / DP Settings
        </h3>
        <p className="text-[11px] text-zinc-400 leading-relaxed font-mono">
          Personalize your terminal connection with a signature privacy chip design or upload a custom image.
        </p>

        <div className="bg-zinc-905 border border-zinc-900 p-3 rounded-xl flex items-center gap-3">
          <div className="relative">
            <RenderUserAvatar
              avatarUrl={myMember?.avatarUrl || localStorage.getItem("pg_chat_myAvatar") || undefined}
              name={customNames[userId] || myMember?.name || "Terminal Station"}
              sizeClassName="w-14 h-14"
            />
            <span className="absolute -bottom-1 -right-1 bg-amber-500 text-black text-[8px] font-mono font-bold px-1 rounded uppercase tracking-wider leading-none py-0.5">
              Active
            </span>
          </div>
          <div>
            <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-wider truncate max-w-[160px]">
              {myMember?.name || "Anonymous Node"}
            </h4>
            <p className="text-[9px] text-zinc-500 font-mono font-bold">
              ID: {userId}
            </p>
            <p className="text-[9px] text-amber-500 font-mono">
              Device: {deviceMode || myMember?.deviceType || "mobile"}
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[9px] font-mono tracking-wider uppercase text-zinc-400 block">Preset System Artifacts</label>
          <button
            onClick={async () => {
              localStorage.setItem("pg_chat_myAvatar", "default_chip");
              if (groupSessionId && userId) {
                try {
                  const res = await fetch("/api/group/update-member", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      groupSessionId,
                      userId,
                      avatarUrl: "default_chip"
                    })
                  });
                  if (res.ok) {
                    const data = await res.json();
                    if (data.member) {
                      setMyMember(data.member);
                    }
                  }
                } catch (e) {
                  console.error(e);
                }
              }
            }}
            className="w-full p-2 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-amber-500/30 rounded-xl text-left flex items-center gap-2.5 transition-all cursor-pointer focus:outline-none"
          >
            <RenderUserAvatar avatarUrl="default_chip" name="Default" sizeClassName="w-7 h-7" />
            <div>
              <span className="text-[10px] text-zinc-200 font-mono block">Signature Privacy Chip</span>
              <span className="text-[8px] text-zinc-500 font-mono">The premium microchip branding you uploaded</span>
            </div>
          </button>
        </div>

        <div className="space-y-1.5">
          <label className="text-[9px] font-mono tracking-wider uppercase text-zinc-400 block">Upload Custom Display Picture (DP)</label>
          <div
            onDragOver={(e) => { e.preventDefault(); setDpDragOver(true); }}
            onDragLeave={() => setDpDragOver(false)}
            onDrop={async (e) => {
              e.preventDefault();
              setDpDragOver(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleAvatarImgUpload(file);
            }}
            onClick={() => document.getElementById("avatar-file-input")?.click()}
            className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1.5 ${
              dpDragOver
                ? "border-amber-500 bg-amber-500/10"
                : "border-zinc-800 hover:border-amber-500/30 bg-zinc-900/40 hover:bg-zinc-900/60"
            }`}
          >
            <Upload className="w-5 h-5 text-zinc-500" />
            <span className="text-[10px] text-zinc-300 font-mono">Drag & Drop PNG file or Click to select</span>
            <span className="text-[8px] text-zinc-600 font-mono uppercase tracking-wider">Supports: PNG, JPG, WEBP (Max 2MB)</span>
          </div>

          <input
            id="avatar-file-input"
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (file) handleAvatarImgUpload(file);
            }}
            className="hidden"
          />
        </div>
      </div>
    );
  };

  return (
    <div 
      className="w-screen bg-black text-white font-sans overflow-hidden flex flex-col justify-between select-none relative"
      style={{ height: viewportHeight ? `${viewportHeight}px` : "100vh" }}
    >
      


      {/* 5-Second Security Alert Banner */}
      {lockNotification && !activeCallLocal && (
        <div className="absolute top-4 left-4 right-4 z-50 bg-gradient-to-r from-red-600 to-amber-600 text-white font-semibold text-xs py-3 px-4 rounded-xl shadow-2xl border border-white/10 animate-bounce flex items-center gap-2 max-w-md mx-auto justify-center">
          <ShieldAlert className="w-5 h-5 animate-pulse text-yellow-300" />
          <span>{lockNotification}</span>
        </div>
      )}

      {/* 2. Chatting Layout Screen */}
      {groupState ? (
        <div className={`flex-1 flex ${isLaptopMode ? "flex-row bg-[#0e1622]" : "flex-col"} overflow-hidden relative`}>

          {/* LEFT Settings Sidebar (Laptop/Desktop Mode ONLY — matching uploaded mockups) */}
          {isLaptopMode && showSettingsModal && (
            <aside className="w-[275px] shrink-0 bg-[#0d141f] border-r border-slate-800/90 flex flex-col overflow-hidden modal-content z-30 animate-fade-in">
              <div className="px-4 py-3.5 border-b border-slate-800/80 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-amber-500 shrink-0" />
                  <h2 className="text-xl font-extrabold text-amber-500 tracking-tight">Settings</h2>
                </div>
                <button
                  onClick={() => {
                    setShowSettingsModal(false);
                    setLaptopSettingsView("menu");
                    setTimeout(() => textareaRef.current?.focus(), 40);
                  }}
                  className="p-1 rounded-lg text-amber-500 hover:bg-slate-800/80 hover:text-amber-400 transition-all cursor-pointer"
                  title="Close Settings"
                >
                  <X className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-3 scrollbar-thin">
                {laptopSettingsView !== "menu" && (
                  <button
                    onClick={() => setLaptopSettingsView("menu")}
                    className="w-8 h-8 rounded-full bg-slate-800/90 hover:bg-slate-700 text-zinc-200 flex items-center justify-center transition-all cursor-pointer border border-slate-700/70"
                    title="Back to Settings Menu"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}

                {laptopSettingsView === "menu" ? (
                  <div className="space-y-2">
                    <button
                      onClick={() => { setSettingsTab("wifi"); setLaptopSettingsView("wifi"); }}
                      className="w-full py-2.5 px-4 rounded-xl border border-slate-700/80 bg-[#121c2b] hover:border-amber-500/60 text-zinc-100 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <span>📡 Wi-Fi</span>
                    </button>
                    <button
                      onClick={() => { setSettingsTab("lock"); setLaptopSettingsView("lock"); }}
                      className="w-full py-2.5 px-4 rounded-xl border border-slate-700/80 bg-[#121c2b] hover:border-amber-500/60 text-zinc-100 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <span>🔒 Lock</span>
                    </button>
                    <button
                      onClick={() => { setSettingsTab("dp"); setLaptopSettingsView("dp"); }}
                      className="w-full py-2.5 px-4 rounded-xl border border-slate-700/80 bg-[#121c2b] hover:border-amber-500/60 text-zinc-100 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <span>🖼️ DP</span>
                    </button>
                    <button
                      onClick={() => { setSettingsTab("device"); setLaptopSettingsView("device"); }}
                      className="w-full py-2.5 px-4 rounded-xl border border-slate-700/80 bg-[#121c2b] hover:border-amber-500/60 text-zinc-100 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <span>💻 Device Mode</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <button
                      onClick={() => setLaptopSettingsView("menu")}
                      className="w-full py-2.5 px-4 rounded-xl bg-amber-500 text-black text-xs font-extrabold flex items-center justify-center gap-2 shadow-md cursor-pointer"
                    >
                      {laptopSettingsView === "wifi" && <span>📡 Wi-Fi</span>}
                      {laptopSettingsView === "lock" && <span>🔒 Lock</span>}
                      {laptopSettingsView === "dp" && <span>🖼️ DP</span>}
                      {laptopSettingsView === "device" && <span>💻 Device Mode</span>}
                    </button>
                    <div className="bg-[#090e17] border border-slate-800/80 rounded-xl p-3">
                      {renderSettingsPanelBody(laptopSettingsView)}
                    </div>
                  </div>
                )}
              </div>
            </aside>
          )}

          <div className="flex-1 flex flex-col justify-between overflow-hidden relative min-w-0">
          
          {/* Main App Bar Header */}
          <header className={`sticky top-0 z-40 w-full px-4 py-3 border-b flex items-center justify-between shadow-md shrink-0 ${isLaptopMode ? "bg-[#0d141f] border-slate-800/80" : "bg-zinc-950 border-zinc-900"}`}>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg font-bold text-black border border-amber-400">
                #
              </div>
              <div 
                onClick={() => setShowWhoModal(true)}
                data-trigger-who="true"
                className="cursor-pointer hover:opacity-85 active:scale-95 transition-all text-left"
                title="View Group Directory"
              >
                <div className="flex items-center gap-1.5">
                  <h1 className="text-sm font-bold tracking-tight text-zinc-100">
                    Group ID: {groupState.id}
                  </h1>
                  {groupState.isLocked ? (
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                  ) : (
                    <Unlock className="w-3.5 h-3.5 text-zinc-500" />
                  )}
                </div>
                <div className="flex items-center gap-1 mt-0.5">
                  <Users className="w-3 h-3 text-zinc-400" />
                  <span className="text-[10px] text-zinc-400 font-mono">
                    {listMembersArray.length} Nodes Active
                  </span>
                </div>
              </div>
            </div>

            {/* Simulated Live Wi-Fi Tunneled Tunnel Badge */}
            {hasSharedWifiTunnel && topSsidShared && (
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-mono animate-pulse">
                <Wifi className="w-3.5 h-3.5" />
                <span>Tunneled via Wifi: {topSsidShared.ssid}</span>
              </div>
            )}

            {/* Quick Action Controls */}
            <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0">
              {/* Message Search Button */}
              <button
                onClick={() => {
                  setShowSearchBar((prev) => {
                    const val = !prev;
                    if (!val) setChatSearchQuery("");
                    return val;
                  });
                }}
                className={`p-1.5 sm:p-2 rounded-lg transition-all cursor-pointer ${
                  showSearchBar 
                    ? "bg-amber-500/15 text-amber-500 border border-amber-500/25 animate-pulse" 
                    : "text-zinc-300 hover:text-amber-500 hover:bg-zinc-900"
                }`}
                title="Search Messages"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Group Directory Button */}
              <button
                onClick={() => setShowWhoModal(true)}
                className={`p-1.5 sm:p-2 rounded-lg transition-all cursor-pointer ${
                  showWhoModal
                    ? "bg-amber-500/15 text-amber-500 border border-amber-500/25"
                    : "text-zinc-300 hover:text-amber-500 hover:bg-zinc-900"
                }`}
                title="Who in Group / Directory"
              >
                <Users className="w-4 h-4" />
              </button>

              {/* Settings Button */}
              <button
                data-trigger-settings="true"
                onClick={() => {
                  if (isLaptopMode) {
                    setShowSettingsModal((prev) => {
                      const next = !prev;
                      if (next) setLaptopSettingsView("menu");
                      return next;
                    });
                  } else {
                    setShowSettingsModal(true);
                    setSettingsTab("wifi");
                  }
                }}
                className={`p-1.5 sm:p-2 rounded-lg transition-all cursor-pointer ${
                  showSettingsModal
                    ? "bg-amber-500/15 text-amber-500 border border-amber-500/25"
                    : "text-zinc-300 hover:text-amber-500 hover:bg-zinc-900"
                }`}
                title="Group Settings & Device Mode"
              >
                <Settings className="w-4 h-4" />
              </button>

              {/* Phone Line Call Button */}
              <button
                onClick={initiateCallAction}
                className="p-1.5 sm:p-2 hover:bg-zinc-900 text-zinc-300 hover:text-amber-500 rounded-lg transition-all cursor-pointer"
                title="Start Audio/Video Line Call"
              >
                <Phone className="w-4 h-4" />
              </button>



              {/* Fullscreen Button */}
              <button
                onClick={toggleFullscreen}
                className="p-1.5 sm:p-2 hover:bg-zinc-900 text-zinc-400 hover:text-amber-400 rounded-lg transition-all cursor-pointer"
                title={isFullscreen ? "Exit Fullscreen (Chrome)" : "Enter Fullscreen (Chrome)"}
              >
                {isFullscreen ? (
                  <Minimize className="w-4 h-4" />
                ) : (
                  <Maximize className="w-4 h-4" />
                )}
              </button>
              
              {/* Optional Three dots dropdown menu (kept for less frequent admin tasks like exit/delete group) */}
              <div className="relative">
                <button
                  onClick={() => setShowThreeDots((p) => !p)}
                  data-trigger-threedots="true"
                  className="p-1.5 sm:p-2 hover:bg-zinc-900 text-zinc-300 hover:text-white rounded-lg transition-all cursor-pointer"
                  title="More Options"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>

                {/* Styled 3-Dots Dropdown menu (compact) */}
                {showThreeDots && (
                  <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-zinc-950 border border-zinc-900 shadow-2xl z-40 py-1 font-medium text-xs modal-content">
                    {!groupState.isLocked && (
                      <button
                        onClick={() => { exitGroupAction(); setShowThreeDots(false); }}
                        className="w-full text-left px-3 py-2 flex items-center gap-2 text-red-400 hover:bg-zinc-900 hover:text-red-300 transition-all"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Exit Group</span>
                      </button>
                    )}

                    {isCurrentlyAdmin && (
                      <button
                        onClick={() => { deleteGroupAction(); setShowThreeDots(false); }}
                        className="w-full text-left px-3 py-2 flex items-center gap-2 text-red-500 hover:bg-red-900/20 font-bold transition-all border-t border-zinc-900/60"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Group</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Wi-Fi Simulator banner bar */}
          {hasSharedWifiTunnel && topSsidShared && (
            <div className="px-4 py-1.5 bg-amber-500/10 border-b border-amber-500/20 flex sm:hidden items-center justify-between text-[10px] font-mono text-amber-400 shrink-0">
              <span className="flex items-center gap-1.5">
                <Wifi className="w-3.5 h-3.5" />
                <span>Tunneling bandwidth through shared Wi-Fi SSID ({topSsidShared.ssid})</span>
              </span>
            </div>
          )}

          {/* Chrome Notification permission authorization banner */}
          {chromeNotificationPermission === "default" && (
            <div className="px-4 py-2 bg-amber-500 text-black flex items-center justify-between text-[11px] font-semibold shrink-0 shadow-lg animate-in slide-in-from-top duration-300">
              <span className="flex items-center gap-2">
                <span className="text-sm">🔔</span>
                <span className="font-sans leading-tight">Authorize Chrome notifications to instantly receive message alerts on your device when you're scrolled up, in settings, or backgrounded.</span>
              </span>
              <button
                type="button"
                onClick={requestChromeNotificationPermission}
                className="px-3 py-1 bg-black text-white hover:bg-zinc-900 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer shadow shrink-0 ml-2"
              >
                Enable
              </button>
            </div>
          )}

          {/* Main Chat and Sliding Search Panel container */}
          <div className="flex-1 flex flex-row overflow-hidden relative">
            {/* Messages Feed View */}
            <main
              ref={chatMainRef}
              onClick={() => {
                if (!isLaptopMode && showEmojiPicker) {
                  setShowEmojiPicker(false);
                  setEditingStrokes(null);
                  setEditingDrawingMessageId(null);
                }
              }}
              onScroll={(e) => {
                const target = e.currentTarget;
                const { scrollTop, scrollHeight, clientHeight } = target;
                const atBottom = scrollHeight - scrollTop - clientHeight < 85;
                isAtBottomRef.current = atBottom;
                setShowScrollDownBtn(!atBottom);
                if (atBottom) {
                  setUnreadCountSinceScrolledUp(0);
                }
                evaluateReadingStatus();
              }}
              className={`flex-1 overflow-y-auto px-4 py-4 space-y-3.5 ${isLaptopMode ? "bg-[#111a27]" : "bg-[#030303]"}`}
            >
              {groupState.messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-zinc-950/20 rounded-3xl border border-zinc-900/60 max-w-sm mx-auto">
                  <Radio className="w-10 h-10 text-amber-500/40 animate-pulse mb-3" />
                  <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-widest mb-1">Encrypted Room Sealed</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">No data records synced. Initiate chat messages below. All transactions remain completely ephemeral.</p>
                </div>
              ) : (
                groupState.messages.map((msg) => {
                const isMyMessage = msg.senderId === userId;
                const isSystem = msg.senderId === "system";

                if (isSystem) {
                  return (
                    <div key={msg.id} className="flex justify-center my-1 animate-fade-in">
                      <div className="bg-zinc-950 border border-zinc-900 rounded-full px-4 py-1 text-[10px] font-mono text-zinc-400 tracking-wide flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 text-amber-500/60" />
                        <span>{msg.text}</span>
                      </div>
                    </div>
                  );
                }

                if (msg.isDrawing) {
                  return (
                    <div
                      key={msg.id}
                      id={`msg-${msg.id}`}
                      className="w-full my-1 animate-fade-in relative select-none"
                    >
                      {/* Top right ... Draw Action button matching screenshot */}
                      <div className="flex justify-end px-3 mb-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            openContextMessage(msg);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-black hover:bg-zinc-900 active:scale-90 text-white shadow-xl transition-all cursor-pointer flex items-center justify-center border border-zinc-800/80"
                          title="Draw Action"
                        >
                          <div className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-white block"></span>
                            <span className="w-1.5 h-1.5 rounded-full bg-white block"></span>
                            <span className="w-1.5 h-1.5 rounded-full bg-white block"></span>
                          </div>
                        </button>
                      </div>

                      {/* Drawing canvas area - full size exactly matching drawn canvas on transparent screen */}
                      <div
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          openContextMessage(msg);
                        }}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          openContextMessage(msg);
                        }}
                        className="w-full flex items-center justify-center cursor-pointer"
                      >
                        <DrawingReplayCanvas
                          key={`replay-${msg.id}-${msg.editedAt || 0}`}
                          strokes={msg.drawingData?.strokes || []}
                          staticDataUrl={msg.text}
                          width={msg.drawingData?.width}
                          height={msg.drawingData?.height}
                          isExpanded={!!msg.drawingData?.isExpanded}
                          editStartStrokeIndex={msg.drawingData?.editStartStrokeIndex || 0}
                          speedMultiplier={drawingSpeedMap[msg.id] || 1}
                          replayTriggerKey={replayTriggerMap[msg.id] || 0}
                          onSpeedChange={(s) => setDrawingSpeedMap((prev) => ({ ...prev, [msg.id]: s }))}
                          onEditDrawing={(strokes, isExp) => {
                            setEditingDrawingMessageId(msg.id);
                            setEditingStrokes(strokes);
                            setIsExpandedDraw(!!isExp);
                            setIsExpandedEmoji(false);
                            setActiveEmojiMode("draw");
                            setShowEmojiPicker(true);
                          }}
                        />
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={msg.id}
                    id={`msg-${msg.id}`}
                    className={`flex items-start gap-2.5 animate-fade-in relative select-none touch-pan-y ${
                      isMyMessage ? "justify-end" : "justify-start"
                    }`}
                    onContextMenu={(e) => {
                      if (isSystem) return;
                      e.preventDefault();
                      if (isLaptopMode) {
                        openContextMessage(msg);
                      }
                    }}
                    onDoubleClick={(e) => {
                      if (isSystem || !isLaptopMode) return;
                      e.stopPropagation();
                      setReplyingMessage(msg);
                      setEditingMessage(null);
                      setTimeout(() => {
                        textareaRef.current?.focus();
                      }, 20);
                    }}
                    onPointerDown={(e) => {
                      if (isSystem) return;
                      touchStartX.current = e.clientX;
                      pointerCapturedRef.current = false;
                      setDraggedMsgId(msg.id);
                      setDragOffset(0);

                      // Long press opens message action bar on Mobile (or touch screens)
                      if (longPressTimer.current) {
                        clearTimeout(longPressTimer.current);
                      }
                      if (!isLaptopMode || e.pointerType === "touch") {
                        longPressTimer.current = setTimeout(() => {
                          setContextMessage(msg);
                          setDraggedMsgId(null);
                          setDragOffset(0);
                          if (navigator.vibrate) {
                            navigator.vibrate(50);
                          }
                        }, 550);
                      }
                    }}
                    onPointerMove={(e) => {
                      if (draggedMsgId !== msg.id) return;
                      const deltaX = e.clientX - touchStartX.current;
                      if (Math.abs(deltaX) > 10) {
                        if (longPressTimer.current) {
                          clearTimeout(longPressTimer.current);
                          longPressTimer.current = null;
                        }
                        if (!pointerCapturedRef.current && deltaX < -10) {
                          try {
                            e.currentTarget.setPointerCapture(e.pointerId);
                            pointerCapturedRef.current = true;
                          } catch {}
                        }
                      }
                      // sliding from right to left (deltaX is negative)
                      if (deltaX < 0) {
                        setDragOffset(Math.max(deltaX, -80));
                      }
                    }}
                    onPointerUp={(e) => {
                      if (longPressTimer.current) {
                        clearTimeout(longPressTimer.current);
                        longPressTimer.current = null;
                      }
                      if (draggedMsgId === msg.id) {
                        if (pointerCapturedRef.current) {
                          try {
                            e.currentTarget.releasePointerCapture(e.pointerId);
                          } catch {}
                          pointerCapturedRef.current = false;
                        }
                        if (dragOffset < -50) {
                          setReplyingMessage(msg);
                          if (navigator.vibrate) {
                            navigator.vibrate(30);
                          }
                        }
                      }
                      setDraggedMsgId(null);
                      setDragOffset(0);
                    }}
                    onPointerCancel={() => {
                      if (longPressTimer.current) {
                        clearTimeout(longPressTimer.current);
                        longPressTimer.current = null;
                      }
                      pointerCapturedRef.current = false;
                      setDraggedMsgId(null);
                      setDragOffset(0);
                    }}
                    style={{
                      transform: draggedMsgId === msg.id && dragOffset < 0 ? `translateX(${dragOffset}px)` : "none",
                      transition: draggedMsgId === msg.id ? "none" : "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                  >
                    {/* Sliding Swipe Behind Layer Reply indicator on right edge */}
                    {draggedMsgId === msg.id && dragOffset < -15 && (
                      <div className="absolute right-[-2.5rem] top-1/2 -translate-y-1/2 flex items-center justify-center p-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-amber-500 scale-90">
                        <CornerUpLeft className="w-3.5 h-3.5 text-amber-500 flip-horizontal" style={{ transform: "scaleX(-1)" }} />
                      </div>
                    )}

                    {isMyMessage && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setContextMessage(msg);
                        }}
                        className="opacity-40 hover:opacity-100 text-zinc-500 hover:text-amber-500 p-1.5 rounded-lg hover:bg-zinc-900/50 transition-all cursor-pointer select-none self-center shrink-0 mr-1.5"
                        title="Message Actions & Reactions"
                      >
                        <MoreVertical className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {!isMyMessage && (
                      <div 
                        onClick={(e) => {
                          e.stopPropagation();
                          setInspectMemberId(msg.senderId);
                          setInspectEditNickname(customNames[msg.senderId] || "");
                        }}
                        className="cursor-pointer hover:scale-105 active:scale-95 transition-all shrink-0 animate-scale-up"
                        title="Inspect Peer Node Terminal Log"
                      >
                        <RenderUserAvatar 
                          avatarUrl={groupState?.members[msg.senderId]?.avatarUrl} 
                          name={customNames[msg.senderId] || msg.senderName} 
                          sizeClassName="w-8 h-8" 
                        />
                      </div>
                    )}

                    <div className={`flex flex-col max-w-[70%] text-left p-1 rounded-xl transition-all duration-500 relative ${
                      msg.id === highlightedMessageId
                        ? `bg-amber-500/15 ring-2 ring-amber-500/40 scale-[1.01] px-2 ${
                            isTenBlinks ? "animate-blink-10" : "animate-blink-5"
                          }`
                        : ""
                    }`}>
                      <span 
                        onClick={(e) => {
                          e.stopPropagation();
                          setInspectMemberId(msg.senderId);
                          setInspectEditNickname(customNames[msg.senderId] || "");
                        }}
                        className="text-[10px] font-mono text-zinc-400 mb-0.5 truncate cursor-pointer hover:text-amber-400 hover:underline flex items-center gap-1"
                        title="Inspect Node Device Specs & IP"
                      >
                        <span>{getRenderedLabel(msg.senderId, msg.senderName)}</span>
                        {isMemberOnline(msg.senderId) ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0 shadow-[0_0_6px_#10b981]" title="Online / In Chat" />
                        ) : (
                          <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-pulse shrink-0 opacity-70 shadow-[0_0_2px_#a1a1aa]" title="Offline" />
                        )}
                      </span>

                      {/* Display Reply To Reference Header */}
                      {(() => {
                        if (!msg.replyTo) return null;
                        const originalMsg = groupState?.messages?.find(m => m.id === msg.replyTo.id);
                        if (!originalMsg) return null; // disappears if deleted!
                        
                        return (
                          <div 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleGoToOriginalMessage(msg.replyTo.id);
                            }}
                            className="mb-1 p-2 rounded-lg bg-zinc-950/70 border-l-2 border-amber-500/80 text-[10px] text-zinc-400 font-mono truncate max-w-full flex flex-col cursor-pointer hover:bg-amber-500/10 hover:text-zinc-200 transition-all"
                            title="Click to go to original message"
                          >
                            <span className="text-amber-400 font-bold text-[9px] uppercase tracking-wider">
                              {getNicknameByReplyTo(msg.replyTo)}
                            </span>
                            <span className="truncate opacity-80">
                              {originalMsg.isEmojiSticker ? "🖼️ Blended Sticker" : originalMsg.text}
                            </span>
                          </div>
                        );
                      })()}

                      {msg.isDrawing ? (
                        <div 
                          className="relative group select-none w-full max-w-[340px] sm:max-w-[420px] my-1"
                          title="Drawing Message"
                        >
                          {/* 3 dots "Draw Action" button at top-right of drawing */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              openContextMessage(msg);
                            }}
                            className={`absolute top-2 right-2 z-20 px-2.5 py-1.5 rounded-full bg-black/80 hover:bg-black/95 text-white border shadow-xl backdrop-blur-md transition-all active:scale-90 cursor-pointer flex items-center justify-center gap-1 ${
                              playingDrawings[msg.id]
                                ? "border-amber-500/50 animate-glow-pill shadow-[0_0_12px_rgba(245,158,11,0.25)]"
                                : "border-white/20 hover:border-white/40"
                            }`}
                            title="Draw Action"
                          >
                            <div className="flex items-center gap-1 px-0.5">
                              <span
                                className={`w-[7px] h-[7px] rounded-full transition-all duration-300 ${
                                  playingDrawings[msg.id] ? "animate-glow-dot-1" : "bg-white/85"
                                }`}
                              />
                              <span
                                className={`w-[7px] h-[7px] rounded-full transition-all duration-300 ${
                                  playingDrawings[msg.id] ? "animate-glow-dot-2" : "bg-white/85"
                                }`}
                              />
                              <span
                                className={`w-[7px] h-[7px] rounded-full transition-all duration-300 ${
                                  playingDrawings[msg.id] ? "animate-glow-dot-3" : "bg-white/85"
                                }`}
                              />
                            </div>
                          </button>

                          {/* Direct click/tap on drawing also opens Draw Action menu */}
                          <div
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              openContextMessage(msg);
                            }}
                            onContextMenu={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              openContextMessage(msg);
                            }}
                            onTouchStart={(e) => {
                              if (e.touches && e.touches[0]) {
                                touchStartPosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
                              }
                              longPressTriggeredRef.current = false;
                              if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
                              longPressTimerRef.current = setTimeout(() => {
                                longPressTriggeredRef.current = true;
                                openContextMessage(msg);
                              }, 300);
                            }}
                            onTouchMove={(e) => {
                              if (touchStartPosRef.current && e.touches && e.touches[0]) {
                                const dx = Math.abs(e.touches[0].clientX - touchStartPosRef.current.x);
                                const dy = Math.abs(e.touches[0].clientY - touchStartPosRef.current.y);
                                if (dx > 10 || dy > 10) {
                                  if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
                                }
                              }
                            }}
                            onTouchEnd={() => {
                              if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
                              if (longPressTriggeredRef.current) {
                                modalOpenedTimeRef.current = Date.now();
                              }
                            }}
                            className="cursor-pointer transition-all rounded-2xl overflow-hidden hover:ring-1 hover:ring-amber-500/40"
                          >
                            <DrawingReplayCanvas
                              key={`replay-${msg.id}-${msg.editedAt || 0}`}
                              strokes={msg.drawingData?.strokes}
                              staticDataUrl={msg.text}
                              width={msg.drawingData?.width || (msg.drawingData?.isExpanded ? 600 : 320)}
                              height={msg.drawingData?.height || (msg.drawingData?.isExpanded ? 400 : 210)}
                              isExpanded={!!msg.drawingData?.isExpanded}
                              editStartStrokeIndex={msg.drawingData?.editStartStrokeIndex || 0}
                              speedMultiplier={drawingSpeedMap[msg.id] || 1}
                              replayTriggerKey={replayTriggerMap[msg.id] || 0}
                              onPlayingChange={(isPlaying) => {
                                setPlayingDrawings((prev) => {
                                  if (prev[msg.id] === isPlaying) return prev;
                                  return { ...prev, [msg.id]: isPlaying };
                                });
                              }}
                              onSpeedChange={(s) => setDrawingSpeedMap(prev => ({ ...prev, [msg.id]: s }))}
                              onEditDrawing={(strokes, isExp) => {
                                setEditingDrawingMessageId(msg.id);
                                setEditingStrokes(strokes);
                                setIsExpandedDraw(!!isExp);
                                setIsExpandedEmoji(false);
                                setActiveEmojiMode("draw");
                                if (isLaptopMode) {
                                  setShowDesktopSidebar(true);
                                } else {
                                  setShowEmojiPicker(true);
                                }
                              }}
                            />
                          </div>
                        </div>
                      ) : msg.isEmojiSticker ? (
                        <div 
                          onClick={(e) => {
                            e.stopPropagation();
                            openContextMessage(msg);
                          }}
                          className="relative group p-1.5 bg-zinc-950 rounded-2xl border border-zinc-900 max-w-[190px] shadow-lg cursor-pointer hover:border-amber-500/40 active:scale-[0.98] transition-all"
                          title="Message Actions & Reactions"
                        >
                          <img
                            src={msg.text}
                            alt="Fused Sticker"
                            referrerPolicy="no-referrer"
                            className="w-40 h-40 object-contain mx-auto rounded-lg select-none"
                          />
                          <div className="absolute -bottom-1 -right-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded text-[8px] font-mono px-1">
                            Blended Fused
                          </div>
                        </div>
                      ) : isSingleEmoji(msg.text) ? (
                        <TelegramAnimatedEmoji
                          emoji={msg.text}
                          messageId={msg.id}
                          groupSessionId={groupSessionId}
                          lastTappedAt={msg.lastTappedAt}
                          lastTappedByClientId={msg.lastTappedByClientId}
                          autoPlay={freshAnimatedMsgIdsRef.current.has(msg.id)}
                          members={groupState?.members}
                          currentUserId={userId}
                          groupStateServerTime={groupStateServerTime}
                          customNames={customNames}
                          onMotionStateChange={(active) => {
                            if (!active) {
                              freshAnimatedMsgIdsRef.current.delete(msg.id);
                            }
                            setActivePlayingEmojis((prev) => {
                              if (active) {
                                if (prev[msg.id] === msg.text) return prev;
                                return { ...prev, [msg.id]: msg.text };
                              }
                              if (!(msg.id in prev)) return prev;
                              const next = { ...prev };
                              delete next[msg.id];
                              return next;
                            });
                          }}
                          onOpenContext={() => openContextMessage(msg)}
                        />
                      ) : getPureEmojiCount(msg.text) >= 2 && getPureEmojiCount(msg.text) <= 6 ? (
                        (() => {
                          const count = getPureEmojiCount(msg.text);
                          let sizeClass = "text-xl";
                          if (count === 2) sizeClass = "text-5xl py-3 px-1";
                          else if (count === 3) sizeClass = "text-4xl py-2.5 px-1";
                          else if (count === 4) sizeClass = "text-3xl py-2 px-1";
                          else if (count === 5) sizeClass = "text-2xl py-1.5 px-1";
                          else if (count === 6) sizeClass = "text-xl py-1 px-1";

                          return (
                            <div
                              onClick={(e) => {
                                e.stopPropagation();
                                openContextMessage(msg);
                              }}
                              className={`leading-normal whitespace-pre-wrap select-none cursor-pointer hover:scale-105 active:scale-95 transition-all outline-none ${sizeClass}`}
                              title="Message Actions & Reactions"
                            >
                              {msg.text}
                            </div>
                          );
                        })()
                      ) : (
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            openContextMessage(msg);
                          }}
                          className={`px-3.5 py-2.5 text-xs rounded-2xl leading-relaxed whitespace-pre-wrap cursor-pointer hover:brightness-[1.12] active:scale-[0.98] transition-all ${
                            isMyMessage
                              ? "bg-amber-500 text-black font-medium rounded-tr-none shadow-md"
                              : "bg-zinc-900 text-zinc-200 rounded-tl-none border border-zinc-800/85 shadow-md"
                          }`}
                          title="Message Actions & Reactions"
                        >
                          {renderMessageTextWithMentions(msg.text, isMyMessage)}
                        </div>
                      )}

                      {/* Display Message Reactions list */}
                      {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2 leading-none">
                          {Object.entries(msg.reactions).map(([emo, userIds]) => {
                            const list = userIds as string[];
                            const hasIReacted = list.includes(userId);
                            return (
                              <motion.button
                                key={emo}
                                initial={{ scale: 0.6, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                whileHover={{ scale: 1.15 }}
                                whileTap={{ scale: 0.85 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  reactMessageLocal(msg.id, emo);
                                }}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-all cursor-pointer select-none ${
                                  hasIReacted
                                    ? "bg-amber-500/25 border-amber-500/60 text-amber-300 font-bold"
                                    : "bg-zinc-950/90 border-zinc-850 text-zinc-300 hover:text-white"
                                }`}
                                title={`Reacted by: ${list.map((id) => (groupState.members[id]?.name || "Peer")).join(", ")}`}
                              >
                                <motion.span
                                  className="text-lg inline-block"
                                  animate={{
                                    scale: [1, 1.45, 0.82, 1.15, 1],
                                    rotate: [0, -15, 15, -5, 5, 0]
                                  }}
                                  transition={{ duration: 0.65, ease: "easeOut" }}
                                >
                                  {emo}
                                </motion.span>
                                <span className="text-[10px] font-mono font-bold opacity-90">{list.length}</span>
                              </motion.button>
                            );
                          })}
                        </div>
                      )}

                      {/* Context menu popover removed from here and moved to a clean, global slide drawer on the downside of the screen */}
                      


                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[8px] text-zinc-650 font-mono">
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          {msg.editedAt && <span className="text-amber-500/80 ml-1.5 italic font-sans">(edited)</span>}
                        </span>

                        {isMyMessage && (
                          <span className="inline-flex items-center">
                            {msg.seenBy && msg.seenBy.filter(id => id !== userId).length > 0 ? (
                              <button
                                onClick={() => setSeenByMessageId(msg.id)}
                                className="text-amber-500 font-bold text-[9px] tracking-tighter hover:underline cursor-pointer hover:text-amber-400 focus:outline-none border-0 bg-transparent p-0 flex items-center transition-all"
                                title={`Seen by: ${msg.seenBy.filter(id => id !== userId).map(id => groupState.members[id]?.name || "Peer").join(', ')}. Click to view details.`}
                              >
                                ✓✓ Seen
                              </button>
                            ) : (
                              <span className="text-zinc-650 text-[9px]" title="Sent (Unseen)">✓ Sent</span>
                            )}
                          </span>
                        )}
                      </div>
                    </div>

                    {!isMyMessage && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setContextMessage(msg);
                        }}
                        className="opacity-40 hover:opacity-100 text-zinc-500 hover:text-amber-500 p-1.5 rounded-lg hover:bg-zinc-900/50 transition-all cursor-pointer select-none self-center shrink-0 ml-1.5"
                        title="Message Actions & Reactions"
                      >
                        <MoreVertical className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })
            )}
            <div className="h-1" />
          </main>

          {/* Scroll down button for moving to bottom of chat with unread count */}
          {showScrollDownBtn && (
            <button
              onClick={() => {
                scrollToBottom();
                isAtBottomRef.current = true;
                setShowScrollDownBtn(false);
                setUnreadCountSinceScrolledUp(0);
              }}
              className="absolute bottom-5 right-6 z-25 flex items-center justify-center gap-1.5 px-3.5 py-2 bg-amber-500 hover:bg-amber-400 active:scale-95 text-black border border-amber-600 rounded-full shadow-2xl transition-all cursor-pointer font-bold select-none h-9 animate-bounce"
              title="Go to messages finishing point"
            >
              <ArrowDown className="w-4 h-4 font-extrabold" />
              {unreadCountSinceScrolledUp > 0 && (
                <span className="bg-red-600 text-white text-[9.5px] px-1.5 py-0.5 rounded-full font-sans font-black leading-none">
                  {unreadCountSinceScrolledUp}
                </span>
              )}
            </button>
          )}

          {/* Sliding Search Sidebar panel */}
          <AnimatePresence>
            {showSearchBar && (
              <motion.div
                initial={{ x: "100%", opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: "100%", opacity: 0 }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className="absolute sm:relative right-0 top-0 bottom-0 w-full sm:w-[350px] border-l border-zinc-900 bg-zinc-950/95 sm:bg-zinc-950 flex flex-col z-30 shadow-2xl overflow-hidden modal-content"
              >
                {/* Sidebar Header */}
                <div className="px-4 py-3 border-b border-zinc-900 flex items-center justify-between bg-zinc-950 shrink-0">
                  <div className="flex items-center gap-1.5">
                    <Search className="w-4 h-4 text-amber-500 animate-pulse" />
                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-250">
                      Search Panel
                    </span>
                  </div>
                  {/* Logo cross button for closing */}
                  <button
                    onClick={() => {
                      setShowSearchBar(false);
                      setChatSearchQuery("");
                    }}
                    className="p-1.5 hover:bg-zinc-900 text-zinc-450 hover:text-white rounded-lg transition-all cursor-pointer flex items-center justify-center border border-zinc-900 shadow"
                    title="Close Search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Search Input Area */}
                <div className="p-4 border-b border-zinc-900 bg-zinc-950/40 shrink-0">
                   <div className="relative flex items-center">
                     <Search className="absolute left-3 w-4 h-4 text-zinc-500" />
                     <input
                       type="text"
                       value={chatSearchQuery}
                       onChange={(e) => setChatSearchQuery(e.target.value)}
                       placeholder="Search text or sender..."
                       className="w-full text-xs bg-zinc-900/50 border border-zinc-800/80 focus:border-amber-500/40 focus:ring-1 focus:ring-amber-500/20 outline-none rounded-xl pl-9 pr-8 py-2 text-zinc-100 placeholder-zinc-500 transition-all font-sans"
                       autoFocus
                     />
                     {chatSearchQuery && (
                       <button
                         onClick={() => setChatSearchQuery("")}
                         className="absolute right-2.5 p-1 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 rounded-lg transition-all cursor-pointer border-0 bg-transparent flex items-center justify-center animate-scale-up"
                         title="Clear search"
                       >
                         <X className="w-3.5 h-3.5" />
                       </button>
                     )}
                   </div>

                   {chatSearchQuery && (
                     <div className="mt-2 text-[10px] font-mono text-zinc-400 flex items-center justify-between">
                       <span>Search Results:</span>
                       <span className="bg-amber-500/10 border border-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full animate-scale-up">
                         Found {filteredMessages.length} msg{filteredMessages.length !== 1 ? 's' : ''}
                       </span>
                     </div>
                   )}
                </div>

                {/* Search Results List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin bg-black/40">
                  {!chatSearchQuery ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-4">
                      <Search className="w-8 h-8 text-zinc-750 mb-2" />
                      <p className="text-[11px] text-zinc-500 max-w-[200px] leading-relaxed mx-auto">
                        Enter keywords above to scan ephemeral room packet history.
                      </p>
                    </div>
                  ) : filteredMessages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-4">
                      <Info className="w-8 h-8 text-zinc-700 mb-2" />
                      <p className="text-[11px] text-zinc-500 max-w-[200px] leading-relaxed mx-auto">
                        No packets match &ldquo;{chatSearchQuery}&rdquo;. Try another search term.
                      </p>
                    </div>
                  ) : (
                    filteredMessages.map((msg) => {
                      const msgIndex = groupState.messages.findIndex(m => m.id === msg.id);
                      const senderLabel = getRenderedLabel(msg.senderId, msg.senderName);

                      return (
                        <div
                          key={msg.id}
                          className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl flex flex-col gap-2 hover:border-zinc-800 transition-all shadow-md text-left"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-mono text-amber-400 truncate max-w-[130px]" title={senderLabel}>
                              {senderLabel}
                            </span>
                            <span className="text-[8px] font-mono text-zinc-500 shrink-0">
                              {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                            </span>
                          </div>

                          {/* Location details */}
                          <div className="text-[9px] font-mono text-zinc-500 flex items-center gap-1.5 bg-zinc-900/60 px-2 py-1 rounded border border-white/5">
                            <MapPin className="w-2.5 h-2.5 text-zinc-400 shrink-0" />
                            <span className="truncate">Location: Msg #{msgIndex + 1} of {groupState.messages.length}</span>
                          </div>

                          {msg.isEmojiSticker ? (
                            <div className="text-[11px] italic text-zinc-450 flex items-center gap-1.5">
                              <span>🖼️ Blended Sticker</span>
                            </div>
                          ) : (
                            <p className="text-xs text-zinc-300 leading-relaxed font-sans line-clamp-3 select-text break-words">
                              {msg.text}
                            </p>
                          )}

                          {/* Jump to original message option */}
                          <button
                            onClick={() => {
                              handleGoToOriginalMessage(msg.id, false, true);
                            }}
                            className="mt-1 w-full py-1.5 px-2 bg-amber-500 hover:bg-amber-400 text-black text-[10px] font-bold tracking-wide rounded-lg flex items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer shadow-md"
                          >
                            <CornerUpLeft className="w-3.5 h-3.5 font-bold" />
                            <span>Go to original message</span>
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

          {/* Active typing and seeing motion indicators panel */}
          {(activeTypingUsers.length > 0 || getSeeingMotionNames().length > 0) && (
            <div className="px-4 py-1.5 bg-zinc-950 text-[10px] font-mono text-zinc-400 flex flex-wrap items-center justify-start gap-x-6 gap-y-1.5 border-t border-zinc-900/80 animate-fade-in shrink-0">
              {/* Typing area */}
              {activeTypingUsers.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                  </span>
                  <span className="text-amber-500 font-semibold">
                    {activeTypingUsers.map(u => customNames[u.id] || u.name).join(", ")} {activeTypingUsers.length === 1 ? "is" : "are"} typing...
                  </span>
                </div>
              )}

              {/* Seeing Motion area */}
              {getSeeingMotionGroups().map((group, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-amber-500 animate-pulse shrink-0" />
                  <span>
                    <span className="text-zinc-500 font-bold uppercase tracking-widest text-[8.5px] mr-1">
                      seeing '{group.emoji}' :
                    </span>
                    <span className="text-white font-bold">{group.names.join(", ")}</span>
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Active Reply Banner panel */}
          {replyingMessage && (
            <div className="px-4 py-2 bg-zinc-950 border-t border-zinc-900/80 flex items-center justify-between text-zinc-300 text-xs shrink-0 animate-fade-in">
              <div className="flex flex-col border-l-2 border-amber-500 pl-2">
                <span className="text-amber-500 font-mono text-[9px] uppercase font-bold tracking-widest">Replying to {customNames[replyingMessage.senderId] || replyingMessage.senderName}</span>
                <span className="text-zinc-400 truncate text-[11px] max-w-[240px]">{replyingMessage.isEmojiSticker ? "🖼️ Blended Sticker" : replyingMessage.text}</span>
              </div>
              <button
                onClick={() => setReplyingMessage(null)}
                className="p-1 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-900 transition-all cursor-pointer"
                title="Cancel Reply"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Actionable Mention Suggestions Overlays */}
          {mentionMatches.length > 0 && (
            <div className="px-4 py-2.5 bg-zinc-950/98 border-t border-zinc-900/90 flex flex-col gap-1.5 shrink-0 max-h-36 overflow-y-auto scrollbar-thin">
              <span className="text-[8.5px] font-mono font-bold text-zinc-500 uppercase tracking-widest block mb-0.5">
                Mention Chat Participants
              </span>
              <div className="flex flex-wrap gap-1.5">
                {mentionMatches.map((match) => (
                  <button
                    key={match.id}
                    onMouseDown={(e) => {
                      e.preventDefault(); // Prevents textarea losing selection/focus
                    }}
                    onClick={() => selectMention(match.id, match.name)}
                    className="flex items-center gap-1.5 px-2.5 py-1 bg-zinc-900 hover:bg-zinc-855 border border-zinc-800 text-[10.5px] text-zinc-300 hover:text-white rounded-xl transition-all cursor-pointer shadow-sm font-semibold hover:border-amber-500/30"
                  >
                    <span className="text-amber-500 font-mono font-bold">@</span>
                    <span>{match.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Active Edit Banner panel */}
          {editingMessage && (
            <div className="px-4 py-2 bg-zinc-950 border-t border-zinc-900/80 flex items-center justify-between text-zinc-300 text-xs shrink-0 animate-fade-in">
              <div className="flex flex-col border-l-2 border-amber-500 pl-2">
                <span className="text-amber-500 font-mono text-[9px] uppercase font-bold tracking-widest">Editing message</span>
                <span className="text-zinc-450 truncate text-[11px] max-w-[240px]">{editingMessage.text}</span>
              </div>
              <button
                onClick={() => setEditingMessage(null)}
                className="p-1 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-900 transition-all cursor-pointer"
                title="Cancel Edit"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Typing Action Drawer on Bottom (Space Bar + Mobile Emoji Keyboard Panel) */}
          <footer className={`${isLaptopMode ? "bg-[#0d141f] border-slate-800/80" : "bg-zinc-950 border-zinc-900"} border-t flex flex-col shrink-0 w-full relative`}>
            {/* Conditional space bar: Drawing controls when in Mobile Draw mode, standard typing bar otherwise (always active on Laptop) */}
            {!isLaptopMode && showEmojiPicker && activeEmojiMode === "draw" ? (
              <div id="drawing-toolbar-container" data-trigger-emoji="true" className="p-3 bg-zinc-950 flex items-center justify-between gap-2 relative w-full select-none">
                {/* Left Side: Keyboard Button + 2 Circle Options */}
                <div className="flex items-center gap-2 relative">
                  {/* Keyboard Switch Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowEmojiPicker(false);
                      setTimeout(() => {
                        textareaRef.current?.focus();
                      }, 50);
                    }}
                    className="p-2 rounded-xl transition-all cursor-pointer hover:bg-zinc-900 text-zinc-400 hover:text-white shrink-0"
                    title="Open Text Keyboard"
                  >
                    <Keyboard className="w-5 h-5" />
                  </button>

                  {/* Pen Circle Option: Pen Tools Selector & Thickness */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        drawingCanvasRef.current?.handleUpperCircleTap();
                      }}
                      className={`w-9 h-9 rounded-full bg-zinc-900 border flex items-center justify-center text-base shadow-lg transition-all cursor-pointer active:scale-90 ${
                        !drawingInfo.isShapeMode && drawingInfo.upperTapState > 0
                          ? "border-amber-400 text-amber-300 ring-2 ring-amber-500/40 bg-zinc-800"
                          : !drawingInfo.isShapeMode
                          ? "border-amber-500/60 text-amber-300 ring-1 ring-amber-500/20 bg-zinc-850"
                          : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
                      }`}
                      title={`Pen: ${drawingInfo.selectedPen || "Ball Pen"} (Tap circle: Pens Menu, 2nd tap selected pen: Thickness)`}
                    >
                      <DrawingToolIcon tool={drawingInfo.selectedPen || "ballpen"} color={drawingInfo.selectedColor} className="w-5 h-5" />
                    </button>

                    {/* Pens Menu Popover (Matching Uploaded Picture: Stand with Always-Visible Thickness Slider) */}
                    {drawingInfo.upperTapState === 1 && (
                      <div 
                        className="absolute top-full left-0 mt-2.5 bg-[#D4D6E6] border border-[#B5B7CC] rounded-2xl p-3 shadow-[0_16px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl w-[315px] sm:w-[335px] animate-scale-up z-50 flex flex-col gap-2.5 select-none"
                        onMouseDown={(e) => e.stopPropagation()}
                        onTouchStart={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {/* Pointer Caret Tail attached to circle */}
                        <div className="absolute -top-2 left-3.5 w-4 h-4 bg-[#D4D6E6] border-l border-t border-[#B5B7CC] rotate-45 pointer-events-none" />

                        {/* Top Section: Pen Name + Thickness px reading + ALWAYS VISIBLE Thickness Adjuster Slider with Dot Preview */}
                        <div className="flex flex-col gap-1 px-1">
                          <div className="flex items-center justify-between text-[10px] font-semibold text-[#414457]">
                            <span className="tracking-wide text-[10px] uppercase font-bold text-[#2E3142]">
                              {drawingInfo.activeToolDef?.name || "Pen"}
                            </span>
                            <span className="font-mono font-bold bg-[#BFC2D6] text-[#1E202B] px-1.5 py-0.5 rounded text-[9px] shadow-xs">
                              {drawingInfo.activeThickness} px
                            </span>
                          </div>

                          <div className="flex items-center gap-2.5 py-0.5">
                            {/* Slider Track */}
                            <div className="flex-1 flex items-center relative">
                              <input
                                type="range"
                                min={drawingInfo.activeToolDef?.minThickness || 1}
                                max={drawingInfo.activeToolDef?.maxThickness || 40}
                                value={drawingInfo.activeThickness}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  drawingCanvasRef.current?.setToolThickness(Number(e.target.value));
                                }}
                                className="w-full h-2 bg-[#A8AABF] rounded-lg appearance-none cursor-pointer accent-[#4F5268]"
                              />
                            </div>

                            {/* Live Dot Preview Window */}
                            <div 
                              className="w-8 h-8 rounded-full bg-[#E5E6F0] border border-[#B9BBCF] flex items-center justify-center shrink-0 shadow-inner relative overflow-hidden"
                              title={`Thickness: ${drawingInfo.activeThickness}px`}
                            >
                              <div 
                                className="absolute inset-0 opacity-15"
                                style={{
                                  backgroundImage: "radial-gradient(#000 15%, transparent 16%)",
                                  backgroundSize: "6px 6px"
                                }}
                              />
                              <div
                                className="rounded-full transition-all duration-75 shadow-sm relative z-10"
                                style={{
                                  width: `${Math.max(3, Math.min(drawingInfo.activeThickness * 0.9, 22))}px`,
                                  height: `${Math.max(3, Math.min(drawingInfo.activeThickness * 0.9, 22))}px`,
                                  backgroundColor: drawingInfo.selectedTool === "eraser" ? "#FFFFFF" : drawingInfo.selectedColor
                                }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Bottom Section: Recessed Pen Holder Shelves Tray (Vertical standing pens) */}
                        <div className="bg-[#C5C7DB] border border-[#B0B3C9] rounded-xl p-2 shadow-[inset_0_2px_6px_rgba(0,0,0,0.22)]">
                          <div className="flex items-end justify-between gap-1 overflow-x-auto scrollbar-none py-1 px-0.5">
                            {PEN_TOOLS.map((tool) => {
                              const isSelected = drawingInfo.selectedTool === tool.id;
                              return (
                                <button
                                  key={tool.id}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    drawingCanvasRef.current?.setSelectedTool(tool.id);
                                    drawingCanvasRef.current?.setSelectedPen(tool.id);
                                  }}
                                  className={`flex flex-col items-center justify-end shrink-0 transition-all duration-150 cursor-pointer group relative p-0.5 rounded-lg ${
                                    isSelected ? "-translate-y-2.5 scale-105" : "hover:-translate-y-1 opacity-90 hover:opacity-100"
                                  }`}
                                  title={tool.name}
                                >
                                  {/* Standing 3D Pen Graphic */}
                                  <div className="w-7 h-20 sm:w-8 sm:h-22 flex items-center justify-center">
                                    <StandingPenGraphic tool={tool.id} isSelected={isSelected} color={drawingInfo.selectedColor} className="w-full h-full drop-shadow-md" />
                                  </div>

                                  {/* Shelf Base Glow Indicator when Selected */}
                                  {isSelected ? (
                                    <div className="w-4 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b] mt-1" />
                                  ) : (
                                    <div className="w-4 h-1 rounded-full bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity mt-1" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Shapes Circle Option: 15 Shape Tools & Thickness (1px to 50px) */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        drawingCanvasRef.current?.handleShapeCircleTap();
                      }}
                      className={`w-9 h-9 rounded-full bg-zinc-900 border flex items-center justify-center text-base shadow-lg transition-all cursor-pointer active:scale-90 ${
                        drawingInfo.isShapeMode || drawingInfo.shapeTapState > 0
                          ? "border-amber-400 text-amber-300 ring-2 ring-amber-500/40 bg-zinc-800"
                          : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
                      }`}
                      title={`Shape: ${drawingInfo.selectedShape || "Shapes"} (Tap to open Shapes menu, 1px to 50px)`}
                    >
                      <DrawingToolIcon tool={drawingInfo.selectedShape || "rectangle"} className="w-5 h-5" />
                    </button>

                    {/* Shapes Menu Popover (Matching Reference Photo) */}
                    {drawingInfo.shapeTapState === 1 && (
                      <div 
                        className="absolute top-full left-0 mt-2.5 bg-[#181B22]/98 border border-zinc-700/80 rounded-2xl p-3 shadow-2xl backdrop-blur-xl w-[270px] animate-scale-up z-50 flex flex-col gap-2.5"
                        onMouseDown={(e) => e.stopPropagation()}
                        onTouchStart={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold text-zinc-300 uppercase tracking-wider pb-1 border-b border-zinc-700/60">
                          <span>Shapes</span>
                          <span className="text-amber-400 font-semibold">{drawingInfo.activeThickness}px</span>
                        </div>

                        {/* 4x4 Shapes Grid */}
                        <div className="grid grid-cols-4 gap-1.5">
                          {SHAPE_TOOLS.map((tool) => {
                            const isSelected = drawingInfo.selectedTool === tool.id;
                            return (
                              <button
                                key={tool.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  drawingCanvasRef.current?.setSelectedTool(tool.id);
                                  drawingCanvasRef.current?.setSelectedShape(tool.id);
                                }}
                                className={`flex items-center justify-center h-10 rounded-xl transition-all cursor-pointer relative ${
                                  isSelected
                                    ? "bg-zinc-700/90 border-2 border-amber-400 text-amber-300 shadow-md scale-105"
                                    : "bg-zinc-800/80 hover:bg-zinc-750 text-zinc-300 border border-zinc-700/40"
                                }`}
                                title={tool.name}
                              >
                                <DrawingToolIcon tool={tool.id} className="w-5 h-5" />
                              </button>
                            );
                          })}
                        </div>

                        {/* Divider line */}
                        <div className="border-t border-zinc-700/60 my-0.5" />

                        {/* Bottom Row: Dot Preview & 1px - 50px Thickness Slider */}
                        <div className="flex items-center gap-3 pt-0.5">
                          {/* Dot Thickness Preview */}
                          <div className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-700 flex items-center justify-center shrink-0 relative">
                            <div
                              className="rounded-full transition-all duration-75"
                              style={{
                                width: `${Math.max(2, Math.min(drawingInfo.activeThickness * 0.5, 24))}px`,
                                height: `${Math.max(2, Math.min(drawingInfo.activeThickness * 0.5, 24))}px`,
                                backgroundColor: drawingInfo.selectedColor
                              }}
                            />
                          </div>

                          {/* Thickness Slider (1px to 50px) */}
                          <div className="flex-1 flex flex-col gap-1">
                            <div className="flex items-center justify-between text-[9px] font-mono text-zinc-400">
                              <span>1px</span>
                              <span className="text-amber-400 font-bold">{drawingInfo.activeThickness}px</span>
                              <span>50px</span>
                            </div>
                            <input
                              type="range"
                              min={1}
                              max={50}
                              value={drawingInfo.activeThickness}
                              onChange={(e) => {
                                e.stopPropagation();
                                const val = Number(e.target.value);
                                drawingCanvasRef.current?.setToolThickness(val);
                                drawingCanvasRef.current?.setShapeThickness(val);
                              }}
                              className="w-full accent-amber-500 cursor-pointer h-1.5 bg-zinc-700 rounded-lg"
                            />
                          </div>
                        </div>

                        {/* Upside Pointer Tail attached to circle */}
                        <div className="absolute -top-1.5 left-3.5 w-3 h-3 bg-[#181B22] border-l border-t border-zinc-700 rotate-45 pointer-events-none" />
                      </div>
                    )}
                  </div>

                  {/* Lower Circle Option: 16M Color Selector */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        drawingCanvasRef.current?.toggleColorPicker();
                      }}
                      className="w-9 h-9 rounded-full border-2 border-white/90 shadow-lg transition-all cursor-pointer active:scale-90 flex items-center justify-center hover:scale-105"
                      style={{ backgroundColor: drawingInfo.selectedColor }}
                      title="16 Million Color Picker"
                    >
                      {drawingInfo.isColorPickerOpen && <Check className="w-4 h-4 text-black drop-shadow-md stroke-[3]" />}
                    </button>

                    {/* Lower Circle Color Picker Popover */}
                    {drawingInfo.isColorPickerOpen && (
                      <div 
                        className="absolute top-full left-0 mt-2.5 bg-zinc-950/95 border border-zinc-800 rounded-2xl p-3 shadow-2xl backdrop-blur-xl w-[230px] animate-scale-up z-50 flex flex-col gap-2.5"
                        onMouseDown={(e) => e.stopPropagation()}
                        onTouchStart={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold text-zinc-300 uppercase border-b border-zinc-800 pb-1.5">
                          <span className="flex items-center gap-1.5">
                            <Palette className="w-3.5 h-3.5 text-amber-400" />
                            <span>16M Color Picker</span>
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              drawingCanvasRef.current?.setIsColorPickerOpen(false);
                            }}
                            className="text-zinc-500 hover:text-white"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Presets */}
                        <div className="grid grid-cols-8 gap-1">
                          {PRESET_COLORS.map((c) => (
                            <button
                              key={c}
                              onClick={(e) => {
                                e.stopPropagation();
                                drawingCanvasRef.current?.setSelectedColor(c);
                              }}
                              className={`w-5 h-5 rounded-md border transition cursor-pointer active:scale-90 ${
                                drawingInfo.selectedColor.toLowerCase() === c.toLowerCase()
                                  ? "border-white ring-2 ring-amber-400 scale-110"
                                  : "border-zinc-800 hover:border-zinc-500"
                              }`}
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>

                        {/* Spectrum Slider */}
                        <div className="flex flex-col gap-1 mt-0.5">
                          <span className="text-[9px] font-mono text-zinc-400">Spectrum:</span>
                          <input
                            type="range"
                            min="0"
                            max="360"
                            value={drawingInfo.hue}
                            onChange={(e) => {
                              e.stopPropagation();
                              drawingCanvasRef.current?.setHue(Number(e.target.value));
                            }}
                            className="w-full h-3 rounded-lg appearance-none cursor-pointer"
                            style={{
                              background: "linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)"
                            }}
                          />
                        </div>

                        {/* Native Color Hex Input */}
                        <div className="flex items-center justify-between bg-zinc-900 p-1.5 rounded-xl border border-zinc-800">
                          <span className="text-[10px] font-mono text-zinc-300 uppercase">Custom Hex:</span>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={drawingInfo.selectedColor.startsWith("#") ? drawingInfo.selectedColor : "#ffcc00"}
                              onChange={(e) => {
                                e.stopPropagation();
                                drawingCanvasRef.current?.setSelectedColor(e.target.value);
                              }}
                              className="w-6 h-6 rounded-md border-0 bg-transparent cursor-pointer"
                            />
                            <span className="text-[9.5px] font-mono text-amber-400 font-bold uppercase">{drawingInfo.selectedColor}</span>
                          </div>
                        </div>

                        {/* Upside Pointer Tail attached to circle */}
                        <div className="absolute -top-1.5 left-3.5 w-3 h-3 bg-zinc-950 border-l border-t border-zinc-800 rotate-45 pointer-events-none" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Center Controls: Undo, Redo, Delete */}
                <div className="flex items-center gap-2 mx-auto">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      drawingCanvasRef.current?.undo();
                    }}
                    disabled={!drawingInfo.canUndo}
                    className="w-9 h-9 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 disabled:opacity-30 disabled:hover:bg-zinc-900 flex items-center justify-center border border-zinc-800 transition cursor-pointer active:scale-95"
                    title="Undo Stroke"
                  >
                    <Undo className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      drawingCanvasRef.current?.redo();
                    }}
                    disabled={!drawingInfo.canRedo}
                    className="w-9 h-9 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 disabled:opacity-30 disabled:hover:bg-zinc-900 flex items-center justify-center border border-zinc-800 transition cursor-pointer active:scale-95"
                    title="Redo Stroke"
                  >
                    <Redo className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      drawingCanvasRef.current?.clear();
                    }}
                    disabled={drawingInfo.canClear !== undefined ? !drawingInfo.canClear : !drawingInfo.hasStrokes}
                    className="w-9 h-9 rounded-xl bg-zinc-900 hover:bg-red-950/50 hover:text-red-400 text-zinc-400 disabled:opacity-30 disabled:hover:bg-zinc-900 flex items-center justify-center border border-zinc-800 transition cursor-pointer active:scale-95"
                    title={drawingInfo.isEditingExisting ? "Clear Newly Added Strokes" : "Delete / Clear Canvas"}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Right Side: Primary Send Button / Size Expand Toggle */}
                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (drawingInfo.isEditingExisting) {
                      if (drawingInfo.canSend) {
                        drawingCanvasRef.current?.send();
                      }
                    } else if (drawingInfo.hasStrokes) {
                      drawingCanvasRef.current?.send();
                    } else {
                      setIsExpandedDraw((prev) => !prev);
                    }
                  }}
                  disabled={drawingInfo.isEditingExisting && !drawingInfo.canSend}
                  className={`px-5 py-2 ${
                    drawingInfo.isEditingExisting && !drawingInfo.canSend
                      ? "bg-amber-500/40 opacity-40 text-black/60 cursor-not-allowed"
                      : "bg-amber-500 hover:bg-amber-400 text-black active:scale-95 cursor-pointer"
                  } font-bold rounded-xl transition-all shadow-md flex items-center justify-center shrink-0 min-w-[64px] h-[38px] mb-0.5`}
                  title={
                    drawingInfo.isEditingExisting
                      ? drawingInfo.canSend
                        ? "Send Edited Drawing"
                        : "Cannot Send: Please add changes to drawing"
                      : drawingInfo.hasStrokes
                      ? "Send Drawing"
                      : isExpandedDraw
                      ? "Collapse Drawing Canvas Pad"
                      : "Expand Drawing Canvas Pad 1X"
                  }
                >
                  {drawingInfo.isEditingExisting ? (
                    <Send className="w-5 h-5" />
                  ) : drawingInfo.hasStrokes ? (
                    <Send className="w-5 h-5" />
                  ) : isExpandedDraw ? (
                    <ChevronDown className="w-6 h-6 stroke-[3]" />
                  ) : (
                    <ChevronUp className="w-6 h-6 stroke-[3]" />
                  )}
                </button>
              </div>
            ) : (
              /* Standard Typing Space Bar */
              <div className={`p-3 flex items-end gap-2 relative w-full ${isLaptopMode ? "bg-[#0d141f]" : "bg-zinc-950"}`}>
                <button
                  onMouseDown={(e) => {
                    if (isLaptopMode) e.preventDefault();
                  }}
                  onClick={() => {
                    if (isLaptopMode) {
                      setShowDesktopSidebar((prev) => !prev);
                      setTimeout(() => textareaRef.current?.focus(), 20);
                      return;
                    }
                    if (showEmojiPicker) {
                      setShowEmojiPicker(false);
                      setEditingStrokes(null);
                      setEditingDrawingMessageId(null);
                    } else {
                      setEditingStrokes(null);
                      setEditingDrawingMessageId(null);
                      setShowEmojiPicker(true);
                      textareaRef.current?.blur();
                    }
                  }}
                  data-trigger-emoji="true"
                  className={`p-2 rounded-xl transition-all cursor-pointer mb-0.5 text-amber-500 hover:text-amber-400 ${
                    isLaptopMode && showDesktopSidebar
                      ? "bg-amber-500/15 ring-1 ring-amber-500/40"
                      : "hover:bg-zinc-900"
                  }`}
                  title={
                    isLaptopMode
                      ? showDesktopSidebar
                        ? "Hide Emoji / Draw Panel"
                        : "Show Emoji / Draw Panel"
                      : showEmojiPicker
                      ? "Close Emoji Panel"
                      : "Typing Emoji"
                  }
                >
                  {!isLaptopMode && showEmojiPicker ? (
                    <Keyboard className="w-5 h-5" />
                  ) : (
                    <Smile className="w-5 h-5" />
                  )}
                </button>

                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={inputText}
                  autoFocus={isLaptopMode}
                  onFocus={() => {
                    if (!isLaptopMode && showEmojiPicker) {
                      setShowEmojiPicker(false);
                      setEditingStrokes(null);
                      setEditingDrawingMessageId(null);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (isLaptopMode && e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessageLocal();
                    }
                    // In Mobile mode (or Shift+Enter on Laptop), Enter inserts a newline.
                  }}
                  onChange={(e) => {
                    const val = e.target.value;
                    setInputText(val);
                    if (val.trim() === "") {
                      handleTypingPulse(false);
                    } else {
                      handleTypingPulse(true);
                    }
                    extractAndSaveEmojis(val);
                    
                    // Track @ details for auto mention autocompletions
                    const cursor = e.target.selectionStart;
                    const textBeforeCursor = val.substring(0, cursor);
                    const lastAtIndex = textBeforeCursor.lastIndexOf("@");
                    if (lastAtIndex !== -1) {
                      const textAfterAt = textBeforeCursor.substring(lastAtIndex + 1);
                      if (!textAfterAt.includes(" ") && !textAfterAt.includes("\n")) {
                        setMentionSearch(textAfterAt);
                        setMentionCursorIndex(lastAtIndex);
                      } else {
                        setMentionSearch(null);
                        setMentionCursorIndex(-1);
                      }
                    } else {
                      setMentionSearch(null);
                      setMentionCursorIndex(-1);
                    }

                    // Auto-expand height within limit
                    e.target.style.height = "auto";
                    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
                  }}
                  placeholder={
                    editingMessage
                      ? "Edit message..."
                      : isLaptopMode
                      ? "Type a message... (Enter to send, Shift+Enter for new line)"
                      : "Type a message... (Enter for new line)"
                  }
                  className="flex-1 min-h-[38px] max-h-32 px-4 py-2.5 bg-zinc-900 text-white text-xs border border-zinc-855 focus:border-amber-500 focus:outline-none rounded-xl font-medium tracking-wide resize-none scrollbar-thin overflow-y-auto"
                />

                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (inputText.trim() !== "") {
                      sendMessageLocal();
                    } else if (showEmojiPicker && activeEmojiMode === "emoji") {
                      setIsExpandedEmoji((prev) => !prev);
                    }
                  }}
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-xl transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center shrink-0 min-w-[64px] h-[38px] mb-0.5"
                  title={
                    inputText.trim() !== ""
                      ? "Send Secure Message"
                      : isExpandedEmoji
                      ? "Collapse Emoji Section"
                      : "Expand Emoji Section 1X"
                  }
                >
                  {inputText.trim() !== "" ? (
                    <Send className="w-5 h-5" />
                  ) : showEmojiPicker && activeEmojiMode === "emoji" ? (
                    isExpandedEmoji ? (
                      <ChevronDown className="w-6 h-6 stroke-[3]" />
                    ) : (
                      <ChevronUp className="w-6 h-6 stroke-[3]" />
                    )
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </button>
              </div>
            )}

            {/* 2. Mobile Typing Emoji Section (Appears directly BELOW the Typing Space Bar) */}
            {!isLaptopMode && showEmojiPicker && (
              <div className="w-full border-t border-zinc-900/90 animate-slide-up bg-[#0B0E14]">
                <EmojiSelector
                  initialEditingStrokes={editingStrokes || undefined}
                  onModeChange={(mode) => {
                    setActiveEmojiMode(mode);
                    if (mode === "emoji" && editingStrokes) {
                      setEditingStrokes(null);
                      setEditingDrawingMessageId(null);
                    }
                  }}
                  onCancelEdit={() => {
                    setEditingStrokes(null);
                    setEditingDrawingMessageId(null);
                  }}
                  drawingCanvasRef={drawingCanvasRef}
                  onDrawingCanvasUpdate={handleDrawingCanvasUpdate}
                  isExpanded={activeEmojiMode === "draw" ? isExpandedDraw : isExpandedEmoji}
                  onSelectEmoji={(em, isSticker) => {
                    if (isSticker) {
                      sendMessageLocal(em, true);
                    } else {
                      setInputText((prev) => prev + em);
                    }
                  }}
                  onSendDrawing={(dataUrl, strokes, drawnWidth, drawnHeight, initialStrokeCount) => {
                    sendDrawingLocal(dataUrl, strokes, drawnWidth, drawnHeight, initialStrokeCount);
                  }}
                  onClose={() => {
                    setEditingStrokes(null);
                    setEditingDrawingMessageId(null);
                    setShowEmojiPicker(false);
                  }}
                  onBackspace={() => {
                    setInputText((prev) => {
                      const symbols = Array.from(prev);
                      if (symbols.length > 0) {
                        symbols.pop();
                        return symbols.join("");
                      }
                      return prev;
                    });
                  }}
                />
              </div>
            )}
          </footer>
          </div>

          {/* RIGHT Persistent Emoji / Draw Sidebar (Laptop/Desktop Mode ONLY — matching uploaded mockups) */}
          {isLaptopMode && showDesktopSidebar && (
            <aside
              id="desktop-emoji-sidebar"
              data-trigger-emoji="true"
              className="w-[330px] lg:w-[375px] shrink-0 bg-[#0d141f] border-l border-slate-800/90 flex flex-col overflow-hidden modal-content z-30"
            >
              <EmojiSelector
                layout="sidebar"
                initialEditingStrokes={editingStrokes || undefined}
                onModeChange={(mode) => {
                  setActiveEmojiMode(mode);
                  if (mode === "emoji" && editingStrokes) {
                    setEditingStrokes(null);
                    setEditingDrawingMessageId(null);
                  }
                  setTimeout(() => textareaRef.current?.focus(), 20);
                }}
                onCancelEdit={() => {
                  setEditingStrokes(null);
                  setEditingDrawingMessageId(null);
                }}
                drawingCanvasRef={drawingCanvasRef}
                onDrawingCanvasUpdate={handleDrawingCanvasUpdate}
                onSelectEmoji={(em, isSticker) => {
                  if (isSticker) {
                    sendMessageLocal(em, true);
                  } else {
                    setInputText((prev) => prev + em);
                  }
                  // Keep typing space bar active on Laptop/Desktop
                  setTimeout(() => textareaRef.current?.focus(), 10);
                }}
                onSendDrawing={(dataUrl, strokes, drawnWidth, drawnHeight, initialStrokeCount) => {
                  sendDrawingLocal(dataUrl, strokes, drawnWidth, drawnHeight, initialStrokeCount);
                  setTimeout(() => textareaRef.current?.focus(), 20);
                }}
                onClose={() => {
                  setShowDesktopSidebar(false);
                  setTimeout(() => textareaRef.current?.focus(), 20);
                }}
                onBackspace={() => {
                  setInputText((prev) => {
                    const symbols = Array.from(prev);
                    if (symbols.length > 0) {
                      symbols.pop();
                      return symbols.join("");
                    }
                    return prev;
                  });
                  setTimeout(() => textareaRef.current?.focus(), 10);
                }}
              />

              {/* Compact Drawing Toolbar docked at bottom of Right Sidebar (matches draw.png mockup) */}
              {activeEmojiMode === "draw" && (
                <div
                  id="drawing-toolbar-container"
                  data-trigger-emoji="true"
                  className="px-2.5 py-2 bg-[#0a1019] border-t border-slate-800/90 flex items-center justify-between gap-1.5 relative w-full select-none shrink-0"
                >
                  {/* Pen, Shape, Color */}
                  <div className="flex items-center gap-1.5 relative">
                    {/* Pen */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          drawingCanvasRef.current?.handleUpperCircleTap();
                        }}
                        className={`w-8 h-8 rounded-full bg-zinc-900 border flex items-center justify-center shadow-lg transition-all cursor-pointer active:scale-90 ${
                          !drawingInfo.isShapeMode && drawingInfo.upperTapState > 0
                            ? "border-amber-400 text-amber-300 ring-2 ring-amber-500/40 bg-zinc-800"
                            : !drawingInfo.isShapeMode
                            ? "border-amber-500/60 text-amber-300"
                            : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
                        }`}
                        title={`Pen: ${drawingInfo.selectedPen || "Ball Pen"}`}
                      >
                        <DrawingToolIcon tool={drawingInfo.selectedPen || "ballpen"} color={drawingInfo.selectedColor} className="w-4 h-4" />
                      </button>

                      {drawingInfo.upperTapState === 1 && (
                        <div
                          className="absolute bottom-full left-0 mb-2.5 bg-[#D4D6E6] border border-[#B5B7CC] rounded-2xl p-3 shadow-[0_16px_40px_rgba(0,0,0,0.45)] w-[300px] animate-scale-up z-50 flex flex-col gap-2.5 select-none"
                          onMouseDown={(e) => e.stopPropagation()}
                          onTouchStart={(e) => e.stopPropagation()}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex flex-col gap-1 px-1">
                            <div className="flex items-center justify-between text-[10px] font-semibold text-[#414457]">
                              <span className="tracking-wide uppercase font-bold text-[#2E3142]">
                                {drawingInfo.activeToolDef?.name || "Pen"}
                              </span>
                              <span className="font-mono font-bold bg-[#BFC2D6] text-[#1E202B] px-1.5 py-0.5 rounded text-[9px]">
                                {drawingInfo.activeThickness} px
                              </span>
                            </div>
                            <div className="flex items-center gap-2 py-0.5">
                              <input
                                type="range"
                                min={drawingInfo.activeToolDef?.minThickness || 1}
                                max={drawingInfo.activeToolDef?.maxThickness || 40}
                                value={drawingInfo.activeThickness}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  drawingCanvasRef.current?.setToolThickness(Number(e.target.value));
                                }}
                                className="flex-1 h-2 bg-[#A8AABF] rounded-lg appearance-none cursor-pointer accent-[#4F5268]"
                              />
                              <div className="w-7 h-7 rounded-full bg-[#E5E6F0] border border-[#B9BBCF] flex items-center justify-center shrink-0">
                                <div
                                  className="rounded-full"
                                  style={{
                                    width: `${Math.max(3, Math.min(drawingInfo.activeThickness * 0.9, 20))}px`,
                                    height: `${Math.max(3, Math.min(drawingInfo.activeThickness * 0.9, 20))}px`,
                                    backgroundColor: drawingInfo.selectedTool === "eraser" ? "#FFFFFF" : drawingInfo.selectedColor
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                          <div className="bg-[#C5C7DB] border border-[#B0B3C9] rounded-xl p-2">
                            <div className="flex items-end justify-between gap-1 overflow-x-auto scrollbar-none py-1 px-0.5">
                              {PEN_TOOLS.map((tool) => {
                                const isSelected = drawingInfo.selectedTool === tool.id;
                                return (
                                  <button
                                    key={tool.id}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      drawingCanvasRef.current?.setSelectedTool(tool.id);
                                      drawingCanvasRef.current?.setSelectedPen(tool.id);
                                    }}
                                    className={`flex flex-col items-center justify-end shrink-0 transition-all cursor-pointer p-0.5 rounded-lg ${
                                      isSelected ? "-translate-y-2 scale-105" : "hover:-translate-y-1 opacity-90 hover:opacity-100"
                                    }`}
                                    title={tool.name}
                                  >
                                    <div className="w-6 h-16 flex items-center justify-center">
                                      <StandingPenGraphic tool={tool.id} isSelected={isSelected} color={drawingInfo.selectedColor} className="w-full h-full drop-shadow-md" />
                                    </div>
                                    {isSelected && <div className="w-3.5 h-1 rounded-full bg-amber-400 mt-0.5" />}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Shapes */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          drawingCanvasRef.current?.handleShapeCircleTap();
                        }}
                        className={`w-8 h-8 rounded-full bg-zinc-900 border flex items-center justify-center shadow-lg transition-all cursor-pointer active:scale-90 ${
                          drawingInfo.isShapeMode || drawingInfo.shapeTapState > 0
                            ? "border-amber-400 text-amber-300 ring-2 ring-amber-500/40 bg-zinc-800"
                            : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
                        }`}
                        title={`Shape: ${drawingInfo.selectedShape || "Shapes"}`}
                      >
                        <DrawingToolIcon tool={drawingInfo.selectedShape || "rectangle"} className="w-4 h-4" />
                      </button>

                      {drawingInfo.shapeTapState === 1 && (
                        <div
                          className="absolute bottom-full left-0 mb-2.5 bg-[#181B22]/98 border border-zinc-700/80 rounded-2xl p-3 shadow-2xl w-[260px] animate-scale-up z-50 flex flex-col gap-2.5"
                          onMouseDown={(e) => e.stopPropagation()}
                          onTouchStart={(e) => e.stopPropagation()}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-between text-[10px] font-mono font-bold text-zinc-300 uppercase tracking-wider pb-1 border-b border-zinc-700/60">
                            <span>Shapes</span>
                            <span className="text-amber-400">{drawingInfo.activeThickness}px</span>
                          </div>
                          <div className="grid grid-cols-4 gap-1.5">
                            {SHAPE_TOOLS.map((tool) => {
                              const isSelected = drawingInfo.selectedTool === tool.id;
                              return (
                                <button
                                  key={tool.id}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    drawingCanvasRef.current?.setSelectedTool(tool.id);
                                    drawingCanvasRef.current?.setSelectedShape(tool.id);
                                  }}
                                  className={`p-2 rounded-xl border flex items-center justify-center transition cursor-pointer ${
                                    isSelected
                                      ? "bg-amber-500/20 border-amber-400 text-amber-300"
                                      : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-600"
                                  }`}
                                  title={tool.name}
                                >
                                  <DrawingToolIcon tool={tool.id} className="w-5 h-5" />
                                </button>
                              );
                            })}
                          </div>
                          <input
                            type="range"
                            min="1"
                            max="50"
                            value={drawingInfo.activeThickness}
                            onChange={(e) => {
                              e.stopPropagation();
                              drawingCanvasRef.current?.setShapeThickness(Number(e.target.value));
                            }}
                            className="w-full accent-amber-500 cursor-pointer h-1.5 bg-zinc-700 rounded-lg"
                          />
                        </div>
                      )}
                    </div>

                    {/* Color Picker */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          drawingCanvasRef.current?.toggleColorPicker();
                        }}
                        className="w-8 h-8 rounded-full border-2 border-white/90 shadow-lg transition-all cursor-pointer active:scale-90 flex items-center justify-center"
                        style={{ backgroundColor: drawingInfo.selectedColor }}
                        title="Color Picker"
                      >
                        {drawingInfo.isColorPickerOpen && <Check className="w-3.5 h-3.5 text-black stroke-[3]" />}
                      </button>

                      {drawingInfo.isColorPickerOpen && (
                        <div
                          className="absolute bottom-full left-0 mb-2.5 bg-zinc-950/95 border border-zinc-800 rounded-2xl p-3 shadow-2xl w-[225px] animate-scale-up z-50 flex flex-col gap-2"
                          onMouseDown={(e) => e.stopPropagation()}
                          onTouchStart={(e) => e.stopPropagation()}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-between text-[10px] font-mono font-bold text-zinc-300 uppercase border-b border-zinc-800 pb-1">
                            <span className="flex items-center gap-1">
                              <Palette className="w-3 h-3 text-amber-400" /> Color
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                drawingCanvasRef.current?.setIsColorPickerOpen(false);
                              }}
                              className="text-zinc-500 hover:text-white cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="grid grid-cols-8 gap-1">
                            {PRESET_COLORS.map((c) => (
                              <button
                                key={c}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  drawingCanvasRef.current?.setSelectedColor(c);
                                }}
                                className={`w-5 h-5 rounded-md border transition cursor-pointer ${
                                  drawingInfo.selectedColor.toLowerCase() === c.toLowerCase()
                                    ? "border-white ring-2 ring-amber-400"
                                    : "border-zinc-800"
                                }`}
                                style={{ backgroundColor: c }}
                              />
                            ))}
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="360"
                            value={drawingInfo.hue}
                            onChange={(e) => {
                              e.stopPropagation();
                              drawingCanvasRef.current?.setHue(Number(e.target.value));
                            }}
                            className="w-full h-2.5 rounded-lg appearance-none cursor-pointer"
                            style={{
                              background: "linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)"
                            }}
                          />
                          <div className="flex items-center justify-between bg-zinc-900 p-1 rounded-lg border border-zinc-800">
                            <span className="text-[9px] font-mono text-zinc-400 uppercase">Hex</span>
                            <input
                              type="color"
                              value={drawingInfo.selectedColor.startsWith("#") ? drawingInfo.selectedColor : "#ffcc00"}
                              onChange={(e) => {
                                e.stopPropagation();
                                drawingCanvasRef.current?.setSelectedColor(e.target.value);
                              }}
                              className="w-6 h-5 rounded border-0 bg-transparent cursor-pointer"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Undo, Redo, Clear */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => { e.stopPropagation(); drawingCanvasRef.current?.undo(); }}
                      disabled={!drawingInfo.canUndo}
                      className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 disabled:opacity-30 flex items-center justify-center border border-zinc-800 cursor-pointer"
                      title="Undo"
                    >
                      <Undo className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); drawingCanvasRef.current?.redo(); }}
                      disabled={!drawingInfo.canRedo}
                      className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 disabled:opacity-30 flex items-center justify-center border border-zinc-800 cursor-pointer"
                      title="Redo"
                    >
                      <Redo className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); drawingCanvasRef.current?.clear(); }}
                      disabled={drawingInfo.canClear !== undefined ? !drawingInfo.canClear : !drawingInfo.hasStrokes}
                      className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-red-950/50 hover:text-red-400 text-zinc-400 disabled:opacity-30 flex items-center justify-center border border-zinc-800 cursor-pointer"
                      title="Clear Canvas"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Send Drawing Button */}
                  <button
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (drawingInfo.isEditingExisting) {
                        if (drawingInfo.canSend) drawingCanvasRef.current?.send();
                      } else if (drawingInfo.hasStrokes) {
                        drawingCanvasRef.current?.send();
                      }
                    }}
                    disabled={drawingInfo.isEditingExisting ? !drawingInfo.canSend : !drawingInfo.hasStrokes}
                    className="px-3 h-8 bg-amber-500 hover:bg-amber-400 disabled:opacity-35 disabled:cursor-not-allowed text-black font-bold rounded-lg transition-all shadow flex items-center justify-center cursor-pointer shrink-0"
                    title={drawingInfo.isEditingExisting ? "Send Edited Drawing" : "Send Drawing"}
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              )}
            </aside>
          )}

        </div>
      ) : (
        /* 1. Pure Blank Screen State Dashboard */
        <div className="flex-1 bg-black flex flex-col items-center justify-center relative px-6 animate-fade-in select-none">
          
          {/* Extremely Small minimal logo button top right */}
          <button
            onClick={() => {
              setEntranceError(null);
              setEntranceSuccess(null);
              setShowEntranceModal(true);
            }}
            className="absolute top-4 right-4 bg-zinc-950 border border-zinc-900 hover:border-amber-500/40 p-2.5 rounded-full shadow-2xl transition-all cursor-pointer active:scale-90 flex items-center justify-center group"
            title="Open Room Settings"
          >
            <Cpu className="w-4.5 h-4.5 text-zinc-500 group-hover:text-amber-400 transition-all animate-spin-slow" />
          </button>

          <div className="max-w-xs text-center space-y-4">
            <h2 className="text-xl font-bold tracking-widest text-zinc-400 font-sans uppercase">
              PRIVACY MODE CONSOLE
            </h2>
            <p className="text-xs text-zinc-650 leading-relaxed font-mono">
              Press Something what you see to configure active join/create operations.
            </p>
          </div>

          {/* Centered slide pop-up when logo is tapped */}
          {showEntranceModal && (
            <div className="absolute inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center z-50 p-4">
              <div className="w-full max-w-sm bg-zinc-950 border border-zinc-850 rounded-2xl p-5 shadow-2xl text-white animate-scale-up relative">
                
                <button
                  onClick={() => setShowEntranceModal(false)}
                  className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Mandatory Step 1: Select Device Mode before Join / Create */}
                <div className="mb-4">
                  <label className="text-[10px] font-mono tracking-wider uppercase text-amber-400 font-bold block mb-2 text-left">
                    1. Select Your Device (Required)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        updateDeviceMode("laptop");
                        setEntranceError(null);
                      }}
                      className={`p-2.5 rounded-xl border text-center flex flex-col items-center gap-1 transition-all cursor-pointer ${
                        deviceMode === "laptop"
                          ? "bg-amber-500/20 border-amber-500 text-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.2)]"
                          : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-amber-500/40 hover:text-zinc-200"
                      }`}
                    >
                      <Laptop className="w-5 h-5" />
                      <span className="text-[11px] font-bold">Laptop / Desktop</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        updateDeviceMode("mobile");
                        setEntranceError(null);
                      }}
                      className={`p-2.5 rounded-xl border text-center flex flex-col items-center gap-1 transition-all cursor-pointer ${
                        deviceMode === "mobile"
                          ? "bg-amber-500/20 border-amber-500 text-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.2)]"
                          : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-amber-500/40 hover:text-zinc-200"
                      }`}
                    >
                      <Smartphone className="w-5 h-5" />
                      <span className="text-[11px] font-bold">Mobile</span>
                    </button>
                  </div>
                  {!deviceMode && (
                    <p className="text-[10px] text-amber-400/80 font-mono mt-1.5 text-left">
                      Select Laptop/Desktop or Mobile above to unlock Join / Create.
                    </p>
                  )}
                </div>

                {/* Switcher Navigation Tab */}
                <div className={`grid grid-cols-2 gap-1 bg-zinc-900 p-1 rounded-xl mb-4 text-xs font-semibold border border-zinc-800 ${!deviceMode ? "opacity-50 pointer-events-none" : ""}`}>
                  <button
                    onClick={() => { setActiveTab("join"); setEntranceError(null); }}
                    className={`py-2 rounded-lg text-center transition-all cursor-pointer ${
                      activeTab === "join" ? "bg-amber-500 text-black font-bold" : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    Join Group
                  </button>
                  <button
                    onClick={() => { setActiveTab("create"); setEntranceError(null); }}
                    className={`py-2 rounded-lg text-center transition-all cursor-pointer ${
                      activeTab === "create" ? "bg-amber-500 text-black font-bold" : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    Create Group
                  </button>
                </div>

                <h3 className="text-sm font-bold text-zinc-200 uppercase tracking-wide mb-1 text-left">
                  {activeTab === "create" ? "Group Configuration" : "Join Existing Room"}
                </h3>
                <p className="text-[11px] text-zinc-500 text-left mb-4">
                  {activeTab === "create" 
                    ? "Generate an entirely new ephemeral space using unique 6-digit numeric codes." 
                    : "Connect instant secure line channels bypassing general servers."}
                </p>

                {entranceError && (
                  <div className="mb-3 bg-red-500/10 border border-red-500/30 text-red-400 text-[11px] py-2 px-3 rounded-xl flex items-center gap-1.5 animate-pulse text-left">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>{entranceError}</span>
                  </div>
                )}

                {entranceSuccess && (
                  <div className="mb-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] py-2 px-3 rounded-xl flex items-center gap-1.5 text-left">
                    <CheckCircle className="w-4 h-4" />
                    <span>{entranceSuccess}</span>
                  </div>
                )}

                <form onSubmit={activeTab === "create" ? handleCreateGroup : handleJoinGroup} className="space-y-3 text-left">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono tracking-wider uppercase text-zinc-400">6 Digit Group ID</label>
                    <input
                      type="text"
                      maxLength={6}
                      value={sessionGroupId}
                      onChange={(e) => setSessionGroupId(e.target.value.replace(/\D/g, ""))}
                      placeholder="e.g. 556093 (Numbers only)"
                      className="w-full px-3 py-2 bg-zinc-900 border border-zinc-805 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono tracking-wider uppercase text-zinc-400">6 Digit/Char Password & Lock</label>
                    <input
                      type="password"
                      value={sessionPassword}
                      onChange={(e) => setSessionPassword(e.target.value)}
                      placeholder="Unlock credentials (alphanumeric)"
                      className="w-full px-3 py-2 bg-zinc-900 border border-zinc-805 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={!deviceMode}
                    className={`w-full py-2.5 font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-md duration-100 mt-2 ${
                      deviceMode
                        ? "bg-amber-500 hover:bg-amber-400 text-black active:scale-95 cursor-pointer"
                        : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                    }`}
                  >
                    {activeTab === "create" ? "Establish Network" : "Establish Link Connection"}
                  </button>
                </form>

              </div>
            </div>
          )}

        </div>
      )}

      {/* 3. Settings centered modal (Mobile Mode ONLY — Laptop Mode uses Left Sidebar!) */}
      {!isLaptopMode && showSettingsModal && groupState && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-zinc-950 border border-zinc-900 rounded-2xl p-5 shadow-2xl relative text-left modal-content">
            <button
              onClick={() => setShowSettingsModal(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white hover:bg-zinc-900 p-1.5 rounded-lg transition-all cursor-pointer"
            >
              <X className="w-4.5 h-4.5" />
            </button>

            {/* Slider Switcher Menu Tabs */}
            <div className="grid grid-cols-4 gap-1 bg-zinc-900 p-1 rounded-xl mb-4 text-[10px] font-semibold border border-zinc-850 mt-5">
              <button
                onClick={() => setSettingsTab("wifi")}
                className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${
                  settingsTab === "wifi" ? "bg-amber-500 text-black font-bold" : "text-zinc-400 hover:text-zinc-200"
                }`}
                title="Wi-Fi Router Sharing settings"
              >
                📡 Wi-Fi
              </button>
              <button
                onClick={() => setSettingsTab("lock")}
                className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${
                  settingsTab === "lock" ? "bg-amber-500 text-black font-bold" : "text-zinc-400 hover:text-zinc-200"
                }`}
                title="Lock or Unlock Group Room"
              >
                🔒 Lock
              </button>
              <button
                onClick={() => setSettingsTab("dp")}
                className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${
                  settingsTab === "dp" ? "bg-amber-500 text-black font-bold" : "text-zinc-400 hover:text-zinc-200"
                }`}
                title="Manage Display Picture (DP)"
              >
                🖼️ DP
              </button>
              <button
                onClick={() => setSettingsTab("device")}
                className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${
                  settingsTab === "device" ? "bg-amber-500 text-black font-bold" : "text-zinc-400 hover:text-zinc-200"
                }`}
                title="Switch Device Mode"
              >
                💻 Mode
              </button>
            </div>

            {renderSettingsPanelBody(settingsTab)}
          </div>
        </div>
      )}

      {/* 4. Who's in the Group Directory List Modal Screen */}
      {showWhoModal && groupState && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-zinc-950 border border-zinc-900 rounded-2xl p-5 shadow-2xl relative text-left modal-content">
            <button
              onClick={() => setShowWhoModal(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white hover:bg-zinc-900 p-1.5 rounded-lg transition-all cursor-pointer"
            >
              <X className="w-4.5 h-4.5" />
            </button>

            <h3 className="text-xs font-bold text-zinc-100 uppercase tracking-widest mb-1 flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-500" /> Group Info & Directory ({listMembersArray.length})
            </h3>
            <p className="text-[10px] text-zinc-500 mb-4 font-mono">
              Inspect any node row below to view device details, custom nicknames, and online/offline tracking.
            </p>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {listMembersArray.map((m) => {
                const isCreatorNode = m.id === groupState.creatorId;
                const isOnline = isMemberOnline(m.id);
                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between p-2.5 bg-zinc-900/60 rounded-xl border border-zinc-850 hover:bg-zinc-900 transition-all cursor-pointer"
                    onClick={() => {
                      setInspectMemberId(m.id);
                      setInspectEditNickname(customNames[m.id] || "");
                    }}
                  >
                    <div className="flex items-center gap-2 text-left truncate">
                      <RenderUserAvatar 
                        avatarUrl={m.avatarUrl} 
                        name={customNames[m.id] || m.name} 
                        sizeClassName="w-7 h-7" 
                      />
                      <div className="truncate">
                        <p className="text-xs font-semibold text-zinc-200 truncate flex items-center gap-1.5">
                          <span>{getRenderedLabel(m.id, m.name)}</span>
                          {isOnline ? (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0 shadow-[0_0_6px_#10b981]" title="Online / In Chat" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-pulse shrink-0 opacity-70 shadow-[0_0_2px_#a1a1aa]" title="Offline" />
                          )}
                        </p>
                        <div className="flex items-center gap-1.5 text-[9px] font-mono text-zinc-500">
                          <span>ID: {m.id}</span>
                          {!isOnline && m.lastActive && (
                            <>
                              <span className="text-zinc-700 font-bold">•</span>
                              <span className="text-zinc-400 text-[8.5px]" title={new Date(m.lastActive).toLocaleString()}>
                                last seen {formatLastSeen(m.lastActive)}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Role Tags & Kicking Tools */}
                    <div className="flex items-center gap-1.5">
                      {isCreatorNode ? (
                        <span className="bg-amber-500/10 text-amber-400 font-mono text-[8px] py-0.5 px-1.5 rounded border border-amber-500/20">
                          Creator
                        </span>
                      ) : m.isAdmin ? (
                        <span className="bg-emerald-500/10 text-emerald-400 font-mono text-[8px] py-0.5 px-1.5 rounded border border-emerald-500/20">
                          Admin
                        </span>
                      ) : null}

                      {/* Creator or Admin options to set admins and remove members */}
                      {isCurrentlyAdmin && m.id !== userId && !isCreatorNode && (
                        <div className="flex items-center gap-1">
                          {/* Only Group Creator can promote / demote administrators */}
                          {isCreatorOfGroup && (
                            <button
                              onClick={(e) => { e.stopPropagation(); handlePromoteAdmin(m.id, m.isAdmin); }}
                              className={`p-1 rounded text-[9px] font-bold ${m.isAdmin ? "hover:bg-red-900/10 text-red-400" : "hover:bg-emerald-950/10 text-emerald-400"} cursor-pointer`}
                              title={m.isAdmin ? "Revoke Admin Status" : "Promote to Admin"}
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                            </button>
                          )}
                          
                          {/* Admins can kick standard members, Creator can kick anyone (including admins) */}
                          {(!m.isAdmin || isCreatorOfGroup) && (
                            <button
                              onClick={(e) => { e.stopPropagation(); handleKickMember(m.id); }}
                              className="p-1 hover:bg-red-900/20 text-red-500 rounded cursor-pointer"
                              title="Remove Member"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 4.5. Message Read Receipts Modal Screen */}
      {seenByMessageId && groupState && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-zinc-950 border border-zinc-900 rounded-2xl p-5 shadow-2xl relative text-left animate-in fade-in zoom-in-95 duration-150 modal-content">
            <button
              onClick={() => {
                setSeenByMessageId(null);
                setReadReceiptsActiveTab("all");
              }}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white hover:bg-zinc-900 p-1.5 rounded-lg transition-all cursor-pointer"
            >
              <X className="w-4.5 h-4.5" />
            </button>
            
            <h3 className="text-xs font-bold text-zinc-100 uppercase tracking-widest mb-1 flex items-center gap-2">
              <Eye className="w-4 h-4 text-amber-500 animate-pulse" /> Message Status
            </h3>
            <p className="text-[10px] text-zinc-500 mb-4 font-mono">
              Track delivery and read receipts for this message.
            </p>

            {/* Message Snippet Box */}
            {(() => {
              const msg = groupState.messages.find(m => m.id === seenByMessageId);
              if (!msg) return null;
              return (
                <div className="mb-4 p-3 bg-zinc-900/40 rounded-xl border border-zinc-900 flex flex-col gap-1">
                  <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">Sent:</span>
                  <div className="text-xs text-zinc-300 font-mono line-clamp-2 italic break-all">
                    "{msg.text}"
                  </div>
                  <span className="text-[8px] text-zinc-650 font-mono mt-1">
                    {new Date(msg.timestamp).toLocaleString()}
                  </span>
                </div>
              );
            })()}

            {/* Receipts Status Tabs Selector */}
            {(() => {
              const msg = groupState.messages.find(m => m.id === seenByMessageId);
              if (!msg) return null;
              
              // Recipients are all group members except the sender of this message
              const recs = Object.values(groupState.members)
                .filter((m: any) => m.id !== msg.senderId)
                .map((m: any) => ({
                  ...m,
                  hasSeen: msg.seenBy ? msg.seenBy.includes(m.id) : false,
                }));
                
              const seenCount = recs.filter(r => r.hasSeen).length;
              const sentCount = recs.filter(r => !r.hasSeen).length;

              return (
                <>
                  <div className="grid grid-cols-3 gap-1 bg-zinc-900/80 p-1 rounded-xl mb-3 text-[10px] font-semibold border border-zinc-850/60">
                    <button
                      onClick={() => setReadReceiptsActiveTab("all")}
                      className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${
                        readReceiptsActiveTab === "all" ? "bg-amber-500 text-black font-bold" : "text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      All ({recs.length})
                    </button>
                    <button
                      onClick={() => setReadReceiptsActiveTab("seen")}
                      className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${
                        readReceiptsActiveTab === "seen" ? "bg-amber-500 text-black font-bold" : "text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      Seen ({seenCount})
                    </button>
                    <button
                      onClick={() => setReadReceiptsActiveTab("sent")}
                      className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${
                        readReceiptsActiveTab === "sent" ? "bg-amber-500 text-black font-bold" : "text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      Sent ({sentCount})
                    </button>
                  </div>

                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {(() => {
                      const list = recs.filter(r => {
                        if (readReceiptsActiveTab === "seen") return r.hasSeen;
                        if (readReceiptsActiveTab === "sent") return !r.hasSeen;
                        return true;
                      });

                      if (list.length === 0) {
                        return (
                          <div className="text-center py-6 text-zinc-500 text-xs font-mono">
                            {readReceiptsActiveTab === "seen" && "No one has seen this message yet."}
                            {readReceiptsActiveTab === "sent" && "Everyone in the group has seen this message!"}
                            {readReceiptsActiveTab === "all" && "No other participants in this group."}
                          </div>
                        );
                      }

                      return list.map((m) => {
                        const isOnline = isMemberOnline(m.id);
                        return (
                          <div
                            key={m.id}
                            className="flex items-center justify-between p-2.5 bg-zinc-900/60 rounded-xl border border-zinc-850 hover:bg-zinc-900 transition-all cursor-pointer"
                            onClick={() => {
                              setSeenByMessageId(null);
                              setInspectMemberId(m.id);
                              setInspectEditNickname(customNames[m.id] || "");
                            }}
                          >
                            <div className="flex items-center gap-2 text-left truncate">
                              <div className={`w-7 h-7 rounded text-xs font-mono font-bold flex items-center justify-center border ${
                                m.hasSeen 
                                  ? "bg-amber-500/10 text-amber-500 border-amber-500/10" 
                                  : "bg-zinc-800/20 text-zinc-500 border-zinc-805"
                              }`}>
                                {m.hasSeen ? <Eye className="w-3.5 h-3.5" /> : <span className="font-sans text-xs">✓</span>}
                              </div>
                              <div className="truncate">
                                <p className="text-xs font-semibold text-zinc-200 truncate flex items-center gap-1.5">
                                  <span>{getRenderedLabel(m.id, m.name)}</span>
                                  {isOnline ? (
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0 shadow-[0_0_6px_#10b981]" title="Online / In Chat" />
                                  ) : (
                                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-pulse shrink-0 opacity-70 shadow-[0_0_2px_#a1a1aa]" title="Offline" />
                                  )}
                                </p>
                                <div className="flex items-center gap-1.5 text-[9px] font-mono text-zinc-500">
                                  <span>ID: {m.id}</span>
                                  {!isOnline && m.lastActive && (
                                    <>
                                      <span className="text-zinc-700 font-bold">•</span>
                                      <span className="text-zinc-400 text-[8.5px]">
                                        last seen {formatLastSeen(m.lastActive)}
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                            
                            {m.hasSeen ? (
                              <div className="flex items-center gap-1 text-[8.5px] text-amber-500 font-mono font-bold uppercase tracking-wide">
                                <span className="text-emerald-500 text-xs">✓✓</span> Seen
                              </div>
                            ) : (
                              <div className="flex items-center gap-1 text-[8.5px] text-zinc-500 font-mono uppercase tracking-wide">
                                <span className="text-zinc-500 text-[9px]">•</span> Sent
                              </div>
                            )}
                          </div>
                        );
                      });
                    })()}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* 5. Client Nickname Configuration Slide dialog */}
      {renamingMemberId && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-zinc-950 border border-zinc-900 rounded-2xl p-5 shadow-2xl text-left">
            <h3 className="text-sm font-bold text-zinc-100 uppercase tracking-widest mb-1 flex items-center gap-1.5">
              <Edit3 className="w-4 h-4 text-amber-500" /> Set Private display Nickname
            </h3>
            <p className="text-[11px] text-zinc-400 leading-relaxed font-mono mb-4">
              Configure a local nickname mapping for this node participant. These changes remain completely encrypted on your local devices only.
            </p>

            <form onSubmit={handleSetNickname} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono tracking-wider uppercase text-zinc-400">Private Nickname</label>
                <input
                  type="text"
                  placeholder="Type display alias..."
                  value={tempNickname}
                  onChange={(e) => setTempNickname(e.target.value)}
                  className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                  required
                />
              </div>

              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setRenamingMemberId(null)}
                  className="px-3 py-1.5 hover:bg-zinc-900 rounded-lg text-xs text-zinc-400 hover:text-white transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-black hover:scale-102 text-xs font-bold uppercase rounded-lg transition-all cursor-pointer shadow-md"
                >
                  Confirm Nickname
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Real-time Calling Screen Overlay Trigger */}
      {activeCallLocal && groupState && (
        <CallScreen
          currentCall={activeCallLocal}
          members={groupState.members}
          userId={userId}
          groupSessionId={groupSessionId}
          onCloseCall={() => {
            setActiveCallLocal(null);
            setOutgoingCallDetails(null);
          }}
        />
      )}

      {/* 7. Incoming call request alert banner (Answer/Reject) */}
      {incomingCallRequest && !activeCallLocal && groupState && (
        <div className="fixed bottom-4 left-4 right-4 z-50 max-w-sm mx-auto bg-zinc-950 border border-amber-500/40 p-4 rounded-2xl shadow-2xl text-white transform scale-102 animate-slide-up text-left">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center text-black font-mono font-bold shrink-0 animate-ping shadow-lg shadow-amber-500/10">
              <Phone className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-bold text-zinc-100 uppercase tracking-widest">
                Incoming Private Call
              </h4>
              <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                From: {getRenderedLabel(incomingCallRequest.callerId, incomingCallRequest.callerName)}
              </p>
              <div className="flex items-center gap-1.5 mt-2">
                <button
                  onClick={answerCallAction}
                  className="flex-1 py-1.5 px-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-[10px] uppercase rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer shadow-md"
                >
                  <UserCheck className="w-3.5 h-3.5" /> answer the call
                </button>
                <button
                  onClick={rejectCallAction}
                  className="flex-1 py-1.5 px-2 bg-red-600 hover:bg-red-500 text-white font-bold text-[10px] uppercase rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer shadow-md"
                >
                  <X className="w-3.5 h-3.5" /> reject the call
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 8. Outgoing calling statistics slide (Caller popup slide after 62 seconds) */}
      {showCallSummaryModal && endedCallSummary && groupState && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-zinc-950 border border-zinc-900 rounded-2xl p-5 shadow-2xl relative text-left">
            <button
              onClick={() => { setShowCallSummaryModal(false); setEndedCallSummary(null); }}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white hover:bg-zinc-900 p-1 rounded transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-xs font-bold text-zinc-100 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
              <Info className="w-4.5 h-4.5 text-amber-500 animate-pulse" /> Outgoing Call Summary Report
            </h3>
            <p className="text-[10px] text-zinc-500 leading-relaxed font-mono mb-4">
              Real-time audit log of local caller lines. Wiping secure call frames completely from memory.
            </p>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {Object.entries(endedCallSummary.answers).map(([mId, status]) => {
                const member = groupState.members[mId];
                if (!member) return null;
                const isApprovedAnswer = status === "answered";
                const isRejectedAnswer = status === "rejected";

                return (
                  <div key={mId} className="flex items-center justify-between p-2.5 bg-zinc-900/50 rounded-xl border border-zinc-850">
                    <div className="truncate text-left pr-2">
                      <p className="text-xs font-bold text-zinc-200 truncate">
                        {getRenderedLabel(mId, member.name)}
                      </p>
                    </div>
                    
                    <div className="shrink-0">
                      {isApprovedAnswer ? (
                        <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-400 text-[9px] font-mono px-2 py-0.5 rounded border border-emerald-500/30">
                          <CheckCircle className="w-3 h-3 text-emerald-400" /> Accepted
                        </span>
                      ) : isRejectedAnswer ? (
                        <span className="inline-flex items-center gap-1 bg-red-500/10 text-red-400 text-[9px] font-mono px-2 py-0.5 rounded border border-red-500/20">
                          <XCircle className="w-3 h-3 text-red-500" /> Rejected
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-amber-500/10 text-amber-500 text-[9px] font-mono px-2 py-0.5 rounded border border-amber-500/20">
                          <ShieldAlert className="w-3 h-3 text-amber-500" /> Overrun Timed-out
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => { setShowCallSummaryModal(false); setEndedCallSummary(null); }}
              className="w-full mt-4 py-2 bg-zinc-900 hover:bg-zinc-850 text-white text-xs font-bold rounded-lg border border-zinc-800 transition-all cursor-pointer uppercase tracking-wider text-center"
            >
              Acknowledge & Close
            </button>
          </div>
        </div>
      )}

      {/* 9. Dynamic Node Device Inspector Modal Overlay */}
      {inspectMemberId && groupState && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-zinc-950 border border-zinc-900 rounded-2xl p-5 shadow-2xl relative text-left modal-content">
            <button
              onClick={() => {
                setInspectMemberId(null);
                setInspectEditNickname("");
              }}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white hover:bg-zinc-900 p-1.5 rounded-lg transition-all cursor-pointer"
            >
              <X className="w-4.5 h-4.5" />
            </button>

            {(() => {
              const m = groupState.members[inspectMemberId];
              if (!m) {
                return (
                  <div className="py-4 text-center">
                    <p className="text-xs text-zinc-500 font-mono">Node tracing records got purged or member exited.</p>
                  </div>
                );
              }

              const isMe = m.id === userId;
              const hasCustomName = !!customNames[m.id];
              const deviceTypeLower = (m.deviceType || "mobile").toLowerCase();

              const renderIcon = () => {
                switch (deviceTypeLower) {
                  case "laptop":
                    return <Laptop className="w-5 h-5 text-amber-500" />;
                  case "computer":
                    return <Monitor className="w-5 h-5 text-amber-500" />;
                  case "tablet":
                  case "tab":
                    return <Tablet className="w-5 h-5 text-amber-500" />;
                  case "mobile":
                  default:
                    return <Smartphone className="w-5 h-5 text-amber-500" />;
                }
              };

              return (
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shadow-md shrink-0 font-sans">
                      {renderIcon()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[9px] font-mono tracking-widest text-amber-500 uppercase font-semibold">
                        {isMe ? "My Current Terminal Connection" : "Peer Network Device Profile"}
                      </span>
                      <h3 className="text-sm font-bold text-zinc-155 truncate">
                        {m.name}
                      </h3>
                      {hasCustomName && (
                        <p className="text-[11px] text-zinc-400 font-mono mt-0.5">
                          Display Alias: <span className="text-amber-400">{customNames[m.id]}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Device Spec Matrix */}
                  <div className="bg-zinc-900/40 rounded-xl border border-zinc-900 p-4 space-y-3 font-mono">
                    <div className="grid grid-cols-3 gap-1 text-[10px]">
                      <span className="text-zinc-500">MEMBER ID:</span>
                      <span className="col-span-2 text-zinc-100 select-all font-semibold overflow-x-auto whitespace-nowrap scrollbar-none">
                        {m.id}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1 text-[10px]">
                      <span className="text-zinc-500">IP ADDRESS:</span>
                      <span className="col-span-2 text-zinc-100 font-semibold select-all">
                        {m.ipAddress || "192.168.1.55"}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1 text-[10px]">
                      <span className="text-zinc-500">DEVICE TYPE:</span>
                      <span className="col-span-2 text-zinc-350 capitalize font-semibold">
                        {m.deviceType || "mobile"}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1 text-[10px]">
                      <span className="text-zinc-500">DEVICE NAME:</span>
                      <span className="col-span-2 text-zinc-100 font-semibold truncate">
                        {m.deviceName || "Peer Mobile Client"}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1 text-[10px]">
                      <span className="text-zinc-500">HARDWARE MODEL:</span>
                      <span className="col-span-2 text-zinc-400 truncate animate-pulse">
                        {m.deviceModel || "Standard Client Node v1"}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1 text-[10px] border-t border-zinc-900/40 pt-2 mt-2">
                      <span className="text-zinc-500">PRESENCE:</span >
                      <span className="col-span-2 flex flex-col gap-1 font-bold">
                        {isMemberOnline(m.id) ? (
                          <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_6px_#10b981]" />
                            <span className="text-emerald-400">ONLINE</span>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-pulse opacity-70 shadow-[0_0_2px_#a1a1aa]" />
                              <span className="text-zinc-500">OFFLINE</span>
                            </div>
                            {m.lastActive && (
                              <span className="text-[8.5px] font-normal text-zinc-400" title={new Date(m.lastActive).toLocaleString()}>
                                last seen {formatLastSeen(m.lastActive)}
                              </span>
                            )}
                          </div>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Config private alias mapping */}
                  {!isMe && (
                    <div className="pt-3.5 border-t border-zinc-900/80">
                      <div className="space-y-2">
                        <label className="text-[10px] font-mono tracking-wider uppercase text-zinc-400 flex items-center gap-1.5">
                          <Edit3 className="w-3.5 h-3.5 text-amber-500" /> Set Private Display Alias
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Type nickname/alias..."
                            value={inspectEditNickname}
                            onChange={(e) => setInspectEditNickname(e.target.value)}
                            className="flex-1 px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const updated = {
                                ...customNames,
                                [m.id]: inspectEditNickname.trim(),
                              };
                              if (!inspectEditNickname.trim()) {
                                delete updated[m.id];
                              }
                              setCustomNames(updated);
                              localStorage.setItem("pg_custom_nicknames", JSON.stringify(updated));
                              window.dispatchEvent(new CustomEvent("pg-nicknames-updated"));
                              setInspectEditNickname("");
                            }}
                            className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold rounded-lg transition-all cursor-pointer"
                          >
                            Set
                          </button>
                        </div>
                        <p className="text-[9px] text-zinc-500 font-mono leading-tight">
                          Private display alias is only visible on your local platform. Leave blank and click Set to roll back.
                        </p>
                      </div>
                    </div>
                  )}



                  {/* Creator / Admin Quick Controls */}
                  {isCurrentlyAdmin && !isMe && m.id !== groupState.creatorId && (() => {
                    const canPromote = isCreatorOfGroup;
                    const canKick = !m.isAdmin || isCreatorOfGroup;

                    if (!canPromote && !canKick) return null;

                    return (
                      <div className="pt-3.5 border-t border-zinc-900/80 space-y-2">
                        <label className="text-[10px] font-mono tracking-wider uppercase text-zinc-400 flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5 text-amber-500 animate-pulse" /> Administrative Actions
                        </label>
                        <div className="flex gap-2">
                          {canPromote && (
                            <button
                              type="button"
                              onClick={() => {
                                handlePromoteAdmin(m.id, m.isAdmin);
                              }}
                              className={`flex-1 py-1.5 px-3 rounded-lg text-[10px] uppercase tracking-wider font-bold border transition-all cursor-pointer flex items-center justify-center gap-1 ${
                                m.isAdmin 
                                  ? "bg-red-950/20 border-red-900/40 text-red-400 hover:bg-red-950/40" 
                                  : "bg-emerald-950/20 border-emerald-900/30 text-emerald-400 hover:bg-emerald-950/40"
                              }`}
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                              {m.isAdmin ? "Remove Admin" : "Make Admin"}
                            </button>
                          )}
                          
                          {canKick && (
                            <button
                              type="button"
                              onClick={() => {
                                handleKickMember(m.id);
                                setInspectMemberId(null);
                                setInspectEditNickname("");
                              }}
                              className="flex-1 py-1.5 px-3 bg-red-650 hover:bg-red-500 text-white text-[10px] uppercase tracking-wider font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1 border border-red-700/40 shadow"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              Remove Member
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              );
            })()}
          </div>
        </div>
      )}



      {/* 9. MESSAGE ACTION Slide Panel at the bottom of the screen */}
      <AnimatePresence>
        {contextMessage && (
          <>
            {/* Backdrop click interceptor */}
            <div 
              className="fixed inset-0 z-[1000] bg-black/45 backdrop-blur-[1.5px] cursor-default" 
              onClick={() => {
                if (Date.now() - modalOpenedTimeRef.current < 350) return;
                setContextMessage(null);
              }} 
            />

            {/* Compact select menu positioned in the center of the screen */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: "-45%", x: "-50%" }}
              animate={{ opacity: 1, scale: 1, y: "-50%", x: "-50%" }}
              exit={{ opacity: 0, scale: 0.95, y: "-45%", x: "-50%" }}
              transition={{ type: "spring", damping: 25, stiffness: 260 }}
              className={`fixed top-1/2 left-1/2 z-[1001] bg-zinc-950/98 border border-zinc-800 rounded-2xl px-5 py-4 shadow-2xl w-[90%] transition-all duration-300 modal-content text-left text-zinc-100 font-sans ${
                showAllReactEmojis ? "max-w-[360px]" : "max-w-[320px]"
              }`}
            >
              <div className="flex items-center justify-between mb-3 pb-1 border-b border-zinc-900">
                <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest">
                  {contextMessage.isDrawing ? "Draw Action" : "Message Action"}
                </span>
                <button 
                  onClick={() => setContextMessage(null)}
                  className="text-zinc-500 hover:text-white hover:bg-zinc-900 px-2.5 py-1 rounded-md text-[10px] font-medium transition-all cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              {/* Fast Emojis Row for Quick React (Disabled for Drawings) */}
              {!contextMessage.isDrawing ? (
                <>
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[8.5px] font-mono font-bold text-zinc-500 uppercase block tracking-wider">
                        Quick React
                      </span>
                      <button
                        onClick={() => setShowAllReactEmojis(!showAllReactEmojis)}
                        className={`text-[9.5px] font-semibold flex items-center gap-1.5 px-2 py-0.5 rounded-lg border transition-all cursor-pointer ${
                          showAllReactEmojis
                            ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                            : "bg-zinc-900 border-zinc-800 hover:text-white text-zinc-400"
                        }`}
                      >
                        <Smile className="w-3.5 h-3.5" />
                        <span>{showAllReactEmojis ? "Collapse" : "All Emojis"}</span>
                      </button>
                    </div>

                    {/* Top 12 emojis from 'recent' of typing emojis */}
                    <div className="grid grid-cols-6 gap-1.5 select-none">
                      {(() => {
                        let recentList: string[] = [];
                        try {
                          const recentsSaved = localStorage.getItem("persistent_recent_emojis_v2");
                          if (recentsSaved) {
                            const parsed = JSON.parse(recentsSaved);
                            if (Array.isArray(parsed)) recentList = parsed.filter(Boolean);
                          }
                        } catch (e) {}
                        const defaults = ["👍", "❤️", "😂", "😮", "😢", "🙏", "🎉", "🔥", "🚀", "✨", "👀", "🌟"];
                        const top12 = Array.from(new Set([...recentList, ...defaults]))
                          .filter((e) => e !== "🍳" && e !== "🍜")
                          .slice(0, 12);

                        const recordUsage = (emoji: string) => {
                          if (emoji === "🍳" || emoji === "🍜") return;
                          try {
                            const saved = localStorage.getItem("recent_emojis_usage_v3");
                            let usageObj: Record<string, number> = {};
                            if (saved) {
                              try { usageObj = JSON.parse(saved); } catch (e) {}
                            }
                            usageObj[emoji] = (usageObj[emoji] || 0) + 1;
                            localStorage.setItem("recent_emojis_usage_v3", JSON.stringify(usageObj));

                            const recentsSaved = localStorage.getItem("persistent_recent_emojis_v2");
                            let pool: string[] = ["😀", "🔥", "👍", "❤️", "✨", "🎉", "👀", "😂", "🚀", "🌟"];
                            if (recentsSaved) {
                              try {
                                const parsed = JSON.parse(recentsSaved);
                                if (Array.isArray(parsed) && parsed.length > 0) pool = parsed;
                              } catch (e) {}
                            }
                            if (!pool.includes(emoji)) pool.push(emoji);
                            const sorted = Array.from(new Set(pool))
                              .filter((e) => e !== "🍳" && e !== "🍜")
                              .sort((a, b) => {
                                const countA = usageObj[a] || 0;
                                const countB = usageObj[b] || 0;
                                if (countA !== countB) return countB - countA;
                                return pool.indexOf(a) - pool.indexOf(b);
                              });
                            localStorage.setItem("persistent_recent_emojis_v2", JSON.stringify(sorted.slice(0, 70)));
                            window.dispatchEvent(new CustomEvent("sync-recent-emojis"));
                          } catch (err) {}
                        };

                        return top12.map((emo) => {
                          const reactionsList = contextMessage.reactions?.[emo] || [];
                          const list = reactionsList as string[];
                          const isMyReact = list.includes(userId);
                          return (
                            <button
                              key={emo}
                              onClick={(e) => {
                                e.stopPropagation();
                                reactMessageLocal(contextMessage.id, emo);
                                recordUsage(emo);
                                setContextMessage(null);
                              }}
                              className={`text-lg p-1.5 rounded-xl transition-all hover:scale-125 active:scale-95 cursor-pointer flex items-center justify-center ${
                                isMyReact 
                                  ? "bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30" 
                                  : "bg-zinc-900/60 border border-zinc-900/30 hover:bg-zinc-850 text-zinc-350"
                              }`}
                            >
                              {emo}
                            </button>
                          );
                        });
                      })()}
                    </div>
                  </div>

                  {/* All Emojis selector & category row */}
                  <AnimatePresence>
                    {showAllReactEmojis && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden border-t border-zinc-900 pt-3 mt-1.5 mb-4"
                      >
                        {/* Category Selector Logo Row */}
                        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none pb-2 mb-2 justify-between">
                          {[
                            { id: "recent", label: "Recent", logo: "🕒" },
                            { id: "emoji_people", label: "Emoji & People", logo: "😊" },
                            { id: "animals", label: "Animals", logo: "🐱" },
                            { id: "nature", label: "Nature", logo: "🌵" },
                            { id: "food_drink", label: "Food & Drink", logo: "🍎" },
                            { id: "activity", label: "Activity", logo: "⚽" },
                            { id: "travel_place", label: "Travel & Place", logo: "🚗" },
                            { id: "object", label: "Object", logo: "💡" },
                            { id: "symbol", label: "Symbol", logo: "🔣" },
                            { id: "flag", label: "Flag", logo: "🏳️" }
                          ].map((cat) => (
                            <button
                              key={cat.id}
                              onClick={() => {
                                const el = document.getElementById(`msg-sec-${cat.id}`);
                                if (el) {
                                  el.scrollIntoView({ behavior: "smooth", block: "start" });
                                }
                              }}
                              className="w-7 h-7 rounded-full bg-zinc-900 hover:bg-zinc-800 hover:text-white border border-zinc-800 text-zinc-300 text-xs flex items-center justify-center shrink-0 transition-all cursor-pointer hover:scale-110 active:scale-95"
                              title={cat.label}
                            >
                              {cat.logo}
                            </button>
                          ))}
                        </div>

                        {/* Continuous Vertical Scroll Container Across ALL Emoji Sections */}
                        <div className="max-h-[220px] overflow-y-auto pr-1 space-y-3.5 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
                          {[
                            { id: "recent", label: "Recent", logo: "🕒" },
                            { id: "emoji_people", label: "Emoji & People", logo: "😊" },
                            { id: "animals", label: "Animals", logo: "🐱" },
                            { id: "nature", label: "Nature", logo: "🌵" },
                            { id: "food_drink", label: "Food & Drink", logo: "🍎" },
                            { id: "activity", label: "Activity", logo: "⚽" },
                            { id: "travel_place", label: "Travel & Place", logo: "🚗" },
                            { id: "object", label: "Object", logo: "💡" },
                            { id: "symbol", label: "Symbol", logo: "🔣" },
                            { id: "flag", label: "Flag", logo: "🏳️" }
                          ].map((cat) => {
                            let catEmojis: string[] = [];
                            if (cat.id === "recent") {
                              try {
                                const recentsSaved = localStorage.getItem("persistent_recent_emojis_v2");
                                if (recentsSaved) {
                                  const parsed = JSON.parse(recentsSaved);
                                  if (Array.isArray(parsed)) catEmojis = parsed.filter(Boolean);
                                }
                              } catch (e) {}
                              if (catEmojis.length === 0) {
                                catEmojis = ["👍", "❤️", "😂", "😮", "😢", "🙏", "🎉", "🔥", "🚀", "✨", "👀", "🌟"];
                              }
                            } else {
                              catEmojis = Array.from(new Set(EMOJI_CATEGORIES[cat.id as keyof typeof EMOJI_CATEGORIES] || []));
                            }
                            catEmojis = catEmojis.filter((e) => e !== "🍳" && e !== "🍜");

                            if (catEmojis.length === 0) return null;

                            return (
                              <div key={cat.id} id={`msg-sec-${cat.id}`} className="scroll-mt-1">
                                <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider mb-1.5 sticky top-0 bg-zinc-950/95 backdrop-blur-sm py-1 z-10 border-b border-zinc-900">
                                  <span className="text-xs">{cat.logo}</span>
                                  <span>{cat.label}</span>
                                </div>

                                <div className="grid grid-cols-7 gap-1">
                                  {catEmojis.map((emo, index) => {
                                    const reactionsList = contextMessage.reactions?.[emo] || [];
                                    const list = reactionsList as string[];
                                    const isMyReact = list.includes(userId);
                                    return (
                                      <button
                                        key={`${cat.id}-${emo}-${index}`}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          reactMessageLocal(contextMessage.id, emo);
                                          if (emo !== "🍳" && emo !== "🍜") {
                                            try {
                                              const saved = localStorage.getItem("recent_emojis_usage_v3");
                                              let usageObj: Record<string, number> = {};
                                              if (saved) {
                                                try { usageObj = JSON.parse(saved); } catch (e) {}
                                              }
                                              usageObj[emo] = (usageObj[emo] || 0) + 1;
                                              localStorage.setItem("recent_emojis_usage_v3", JSON.stringify(usageObj));

                                              const recentsSaved = localStorage.getItem("persistent_recent_emojis_v2");
                                              let pool: string[] = ["😀", "🔥", "👍", "❤️", "✨", "🎉", "👀", "😂", "🚀", "🌟"];
                                              if (recentsSaved) {
                                                try {
                                                  const parsed = JSON.parse(recentsSaved);
                                                  if (Array.isArray(parsed) && parsed.length > 0) pool = parsed;
                                                } catch (e) {}
                                              }
                                              if (!pool.includes(emo)) pool.push(emo);
                                              const sorted = Array.from(new Set(pool))
                                                .filter((e) => e !== "🍳" && e !== "🍜")
                                                .sort((a, b) => {
                                                  const countA = usageObj[a] || 0;
                                                  const countB = usageObj[b] || 0;
                                                  if (countA !== countB) return countB - countA;
                                                  return pool.indexOf(a) - pool.indexOf(b);
                                                });
                                              localStorage.setItem("persistent_recent_emojis_v2", JSON.stringify(sorted.slice(0, 70)));
                                              window.dispatchEvent(new CustomEvent("sync-recent-emojis"));
                                            } catch (err) {}
                                          }
                                          setContextMessage(null);
                                        }}
                                        className={`text-lg p-1 rounded-xl text-center leading-none transition-all hover:scale-125 hover:bg-zinc-900 cursor-pointer ${
                                          isMyReact ? "bg-amber-500/20 border border-amber-500/30 text-amber-300 font-bold" : "text-zinc-200"
                                        }`}
                                      >
                                        {emo}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                /* Drawing Specific Message Action Options */
                <div className="space-y-2.5 mb-4">
                  {/* Replay Drawing Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setReplayTriggerMap((prev) => ({
                        ...prev,
                        [contextMessage.id]: (prev[contextMessage.id] || 0) + 1,
                      }));
                      setPlayingDrawings((prev) => ({
                        ...prev,
                        [contextMessage.id]: true,
                      }));
                      setContextMessage(null);
                    }}
                    className="w-full h-11 px-4 bg-amber-500 hover:bg-amber-400 text-black font-extrabold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer text-xs shadow-lg active:scale-95"
                  >
                    <RotateCcw className="w-4 h-4 text-black shrink-0" />
                    <span>Replay Drawing (Step-by-Step)</span>
                  </button>

                  {/* Replay Speed Increase / Decrease Selector */}
                  <div className="bg-zinc-900/90 border border-zinc-800 p-3 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Gauge className="w-3.5 h-3.5 text-amber-500" /> Replay Speed:
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const currSpd = drawingSpeedMap[contextMessage.id] || 1;
                            const speeds = [0.125, 0.25, 0.5, 1, 2, 4];
                            const idx = speeds.indexOf(currSpd);
                            if (idx > 0) {
                              setDrawingSpeedMap((prev) => ({ ...prev, [contextMessage.id]: speeds[idx - 1] }));
                            }
                          }}
                          className="w-7 h-7 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-amber-400 font-extrabold flex items-center justify-center text-sm border border-zinc-700 cursor-pointer active:scale-90"
                          title="Decrease Speed (-)"
                        >
                          -
                        </button>
                        <span className="text-[11px] font-mono font-bold text-amber-400 w-12 text-center">
                          {(drawingSpeedMap[contextMessage.id] || 1)}x
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const currSpd = drawingSpeedMap[contextMessage.id] || 1;
                            const speeds = [0.125, 0.25, 0.5, 1, 2, 4];
                            const idx = speeds.indexOf(currSpd);
                            if (idx < speeds.length - 1) {
                              setDrawingSpeedMap((prev) => ({ ...prev, [contextMessage.id]: speeds[idx + 1] }));
                            }
                          }}
                          className="w-7 h-7 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-amber-400 font-extrabold flex items-center justify-center text-sm border border-zinc-700 cursor-pointer active:scale-90"
                          title="Increase Speed (+)"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-6 gap-1 pt-1.5 border-t border-zinc-800/80">
                      {[0.125, 0.25, 0.5, 1, 2, 4].map((spd) => {
                        const currSpd = drawingSpeedMap[contextMessage.id] || 1;
                        const isSel = currSpd === spd;
                        return (
                          <button
                            key={spd}
                            onClick={(e) => {
                              e.stopPropagation();
                              setDrawingSpeedMap((prev) => ({ ...prev, [contextMessage.id]: spd }));
                            }}
                            className={`py-1 rounded-lg text-[9px] font-mono font-bold transition-all cursor-pointer text-center ${
                              isSel
                                ? "bg-amber-500 text-black shadow-md font-extrabold"
                                : "bg-zinc-800/80 text-zinc-400 hover:text-white hover:bg-zinc-700"
                            }`}
                          >
                            {spd}x
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Group Edit Drawing Button (Available to ALL group members) */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const msg = contextMessage;
                      setEditingDrawingMessageId(msg.id);
                      setEditingStrokes(msg.drawingData?.strokes || []);
                      const isExp = !!msg.drawingData?.isExpanded;
                      setIsExpandedDraw(isExp);
                      setIsExpandedEmoji(false);
                      setActiveEmojiMode("draw");
                      setShowEmojiPicker(true);
                      setContextMessage(null);
                    }}
                    className="w-full h-11 px-4 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-amber-400 hover:text-amber-300 font-extrabold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer text-xs shadow-md active:scale-95"
                  >
                    <Edit3 className="w-4 h-4 shrink-0 text-amber-400" />
                    <span>Edit Drawing (Group Edit)</span>
                  </button>
                </div>
              )}

              {/* Action Buttons list */}
              <div className="grid grid-cols-2 gap-2">
                {/* Copy Action - strictly disabled for drawings */}
                {!contextMessage.isDrawing && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigator.clipboard.writeText(contextMessage.text || "");
                      setContextMessage(null);
                    }}
                    className="h-10 px-3 bg-zinc-900 hover:bg-zinc-855 border border-zinc-850 text-left font-bold text-zinc-300 hover:text-white rounded-xl flex items-center gap-2.5 transition-all cursor-pointer font-sans text-xs"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500 shrink-0">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                    </svg>
                    <span>Copy Text</span>
                  </button>
                )}

                {/* Reply Action */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setReplyingMessage(contextMessage);
                    setContextMessage(null);
                  }}
                  className="h-10 px-3 bg-zinc-900 hover:bg-zinc-855 border border-zinc-850 text-left font-bold text-zinc-300 hover:text-white rounded-xl flex items-center gap-2.5 transition-all cursor-pointer font-sans text-xs"
                >
                  <CornerUpLeft className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>Reply msg</span>
                </button>

                {/* Mention Action */}
                {contextMessage.senderId !== userId && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const labelName = customNames[contextMessage.senderId] || contextMessage.senderName || "Peer";
                      setInputText((prev) => {
                        const space = prev.length > 0 && !prev.endsWith(" ") ? " " : "";
                        return `${prev}${space}@${labelName} `;
                      });
                      setContextMessage(null);
                      setTimeout(() => {
                        textareaRef.current?.focus();
                      }, 50);
                    }}
                    className="h-10 px-3 bg-zinc-900 hover:bg-zinc-855 border border-zinc-850 text-left font-bold text-zinc-300 hover:text-white rounded-xl flex items-center gap-2.5 transition-all cursor-pointer font-sans text-xs"
                  >
                    <Smile className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>Mention User</span>
                  </button>
                )}

                {/* Edit Action - only visible if user is sender and not drawing */}
                {contextMessage.senderId === userId && !contextMessage.isDrawing && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingMessage(contextMessage);
                      setContextMessage(null);
                    }}
                    className="h-10 px-3 bg-zinc-900 hover:bg-zinc-855 border border-zinc-850 text-left font-bold text-zinc-300 hover:text-white rounded-xl flex items-center gap-2.5 transition-all cursor-pointer font-sans text-xs col-span-1"
                  >
                    <Edit3 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Edit message</span>
                  </button>
                )}

                {/* Delete Action - visible if my sender or currently admin */}
                {(contextMessage.senderId === userId || isCurrentlyAdmin) ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteMessageLocal(contextMessage.id);
                      setContextMessage(null);
                    }}
                    className={`h-10 px-3 bg-red-950/20 hover:bg-red-950/45 border border-red-900/40 text-left font-bold text-red-400 hover:text-red-300 rounded-xl flex items-center gap-2.5 transition-all cursor-pointer font-sans text-xs ${
                      contextMessage.senderId !== userId ? "col-span-1" : ""
                    }`}
                  >
                    <Trash2 className="w-4 h-4 text-red-500 shrink-0" />
                    <span>Delete msg</span>
                  </button>
                ) : null}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {showRestoreOverlay && (
        <div 
          onClick={handleRestoreFullscreen}
          className="absolute inset-0 z-[9999] bg-black/95 backdrop-blur-lg flex flex-col items-center justify-center p-6 text-center animate-fade-in cursor-pointer select-none"
        >
          <div className="max-w-md p-6 bg-zinc-950 rounded-2xl border border-zinc-800/80 shadow-2xl space-y-4 pointer-events-none">
            <div className="w-12 h-12 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto animate-pulse">
              <Maximize className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-zinc-100 font-sans">Fullscreen Mode Restricted</h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-sans">
              Pressing the "Esc" key or "Back" navigation gesture is disabled for exiting fullscreen. You must use the designated Fullscreen button switch to slide out of fullscreen mode.
            </p>
            <div className="pt-2">
              <span className="inline-block text-[10px] font-mono uppercase tracking-wider text-amber-400 bg-amber-500/10 px-3 py-1.5 rounded-full border border-amber-500/20 font-semibold animate-pulse">
                Click anywhere to resume Fullscreen
              </span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}


