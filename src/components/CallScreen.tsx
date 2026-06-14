import React, { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Video, VideoOff, RefreshCw, Volume2, Volume1, PhoneOff, Users, Play, Clock } from "lucide-react";
import { CallState, Member } from "../types.js";

interface CallScreenProps {
  currentCall: CallState;
  members: { [id: string]: Member };
  userId: string;
  groupSessionId: string;
  onCloseCall: () => void;
}

export default function CallScreen({
  currentCall,
  members,
  userId,
  groupSessionId,
  onCloseCall,
}: CallScreenProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [useFrontCamera, setUseFrontCamera] = useState(true);
  const [isLoudSpeaker, setIsLoudSpeaker] = useState(true);
  
  // Controls show/hide toggle on simple screen tap
  const [showControls, setShowControls] = useState(true);
  
  // Timer for active call
  const [timerSeconds, setTimerSeconds] = useState(0);

  // Warning popup states for 1m 2s (62 seconds) duration reached
  const [showDurationPopup, setShowDurationPopup] = useState(false);
  const hasShownDurationPopup = useRef(false);

  // Local streaming references
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Stop camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Handle camera toggle
  useEffect(() => {
    if (isCameraOn) {
      const mode = useFrontCamera ? "user" : "environment";
      navigator.mediaDevices
        .getUserMedia({
          video: { facingMode: mode },
          audio: true,
        })
        .then((stream) => {
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch((err) => {
          console.warn("Could not load video input devices:", err);
        });
    } else {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    }
  }, [isCameraOn, useFrontCamera]);

  // Active call duration timer: displays duration warning popup at exactly 62s (1 min 2s).
  // The call continues running; only manual End Call terminates it.
  useEffect(() => {
    const interval = setInterval(() => {
      setTimerSeconds((prev) => {
        const next = prev + 1;
        if (next === 62 && !hasShownDurationPopup.current) {
          setShowDurationPopup(true);
          hasShownDurationPopup.current = true;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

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
    // End and wipe the call state
    fetch("/api/group/call/cleanup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupSessionId }),
    }).then(() => {
      onCloseCall();
    });
  };

  // Determine actual participant numbers (everyone in call)
  const connectedAnswers = Object.entries(currentCall.answers).filter(
    ([_, s]) => s.status === "answered"
  ).length;
  const isGroup = connectedAnswers + 1 > 2;

  return (
    <div
      onClick={handleScreenTap}
      className="absolute inset-0 bg-black z-50 flex flex-col justify-between overflow-hidden animate-fade-in text-white select-none"
    >
      {/* Top Bar Call Header */}
      <div className={`p-4 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between transition-all duration-300 ${showControls ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-10"}`}>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
            {isGroup ? "Group Call Active" : "Private Line Call"}
          </span>
        </div>
        <div className="flex items-center gap-1 bg-white/10 hover:bg-white/15 px-3 py-1 rounded-full text-xs font-medium border border-white/5 transition-all">
          <Clock className="w-3.5 h-3.5 text-amber-400" />
          <span>{formatTimer(timerSeconds)}</span>
        </div>
      </div>

      {/* Main Calling Stage */}
      <div className="flex-1 relative flex items-center justify-center">
        {/* Dynamic Multi-user Display Stages */}
        <div className="absolute inset-0 w-full h-full p-4 flex flex-col items-center justify-center gap-4">
          {/* Main camera container (Self Feed) */}
          <div className="relative w-full h-full max-w-md bg-zinc-950 rounded-2xl overflow-hidden border border-zinc-800/80 shadow-2xl flex flex-col items-center justify-center">
            {isCameraOn ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover scale-x-[-1]"
              />
            ) : (
              <div className="flex flex-col items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-zinc-850 border border-zinc-800 flex items-center justify-center relative">
                  <div className="absolute inset-0 rounded-full border border-amber-500/30 animate-ping" />
                  <span className="text-3xl font-mono text-amber-400">#</span>
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold tracking-wide text-zinc-300">Your Video holds hidden</p>
                  <p className="text-xs text-zinc-500 mt-1">Status: Audio Line Activated</p>
                </div>
              </div>
            )}

            {/* Overlay indicators on the frame */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between bg-black/60 backdrop-blur-md p-3 rounded-xl border border-white/5">
              <div>
                <p className="text-xs font-semibold text-white truncate">You (Peer Node)</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span className="text-[10px] text-emerald-400 font-mono tracking-wider">Broadcasting</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {isMuted && (
                  <div className="bg-red-500/20 text-red-400 p-1.5 rounded-lg text-xs">
                    <MicOff className="w-3.5 h-3.5" />
                  </div>
                )}
                {!isLoudSpeaker && (
                  <div className="bg-zinc-800 text-amber-400 p-1.5 rounded-lg text-xs">
                    🔊 Loud Offline
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Connected Peers Small Floating Panel */}
          <div className="w-full max-w-sm bg-zinc-900/90 backdrop-blur-md rounded-2xl p-3 border border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-400" />
              <div>
                <p className="text-xs font-medium text-zinc-100">Other Participants</p>
                <p className="text-[10px] text-zinc-400">Total answered: {connectedAnswers}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {Object.entries(currentCall.answers).map(([mId, state], index) => {
                const member = members[mId];
                if (!member) return null;
                return (
                  <div
                    key={mId}
                    className={`px-2 py-1 rounded text-[10px] font-mono tracking-tight flex items-center gap-1 ${
                      state.status === "answered"
                        ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
                        : state.status === "rejected"
                        ? "bg-red-500/10 text-red-400 border border-red-500/30"
                        : "bg-amber-500/10 text-amber-300 border border-amber-500/30 animate-pulse"
                    }`}
                  >
                    <span>{member.name.substring(0, 5)}</span>
                    <span className="text-[8px]">({state.status === "answered" ? "In" : state.status})</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Tap Instruction Bubble */}
      {showControls && (
        <p className="text-center text-[10px] text-zinc-500 my-1 pointer-events-none uppercase tracking-wide">
          Tap free space to toggle camera controls
        </p>
      )}

      {/* Floating Calling Control Action Switches */}
      <div className={`p-6 bg-gradient-to-t from-black to-transparent flex flex-wrap items-center justify-center gap-4 transition-all duration-300 ${showControls ? "opacity-100 translate-y-0" : "opacity-0 translate-y-20 pointer-events-none"}`}>
        <button
          onClick={() => setIsMuted((p) => !p)}
          className={`w-12 h-12 rounded-full border flex items-center justify-center transition-all shadow-lg text-white hover:scale-105 active:scale-95 cursor-pointer ${
            isMuted
              ? "bg-red-500/20 border-red-500 text-red-500"
              : "bg-zinc-900 border-zinc-800 hover:bg-zinc-805"
          }`}
          title="Mute Audio"
        >
          {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        <button
          onClick={() => setIsCameraOn((p) => !p)}
          className={`w-12 h-12 rounded-full border flex items-center justify-center transition-all shadow-lg text-white hover:scale-105 active:scale-95 cursor-pointer ${
            !isCameraOn
              ? "bg-red-500/20 border-red-500 text-red-400"
              : "bg-zinc-900 border-zinc-800 hover:bg-zinc-805"
          }`}
          title="Toggle Front/Back Camera View"
        >
          {isCameraOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
        </button>

        {isCameraOn && (
          <button
            onClick={() => setUseFrontCamera((p) => !p)}
            className="w-12 h-12 rounded-full border border-zinc-800 bg-zinc-900 hover:bg-zinc-805 flex items-center justify-center shadow-lg transition-all text-white hover:scale-105 active:scale-95 cursor-pointer"
            title="Switch Video Direction"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        )}

        <button
          onClick={() => setIsLoudSpeaker((p) => !p)}
          className={`w-12 h-12 rounded-full border flex items-center justify-center transition-all shadow-lg text-white hover:scale-105 active:scale-95 cursor-pointer ${
            isLoudSpeaker
              ? "bg-amber-500/20 border-amber-500 text-amber-400"
              : "bg-zinc-900 border-zinc-800 hover:bg-zinc-805"
          }`}
          title="Toggle Loud Speaker Mode"
        >
          {isLoudSpeaker ? <Volume2 className="w-5 h-5" /> : <Volume1 className="w-5 h-5" />}
        </button>

        <button
          onClick={handleEndCallLocal}
          className="w-14 h-14 bg-red-600 hover:bg-red-500 rounded-full flex items-center justify-center text-white shadow-xl hover:shadow-red-500/20 shadow-red-600/30 hover:scale-105 active:scale-95 transition-all ml-4 cursor-pointer"
          title="Disconnect Call Line"
        >
          <PhoneOff className="w-6 h-6" />
        </button>
      </div>

      {/* 1m 2s Duration Milestone Alert Pop-up */}
      {showDurationPopup && (
        <div id="call_duration_alert_modal" className="absolute inset-0 bg-black/85 backdrop-blur-md z-[60] flex items-center justify-center p-6 animate-fade-in">
          <div className="w-full max-w-sm bg-zinc-950 border border-amber-500/30 rounded-2xl p-6 shadow-2xl relative text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 mx-auto animate-bounce">
              <Clock className="w-6 h-6" />
            </div>
            
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-zinc-100 uppercase tracking-widest font-mono">
                Call Period Milestone
              </h3>
              <p className="text-[11px] text-zinc-300 font-mono leading-relaxed">
                You have reached an uninterrupted connection time of <span className="font-bold text-amber-400">1 minute 2 seconds (62s)</span>.
              </p>
            </div>

            <div className="p-3 bg-zinc-900/50 rounded-xl border border-zinc-850 text-[10px] text-zinc-500 font-mono leading-tight">
              Notice: The call remains ongoing and full peer connection status is maintained. Manual End Call button is the only way to terminate this transmission.
            </div>

            <button
              id="btn_close_duration_popup"
              onClick={() => setShowDurationPopup(false)}
              className="w-full py-2 bg-amber-500 hover:bg-amber-400 active:scale-95 text-black text-xs font-bold font-mono uppercase tracking-wider rounded-lg transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
