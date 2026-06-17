import React, { useState, useEffect, useRef } from "react";
import { 
  Lock, Unlock, ShieldAlert, Cpu, Users, Phone, Wifi, MoreVertical, 
  Send, Smile, Settings, LogOut, Trash2, ShieldCheck, UserPlus, 
  Sparkles, CheckCircle, XCircle, Info, Radio, UserCheck, X, WifiOff, Edit3,
  Laptop, Monitor, Smartphone, Tablet, CornerUpLeft, Maximize, Minimize, Search,
  MapPin
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import EmojiSelector, { EMOJI_CATEGORIES } from "./components/EmojiSelector.jsx";
import CallScreen from "./components/CallScreen.jsx";
import TelegramAnimatedEmoji, { isSingleEmoji } from "./components/TelegramAnimatedEmoji.tsx";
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

function playIncomingSmsSound() {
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

export default function App() {
  const userId = getOrCreateUserId();
  
  // App routing and setup state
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

  // Call SMS Overlay intensity settings (Max 75%, Default 40%)
  const [callNotificationIntensity, setCallNotificationIntensity] = useState<number>(() => {
    try {
      const saved = localStorage.getItem("call_notification_intensity");
      if (saved) {
        const val = parseInt(saved, 10);
        if (!isNaN(val) && val >= 0 && val <= 75) return val;
      }
    } catch (e) {}
    return 40;
  });

  const processedMessageIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    processedMessageIdsRef.current.clear();
  }, [groupSessionId]);
  
  // Nicknames only visible "for me"
  const [customNames, setCustomNames] = useState<{ [id: string]: string }>(() => {
    const raw = localStorage.getItem("pg_custom_nicknames");
    return raw ? JSON.parse(raw) : {};
  });

  // UI state controllers
  const [inputText, setInputText] = useState("");
  const [chatSearchQuery, setChatSearchQuery] = useState("");
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showThreeDots, setShowThreeDots] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [settingsTab, setSettingsTab] = useState<"wifi" | "lock" | "overlay">("wifi");
  const [showWhoModal, setShowWhoModal] = useState(false);
  const [tempNickname, setTempNickname] = useState("");
  const [renamingMemberId, setRenamingMemberId] = useState<string | null>(null);
  const [inspectMemberId, setInspectMemberId] = useState<string | null>(null);
  const [inspectEditNickname, setInspectEditNickname] = useState<string>("");

  // Simulated Wifi settings state
  const [wifiSsid, setWifiSsid] = useState("");
  const [wifiPassword, setWifiPassword] = useState("");
  
  // Lock group confirmation values
  const [lockVerifyPassword, setLockVerifyPassword] = useState("");

  // Real-time call logs/overlays
  const [activeCallLocal, setActiveCallLocal] = useState<CallState | null>(null);
  const [incomingCallRequest, setIncomingCallRequest] = useState<CallState | null>(null);
  const [outgoingCallDetails, setOutgoingCallDetails] = useState<CallState | null>(null);
  const [showCallSummaryModal, setShowCallSummaryModal] = useState(false);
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
  const [showQuickReactMsgId, setShowQuickReactMsgId] = useState<string | null>(null);
  const [highlightedMessageId, setHighlightedMessageId] = useState<string | null>(null);

  // Swipe reply & Long press gesture tracks
  const touchStartX = useRef<number>(0);
  const [draggedMsgId, setDraggedMsgId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<number>(0);
  const longPressTimer = useRef<any | null>(null);
  const [reactCategory, setReactCategory] = useState<string>("smileys");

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
        views.showEmojiPicker;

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
  const handleTypingPulse = () => {
    if (!groupSessionId) return;
    const now = Date.now();
    if (now - lastTypingPulse.current > 2500) {
      lastTypingPulse.current = now;
      fetch("/api/group/typing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupSessionId, userId }),
      }).catch((e) => console.error("Typing error:", e));
    }
  };

  // Sync state loops - regular polling every 1.5 seconds for instant updates (Wi-Fi, calling, settings, locks)
  useEffect(() => {
    if (!groupSessionId) return;

    let isSubscribed = true;

    const fetchState = () => {
      fetch(`/api/group/state/${groupSessionId}?userId=${userId}`)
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
              const isFirstSync = processedMessageIdsRef.current.size === 0;
              updatedGroup.messages.forEach((msg) => {
                if (!processedMessageIdsRef.current.has(msg.id)) {
                  processedMessageIdsRef.current.add(msg.id);
                  if (!isFirstSync) {
                    window.dispatchEvent(new CustomEvent("new-incoming-sms", { detail: msg }));
                    if (msg.senderId !== userId) {
                      playIncomingSmsSound();
                    }
                  }
                }
              });
            }

            setGroupState(updatedGroup);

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
                  setIncomingCallRequest(activeCall);
                  setActiveCallLocal(null);
                } else if (myAnswerState.status === "answered") {
                  setIncomingCallRequest(null);
                  setActiveCallLocal(activeCall);
                } else {
                  // User rejected or auto-rejected
                  setIncomingCallRequest(null);
                  setActiveCallLocal(null);
                }
              } else {
                // We are the caller, sync call
                setOutgoingCallDetails(activeCall);
                setActiveCallLocal(activeCall);
              }
            } else {
              // No call is active
              setIncomingCallRequest(null);
              setOutgoingCallDetails(null);
              
              // If we were inside call view, and call is cleaned, exit call screen
              if (activeCallLocal) {
                setActiveCallLocal(null);
              }
            }
          }
        })
        .catch((err) => console.warn("Sync update error:", err));
    };

    fetchState();
    const interval = setInterval(fetchState, 1500);

    return () => {
      isSubscribed = false;
      clearInterval(interval);
    };
  }, [groupSessionId, userId, activeCallLocal]);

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

  // Scroll to bottom on new messages if currently at the chats finishing point
  useEffect(() => {
    if (isAtBottomRef.current) {
      scrollToBottom();
    }
  }, [groupState?.messages]);

  // Clean local presence records on exit
  const handleLocalExitWipe = () => {
    localStorage.removeItem("pg_chat_sessionSec");
    setGroupSessionId("");
    setGroupState(null);
    setMyMember(null);
    setActiveCallLocal(null);
    setIncomingCallRequest(null);
    setOutgoingCallDetails(null);
    lockAlertLogged.current = false;
  };

  // Group Creation
  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    setEntranceError(null);
    setEntranceSuccess(null);

    if (sessionGroupId.length !== 6 || !/^\d+$/.test(sessionGroupId)) {
      setEntranceError("Group ID must be exactly 6 numbers.");
      return;
    }

    const devProfile = getOrCreateDeviceProfile();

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
        deviceType: devProfile.deviceType,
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

    if (sessionGroupId.length !== 6 || !/^\d+$/.test(sessionGroupId)) {
      setEntranceError("Group ID must be exactly 6 numbers.");
      return;
    }

    const devProfile = getOrCreateDeviceProfile();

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
        deviceType: devProfile.deviceType,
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

  // Chat message submission
  const sendMessageLocal = (emojiText?: string, isSticker: boolean = false) => {
    const textToSend = emojiText !== undefined ? emojiText : inputText;
    if (!textToSend.trim() && !isSticker) return;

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
        }
        setReplyingMessage(null);
      })
      .catch((err) => console.error("Could not send msg:", err));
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

  const getNicknameByReplyTo = (replyTo: { id: string; senderId?: string; senderName: string }) => {
    if (replyTo.senderId) {
      return customNames[replyTo.senderId] || replyTo.senderName;
    }
    // Fallback: match by senderName
    if (groupState && groupState.members) {
      const match = (Object.values(groupState.members) as any[]).find(
        (m: any) => m.name === replyTo.senderName
      );
      if (match && customNames[(match as any).id]) {
        return customNames[(match as any).id];
      }
    }
    return replyTo.senderName;
  };

  const handleGoToOriginalMessage = (originalMsgId: string) => {
    if (chatSearchQuery) {
      setChatSearchQuery("");
    }
    
    // We retry searching the DOM element to support slower renders or pending layout calculations
    let attempts = 0;
    const tryScroll = () => {
      const el = document.getElementById(`msg-${originalMsgId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setHighlightedMessageId(originalMsgId);
        setTimeout(() => {
          setHighlightedMessageId(null);
        }, 2500);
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
    });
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
  const isCurrentlyAdmin = myMember?.isAdmin || isCreatorOfGroup;
  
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
        <div className="flex-1 flex flex-col justify-between overflow-hidden relative">
          
          {/* Main App Bar Header */}
          <header className="sticky top-0 z-40 w-full px-4 py-3 bg-zinc-950 border-b border-zinc-900 flex items-center justify-between shadow-md shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg font-bold text-black border border-amber-400">
                #
              </div>
              <div 
                onClick={() => setShowWhoModal(true)}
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
            <div className="flex items-center gap-1">
              <button
                onClick={toggleFullscreen}
                className="p-2 hover:bg-zinc-900 text-zinc-400 hover:text-amber-400 rounded-lg transition-all cursor-pointer mr-1"
                title={isFullscreen ? "Exit Fullscreen (Chrome)" : "Enter Fullscreen (Chrome)"}
              >
                {isFullscreen ? (
                  <Minimize className="w-4.5 h-4.5" />
                ) : (
                  <Maximize className="w-4.5 h-4.5" />
                )}
              </button>

              <button
                onClick={initiateCallAction}
                className="p-2 hover:bg-zinc-900 text-zinc-300 hover:text-amber-400 rounded-lg transition-all cursor-pointer"
                title="Start Audio/Video Line Call"
              >
                <Phone className="w-4.5 h-4.5" />
              </button>
              
              <div className="relative">
                <button
                  onClick={() => setShowThreeDots((p) => !p)}
                  className="p-2 hover:bg-zinc-900 text-zinc-300 hover:text-white rounded-lg transition-all cursor-pointer"
                >
                  <MoreVertical className="w-4.5 h-4.5" />
                </button>

                {/* Styled 3-Dots Dropdown menu */}
                {showThreeDots && !activeCallLocal && (
                  <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-zinc-950 border border-zinc-900 shadow-2xl z-40 py-1 font-medium text-xs">
                    <button
                      onClick={initiateCallAction}
                      className="w-full text-left px-3 py-2 flex items-center gap-2 text-zinc-200 hover:bg-zinc-900 hover:text-white transition-all"
                    >
                      <Phone className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Start Call</span>
                    </button>
                    
                    <button
                      onClick={() => { setShowSettingsModal(true); setSettingsTab("wifi"); setShowThreeDots(false); }}
                      className="w-full text-left px-3 py-2 flex items-center gap-2 text-zinc-200 hover:bg-zinc-900 hover:text-white transition-all"
                    >
                      <Settings className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Group Settings</span>
                    </button>

                    <button
                      onClick={() => { setShowWhoModal(true); setShowThreeDots(false); }}
                      className="w-full text-left px-3 py-2 flex items-center gap-2 text-zinc-200 hover:bg-zinc-900 hover:text-white transition-all"
                    >
                      <Users className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Who in Group ({listMembersArray.length})</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowSearchBar((prev) => {
                          const val = !prev;
                          if (!val) setChatSearchQuery("");
                          return val;
                        });
                        setShowThreeDots(false);
                      }}
                      className="w-full text-left px-3 py-2 flex items-center gap-2 text-zinc-200 hover:bg-zinc-900 hover:text-white transition-all border-t border-zinc-900/60"
                      title="Slide open message search panel"
                    >
                      <Search className="w-3.5 h-3.5 text-zinc-400" />
                      <span>{showSearchBar ? "Hide Search Bar" : "Search Messages"}</span>
                    </button>

                    {!groupState.isLocked && (
                      <button
                        onClick={() => { exitGroupAction(); setShowThreeDots(false); }}
                        className="w-full text-left px-3 py-2 flex items-center gap-2 text-red-400 hover:bg-zinc-900 hover:text-red-300 transition-all border-t border-zinc-900/60"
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
                <span>Tunneling cellular bandwidth through shared Wi-Fi SSID ({topSsidShared.ssid})</span>
              </span>
            </div>
          )}

          {/* Local Text Search Bar */}
          <AnimatePresence>
            {showSearchBar && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="overflow-hidden shrink-0"
              >
                <div className="px-4 py-2 bg-zinc-950/70 border-b border-zinc-900 flex items-center justify-between gap-3">
                  <div className="flex-1 max-w-md relative flex items-center">
                    <Search className="absolute left-3 w-4 h-4 text-zinc-400" />
                    <input
                      type="text"
                      value={chatSearchQuery}
                      onChange={(e) => setChatSearchQuery(e.target.value)}
                      placeholder="Search messages by content or sender..."
                      className="w-full text-xs bg-zinc-900/50 border border-zinc-800/80 focus:border-amber-500/40 focus:ring-1 focus:ring-amber-500/20 outline-none rounded-xl pl-9 pr-8 py-1.5 text-zinc-100 placeholder-zinc-500 transition-all font-sans"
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
                    <div className="text-[10px] font-mono bg-amber-500/10 border border-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full shrink-0 animate-scale-up flex items-center">
                      Found {filteredMessages.length} msg{filteredMessages.length !== 1 ? 's' : ''}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Messages Feed View */}
          <main
            ref={chatMainRef}
            onScroll={(e) => {
              const target = e.currentTarget;
              const { scrollTop, scrollHeight, clientHeight } = target;
              const atBottom = scrollHeight - scrollTop - clientHeight < 80;
              isAtBottomRef.current = atBottom;
            }}
            className="flex-1 overflow-y-auto bg-[#030303] px-4 py-4 space-y-3.5"
          >
            {groupState.messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-zinc-950/20 rounded-3xl border border-zinc-900/60 max-w-sm mx-auto">
                <Radio className="w-10 h-10 text-amber-500/40 animate-pulse mb-3" />
                <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-widest mb-1">Encrypted Room Sealed</h3>
                <p className="text-xs text-zinc-500 leading-relaxed">No data records synced. Initiate chat messages below. All transactions remain completely ephemeral.</p>
              </div>
            ) : filteredMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 bg-zinc-950/20 rounded-3xl border border-zinc-900/60 max-w-sm mx-auto my-12 animate-scale-up">
                <Search className="w-8 h-8 text-zinc-600 mb-3" />
                <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">No matches found</h3>
                <p className="text-[11px] text-zinc-500 leading-relaxed max-w-[240px] mx-auto">We couldn't find any messages matching &ldquo;{chatSearchQuery}&rdquo;.</p>
              </div>
            ) : (
              filteredMessages.map((msg) => {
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
                      setContextMessage(msg);
                      if (navigator.vibrate) {
                        navigator.vibrate(40);
                      }
                    }}
                    onDoubleClick={(e) => {
                      if (isSystem) return;
                      e.stopPropagation();
                      setReplyingMessage(msg);
                      if (navigator.vibrate) {
                        navigator.vibrate(30);
                      }
                    }}
                    onPointerDown={(e) => {
                      if (isSystem) return;
                      touchStartX.current = e.clientX;
                      setDraggedMsgId(msg.id);
                      setDragOffset(0);

                      // Capture pointer to allow sliding securely on mobile
                      e.currentTarget.setPointerCapture(e.pointerId);

                      // Setup long press timer
                      if (longPressTimer.current) {
                        clearTimeout(longPressTimer.current);
                      }
                      longPressTimer.current = setTimeout(() => {
                        setContextMessage(msg);
                        setDraggedMsgId(null);
                        setDragOffset(0);
                        if (navigator.vibrate) {
                          navigator.vibrate(50);
                        }
                      }, 550);
                    }}
                    onPointerMove={(e) => {
                      if (draggedMsgId !== msg.id) return;
                      const deltaX = e.clientX - touchStartX.current;
                      if (Math.abs(deltaX) > 10) {
                        if (longPressTimer.current) {
                          clearTimeout(longPressTimer.current);
                          longPressTimer.current = null;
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
                        e.currentTarget.releasePointerCapture(e.pointerId);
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

                    {!isMyMessage && (
                      <div 
                        onClick={(e) => {
                          e.stopPropagation();
                          setInspectMemberId(msg.senderId);
                          setInspectEditNickname(customNames[msg.senderId] || "");
                        }}
                        className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-xs font-mono font-bold text-zinc-400 cursor-pointer hover:bg-amber-500/10 hover:border-amber-500/30 transition-all shrink-0 animate-scale-up"
                        title="Inspect Peer Node Terminal"
                      >
                        📡
                      </div>
                    )}

                    <div className={`flex flex-col max-w-[70%] text-left p-1 rounded-xl transition-all duration-500 ${
                      msg.id === highlightedMessageId ? "bg-amber-500/10 ring-1 ring-amber-500/30 scale-[1.01] px-2" : ""
                    }`}>
                      <span 
                        onClick={(e) => {
                          e.stopPropagation();
                          setInspectMemberId(msg.senderId);
                          setInspectEditNickname(customNames[msg.senderId] || "");
                        }}
                        className="text-[10px] font-mono text-zinc-400 mb-0.5 truncate cursor-pointer hover:text-amber-400 hover:underline"
                        title="Inspect Node Device Specs & IP"
                      >
                        {getRenderedLabel(msg.senderId, msg.senderName)}
                      </span>

                      {/* Display Reply To Reference Header */}
                      {msg.replyTo && (
                        <div 
                          onClick={(e) => {
                            e.stopPropagation();
                            if (msg.replyTo) {
                              handleGoToOriginalMessage(msg.replyTo.id);
                            }
                          }}
                          className="mb-1 p-2 rounded-lg bg-zinc-950/70 border-l-2 border-amber-500/80 text-[10px] text-zinc-400 font-mono truncate max-w-full flex flex-col cursor-pointer hover:bg-amber-500/10 hover:text-zinc-200 transition-all"
                          title="Click to go to original message"
                        >
                          <span className="text-amber-400 font-bold text-[9px] uppercase tracking-wider">
                            {getNicknameByReplyTo(msg.replyTo)}
                          </span>
                          <span className="truncate opacity-80">{msg.replyTo.isEmojiSticker ? "🖼️ Blended Sticker" : msg.replyTo.text}</span>
                        </div>
                      )}

                      {msg.isEmojiSticker ? (
                        <div className="relative group p-1.5 bg-zinc-950 rounded-2xl border border-zinc-900 max-w-[190px] shadow-lg">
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
                        />
                      ) : (
                        <div
                          className={`px-3.5 py-2.5 text-xs rounded-2xl leading-relaxed whitespace-pre-wrap ${
                            isMyMessage
                              ? "bg-amber-500 text-black font-medium rounded-tr-none shadow-md"
                              : "bg-zinc-900 text-zinc-200 rounded-tl-none border border-zinc-800/85 shadow-md"
                          }`}
                        >
                          {msg.text}
                        </div>
                      )}

                      {/* Display Message Reactions list */}
                      {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5 leading-none">
                          {Object.entries(msg.reactions).map(([emo, userIds]) => {
                            const list = userIds as string[];
                            const hasIReacted = list.includes(userId);
                            return (
                              <button
                                key={emo}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  reactMessageLocal(msg.id, emo);
                                }}
                                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] border transition-all cursor-pointer ${
                                  hasIReacted
                                    ? "bg-amber-500/20 border-amber-500/50 text-amber-300 font-semibold"
                                    : "bg-zinc-950/80 border-zinc-850 text-zinc-400 hover:text-white"
                                }`}
                                title={`Reacted by: ${list.map((id) => (groupState.members[id]?.name || "Peer")).join(", ")}`}
                              >
                                <span>{emo}</span>
                                <span className="text-[8px] font-mono opacity-80">{list.length}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                      
                      {/* Go to original SMS locator button */}
                      {showSearchBar && chatSearchQuery.trim() !== "" && (
                        <div className="mt-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleGoToOriginalMessage(msg.id);
                            }}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-[9px] font-mono text-amber-400 hover:bg-amber-500 hover:text-black transition-all cursor-pointer shadow-sm active:scale-95"
                            title="Jump to original location in full chat history"
                          >
                            <MapPin className="w-2.5 h-2.5" />
                            <span>Go to original SMS</span>
                          </button>
                        </div>
                      )}

                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[8px] text-zinc-650 font-mono">
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          {msg.editedAt && <span className="text-amber-500/80 ml-1.5 italic font-sans">(edited)</span>}
                        </span>

                        {isMyMessage && (
                          <span className="inline-flex items-center">
                            {msg.seenBy && msg.seenBy.filter(id => id !== userId).length > 0 ? (
                              <span className="text-amber-500 font-bold text-[9px] tracking-tighter" title={`Seen by: ${msg.seenBy.filter(id => id !== userId).map(id => groupState.members[id]?.name || "Peer").join(', ')}`}>✓✓ Seen</span>
                            ) : (
                              <span className="text-zinc-650 text-[9px]" title="Sent (Unseen)">✓ Sent</span>
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div className="h-1" />
          </main>

          {/* Active typing indicators panel */}
          {activeTypingUsers.length > 0 && (
            <div className="px-4 py-1.5 bg-zinc-950 text-[10px] font-mono text-amber-500/95 flex items-center gap-2 border-t border-zinc-900/80 animate-fade-in shrink-0">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
              <span>
                {activeTypingUsers.map(u => customNames[u.id] || u.name).join(", ")} {activeTypingUsers.length === 1 ? "is" : "are"} typing...
              </span>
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

          {/* Active Edit Banner panel */}
          {editingMessage && (
            <div className="px-4 py-2 bg-zinc-950 border-t border-zinc-900/80 flex items-center justify-between text-zinc-300 text-xs shrink-0 animate-fade-in">
              <div className="flex flex-col border-l-2 border-amber-500 pl-2">
                <span className="text-amber-500 font-mono text-[9px] uppercase font-bold tracking-widest">Editing sms</span>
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

          {/* Typing Action Drawer on Bottom */}
          <footer className="p-3 bg-zinc-950 border-t border-zinc-900 flex items-end gap-2 relative shrink-0">
            <div className="relative mb-0.5">
              <button
                onClick={() => setShowEmojiPicker((p) => !p)}
                className={`p-2 rounded-lg transition-all cursor-pointer ${
                  showEmojiPicker ? "bg-amber-500 text-black font-bold" : "hover:bg-zinc-900 text-amber-500 hover:text-amber-400"
                }`}
                title="Typing Emoji"
              >
                <Smile className="w-5 h-5" />
              </button>
 
              {showEmojiPicker && !activeCallLocal && (
                <div className="absolute bottom-12 left-0 z-50 animate-scale-up">
                  <EmojiSelector
                    onSelectEmoji={(em, isSticker) => {
                      if (isSticker) {
                        sendMessageLocal(em, true);
                      } else {
                        setInputText((prev) => prev + em);
                      }
                    }}
                    onClose={() => setShowEmojiPicker(false)}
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
            </div>

            <textarea
              ref={textareaRef}
              rows={1}
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value);
                handleTypingPulse();
                
                // Auto-expand height within limit
                e.target.style.height = "auto";
                e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
              }}
              onKeyDown={(e) => {
                if (e.key === " ") {
                  e.preventDefault();
                  const start = e.currentTarget.selectionStart;
                  const end = e.currentTarget.selectionEnd;
                  const value = e.currentTarget.value;
                  const newValue = value.substring(0, start) + "\n" + value.substring(end);
                  setInputText(newValue);
                  
                  // Reset cursor position to right after the inserted newline and update height
                  setTimeout(() => {
                    if (textareaRef.current) {
                      textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 1;
                      textareaRef.current.style.height = "auto";
                      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
                    }
                  }, 0);
                }
              }}
              placeholder={editingMessage ? "Edit secure sms..." : "Send message securely..."}
              className="flex-1 min-h-[38px] max-h-32 px-4 py-2.5 bg-zinc-900 text-white text-xs border border-zinc-850 focus:border-amber-500 focus:outline-none rounded-xl font-medium tracking-wide resize-none scrollbar-thin overflow-y-auto"
            />

            <button
              onClick={() => sendMessageLocal()}
              className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-xl transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center shrink-0 min-w-[64px] h-[38px] mb-0.5"
              title="Send Secure Message"
            >
              <Send className="w-5 h-5" />
            </button>
          </footer>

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

                {/* Switcher Navigation Tab */}
                <div className="grid grid-cols-2 gap-1 bg-zinc-900 p-1 rounded-xl mb-4 text-xs font-semibold border border-zinc-800">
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
                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-md active:scale-95 duration-100 cursor-pointer mt-2"
                  >
                    {activeTab === "create" ? "Establish Network" : "Establish Link Connection"}
                  </button>
                </form>

              </div>
            </div>
          )}

        </div>
      )}

      {/* 3. Settingsmini slide open middle of the screen */}
      {showSettingsModal && groupState && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-zinc-950 border border-zinc-900 rounded-2xl p-5 shadow-2xl relative text-left">
            <button
              onClick={() => setShowSettingsModal(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white hover:bg-zinc-900 p-1.5 rounded-lg transition-all cursor-pointer"
            >
              <X className="w-4.5 h-4.5" />
            </button>

            {/* Slider Switcher Menu Tabs */}
            <div className="grid grid-cols-3 gap-1 bg-zinc-900 p-1 rounded-xl mb-4 text-[10px] font-semibold border border-zinc-850">
              <button
                onClick={() => setSettingsTab("wifi")}
                className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${
                  settingsTab === "wifi" ? "bg-amber-500 text-black font-bold" : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                📡 Wi-Fi Share
              </button>
              <button
                onClick={() => setSettingsTab("lock")}
                className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${
                  settingsTab === "lock" ? "bg-amber-500 text-black font-bold" : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                🔒 Group Lock
              </button>
              <button
                onClick={() => setSettingsTab("overlay")}
                className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${
                  settingsTab === "overlay" ? "bg-amber-500 text-black font-bold" : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                🔔 Call Overlay
              </button>
            </div>

            {settingsTab === "wifi" ? (
              <div className="space-y-3.5">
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
            ) : settingsTab === "lock" ? (
              <div className="space-y-3.5">
                {groupState.isLocked ? (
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
              </div>
            ) : (
              <div className="space-y-3.5">
                <h3 className="text-xs font-bold text-zinc-100 uppercase tracking-widest flex items-center gap-1.5">
                  <span className="text-amber-500 text-sm">🔔</span> SMS Overlay Notification
                </h3>
                <p className="text-[11px] text-zinc-400 leading-relaxed font-mono">
                  Configure the visual intensity of the temporary SMS overlay popup when active inside a video or voice call (Max 75%).
                </p>

                <div className="space-y-3 bg-zinc-900/60 p-4 rounded-xl border border-zinc-850">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono tracking-wider uppercase text-zinc-400">Current Intensity</span>
                    <span className="text-xs font-bold text-amber-500 font-mono bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded-md">
                      {callNotificationIntensity}%
                    </span>
                  </div>

                  <div className="space-y-1">
                    <input
                      type="range"
                      min="10"
                      max="75"
                      value={callNotificationIntensity}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        setCallNotificationIntensity(val);
                        localStorage.setItem("call_notification_intensity", String(val));
                        window.dispatchEvent(new CustomEvent("call-notification-intensity-changed"));
                      }}
                      className="w-full accent-amber-500 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-[9px] text-zinc-500 font-mono">
                      <span>10% (Dim)</span>
                      <span>40% (Default)</span>
                      <span>75% (Maximum)</span>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-amber-950/20 border border-amber-900/30 rounded-xl text-[10px] text-amber-400 font-mono leading-relaxed">
                  💡 IN-CALL SMS: Incoming texts show for 3 seconds in the top-left corner of the call feed using your selected overlay intensity.
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Who's in the Group Directory List Modal Screen */}
      {showWhoModal && !activeCallLocal && groupState && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-zinc-950 border border-zinc-900 rounded-2xl p-5 shadow-2xl relative text-left">
            <button
              onClick={() => setShowWhoModal(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white hover:bg-zinc-900 p-1.5 rounded-lg transition-all cursor-pointer"
            >
              <X className="w-4.5 h-4.5" />
            </button>

            <h3 className="text-xs font-bold text-zinc-100 uppercase tracking-widest mb-1 flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-500" /> Group Directory ({listMembersArray.length})
            </h3>
            <p className="text-[10px] text-zinc-500 mb-4 font-mono">
              Press any node row below to inspect its live simulated terminal, device details, and customize nicknames.
            </p>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {listMembersArray.map((m) => {
                const isCreatorNode = m.id === groupState.creatorId;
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
                      <div className="w-7 h-7 rounded bg-zinc-800 text-xs font-mono font-bold flex items-center justify-center text-amber-500">
                        #
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-semibold text-zinc-200 truncate">
                          {getRenderedLabel(m.id, m.name)}
                        </p>
                        <span className="text-[9px] font-mono text-zinc-500">
                          ID: {m.id}
                        </span>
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

                      {/* Creator options to set admins and remove members */}
                      {isCreatorOfGroup && m.id !== userId && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => { e.stopPropagation(); handlePromoteAdmin(m.id, m.isAdmin); }}
                            className={`p-1 rounded text-[9px] font-bold ${m.isAdmin ? "hover:bg-red-900/10 text-red-400" : "hover:bg-emerald-900/10 text-emerald-400"} cursor-pointer`}
                            title={m.isAdmin ? "Revoke Admin Status" : "Promote to Admin"}
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                          </button>
                          
                          <button
                            onClick={(e) => { e.stopPropagation(); handleKickMember(m.id); }}
                            className="p-1 hover:bg-red-900/20 text-red-500 rounded cursor-pointer animate-pulse"
                            title="Remove Member"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {/* Admins can kick standard members as well (creators are protected) */}
                      {!isCreatorNode && isCurrentlyAdmin && !isCreatorOfGroup && m.id !== userId && !m.isAdmin && (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleKickMember(m.id); }}
                          className="p-1 hover:bg-red-900/20 text-red-500 rounded cursor-pointer"
                          title="Remove Member"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 5. Client Nickname Configuration Slide dialog */}
      {renamingMemberId && !activeCallLocal && (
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
      {inspectMemberId && !activeCallLocal && groupState && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-zinc-950 border border-zinc-900 rounded-2xl p-5 shadow-2xl relative text-left">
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
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Dynamic Long-Press Context Actions Overlay */}
      {contextMessage && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-4 z-50 animate-fade-in" onClick={() => setContextMessage(null)}>
          <div 
            className="w-full max-w-sm bg-zinc-950 border border-zinc-900 rounded-3xl overflow-hidden p-5 shadow-2xl animate-scale-up text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4 border-b border-zinc-900 pb-3">
              <div>
                <h3 className="text-xs font-mono font-bold text-amber-500 uppercase tracking-widest text-[9px]">Message Actions</h3>
                <p className="text-[10px] text-zinc-500 mt-0.5 truncate max-w-[200px]">
                  {contextMessage.isEmojiSticker ? "Blended Emoji Sticker" : contextMessage.text}
                </p>
              </div>
              <button 
                onClick={() => setContextMessage(null)}
                className="p-1 hover:bg-zinc-900 text-zinc-400 hover:text-white rounded-lg transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* QUICK EMOJI REACTIONS ROW */}
            <div className="mb-4">
              <span className="text-[9px] font-mono font-bold text-zinc-500 uppercase block mb-1.5">Quick React</span>
              <div className="flex items-center justify-between bg-zinc-900/60 p-2 rounded-2xl border border-zinc-900 overflow-x-auto gap-1">
                {["👍", "❤️", "😂", "😮", "😢", "🙏", "🎉", "🔥", "🚀"].map((emo) => {
                  const reactionsList = contextMessage.reactions?.[emo] || [];
                  const list = reactionsList as string[];
                  const isReacted = list.includes(userId);
                  return (
                    <button
                      key={emo}
                      onClick={() => {
                        reactMessageLocal(contextMessage.id, emo);
                        setContextMessage(null);
                      }}
                      className={`text-lg p-1.5 rounded-xl transition-all hover:scale-125 cursor-pointer active:scale-95 shrink-0 ${
                        isReacted ? "bg-amber-500/20 text-amber-400" : ""
                      }`}
                    >
                      {emo}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* EXPANDED FULL EMOJI REACTION SECTIONS */}
            <div className="mb-4 bg-zinc-910/50 p-2.5 rounded-2xl border border-zinc-900">
              <span className="text-[9px] font-mono font-bold text-zinc-400 uppercase block mb-1.5 tracking-wider">All Emojis ({reactCategory})</span>
              
              {/* Category selector row */}
              <div className="flex items-center gap-1 overflow-x-auto scrollbar-none mb-2 pb-1 border-b border-zinc-900/60 select-all">
                {(["smileys", "people", "animals", "nature", "food", "drink", "activity", "travel", "places", "objects", "symbols", "flags"] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setReactCategory(cat)}
                    className={`px-2 py-0.5 rounded text-[8px] uppercase font-bold tracking-wider whitespace-nowrap transition-all cursor-pointer ${
                      reactCategory === cat
                        ? "bg-amber-500 text-black font-extrabold"
                        : "text-zinc-400 hover:text-white bg-zinc-900/50"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Emoji grid scroll area */}
              <div className="grid grid-cols-7 gap-1 h-32 overflow-y-auto content-start pr-0.5">
                {(EMOJI_CATEGORIES[reactCategory as keyof typeof EMOJI_CATEGORIES] || []).map((emo) => {
                  const reactionsList = contextMessage.reactions?.[emo] || [];
                  const list = reactionsList as string[];
                  const isReacted = list.includes(userId);
                  return (
                    <button
                      key={emo}
                      onClick={() => {
                        reactMessageLocal(contextMessage.id, emo);
                        setContextMessage(null);
                      }}
                      className={`text-base p-1 rounded-lg hover:bg-zinc-900/80 transition-all hover:scale-115 active:scale-90 cursor-pointer flex items-center justify-center ${
                        isReacted ? "bg-amber-500/20 text-amber-300 font-semibold" : ""
                      }`}
                    >
                      {emo}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ACTION DIRECTORY */}
            <div className="space-y-2">
              <button
                onClick={() => {
                  setReplyingMessage(contextMessage);
                  setContextMessage(null);
                }}
                className="w-full py-2.5 px-4 bg-zinc-900 hover:bg-zinc-850 border border-zinc-850 text-left text-xs font-medium text-zinc-200 hover:text-white rounded-xl flex items-center gap-2.5 transition-all cursor-pointer"
              >
                <CornerUpLeft className="w-4 h-4 text-amber-500" />
                <span>Mention & Reply sms</span>
              </button>

              {contextMessage.senderId === userId && (
                <button
                  onClick={() => {
                    setEditingMessage(contextMessage);
                    setContextMessage(null);
                  }}
                  className="w-full py-2.5 px-4 bg-zinc-900 hover:bg-zinc-850 border border-zinc-850 text-left text-xs font-medium text-zinc-200 hover:text-white rounded-xl flex items-center gap-2.5 transition-all cursor-pointer"
                >
                  <Edit3 className="w-4 h-4 text-emerald-500" />
                  <span>Edit sms content</span>
                </button>
              )}

              {/* Delete Message action: allowed if it is my message, or I am admin/creator */}
              {(contextMessage.senderId === userId || groupState?.creatorId === userId) && (
                <button
                  onClick={() => {
                    deleteMessageLocal(contextMessage.id);
                    setContextMessage(null);
                  }}
                  className="w-full py-2.5 px-4 bg-red-950/20 hover:bg-red-950/40 border border-red-900/30 text-left text-xs font-bold text-red-400 hover:text-red-300 rounded-xl flex items-center gap-2.5 transition-all cursor-pointer mt-1"
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                  <span>Delete sms permanently</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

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
