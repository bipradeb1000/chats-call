import React, { useState, useEffect, useRef } from "react";
import { 
  Lock, Unlock, ShieldAlert, Cpu, Users, Phone, Wifi, MoreVertical, 
  Send, Smile, Settings, LogOut, Trash2, ShieldCheck, UserPlus, 
  Sparkles, CheckCircle, XCircle, Info, Radio, UserCheck, X, WifiOff, Edit3,
  Laptop, Monitor, Smartphone, Tablet
} from "lucide-react";
import EmojiSelector from "./components/EmojiSelector.jsx";
import CallScreen from "./components/CallScreen.jsx";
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
  
  // Nicknames only visible "for me"
  const [customNames, setCustomNames] = useState<{ [id: string]: string }>(() => {
    const raw = localStorage.getItem("pg_custom_nicknames");
    return raw ? JSON.parse(raw) : {};
  });

  // UI state controllers
  const [inputText, setInputText] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showThreeDots, setShowThreeDots] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [settingsTab, setSettingsTab] = useState<"wifi" | "lock">("wifi");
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

  // Fetch status message (join group / error feedback)
  const [entranceError, setEntranceError] = useState<string | null>(null);
  const [entranceSuccess, setEntranceSuccess] = useState<string | null>(null);

  // Scroll anchor for Chat Message Feed
  const messageEndRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll triggers
  const scrollToBottom = () => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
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
            setGroupState(updatedGroup);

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
                } else {
                  setIncomingCallRequest(null);
                }
              } else {
                // We are the caller, sync call
                setOutgoingCallDetails(activeCall);
              }
              setActiveCallLocal(activeCall);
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

  // Scroll to bottom on load or new messages
  useEffect(() => {
    scrollToBottom();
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

    fetch("/api/group/message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        groupSessionId,
        senderId: userId,
        text: textToSend,
        isEmojiSticker: isSticker,
      }),
    })
      .then((res) => res.json())
      .then(() => {
        if (emojiText === undefined) {
          setInputText("");
        }
      })
      .catch((err) => console.error("Could not send msg:", err));
  };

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
    setRenamingMemberId(null);
    setTempNickname("");
  };

  const getRenderedLabel = (mId: string, defaultName: string) => {
    if (mId === userId) {
      return `${customNames[mId] || defaultName} (You)`;
    }
    return customNames[mId] || defaultName;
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
        
        // Trigger client-side countdown matching server timers: after 1m 2s, close dial screen and present report
        setTimeout(() => {
          // Fetch final call state directly from server before wiping
          fetch(`/api/group/state/${groupSessionId}?userId=${userId}`)
            .then((r) => r.json())
            .then((syncData) => {
              if (syncData.group && syncData.group.call) {
                const finalAnswers: { [memberId: string]: string } = {};
                Object.entries(syncData.group.call.answers || {}).forEach(([pId, val]: [string, any]) => {
                  finalAnswers[pId] = val.status === "pending" ? "Auto-Rejected (No Response)" : val.status;
                });
                
                // Show completed summary popup window
                setEndedCallSummary({
                  answers: finalAnswers,
                  groupCall: syncData.group.call.isGroupCall,
                });
                setShowCallSummaryModal(true);
              }
              // Force clean call layout
              setActiveCallLocal(null);
              setOutgoingCallDetails(null);
            });
        }, 62000);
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

  return (
    <div className="w-screen h-screen bg-black text-white font-sans overflow-hidden flex flex-col justify-between select-none relative">
      
      {/* 5-Second Security Alert Banner */}
      {lockNotification && (
        <div className="absolute top-4 left-4 right-4 z-50 bg-gradient-to-r from-red-600 to-amber-600 text-white font-semibold text-xs py-3 px-4 rounded-xl shadow-2xl border border-white/10 animate-bounce flex items-center gap-2 max-w-md mx-auto justify-center">
          <ShieldAlert className="w-5 h-5 animate-pulse text-yellow-300" />
          <span>{lockNotification}</span>
        </div>
      )}

      {/* 2. Chatting Layout Screen */}
      {groupState ? (
        <div className="flex-1 flex flex-col justify-between overflow-hidden relative">
          
          {/* Main App Bar Header */}
          <header className="px-4 py-3 bg-zinc-950 border-b border-zinc-900 flex items-center justify-between shadow-md">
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
                {showThreeDots && (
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

                    {!groupState.isLocked && (
                      <button
                        onClick={() => { exitGroupAction(); setShowThreeDots(false); }}
                        className="w-full text-left px-3 py-2 flex items-center gap-2 text-red-400 hover:bg-zinc-900 hover:text-red-300 transition-all border-t border-zinc-900/60"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Exit Group</span>
                      </button>
                    )}

                    {isCreatorOfGroup && (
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
            <div className="px-4 py-1.5 bg-amber-500/10 border-b border-amber-500/20 flex sm:hidden items-center justify-between text-[10px] font-mono text-amber-400">
              <span className="flex items-center gap-1.5">
                <Wifi className="w-3.5 h-3.5" />
                <span>Tunneling cellular bandwidth through shared Wi-Fi SSID ({topSsidShared.ssid})</span>
              </span>
            </div>
          )}

          {/* Messages Feed View */}
          <main className="flex-1 overflow-y-auto bg-[#030303] px-4 py-4 space-y-3.5">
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

                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2.5 animate-fade-in ${
                      isMyMessage ? "justify-end" : "justify-start"
                    }`}
                  >
                    {!isMyMessage && (
                      <div 
                        onClick={() => {
                          setInspectMemberId(msg.senderId);
                          setInspectEditNickname(customNames[msg.senderId] || "");
                        }}
                        className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-xs font-mono font-bold text-zinc-400 cursor-pointer hover:bg-amber-500/10 hover:border-amber-500/30 transition-all"
                        title="Inspect Peer Node Terminal"
                      >
                        📡
                      </div>
                    )}

                    <div className="flex flex-col max-w-[70%] text-left">
                      <span 
                        onClick={() => {
                          setInspectMemberId(msg.senderId);
                          setInspectEditNickname(customNames[msg.senderId] || "");
                        }}
                        className="text-[10px] font-mono text-zinc-400 mb-0.5 truncate cursor-pointer hover:text-amber-400 hover:underline"
                        title="Inspect Node Device Specs & IP"
                      >
                        {getRenderedLabel(msg.senderId, msg.senderName)}
                      </span>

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
                      
                      <span className="text-[8px] text-zinc-650 mt-0.5 font-mono">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messageEndRef} />
          </main>

          {/* Typing Action Drawer on Bottom */}
          <footer className="p-3 bg-zinc-950 border-t border-zinc-900 flex items-center gap-2 relative">
            <div className="relative">
              <button
                onClick={() => setShowEmojiPicker((p) => !p)}
                className={`p-2 rounded-lg transition-all cursor-pointer ${
                  showEmojiPicker ? "bg-amber-500 text-black font-bold" : "hover:bg-zinc-900 text-amber-500 hover:text-amber-400"
                }`}
                title="Blend Multiple Emojis"
              >
                <Smile className="w-5 h-5" />
              </button>

              {showEmojiPicker && (
                <div className="absolute bottom-12 left-0 z-50">
                  <EmojiSelector
                    onSelectEmoji={(em, isSticker) => {
                      if (isSticker) {
                        sendMessageLocal(em, true);
                      } else {
                        setInputText((prev) => prev + em);
                      }
                    }}
                    onClose={() => setShowEmojiPicker(false)}
                  />
                </div>
              )}
            </div>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessageLocal();
              }}
              placeholder="Send message securely..."
              className="flex-1 px-4 py-2 bg-zinc-900 text-white text-xs border border-zinc-800 focus:border-amber-500 focus:outline-none rounded-xl"
            />

            <button
              onClick={() => sendMessageLocal()}
              className="p-2 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <Send className="w-4 h-4" />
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
              Dark Mode Console
            </h2>
            <p className="text-xs text-zinc-650 leading-relaxed font-mono">
              Press the hardware node micro-controller in the top right corner to configure active join/create operations.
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
            <div className="grid grid-cols-2 gap-1 bg-zinc-900 p-1 rounded-xl mb-4 text-xs font-semibold border border-zinc-850">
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
            ) : (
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
            )}
          </div>
        </div>
      )}

      {/* 4. Who's in the Group Directory List Modal Screen */}
      {showWhoModal && groupState && (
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
                  className="flex-1 py-1 px-3 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-[10px] uppercase rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer shadow-md"
                >
                  <UserCheck className="w-3.5 h-3.5" /> Answer
                </button>
                <button
                  onClick={rejectCallAction}
                  className="flex-1 py-1 px-3 bg-red-600 hover:bg-red-500 text-white font-bold text-[10px] uppercase rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer shadow-md"
                >
                  <X className="w-3.5 h-3.5" /> Reject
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

    </div>
  );
}
