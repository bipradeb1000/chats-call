import React, { useEffect, useState, useRef } from "react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";
import { motion, AnimatePresence } from "motion/react";

interface PoliceCarSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const PoliceCarSideAnimatedEmoji: React.FC<PoliceCarSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [showBrakeDust, setShowBrakeDust] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dustTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Synthesize realistic police vehicle start + pursuit siren + tire screech sound
  const playPolicePursuitAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. ENGINE IGNITION & REV ACCELERATION (0.0s - 1.2s)
      const engineOsc = ctx.createOscillator();
      const engineGain = ctx.createGain();
      const engineFilter = ctx.createBiquadFilter();

      engineOsc.type = "sawtooth";
      engineFilter.type = "lowpass";
      engineFilter.frequency.setValueAtTime(140, now);
      engineFilter.frequency.linearRampToValueAtTime(420, now + 0.8);
      engineFilter.frequency.linearRampToValueAtTime(260, now + 3.0);

      engineOsc.frequency.setValueAtTime(48, now);
      engineOsc.frequency.linearRampToValueAtTime(130, now + 0.8);
      engineOsc.frequency.linearRampToValueAtTime(80, now + 3.0);

      engineGain.gain.setValueAtTime(0.001, now);
      engineGain.gain.linearRampToValueAtTime(0.045, now + 0.1);
      engineGain.gain.setValueAtTime(0.045, now + 3.4);
      engineGain.gain.linearRampToValueAtTime(0.0001, now + 4.2);

      engineOsc.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(ctx.destination);

      engineOsc.start(now);
      engineOsc.stop(now + 4.3);

      // 2. POLICE DUAL-TONE SIREN WAILS (0.2s - 3.8s)
      const sirenOsc = ctx.createOscillator();
      const sirenGain = ctx.createGain();
      sirenOsc.type = "sawtooth";

      const sirenStartTime = now + 0.2;
      const sirenCycles = 5;
      const sirenCycleDuration = 0.7;

      for (let i = 0; i < sirenCycles; i++) {
        const cycleStart = sirenStartTime + i * sirenCycleDuration;
        sirenOsc.frequency.setValueAtTime(700, cycleStart);
        sirenOsc.frequency.linearRampToValueAtTime(1450, cycleStart + sirenCycleDuration * 0.48);
        sirenOsc.frequency.linearRampToValueAtTime(700, cycleStart + sirenCycleDuration * 0.98);
      }

      sirenGain.gain.setValueAtTime(0.001, now);
      sirenGain.gain.setValueAtTime(0.001, sirenStartTime);
      sirenGain.gain.linearRampToValueAtTime(0.06, sirenStartTime + 0.08);
      sirenGain.gain.setValueAtTime(0.06, sirenStartTime + 3.3);
      sirenGain.gain.linearRampToValueAtTime(0.0001, sirenStartTime + 3.65);

      sirenOsc.connect(sirenGain);
      sirenGain.connect(ctx.destination);

      sirenOsc.start(sirenStartTime);
      sirenOsc.stop(sirenStartTime + 3.7);

      // 3. TIRE SKID & BRAKE SCREECH SOUND (Exactly at 3.35s when car brakes at origin)
      const screechStartTime = now + 3.35;
      const screechDuration = 0.75;

      const noiseBufferSize = Math.floor(ctx.sampleRate * screechDuration);
      const noiseBuffer = ctx.createBuffer(1, noiseBufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

      const screechFilter = ctx.createBiquadFilter();
      screechFilter.type = "bandpass";
      screechFilter.frequency.setValueAtTime(2800, screechStartTime);
      screechFilter.frequency.linearRampToValueAtTime(1800, screechStartTime + screechDuration * 0.8);
      screechFilter.Q.setValueAtTime(8, screechStartTime);

      const screechGain = ctx.createGain();
      screechGain.gain.setValueAtTime(0.001, screechStartTime);
      screechGain.gain.linearRampToValueAtTime(0.07, screechStartTime + 0.04);
      screechGain.gain.linearRampToValueAtTime(0.0001, screechStartTime + screechDuration);

      whiteNoise.connect(screechFilter);
      screechFilter.connect(screechGain);
      screechGain.connect(ctx.destination);

      whiteNoise.start(screechStartTime);
      whiteNoise.stop(screechStartTime + screechDuration + 0.05);

      activeAudioCleanupRef.current = () => {
        try {
          engineOsc.stop();
          sirenOsc.stop();
          whiteNoise.stop();
          engineGain.disconnect();
          sirenGain.disconnect();
          screechGain.disconnect();
        } catch {
          // ignore
        }
      };
    } catch {
      // AudioContext unavailable or restricted
    }
  };

  useEffect(() => {
    if (tapTrigger === 0) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (dustTimeoutRef.current) clearTimeout(dustTimeoutRef.current);

    setIsActive(true);
    setShowBrakeDust(false);
    playPolicePursuitAudio();

    // Trigger brake dust exactly when returning to start position (at 3.35s)
    dustTimeoutRef.current = setTimeout(() => {
      setShowBrakeDust(true);
    }, 3350);

    // End active motion state after complete cycle
    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
      setShowBrakeDust(false);
    }, 4500);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (dustTimeoutRef.current) clearTimeout(dustTimeoutRef.current);
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }
    };
  }, [tapTrigger]);

  return (
    <motion.div
      onClick={(e) => {
        e.stopPropagation();
        onTap();
      }}
      whileTap={{ scale: 0.92 }}
      whileHover={{ scale: 1.04 }}
      className={`relative inline-flex items-center justify-center cursor-pointer select-none group my-2 ${className}`}
      title="🚓 Tap to trigger police cruiser speed run, rotating wheels, red-blue strobes, and braking dust"
    >
      <ActiveMotionPortal active={isActive} className="relative w-44 h-28 sm:w-52 sm:h-32 flex items-center justify-center overflow-visible">
        
        {/* ========================================================================= */}
        {/* POLICE CAR VEHICLE BODY CONTAINER (Crosses screen right-to-left)           */}
        {/* ========================================================================= */}
        <motion.div
          key={`police-run-${tapTrigger}`}
          animate={
            isActive
              ? {
                  // Motion Sequence:
                  // 0.0s - 0.3s: Engine start / slight anticipation rollback
                  // 0.3s - 1.8s: Accelerates forward (leftwards) and crosses off the left edge (-120vw)
                  // 1.81s - 3.4s: Re-appears from right edge (+120vw) and charges back into origin (0vw)
                  // 3.4s - 3.9s: Hard brake with front suspension dive and rebound settling
                  x: ["0vw", "1vw", "-25vw", "-120vw", "120vw", "25vw", "0vw", "-1.5vw", "0vw"],
                  y: [0, -1, 1, 0, 0, 1, -2, 1, 0],
                  rotate: [0, 1, -2, -2, -2, -2, 3, -1, 0], // Dips nose forward during hard braking (3.4s)
                  opacity: [1, 1, 0, 0, 1, 1],
                }
              : { x: "0vw", y: 0, rotate: 0, opacity: 1 }
          }
          transition={
            isActive
              ? {
                  duration: 4.4,
                  times: [0, 0.06, 0.22, 0.42, 0.44, 0.65, 0.78, 0.86, 1],
                  ease: "easeInOut",
                  opacity: { duration: 4.4, times: [0, 0.418, 0.42, 0.44, 0.442, 1], ease: "linear" },
                }
              : { duration: 0.3 }
          }
          className="relative w-full h-full flex items-center justify-center will-change-transform"
        >
          <svg
            viewBox="0 0 180 110"
            className="w-full h-full filter drop-shadow-[0_8px_20px_rgba(0,0,0,0.45)] overflow-visible"
          >
            {/* Ground shadow beneath car */}
            <ellipse cx="85" cy="104" rx="72" ry="7" fill="rgba(0,0,0,0.45)" />
            <defs>
              {/* Glossy Black Body Gradient */}
              <linearGradient id="sideCopBlack" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="35%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#020617" />
              </linearGradient>

              {/* Contrast White Door Section */}
              <linearGradient id="sideCopWhiteDoor" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="60%" stopColor="#f8fafc" />
                <stop offset="100%" stopColor="#cbd5e1" />
              </linearGradient>

              {/* Tinted Cabin Windows */}
              <linearGradient id="sideWindshieldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#020617" />
                <stop offset="40%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>

              {/* Natural High-Intensity Red Strobe Flare */}
              <radialGradient id="sideRedStrobe" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="30%" stopColor="#ff4d4d" />
                <stop offset="70%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="rgba(239,68,68,0)" />
              </radialGradient>

              {/* Natural High-Intensity Blue Strobe Flare */}
              <radialGradient id="sideBlueStrobe" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="30%" stopColor="#60a5fa" />
                <stop offset="70%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="rgba(37,99,235,0)" />
              </radialGradient>

              {/* Headlight Forward Conical Beam (Projecting Leftward) */}
              <linearGradient id="sideHeadlightBeam" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
                <stop offset="25%" stopColor="rgba(254,240,138,0.75)" />
                <stop offset="75%" stopColor="rgba(253,224,71,0.2)" />
                <stop offset="100%" stopColor="rgba(234,179,8,0)" />
              </linearGradient>

              {/* Wheel Tire Rubber & Chrome Alloy Rim */}
              <radialGradient id="rimAlloyGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="45%" stopColor="#94a3b8" />
                <stop offset="85%" stopColor="#334155" />
                <stop offset="100%" stopColor="#0f172a" />
              </radialGradient>
            </defs>

            {/* ========================================================================= */}
            {/* 1. CAR BODY PROFILE (Front is on the Left, Rear is on the Right)          */}
            {/* ========================================================================= */}
            {/* Main Chassis Silhouette */}
            <path
              d="M 12 76 
                 C 12 70, 18 64, 30 64
                 L 46 64 
                 C 52 50, 66 36, 82 36 
                 L 126 36 
                 C 138 36, 148 48, 154 62 
                 L 168 64 
                 C 174 64, 178 70, 178 76 
                 L 178 88 
                 C 178 92, 174 94, 168 94 
                 L 152 94 
                 C 152 82, 134 82, 134 94 
                 L 58 94 
                 C 58 82, 40 82, 40 94 
                 L 18 94 
                 C 14 94, 12 90, 12 86 Z"
              fill="url(#sideCopBlack)"
              stroke="#020617"
              strokeWidth="1.5"
            />

            {/* Contrast High-Gloss White Front & Rear Doors */}
            <path
              d="M 64 64 L 122 64 L 122 92 L 64 92 Z"
              fill="url(#sideCopWhiteDoor)"
              stroke="#cbd5e1"
              strokeWidth="0.8"
            />
            {/* Door Cut Lines */}
            <line x1="92" y1="64" x2="92" y2="92" stroke="#475569" strokeWidth="1" />
            <line x1="64" y1="64" x2="64" y2="92" stroke="#334155" strokeWidth="1" />
            <line x1="122" y1="64" x2="122" y2="92" stroke="#334155" strokeWidth="1" />

            {/* Door Handles */}
            <rect x="70" y="68" width="8" height="2" rx="1" fill="#0f172a" />
            <rect x="98" y="68" width="8" height="2" rx="1" fill="#0f172a" />

            {/* Bold "POLICE" Decal & 911 Text */}
            <text x="93" y="80" fontSize="7" fontWeight="bold" textAnchor="middle" fill="#0f172a" fontFamily="sans-serif">POLICE</text>
            <text x="93" y="88" fontSize="4" fontWeight="bold" textAnchor="middle" fill="#dc2626" fontFamily="sans-serif">EMERGENCY 911</text>
            
            {/* Gold Police Shield Decal on Front Door */}
            <circle cx="75" cy="80" r="3.2" fill="#f59e0b" stroke="#b45309" strokeWidth="0.5" />
            <polygon points="75,78 76,79.5 77.5,79.8 76.3,81 76.7,82.5 75,81.7 73.3,82.5 73.7,81 72.5,79.8 74,79.5" fill="#ffffff" />

            {/* ========================================================================= */}
            {/* 2. WINDOWS & CABIN GLASS                                                  */}
            {/* ========================================================================= */}
            {/* Front Windshield + Front Door Window */}
            <path
              d="M 52 61 L 88 61 L 88 40 L 78 40 C 66 40, 56 49, 52 61 Z"
              fill="url(#sideWindshieldGrad)"
              stroke="#0f172a"
              strokeWidth="1"
            />
            {/* Rear Door Window + Quarter Glass */}
            <path
              d="M 94 61 L 144 61 L 132 40 L 94 40 Z"
              fill="url(#sideWindshieldGrad)"
              stroke="#0f172a"
              strokeWidth="1"
            />
            {/* Specular Window Glare */}
            <polygon points="56,60 66,60 84,41 76,41" fill="rgba(255,255,255,0.22)" />
            <polygon points="98,60 108,60 120,41 112,41" fill="rgba(255,255,255,0.2)" />

            {/* Side View Mirror */}
            <path d="M 48 64 L 42 62 L 42 66 Z" fill="#0f172a" stroke="#1e293b" strokeWidth="0.8" />

            {/* Front Steel Push Bumper (Bull Bar) on Left Nose */}
            <rect x="9" y="66" width="4" height="24" rx="1.5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
            <line x1="9" y1="72" x2="16" y2="72" stroke="#1e293b" strokeWidth="2" />
            <line x1="9" y1="84" x2="16" y2="84" stroke="#1e293b" strokeWidth="2" />

            {/* ========================================================================= */}
            {/* 3. ROOF EMERGENCY LIGHTBAR (NATURAL RED & BLUE STROBES)                   */}
            {/* ========================================================================= */}
            <g id="side-roof-lightbar">
              {/* Lightbar Mounts */}
              <rect x="92" y="32" width="22" height="4.5" rx="1" fill="#0f172a" stroke="#334155" strokeWidth="0.8" />
              {/* Front Half Red Lens */}
              <rect x="93" y="32.5" width="10" height="3.5" rx="1" fill="#ef4444" />
              {/* Rear Half Blue Lens */}
              <rect x="103" y="32.5" width="10" height="3.5" rx="1" fill="#3b82f6" />

              {/* Natural Red Strobe Flare (Front Half) */}
              {isActive && (
                <motion.g
                  key={`side-red-flash-${tapTrigger}`}
                  animate={{
                    opacity: [1, 0.1, 1, 0.1, 1, 0, 0.1, 0],
                    scale: [1.6, 0.8, 1.7, 0.85, 1.8, 0.7, 0.9, 0.7],
                  }}
                  transition={{ duration: 0.4, repeat: Infinity, ease: "linear" }}
                  style={{ transformOrigin: "98px 34px" }}
                >
                  <circle cx="98" cy="34" r="16" fill="url(#sideRedStrobe)" />
                  <circle cx="98" cy="34" r="3.5" fill="#ffffff" />
                  <line x1="72" y1="34" x2="124" y2="34" stroke="#ff4d4d" strokeWidth="2.5" strokeLinecap="round" />
                </motion.g>
              )}

              {/* Natural Blue Strobe Flare (Rear Half) */}
              {isActive && (
                <motion.g
                  key={`side-blue-flash-${tapTrigger}`}
                  animate={{
                    opacity: [0, 0.1, 0, 1, 0.1, 1, 0.1, 1],
                    scale: [0.7, 0.9, 0.7, 1.6, 0.8, 1.7, 0.85, 1.8],
                  }}
                  transition={{ duration: 0.4, repeat: Infinity, ease: "linear" }}
                  style={{ transformOrigin: "108px 34px" }}
                >
                  <circle cx="108" cy="34" r="16" fill="url(#sideBlueStrobe)" />
                  <circle cx="108" cy="34" r="3.5" fill="#ffffff" />
                  <line x1="82" y1="34" x2="134" y2="34" stroke="#60a5fa" strokeWidth="2.5" strokeLinecap="round" />
                </motion.g>
              )}
            </g>

            {/* ========================================================================= */}
            {/* 4. FRONT HEADLIGHTS (LEFT NOSE) & REAR BACK-LIGHTS (RIGHT TAIL)           */}
            {/* ========================================================================= */}
            {/* Front Headlight Assembly (x: 13, y: 72) */}
            <path d="M 12 70 L 18 70 L 16 78 L 12 78 Z" fill="#f8fafc" stroke="#64748b" strokeWidth="0.8" />
            {isActive ? (
              <motion.g
                key={`side-headlight-flash-${tapTrigger}`}
                animate={{
                  opacity: [1, 0.25, 1, 0.3, 1, 0.2, 1],
                  scale: [1.3, 0.85, 1.4, 0.85, 1.35, 0.8, 1.25],
                }}
                transition={{ duration: 0.5, repeat: Infinity, ease: "linear" }}
                style={{ transformOrigin: "14px 74px" }}
              >
                {/* Conical Light Beam Projecting Forward to Left */}
                <polygon
                  points="14,74 -60,40 -60,105"
                  fill="url(#sideHeadlightBeam)"
                  opacity="0.88"
                />
                <circle cx="14" cy="74" r="6" fill="#ffffff" filter="drop-shadow(0 0 5px #ffffff)" />
                <line x1="-10" y1="74" x2="35" y2="74" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
              </motion.g>
            ) : (
              <circle cx="14" cy="74" r="2.5" fill="#f8fafc" />
            )}

            {/* Rear Back-Lights / Taillights Assembly (x: 176, y: 72) */}
            <path d="M 174 68 L 178 68 L 178 78 L 174 78 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="0.8" />
            {isActive && (
              <motion.g
                key={`side-taillight-flash-${tapTrigger}`}
                animate={{
                  opacity: showBrakeDust ? [1, 1, 1] : [0.4, 1, 0.4, 1, 0.4],
                  scale: showBrakeDust ? [1.8, 1.8, 1.8] : [1, 1.4, 1, 1.4, 1],
                }}
                transition={{ duration: 0.4, repeat: Infinity, ease: "linear" }}
                style={{ transformOrigin: "176px 73px" }}
              >
                <circle cx="176" cy="73" r="8" fill="url(#sideRedStrobe)" />
                <circle cx="176" cy="73" r="3" fill="#ff4d4d" />
                <line x1="165" y1="73" x2="195" y2="73" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
              </motion.g>
            )}

            {/* ========================================================================= */}
            {/* 5. DYNAMIC ROTATING WHEELS (Front Wheel & Rear Wheel)                      */}
            {/* ========================================================================= */}
            
            {/* --- FRONT WHEEL (cx: 49, cy: 94) --- */}
            <g id="front-wheel-assembly">
              {/* Wheel Well Shadow */}
              <circle cx="49" cy="94" r="16" fill="#020617" />
              
              {/* Rotating Tire & Rim (Spins counter-clockwise because car travels right-to-left) */}
              <motion.g
                key={`front-wheel-rot-${tapTrigger}`}
                animate={
                  isActive
                    ? {
                        rotate: [0, -360 * 12],
                      }
                    : { rotate: 0 }
                }
                transition={
                  isActive
                    ? {
                        duration: 4.4,
                        ease: "linear",
                      }
                    : { duration: 0.2 }
                }
                style={{ transformOrigin: "49px 94px" }}
              >
                {/* Rubber Tire Ring */}
                <circle cx="49" cy="94" r="14" fill="#1e293b" stroke="#090d16" strokeWidth="2.5" />
                {/* Metallic Chrome Rim */}
                <circle cx="49" cy="94" r="8.5" fill="url(#rimAlloyGrad)" stroke="#64748b" strokeWidth="1" />
                {/* Center Hubcap */}
                <circle cx="49" cy="94" r="3.5" fill="#0f172a" />
                <circle cx="49" cy="94" r="1.5" fill="#f8fafc" />
                {/* 5 Distinct Rim Spokes for visible rotation */}
                <line x1="49" y1="86" x2="49" y2="102" stroke="#0f172a" strokeWidth="1.8" />
                <line x1="41" y1="90" x2="57" y2="98" stroke="#0f172a" strokeWidth="1.8" />
                <line x1="41" y1="98" x2="57" y2="90" stroke="#0f172a" strokeWidth="1.8" />
              </motion.g>
            </g>

            {/* --- REAR WHEEL (cx: 143, cy: 94) --- */}
            <g id="rear-wheel-assembly">
              {/* Wheel Well Shadow */}
              <circle cx="143" cy="94" r="16" fill="#020617" />

              {/* Rotating Tire & Rim */}
              <motion.g
                key={`rear-wheel-rot-${tapTrigger}`}
                animate={
                  isActive
                    ? {
                        rotate: [0, -360 * 12],
                      }
                    : { rotate: 0 }
                }
                transition={
                  isActive
                    ? {
                        duration: 4.4,
                        ease: "linear",
                      }
                    : { duration: 0.2 }
                }
                style={{ transformOrigin: "143px 94px" }}
              >
                {/* Rubber Tire Ring */}
                <circle cx="143" cy="94" r="14" fill="#1e293b" stroke="#090d16" strokeWidth="2.5" />
                {/* Metallic Chrome Rim */}
                <circle cx="143" cy="94" r="8.5" fill="url(#rimAlloyGrad)" stroke="#64748b" strokeWidth="1" />
                {/* Center Hubcap */}
                <circle cx="143" cy="94" r="3.5" fill="#0f172a" />
                <circle cx="143" cy="94" r="1.5" fill="#f8fafc" />
                {/* 5 Distinct Rim Spokes for visible rotation */}
                <line x1="143" y1="86" x2="143" y2="102" stroke="#0f172a" strokeWidth="1.8" />
                <line x1="135" y1="90" x2="151" y2="98" stroke="#0f172a" strokeWidth="1.8" />
                <line x1="135" y1="98" x2="151" y2="90" stroke="#0f172a" strokeWidth="1.8" />
              </motion.g>
            </g>
          </svg>

          {/* ========================================================================= */}
          {/* 6. DYNAMIC BRAKE DUST CLOUDS & SMOKE PUFFS ON TIRES                       */}
          {/* ========================================================================= */}
          <AnimatePresence>
            {showBrakeDust && (
              <>
                {/* Front Wheel Brake Dust Puff */}
                <motion.div
                  key={`front-dust-${tapTrigger}`}
                  initial={{ opacity: 0, scale: 0.2, x: 10, y: 0 }}
                  animate={{
                    opacity: [0, 0.85, 0.7, 0.4, 0],
                    scale: [0.3, 1.4, 2.0, 2.6, 3.2],
                    x: [0, -18, -32, -45, -55],
                    y: [0, -6, -14, -20, -26],
                  }}
                  transition={{ duration: 1.0, ease: "easeOut" }}
                  className="absolute left-[24%] bottom-1 pointer-events-none z-10"
                >
                  <div className="w-10 h-10 rounded-full bg-stone-400/60 filter blur-md" />
                </motion.div>
                <motion.div
                  key={`front-dust-sub-${tapTrigger}`}
                  initial={{ opacity: 0, scale: 0.3 }}
                  animate={{
                    opacity: [0, 0.9, 0.5, 0],
                    scale: [0.4, 1.6, 2.4, 3.0],
                    x: [0, 12, 22, 30],
                    y: [0, -4, -10, -16],
                  }}
                  transition={{ duration: 0.85, delay: 0.08, ease: "easeOut" }}
                  className="absolute left-[26%] bottom-2 pointer-events-none z-10"
                >
                  <div className="w-8 h-8 rounded-full bg-neutral-300/70 filter blur-sm" />
                </motion.div>

                {/* Rear Wheel Brake Dust Puff */}
                <motion.div
                  key={`rear-dust-${tapTrigger}`}
                  initial={{ opacity: 0, scale: 0.2, x: 10, y: 0 }}
                  animate={{
                    opacity: [0, 0.9, 0.75, 0.4, 0],
                    scale: [0.3, 1.5, 2.2, 2.8, 3.4],
                    x: [0, 15, 30, 42, 54],
                    y: [0, -6, -15, -22, -28],
                  }}
                  transition={{ duration: 1.05, ease: "easeOut" }}
                  className="absolute right-[16%] bottom-1 pointer-events-none z-10"
                >
                  <div className="w-11 h-11 rounded-full bg-stone-400/65 filter blur-md" />
                </motion.div>
                <motion.div
                  key={`rear-dust-sub-${tapTrigger}`}
                  initial={{ opacity: 0, scale: 0.3 }}
                  animate={{
                    opacity: [0, 0.95, 0.6, 0],
                    scale: [0.4, 1.7, 2.5, 3.1],
                    x: [0, 24, 40, 52],
                    y: [0, -4, -12, -18],
                  }}
                  transition={{ duration: 0.9, delay: 0.05, ease: "easeOut" }}
                  className="absolute right-[14%] bottom-2 pointer-events-none z-10"
                >
                  <div className="w-9 h-9 rounded-full bg-neutral-300/75 filter blur-sm" />
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </motion.div>
      </ActiveMotionPortal>
    </motion.div>
  );
};
