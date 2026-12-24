import React, { useState, useEffect, useRef, useCallback } from "react";
import { Mic, MicOff, Video, VideoOff, RefreshCw, Volume2, Volume1, PhoneOff, Users, Clock, X, Maximize2, Minimize2, FlipHorizontal, ChevronDown, Settings } from "lucide-react";
import { CallState, Member, Message } from "../types.js";
import { motion, AnimatePresence } from "motion/react";

interface CallScreenProps {
  currentCall: CallState;
  members: { [id: string]: Member };
  userId: string;
  groupSessionId: string;
  onCloseCall: () => void;
}

// Dedicated Remote Video Feed Sub-component for individual participant streams
const RemoteVideoFeed: React.FC<{
  stream: MediaStream | null;
  name: string;
  isSmall?: boolean;
  isCameraOn?: boolean;
  isMuted?: boolean;
  peerId?: string;
  deviceType?: string;
}> = ({ stream, name, isSmall = false, isCameraOn = true, isMuted = false, peerId, deviceType }) => {
  const ref = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize status immediately if we have a live video track to prevent flicker
  const [videoActive, setVideoActive] = useState(() => {
    if (!stream) return false;
    const vTracks = stream.getVideoTracks();
    return vTracks.length > 0 && vTracks.some(t => t.enabled && t.readyState !== "ended");
  });

  useEffect(() => {
    if (!stream) {
      setVideoActive(false);
      return;
    }

    if (ref.current && ref.current.srcObject !== stream) {
      ref.current.srcObject = stream;
    }

    const checkTracks = () => {
      const vTracks = stream.getVideoTracks();
      const hasVideo = vTracks.length > 0 && vTracks.some(t => t.enabled && t.readyState !== "ended");
      setVideoActive(hasVideo);
    };

    checkTracks();
    
    // Add event listeners on both the stream and tracks to handle dynamic toggles seamlessly
    stream.addEventListener("addtrack", checkTracks);
    stream.addEventListener("removetrack", checkTracks);
    
    stream.getVideoTracks().forEach((track) => {
      track.addEventListener("unmute", checkTracks);
      track.addEventListener("mute", checkTracks);
      track.addEventListener("ended", checkTracks);
    });

    return () => {
      stream.removeEventListener("addtrack", checkTracks);
      stream.removeEventListener("removetrack", checkTracks);
      stream.getVideoTracks().forEach((track) => {
        track.removeEventListener("unmute", checkTracks);
        track.removeEventListener("mute", checkTracks);
        track.removeEventListener("ended", checkTracks);
      });
    };
  }, [stream, isCameraOn]);

  // Handle audio attachment stably
  const setAudioRef = useCallback((audioEl: HTMLAudioElement | null) => {
    audioRef.current = audioEl;
    if (audioEl && stream) {
      if (audioEl.srcObject !== stream) {
        audioEl.srcObject = stream;
      }
    }
  }, [stream]);

  // Ensure audio is muted immediately local-side if the partner has toggled their microphone off
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const showVideo = videoActive && isCameraOn;

  return (
    <div className={`relative w-full h-full bg-zinc-950 flex flex-col items-center justify-center ${isSmall ? "rounded-2xl overflow-hidden border border-zinc-800/80 shadow-2xl" : ""}`}>
      {/* Video tag is always muted so that browser does not block autoplay! */}
      {stream && (
        <video
          ref={ref}
          autoPlay
          playsInline
          muted
          className={`absolute inset-0 w-full h-full z-0 object-cover ${
            showVideo ? "block" : "hidden"
          }`}
        />
      )}

      {/* Separate audio tag for remote voice so it plays audio tracks automatically */}
      {stream && (
        <audio
          ref={setAudioRef}
          autoPlay
          playsInline
        />
      )}

      {isMuted && (
        <div className="absolute right-3 top-3 bg-red-600/90 border border-red-500/30 p-2 rounded-full text-white z-20 shadow flex items-center justify-center animate-pulse" title="Muted">
          <MicOff className="w-3.5 h-3.5" />
        </div>
      )}

      {!showVideo && (
        <div className="flex flex-col items-center gap-2 p-2 text-center z-10">
          <div className={`rounded-full bg-zinc-900 border border-zinc-805 flex items-center justify-center relative ${isSmall ? "w-10 h-10" : "w-16 h-16"}`}>
            <span className={`font-mono text-zinc-400 font-bold ${isSmall ? "text-xs" : "text-xl"}`}>
              {name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p className={`${isSmall ? "text-[10px]" : "text-xs"} font-semibold tracking-wide text-zinc-350 truncate max-w-[120px]`}>
              {isSmall ? name : `${name}'s camera is off`}
            </p>
            {!isSmall && (
              <div className="flex justify-center mt-2">
                {isMuted ? (
                  <div className="bg-red-500/15 border border-red-500/30 p-2 rounded-full text-red-400 animate-pulse" title="Muted">
                    <MicOff className="w-3.5 h-3.5" />
                  </div>
                ) : (
                  <p className="text-[10px] text-zinc-500">
                    Audio Connection Active
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Solid non-blurry non-blinking name label */}
      <div className="absolute left-3 bottom-3 bg-zinc-900/90 border border-white/5 px-2 py-0.5 rounded text-[10px] font-mono tracking-wider text-zinc-300 z-10 shadow">
        {name}
      </div>
    </div>
  );
};

export default function CallScreen({
  currentCall,
  members,
  userId,
  groupSessionId,
  onCloseCall,
}: CallScreenProps) {
  const [isMuted, setIsMuted] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [useFrontCamera, setUseFrontCamera] = useState(true);
  const [isLoudSpeaker, setIsLoudSpeaker] = useState(true);
  const [isMirrored, setIsMirrored] = useState(true);
  const [mediaError, setMediaError] = useState<string | null>(null);
  
  // Controls show/hide toggle on simple screen tap
  const [showControls, setShowControls] = useState(true);
  
  // Timer for active call
  const [timerSeconds, setTimerSeconds] = useState(0);

  // Swap state: false means Self is small/PIP and Others are full screen. true means Self is full screen and Others are small/PIP.
  const [isSelfPrimary, setIsSelfPrimary] = useState(false);

  // State for incoming SMS notification overlay (displayed at 40% intensity for 3 seconds)
  const [incomingSMS, setIncomingSMS] = useState<Message | null>(null);

  // Tracks each remote partner's mic mute and camera feed states in real-time
  const [remoteFeedsStatus, setRemoteFeedsStatus] = useState<{
    [peerId: string]: { camera: boolean; muted: boolean };
  }>({});

  useEffect(() => {
    const handleNewMessage = (e: Event) => {
      const customEvent = e as CustomEvent<Message>;
      const msg = customEvent.detail;
      if (msg && msg.senderId !== userId) {
        setIncomingSMS(msg);
      }
    };
    window.addEventListener("new-incoming-message", handleNewMessage);
    return () => window.removeEventListener("new-incoming-message", handleNewMessage);
  }, [userId]);

  useEffect(() => {
    if (!incomingSMS) return;
    const timer = setTimeout(() => {
      setIncomingSMS(null);
    }, 3000);
    return () => clearTimeout(timer);
  }, [incomingSMS]);

  // Local private display nicknames state
  const [customNames, setCustomNames] = useState<{ [id: string]: string }>(() => {
    try {
      const raw = localStorage.getItem("pg_custom_nicknames");
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    const handleUpdate = () => {
      try {
        const raw = localStorage.getItem("pg_custom_nicknames");
        setCustomNames(raw ? JSON.parse(raw) : {});
      } catch (err) {}
    };
    window.addEventListener("pg-nicknames-updated", handleUpdate);
    return () => window.removeEventListener("pg-nicknames-updated", handleUpdate);
  }, []);

  // Find active peer IDs in call (excluding self) - declared early to be available in all effects
  const peerIdsInCall = [
    currentCall.callerId,
    ...Object.entries(currentCall.answers)
      .filter(([_, answer]) => answer.status === "answered")
      .map(([mId]) => mId),
  ].filter((id) => id !== userId);

  // PIP Dragging state ref & coords
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pipRef = useRef<HTMLDivElement | null>(null);
  const [pipPos, setPipPos] = useState<{ x: number; y: number } | null>(null);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, pipX: 0, pipY: 0, pipWidth: 0, pipHeight: 0 });
  const totalMovementRef = useRef(0);

  // CALL MINIMIZATION STATE
  const [isMinimized, setIsMinimized] = useState(false);
  
  // Set synchronously inside render cycle to avoid any React update lags for gesture interceptions
  if (typeof window !== "undefined") {
    (window as any).__isCallScreenMinimized = isMinimized;
  }

  useEffect(() => {
    (window as any).__isCallScreenMinimized = isMinimized;
    if (!isMinimized) {
      window.history.pushState({ inCall: true }, "", window.location.href);
    }
  }, [isMinimized]);

  useEffect(() => {
    return () => {
      delete (window as any).__isCallScreenMinimized;
    };
  }, []);



  useEffect(() => {
    const handleMinimizeEvent = () => {
      setIsMinimized(true);
    };
    window.addEventListener("minimize-active-call", handleMinimizeEvent);
    return () => {
      window.removeEventListener("minimize-active-call", handleMinimizeEvent);
    };
  }, []);

  // Gesture slide/swipe-back to minimize
  const swipeStartX = useRef<number | null>(null);
  const swipeStartY = useRef<number | null>(null);
  const swipeStartRawX = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (touch.clientX < window.innerWidth * 0.25) { // Swipe starts on the left 25% of the screen
      swipeStartX.current = touch.clientX;
    } else {
      swipeStartX.current = null;
    }
    swipeStartY.current = touch.clientY;
    swipeStartRawX.current = touch.clientX;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    const currentX = touch.clientX;
    const currentY = touch.clientY;

    // 1. Detect solid horizontal swipe from left to right (back gesture)
    if (swipeStartX.current !== null && swipeStartY.current !== null) {
      const diffX = currentX - swipeStartX.current;
      const diffY = currentY - swipeStartY.current;
      if (diffX > 60 && Math.abs(diffY) < 40) {
        window.dispatchEvent(new CustomEvent("minimize-active-call"));
        swipeStartX.current = null;
        swipeStartY.current = null;
        swipeStartRawX.current = null;
        return;
      }
    }

    // 2. Detect vertical swipe down
    if (swipeStartY.current !== null && swipeStartRawX.current !== null) {
      const diffY = currentY - swipeStartY.current;
      const diffX = currentX - swipeStartRawX.current;
      if (diffY > 80 && Math.abs(diffX) < 60) {
        window.dispatchEvent(new CustomEvent("minimize-active-call"));
        swipeStartX.current = null;
        swipeStartY.current = null;
        swipeStartRawX.current = null;
      }
    }
  };

  const handleTouchEnd = () => {
    swipeStartX.current = null;
    swipeStartY.current = null;
    swipeStartRawX.current = null;
  };

  const minimizedRef = useRef<HTMLDivElement | null>(null);
  const [minPipPos, setMinPipPos] = useState<{ x: number; y: number } | null>(null);
  const isMinDraggingRef = useRef(false);
  const minDragStartRef = useRef({ x: 0, y: 0, pipX: 0, pipY: 0 });
  const minTotalMovementRef = useRef(0);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.type === "mousedown") return;
    const target = e.target as HTMLElement;
    if (target.closest("button")) return;

    const pipEl = pipRef.current;
    const containerEl = containerRef.current;
    if (!pipEl || !containerEl) return;

    const containerRect = containerEl.getBoundingClientRect();
    const pipRect = pipEl.getBoundingClientRect();

    const currentX = pipRect.left - containerRect.left;
    const currentY = pipRect.top - containerRect.top;

    isDraggingRef.current = true;
    totalMovementRef.current = 0;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      pipX: currentX,
      pipY: currentY,
      pipWidth: pipRect.width,
      pipHeight: pipRect.height,
    };

    setPipPos({ x: currentX, y: currentY });
    try {
      pipEl.setPointerCapture(e.pointerId);
    } catch (err) {}
    e.stopPropagation();
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const containerEl = containerRef.current;
    if (!containerEl) return;

    const containerRect = containerEl.getBoundingClientRect();

    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    totalMovementRef.current = Math.sqrt(dx * dx + dy * dy);

    let newX = dragStartRef.current.pipX + dx;
    let newY = dragStartRef.current.pipY + dy;

    // Constrain position relative to container size
    const pipWidth = dragStartRef.current.pipWidth || 170;
    const pipHeight = dragStartRef.current.pipHeight || 235;
    const maxX = containerRect.width - pipWidth;
    const maxY = containerRect.height - pipHeight;

    newX = Math.max(0, Math.min(newX, maxX));
    newY = Math.max(0, Math.min(newY, maxY));

    setPipPos({ x: newX, y: newY });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;

    if (pipRef.current) {
      try {
        pipRef.current.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }

    // Tap detected (extremely low movement threshold)
    if (totalMovementRef.current < 8) {
      setIsSelfPrimary((prev) => !prev);
    }
  };

  const handleMinPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.type === "mousedown") return;
    const target = e.target as HTMLElement;
    if (target.closest("button")) return;

    const pipEl = minimizedRef.current;
    if (!pipEl) return;

    const pipRect = pipEl.getBoundingClientRect();

    isMinDraggingRef.current = true;
    minTotalMovementRef.current = 0;
    minDragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      pipX: pipRect.left,
      pipY: pipRect.top,
    };

    try {
      pipEl.setPointerCapture(e.pointerId);
    } catch (err) {}
    e.stopPropagation();
  };

  const handleMinPointerMove = (e: React.PointerEvent) => {
    if (!isMinDraggingRef.current) return;

    const dx = e.clientX - minDragStartRef.current.x;
    const dy = e.clientY - minDragStartRef.current.y;

    minTotalMovementRef.current = Math.sqrt(dx * dx + dy * dy);

    // Calculate position
    let newX = minDragStartRef.current.pipX + dx;
    let newY = minDragStartRef.current.pipY + dy;

    // Bounds check
    const isMobile = window.innerWidth < 640;
    const pipWidth = isMobile ? 120 : 150;
    const pipHeight = isMobile ? 170 : 210;

    const maxX = window.innerWidth - pipWidth - 8;
    const maxY = window.innerHeight - pipHeight - 8;

    newX = Math.max(8, Math.min(newX, maxX));
    newY = Math.max(8, Math.min(newY, maxY));

    setMinPipPos({ x: newX, y: newY });
    e.stopPropagation();
  };

  const handleMinPointerUp = (e: React.PointerEvent) => {
    if (!isMinDraggingRef.current) return;
    isMinDraggingRef.current = false;
    
    if (minimizedRef.current) {
      try {
        minimizedRef.current.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }
    e.stopPropagation();
  };

  const handleMinClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (minTotalMovementRef.current < 8) {
      setIsMinimized(false);
    }
  };

  // Local streaming references
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);

  // Robust callback ref to handle instant source binding on mount and swaps without flickering
  const setSelfVideoRef = useCallback((el: HTMLVideoElement | null) => {
    videoRef.current = el;
    if (el && localStream) {
      if (el.srcObject !== localStream) {
        el.srcObject = localStream;
      }
    }
  }, [localStream]);

  // Re-bind source when the stream changes
  useEffect(() => {
    if (videoRef.current && localStream) {
      if (videoRef.current.srcObject !== localStream) {
        videoRef.current.srcObject = localStream;
      }
    }
  }, [localStream]);

  // WebRTC Multi-user Call Streaming State & Peer Connections
  const [remotePeerStreams, setRemotePeerStreams] = useState<{ [peerId: string]: MediaStream }>({});
  const peerConnectionsRef = useRef<{ [peerId: string]: RTCPeerConnection }>({});

  const sendSignal = (to: string, type: string, payload: any) => {
    fetch("/api/group/call/signal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from: userId, to, type, payload }),
    }).catch((err) => console.warn("Failed to send WebRTC signal:", err));
  };

  const getOrCreatePeerConnection = (peerId: string) => {
    if (peerConnectionsRef.current[peerId]) {
      return peerConnectionsRef.current[peerId];
    }

    console.log(`Setting up RTCPeerConnection for partner ${peerId}`);
    const config = {
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" },
        { urls: "stun:stun2.l.google.com:19302" },
      ],
    };

    const pc = new RTCPeerConnection(config);
    peerConnectionsRef.current[peerId] = pc;

    // Attach local micro/video tracks to the peer connection
    const currentLocalStream = localStream || streamRef.current;
    if (currentLocalStream) {
      currentLocalStream.getTracks().forEach((track) => {
        try {
          pc.addTrack(track, currentLocalStream);
        } catch (e) {}
      });
    }

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        sendSignal(peerId, "candidate", event.candidate);
      }
    };

    pc.ontrack = (event) => {
      console.log(`Live track registered: ${event.track.kind} for partner: ${peerId}`);
      if (event.streams && event.streams[0]) {
        setRemotePeerStreams((prev) => ({
          ...prev,
          [peerId]: event.streams[0],
        }));
      } else {
        setRemotePeerStreams((prev) => {
          const existingStream = prev[peerId] || new MediaStream();
          if (!existingStream.getTracks().find(t => t.id === event.track.id)) {
            existingStream.addTrack(event.track);
          }
          return {
            ...prev,
            [peerId]: existingStream,
          };
        });
      }
    };

    return pc;
  };

  const handleIncomingSignal = async (sig: { from: string; type: string; payload: any }) => {
    const peerId = sig.from;
    const { type, payload } = sig;

    if (type === "feed-status") {
      if (payload) {
        setRemoteFeedsStatus((prev) => ({
          ...prev,
          [peerId]: {
            camera: payload.camera === true,
            muted: payload.muted === true,
          },
        }));
      }
      return;
    }

    try {
      const pc = getOrCreatePeerConnection(peerId);

      if (type === "offer") {
        await pc.setRemoteDescription(new RTCSessionDescription(payload));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        sendSignal(peerId, "answer", pc.localDescription);
      } else if (type === "answer") {
        await pc.setRemoteDescription(new RTCSessionDescription(payload));
      } else if (type === "candidate") {
        if (payload) {
          await pc.addIceCandidate(new RTCIceCandidate(payload));
        }
      } else if (type === "renegotiate-request") {
        if (userId < peerId) {
          if (pc.signalingState === "stable") {
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            sendSignal(peerId, "offer", pc.localDescription);
          }
        }
      }
    } catch (e) {
      console.warn(`Error handling incoming WebRTC signal ${type} from ${peerId}:`, e);
    }
  };

  const stopAllMediaOutputsAndHardware = () => {
    // 1. Shunt off WebRTC Peer connections
    Object.entries(peerConnectionsRef.current).forEach(([_, pc]) => {
      try {
        const conn = pc as RTCPeerConnection;
        conn.close();
      } catch (e) {}
    });
    peerConnectionsRef.current = {};
    setRemotePeerStreams({});

    // 2. Clear signaling queue on the server
    fetch("/api/group/call/signal/clear", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    }).catch(() => {});

    // 3. Shut off camera & microphone tracks
    if (streamRef.current) {
      if ((streamRef.current as any)._canvasCleanup) {
        try {
          (streamRef.current as any)._canvasCleanup();
        } catch (e) {}
      }
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.enabled = false;
          track.stop();
        } catch (e) {
          console.warn("Error stopping track:", e);
        }
      });
      streamRef.current = null;
    }
    setLocalStream(null);

    // 4. Shut off video element feed display
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    // 5. Robustly shut off speaker sound from all audio/video elements in document
    if (typeof document !== "undefined") {
      const allMediaElements = document.querySelectorAll("audio, video");
      allMediaElements.forEach((el) => {
        try {
          const mediaEl = el as HTMLMediaElement;
          mediaEl.pause();
          mediaEl.srcObject = null;
          mediaEl.src = "";
          mediaEl.load();
        } catch (e) {
          console.warn("Error clearing media element:", e);
        }
      });
    }

    // 6. Mute any pending speech synthesis if active
    if (typeof window !== "undefined" && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
        console.warn("Error cancelling speech:", e);
      }
    }
  };

  // Stop camera stream on unmount and enforce full hardware disablement
  useEffect(() => {
    return () => {
      stopAllMediaOutputsAndHardware();
    };
  }, []);

  // Poll for incoming WebRTC signaling candidates and descriptions
  useEffect(() => {
    const pollSignals = () => {
      fetch(`/api/group/call/signals/${userId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.signals) {
            data.signals.forEach((sig: any) => {
              handleIncomingSignal(sig);
            });
          }
        })
        .catch((err) => console.warn("Error polling signaling server:", err));
    };

    const interval = setInterval(pollSignals, 800);
    return () => clearInterval(interval);
  }, [userId]);

  // Broadcast our own media feed status (camera, mic) to other peers whenever they change
  useEffect(() => {
    peerIdsInCall.forEach((peerId) => {
      sendSignal(peerId, "feed-status", { camera: isCameraOn, muted: isMuted });
    });
  }, [isCameraOn, isMuted, peerIdsInCall.join(",")]);

  // Sync mute state on microphone tracks
  useEffect(() => {
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = !isMuted;
      });
    }
  }, [isMuted]);

  // Handle camera toggle with stream release protection (pure live feed only)
  useEffect(() => {
    let active = true;
    setMediaError(null);

    // Release any previous stream first
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch (e) {}
      });
      streamRef.current = null;
      setLocalStream(null);
    }

    if (isCameraOn) {
      const mode = useFrontCamera ? "user" : "environment";
      navigator.mediaDevices
        .getUserMedia({
          video: { facingMode: mode },
          audio: true,
        })
        .then((stream) => {
          if (!active) {
            stream.getTracks().forEach((track) => {
              try {
                track.stop();
              } catch (e) {}
            });
            return;
          }
          streamRef.current = stream;
          setLocalStream(stream);
          // Apply initial mute state if set
          stream.getAudioTracks().forEach((track) => {
            track.enabled = !isMuted;
          });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch((err) => {
          console.warn("Could not load real live camera feed. Scanning for audio-only now.", err);
          if (!active) return;
          
          // Request pure live audio only (no canvas emulation mixed in)
          navigator.mediaDevices
            .getUserMedia({ video: false, audio: true })
            .then((audioStream) => {
              if (!active) {
                audioStream.getTracks().forEach(t => t.stop());
                return;
              }
              streamRef.current = audioStream;
              setLocalStream(audioStream);
              audioStream.getAudioTracks().forEach((track) => {
                track.enabled = !isMuted;
              });
              setMediaError("Camera offline or permission denied. Microphone active.");
            })
            .catch((audioErr) => {
              console.warn("Pure live feeds: both mic and camera are blocked or disabled", audioErr);
              if (!active) return;
              setMediaError("Camera and Microphone both blocked or offline.");
            });
        });
    } else {
      // Just microphone stream when video is disabled
      navigator.mediaDevices
        .getUserMedia({
          video: false,
          audio: true,
        })
        .then((stream) => {
          if (!active) {
            stream.getTracks().forEach((track) => {
              try {
                track.stop();
              } catch (e) {}
            });
            return;
          }
          streamRef.current = stream;
          setLocalStream(stream);
          stream.getAudioTracks().forEach((track) => {
            track.enabled = !isMuted;
          });
        })
        .catch((err) => {
          console.warn("Could not load pure audio devices:", err);
          if (active) {
            setMediaError("Microphone feed blocked or unavailable.");
          }
        });

      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    }

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => {
          try {
            track.stop();
          } catch (e) {}
        });
        streamRef.current = null;
        setLocalStream(null);
      }
    };
  }, [isCameraOn, useFrontCamera]);

  // Active call duration timer
  useEffect(() => {
    const interval = setInterval(() => {
      setTimerSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Auto-initiate links with other participants in call
  useEffect(() => {
    peerIdsInCall.forEach(async (peerId) => {
      // Small stable tiebreaker: smaller ID initiates offer
      if (userId < peerId) {
        const pc = getOrCreatePeerConnection(peerId);
        if (pc.signalingState === "stable") {
          try {
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            sendSignal(peerId, "offer", pc.localDescription);
          } catch (e) {
            console.warn(`Failed to create initiation offer to ${peerId}:`, e);
          }
        }
      }
    });

    // Close and remove peer connections for those who withdrew/disconnected
    Object.keys(peerConnectionsRef.current).forEach((peerId) => {
      if (!peerIdsInCall.includes(peerId)) {
        try {
          peerConnectionsRef.current[peerId].close();
        } catch (e) {}
        delete peerConnectionsRef.current[peerId];
        setRemotePeerStreams((prev) => {
          const next = { ...prev };
          delete next[peerId];
          return next;
        });
      }
    });
  }, [peerIdsInCall.join(","), localStream]);

  // Sync track mutations (mute/camera toggling) dynamically to all active connections
  useEffect(() => {
    if (!localStream) return;
    const stream = localStream;

    Object.entries(peerConnectionsRef.current).forEach(([_, pc]) => {
      const conn = pc as RTCPeerConnection;
      const senders = conn.getSenders();
      stream.getTracks().forEach((track) => {
        const sender = senders.find((s) => s.track && s.track.kind === track.kind);
        if (sender) {
          sender.replaceTrack(track).catch((err) => {
            console.warn("Could not replace track dynamically:", err);
          });
        } else {
          try {
            conn.addTrack(track, stream);
          } catch (e) {}
        }
      });
    });

    // Notify peers that our feed status or stream tracks changed & we should renegotiate
    peerIdsInCall.forEach((peerId) => {
      sendSignal(peerId, "renegotiate-request", {});
    });
  }, [isCameraOn, useFrontCamera, isMuted, localStream, peerIdsInCall.join(",")]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const handleScreenTap = (e: React.MouseEvent) => {
    // Prevent hiding controls if they clicked buttons
    const target = e.target as HTMLElement;
    if (target.closest("button")) return;
    setShowControls((prev) => !prev);
  };

  const handleEndCallLocal = () => {
    // Explicitly shut off all media hardware devices immediately (microphone, camera, speaker output)
    stopAllMediaOutputsAndHardware();

    // End and wipe the call state
    fetch("/api/group/call/cleanup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupSessionId }),
    }).then(() => {
      onCloseCall();
    });
  };

  const renderSelfFeed = (isSmall: boolean) => {
    const hasVideo = localStream && localStream.getVideoTracks().length > 0;
    return (
      <div className={`relative w-full h-full bg-zinc-950 flex flex-col items-center justify-center ${isSmall ? "rounded-2xl overflow-hidden border border-zinc-800/50 shadow-lg" : ""}`}>
        {isCameraOn && hasVideo ? (
          <video
            ref={setSelfVideoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover absolute inset-0 z-0 ${isMirrored ? "scale-x-[-1]" : ""}`}
          />
        ) : (
          <div className="flex flex-col items-center gap-2 p-2 text-center z-10">
            <div className={`rounded-full bg-zinc-900 border border-zinc-850 flex items-center justify-center relative ${isSmall ? "w-10 h-10" : "w-16 h-16"}`}>
              <span className={`font-mono text-amber-400 font-bold ${isSmall ? "text-sm" : "text-2xl"}`}>#</span>
            </div>
            <div className="text-center md:max-w-xs">
              <p className={`${isSmall ? "text-[10px]" : "text-xs"} font-semibold tracking-wide text-zinc-350`}>
                {isCameraOn ? "Waiting for Camera Feed" : "Camera Off"}
              </p>
              {mediaError && !isSmall && (
                <p className="text-[10px] text-red-400 mt-1 px-2">{mediaError}</p>
              )}
              {!mediaError && !isSmall && (
                <p className="text-[9px] text-zinc-500 mt-0.5">Status: Live Feed Active</p>
              )}
            </div>
          </div>
        )}

        {/* Solid steady 'You' label */}
        <div className="absolute left-3 bottom-3 bg-zinc-900/90 border border-white/5 px-2 py-0.5 rounded text-[10px] font-mono tracking-wider text-zinc-300 z-10 shadow">
          You
        </div>

        {/* Small floating mic indicator if muted */}
        {isMuted && (
          <div className="absolute top-3 right-3 bg-red-600/90 text-white rounded-full p-2 z-10 shadow-md">
            <MicOff className="w-3.5 h-3.5" />
          </div>
        )}
      </div>
    );
  };

  const renderOthersFeeds = (isSmall: boolean) => {
    return (
      <div className={`w-full h-full grid gap-3 ${
        isSmall 
          ? "grid-cols-1" 
          : peerIdsInCall.length === 1 
          ? "grid-cols-1" 
          : "grid-cols-2"
      } items-center justify-center p-2`}>
        {peerIdsInCall.map((peerId) => {
          const member = members[peerId];
          const stream = remotePeerStreams[peerId];
          const feedStatus = remoteFeedsStatus[peerId] || { camera: true, muted: false };
          return (
            <RemoteVideoFeed
              key={peerId}
              stream={stream || null}
              name={member ? (customNames[peerId] || member.name) : "Peer Endpoint"}
              isSmall={isSmall}
              isCameraOn={feedStatus.camera}
              isMuted={feedStatus.muted}
              peerId={peerId}
              deviceType={member?.deviceType}
            />
          );
        })}
      </div>
    );
  };

  // Determine actual participant numbers (everyone in call)
  const connectedAnswers = Object.entries(currentCall.answers).filter(
    ([_, s]) => s.status === "answered"
  ).length;
  const isGroup = connectedAnswers + 1 > 2;

  // Check if anyone has their camera turned on (local or remote)
  const isAnyRemoteCameraOn = Object.entries(remotePeerStreams).some(([peerId, stream]) => {
    const isExplicitlyOn = remoteFeedsStatus[peerId] ? remoteFeedsStatus[peerId].camera : true;
    if (!isExplicitlyOn) return false;
    if (!stream) return false;
    const tracks = (stream as MediaStream).getVideoTracks();
    return tracks.some((t) => t.enabled && t.readyState === "live");
  });
  
  const isVideoCall = isCameraOn || isAnyRemoteCameraOn;

  if (isMinimized) {
    return (
      <div
        ref={minimizedRef}
        onPointerDown={handleMinPointerDown}
        onPointerMove={handleMinPointerMove}
        onPointerUp={handleMinPointerUp}
        onClick={handleMinClick}
        style={
          minPipPos
            ? { left: `${minPipPos.x}px`, top: `${minPipPos.y}px`, position: "fixed" }
            : { right: "20px", bottom: "80px", position: "fixed" }
        }
        className="w-[120px] h-[170px] sm:w-[150px] sm:h-[210px] bg-zinc-950 border border-amber-500/80 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.85)] z-[9999] overflow-hidden select-none touch-none animate-fade-in group hover:border-amber-400 active:scale-95 transition-all cursor-grab active:cursor-grabbing flex flex-col justify-between"
      >
        <div className="absolute inset-0 w-full h-full pointer-events-none z-0">
          {peerIdsInCall.length === 0 ? renderSelfFeed(true) : renderOthersFeeds(true)}
        </div>

        <div className="absolute top-2 left-2 right-2 flex items-center justify-between z-10 pointer-events-none">
          <div className="bg-black/75 px-1.5 py-0.5 rounded-full text-[8px] font-mono text-zinc-300 flex items-center gap-1 border border-white/5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>{formatTimer(timerSeconds)}</span>
          </div>
        </div>

        <div className="absolute bottom-2 left-1.5 right-1.5 flex flex-col gap-0.5 z-10 pointer-events-none text-center">
          <div className="bg-zinc-900/95 border border-white/5 py-0.5 px-1 rounded text-[8px] sm:text-[9px] font-mono tracking-wide text-zinc-200 truncate shadow">
            {peerIdsInCall.length === 0 ? "You (Solo)" : `${customNames[peerIdsInCall[0]] || members[peerIdsInCall[0]]?.name || "Peer"} (+${peerIdsInCall.length})`}
          </div>
          <p className="text-[7px] text-amber-500 font-mono tracking-wider uppercase group-hover:text-amber-400 transition-colors drop-shadow">
            Tap to maximize
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={handleScreenTap}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="absolute inset-0 bg-black z-50 overflow-hidden animate-fade-in text-white select-none"
    >

      {/* Incoming SMS Notification Overlay in Call Screen (40% intensity for 3 seconds, top-left corner, down 4cm, very small compact styling) */}
      <AnimatePresence>
        {incomingSMS && (
          <motion.div
            initial={{ opacity: 0, x: -15, scale: 0.9 }}
            animate={{ opacity: 0.4, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -10, scale: 0.9 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            style={{ opacity: 0.4 }}
            className="absolute top-[151px] left-6 max-w-[200px] z-[99] bg-zinc-900/95 border border-zinc-800/90 rounded-xl p-2 shadow-xl backdrop-blur-md flex items-center gap-2 pointer-events-none"
          >
            <div className="w-5 h-5 rounded-md bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 select-none text-xs">
              💬
            </div>
            <div className="flex-1 min-w-0 text-left">
              <h4 className="text-[10px] font-bold text-white truncate leading-tight">
                {customNames[incomingSMS.senderId] || incomingSMS.senderName || "Member"}
              </h4>
              <p className="text-[9px] text-zinc-300 truncate leading-tight font-sans">
                {incomingSMS.isEmojiSticker ? "Sticker" : incomingSMS.text}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Immersive Fullscreen Camera Feed Stage */}
      <div className="absolute inset-0 w-full h-full z-0">
        {peerIdsInCall.length === 0 ? (
          <div className="w-full h-full relative animate-fade-in">
            {renderSelfFeed(false)}
          </div>
        ) : (
          <div
            ref={containerRef}
            className="w-full h-full relative bg-zinc-950"
          >
            {/* Primary / Background large-sized covering view */}
            <div className="absolute inset-0 w-full h-full z-0">
              {isSelfPrimary ? renderSelfFeed(false) : renderOthersFeeds(false)}
            </div>

            {/* PIP / Draggable Floating picture-in-picture View */}
            <div
              ref={pipRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className="absolute z-30 touch-none cursor-grab active:cursor-grabbing select-none w-[110px] h-[155px] sm:w-[170px] sm:h-[235px] rounded-2xl overflow-hidden border border-zinc-800/85 bg-zinc-950 shadow-2xl transition-[border] duration-300 hover:border-amber-500/50"
              style={
                pipPos
                  ? { left: `${pipPos.x}px`, top: `${pipPos.y}px` }
                  : { right: "12px", bottom: "115px" }
              }
            >
              <div className="w-full h-full pointer-events-none relative">
                {isSelfPrimary ? renderOthersFeeds(true) : renderSelfFeed(true)}
                {/* Visual tooltip hint */}
                <div className="absolute top-1.5 bg-black/50 text-[8px] text-zinc-350 px-1 border border-white/5 rounded left-1/2 -translate-x-1/2 tracking-wider uppercase font-mono">
                  Tap Swap
                </div>
              </div>

              {/* Premium small logo switch for camera preview system into full screen */}
              <button
                onPointerDown={(e) => {
                  e.stopPropagation(); // Avoid triggering PIP container drag triggers
                }}
                onClick={(e) => {
                  e.stopPropagation(); // Prevent event bubbling
                  setIsSelfPrimary((prev) => !prev);
                }}
                className="absolute top-2 right-2 z-45 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-500 hover:bg-amber-400 active:scale-90 text-black flex items-center justify-center shadow-lg shadow-amber-500/40 border border-amber-300 pointer-events-auto transition-all cursor-pointer group"
                title={isSelfPrimary ? "Switch back to others in full screen" : "Switch camera preview to full screen"}
               >
                {isSelfPrimary ? (
                  <Minimize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 font-bold transition-transform group-hover:scale-110" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 font-bold transition-transform group-hover:scale-110" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Top Bar Call Header Overlayed */}
      <div className={`absolute top-0 left-0 right-0 z-40 p-4 bg-gradient-to-b from-black/90 to-transparent flex flex-col gap-3 transition-all duration-300 ${showControls ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-12"}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-2.5 h-2.5 rounded-full shadow-md ${isVideoCall ? "bg-emerald-500 shadow-emerald-500/50" : "bg-amber-400 shadow-amber-400/50"}`} />
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-350">
              {isVideoCall ? "Video Call Active" : "Voice Call Active"}
            </span>
          </div>
          <div className="flex items-center gap-1 bg-white/10 hover:bg-white/15 px-3 py-1 rounded-full text-xs font-medium border border-white/5 transition-all">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-mono">{formatTimer(timerSeconds)}</span>
          </div>
        </div>

        {/* Long Minimize button stretching from left side screen to right side screen */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            window.dispatchEvent(new CustomEvent("minimize-active-call"));
          }}
          className="w-full bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-black font-bold text-xs tracking-widest uppercase py-2.5 px-4 rounded-xl shadow-lg border border-amber-300 flex items-center justify-center gap-2 transition-all cursor-pointer pointer-events-auto shadow-amber-500/10"
          title="Minimize Call Feed"
        >
          <ChevronDown className="w-4 h-4 stroke-[3]" />
          <span>MINIMIZE CALL FEED</span>
        </button>
      </div>

      {/* Other Participants floating small bar placed at the top of the viewport */}
      <div className={`absolute top-16 left-1/2 -translate-x-1/2 z-40 bg-zinc-950/80 backdrop-blur-md rounded-full px-3 py-1 border border-zinc-800/80 flex items-center gap-2 shadow-xl transition-all duration-300 ${showControls ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"}`}>
        <Users className="w-3.5 h-3.5 text-amber-500 font-bold" />
        <span className="text-[10px] font-mono text-zinc-300 tracking-wider">PEERS ({connectedAnswers})</span>
        {Object.keys(currentCall.answers).length > 0 && (
          <>
            <div className="h-3 w-[1px] bg-white/15" />
            <div className="flex items-center gap-1">
              {Object.entries(currentCall.answers).map(([mId, state]) => {
                const member = members[mId];
                if (!member) return null;
                return (
                  <div
                    key={mId}
                    className={`px-2 py-0.5 rounded-full text-[9px] font-mono tracking-tight flex items-center gap-1 ${
                      state.status === "answered"
                        ? "bg-emerald-500/25 text-emerald-300 border border-emerald-500/20"
                        : state.status === "rejected"
                        ? "bg-red-500/25 text-red-300 border border-red-500/20"
                        : "bg-amber-500/25 text-amber-350 border border-amber-500/20"
                    }`}
                  >
                    <span>{(customNames[mId] || member.name).substring(0, 8)}</span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Floating Calling Control Action Buttons OVERWRITTEN directly on camera screen */}
      <div className={`absolute bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-black/95 via-black/45 to-transparent p-6 pb-8 flex flex-col items-center justify-center gap-3.5 transition-all duration-300 ${showControls ? "opacity-100 translate-y-0" : "opacity-0 translate-y-16 pointer-events-none"}`}>
        <p className="text-center text-[10px] text-zinc-400 pointer-events-none uppercase tracking-widest font-mono">
          Tap free space to toggle controls
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
          <div className="flex flex-col items-center gap-1">
            <button
              onClick={() => setIsMuted((p) => !p)}
              className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full border flex items-center justify-center transition-all shadow-lg text-white hover:scale-105 active:scale-95 cursor-pointer ${
                isMuted
                  ? "bg-red-500/25 border-red-500 text-red-500"
                  : "bg-zinc-900/90 border-white/10 hover:bg-zinc-800"
              }`}
              title="mute"
            >
              {isMuted ? <MicOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Mic className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
            <span className="text-[8px] font-mono uppercase tracking-wider text-zinc-450">mute</span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <button
              onClick={() => setIsCameraOn((p) => !p)}
              className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full border flex items-center justify-center transition-all shadow-lg text-white hover:scale-105 active:scale-95 cursor-pointer ${
                !isCameraOn
                  ? "bg-red-500/25 border-red-500 text-red-400"
                  : "bg-zinc-900/90 border-white/10 hover:bg-zinc-800"
              }`}
              title="camera"
            >
              {isCameraOn ? <Video className="w-4 h-4 sm:w-5 sm:h-5" /> : <VideoOff className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
            <span className="text-[8px] font-mono uppercase tracking-wider text-zinc-455">camera</span>
          </div>

          {isCameraOn && (
            <div className="flex flex-col items-center gap-1 animate-fade-in">
              <button
                onClick={() => setUseFrontCamera((p) => !p)}
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border border-white/10 bg-zinc-900/90 hover:bg-zinc-800 flex items-center justify-center shadow-lg transition-all text-white hover:scale-105 active:scale-95 cursor-pointer"
                title="flip camera"
              >
                <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <span className="text-[8px] font-mono uppercase tracking-wider text-zinc-450">flip</span>
            </div>
          )}

          {isCameraOn && (
            <div className="flex flex-col items-center gap-1 animate-fade-in">
              <button
                onClick={() => setIsMirrored((m) => !m)}
                className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full border flex items-center justify-center shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer ${
                  isMirrored
                    ? "bg-amber-500/25 border-amber-500 text-amber-400"
                    : "bg-zinc-900/90 border-white/10 text-white hover:bg-zinc-800"
                }`}
                title="mirror camera"
              >
                <FlipHorizontal className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <span className="text-[8px] font-mono uppercase tracking-wider text-zinc-450">mirror</span>
            </div>
          )}

          <div className="flex flex-col items-center gap-1">
            <button
              onClick={() => setIsLoudSpeaker((p) => !p)}
              className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full border flex items-center justify-center transition-all shadow-lg text-white hover:scale-105 active:scale-95 cursor-pointer ${
                isLoudSpeaker
                  ? "bg-amber-500/25 border-amber-500 text-amber-400"
                  : "bg-zinc-900/90 border-white/10 hover:bg-zinc-800"
              }`}
              title="speaker"
            >
              {isLoudSpeaker ? <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" /> : <Volume1 className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
            <span className="text-[8px] font-mono uppercase tracking-wider text-zinc-450">speaker</span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <button
              onClick={handleEndCallLocal}
              className="w-11 h-11 sm:w-12 sm:h-12 bg-red-600 hover:bg-red-500 rounded-full flex items-center justify-center text-white shadow-xl hover:shadow-red-500/20 shadow-red-600/30 hover:scale-105 active:scale-95 transition-all cursor-pointer"
              title="Disconnect Call"
            >
              <PhoneOff className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <span className="text-[8px] font-mono uppercase tracking-wider text-red-500 font-bold">End</span>
          </div>
        </div>
      </div>

    </div>
  );
}
