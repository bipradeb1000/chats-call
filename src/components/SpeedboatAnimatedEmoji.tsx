import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { getSharedAudioContext } from "../utils/audio";
import { motion, AnimatePresence } from "motion/react";
import { ActiveMotionPortal } from "./ActiveMotionPortal";

interface SpeedboatAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const SpeedboatAnimatedEmoji: React.FC<SpeedboatAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Audio: High-RPM Outboard Racing Engine Growl, High-Velocity Hull Water Slap, Foaming Rooster Tail Spray & Gentle Floating Coast (NO BRAKING NOISE)
  const playSpeedboatAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. OUTBOARD HIGH-PERFORMANCE V8 MOTOR GROWL & PROPELLER CHURN
      const motorOsc1 = ctx.createOscillator();
      const motorOsc2 = ctx.createOscillator();
      const motorGain = ctx.createGain();

      motorOsc1.type = "sawtooth";
      motorOsc2.type = "triangle";

      // Rev up -> High-speed planing cruise -> Smooth glide to idle
      motorOsc1.frequency.setValueAtTime(110, now);
      motorOsc1.frequency.linearRampToValueAtTime(320, now + 1.5);
      motorOsc1.frequency.setValueAtTime(330, now + 5.5);
      motorOsc1.frequency.linearRampToValueAtTime(90, now + 7.8);

      motorOsc2.frequency.setValueAtTime(220, now);
      motorOsc2.frequency.linearRampToValueAtTime(640, now + 1.5);
      motorOsc2.frequency.setValueAtTime(660, now + 5.5);
      motorOsc2.frequency.linearRampToValueAtTime(180, now + 7.8);

      motorGain.gain.setValueAtTime(0.001, now);
      motorGain.gain.linearRampToValueAtTime(0.05, now + 0.5);
      motorGain.gain.setValueAtTime(0.05, now + 6.6);
      motorGain.gain.linearRampToValueAtTime(0.0001, now + 8.0);

      const motorFilter = ctx.createBiquadFilter();
      motorFilter.type = "lowpass";
      motorFilter.frequency.setValueAtTime(800, now);
      motorFilter.frequency.linearRampToValueAtTime(2200, now + 2.0);
      motorFilter.frequency.linearRampToValueAtTime(700, now + 7.5);

      motorOsc1.connect(motorFilter);
      motorOsc2.connect(motorFilter);
      motorFilter.connect(motorGain);
      motorGain.connect(ctx.destination);

      motorOsc1.start(now);
      motorOsc2.start(now);
      motorOsc1.stop(now + 8.2);
      motorOsc2.stop(now + 8.2);

      // 2. FOAMING WATER ROOSTER TAIL & HIGH-VELOCITY OCEAN SPRAY
      const noiseBufferLength = Math.floor(ctx.sampleRate * 8.0);
      const noiseBuffer = ctx.createBuffer(1, noiseBufferLength, ctx.sampleRate);
      const nData = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBufferLength; i++) {
        nData[i] = Math.random() * 2 - 1;
      }

      const spraySource = ctx.createBufferSource();
      spraySource.buffer = noiseBuffer;

      const sprayFilter = ctx.createBiquadFilter();
      sprayFilter.type = "bandpass";
      sprayFilter.frequency.setValueAtTime(900, now);
      sprayFilter.frequency.linearRampToValueAtTime(2800, now + 1.6);
      sprayFilter.frequency.linearRampToValueAtTime(800, now + 7.2);
      sprayFilter.Q.setValueAtTime(2.0, now);

      const sprayGain = ctx.createGain();
      sprayGain.gain.setValueAtTime(0.001, now);
      sprayGain.gain.linearRampToValueAtTime(0.065, now + 0.6);
      sprayGain.gain.setValueAtTime(0.065, now + 6.5);
      sprayGain.gain.linearRampToValueAtTime(0.0001, now + 8.0);

      spraySource.connect(sprayFilter);
      sprayFilter.connect(sprayGain);
      sprayGain.connect(ctx.destination);

      spraySource.start(now);
      spraySource.stop(now + 8.2);

      activeAudioCleanupRef.current = () => {
        try {
          motorOsc1.stop();
          motorOsc2.stop();
          spraySource.stop();
          motorGain.disconnect();
          sprayGain.disconnect();
        } catch {
          // ignore
        }
      };
    } catch {
      // AudioContext unavailable
    }
  };

  useEffect(() => {
    if (tapTrigger === 0) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    setIsActive(true);
    playSpeedboatAudio();

    // Speedboat voyage routine across screen in ~7.8s
    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
    }, 7800);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }
    };
  }, [tapTrigger]);

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onTap();
      }}
      className={`relative inline-flex items-center justify-center cursor-pointer select-none group my-2 ${className}`}
      title="🚤 Speedboat: Ocean currents & water flow right to left end to end, speedboat turns on lights and high-RPM engine, rides high on waves, crosses right screen, comes from left, and reaches starting place smoothly (no breaking system)"
    >
      {/* ===================================================================== */}
      {/* FULL-WIDTH OCEAN CURRENTS & ROOSTER TAIL SEA WATER (RIGHT TO LEFT)    */}
      {/* ===================================================================== */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isActive && (
              <div className="fixed inset-x-0 bottom-0 top-[28vh] pointer-events-none z-30 overflow-hidden">
            {/* Deep Ocean Current Waters Flowing End-to-End Right to Left */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-x-0 bottom-0 h-[48vh] bg-gradient-to-t from-blue-950 via-cyan-900/85 to-teal-900/35 backdrop-blur-[1px]"
            >
              {/* Rolling Wave Currents Right to Left */}
              <div className="absolute inset-0 overflow-hidden">
                <motion.div
                  animate={{ x: ["0%", "-50%"] }}
                  transition={{ repeat: Infinity, duration: 2.8, ease: "linear" }}
                  className="w-[200%] h-full flex"
                >
                  <svg className="w-1/2 h-full" viewBox="0 0 1200 300" preserveAspectRatio="none">
                    <path
                      d="M 0,50 Q 150,15 300,50 T 600,50 T 900,50 T 1200,50 L 1200,300 L 0,300 Z"
                      fill="rgba(8, 145, 178, 0.45)"
                    />
                    <path
                      d="M 0,85 Q 200,40 400,85 T 800,85 T 1200,85 L 1200,300 L 0,300 Z"
                      fill="rgba(2, 132, 199, 0.6)"
                    />
                  </svg>
                  <svg className="w-1/2 h-full" viewBox="0 0 1200 300" preserveAspectRatio="none">
                    <path
                      d="M 0,50 Q 150,15 300,50 T 600,50 T 900,50 T 1200,50 L 1200,300 L 0,300 Z"
                      fill="rgba(8, 145, 178, 0.45)"
                    />
                    <path
                      d="M 0,85 Q 200,40 400,85 T 800,85 T 1200,85 L 1200,300 L 0,300 Z"
                      fill="rgba(2, 132, 199, 0.6)"
                    />
                  </svg>
                </motion.div>
              </div>

              {/* Surface Foam Streaks & Splashes */}
              <div className="absolute inset-x-0 top-6 h-28 overflow-hidden">
                <motion.div
                  animate={{ x: ["0%", "-50%"] }}
                  transition={{ repeat: Infinity, duration: 1.8, ease: "linear" }}
                  className="w-[200%] h-full flex"
                >
                  <svg className="w-1/2 h-full" viewBox="0 0 1000 120" preserveAspectRatio="none">
                    <path
                      d="M 0,25 Q 120,-5 240,25 T 480,25 T 720,25 T 960,25 T 1000,25"
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.8)"
                      strokeWidth="3.5"
                    />
                  </svg>
                  <svg className="w-1/2 h-full" viewBox="0 0 1000 120" preserveAspectRatio="none">
                    <path
                      d="M 0,25 Q 120,-5 240,25 T 480,25 T 720,25 T 960,25 T 1000,25"
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.8)"
                      strokeWidth="3.5"
                    />
                  </svg>
                </motion.div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
          document.body
        )}

      {/* ===================================================================== */}
      {/* SPEEDBOAT HIGH-SPEED PLANING MOTION ACROSS SCREEN                     */}
      {/* ===================================================================== */}
        <ActiveMotionPortal active={isActive} className="relative w-32 h-32 sm:w-40 sm:h-40 flex items-center justify-center overflow-visible">
          <motion.div
            key={`speedboat-motion-${tapTrigger}`}
            animate={
              isActive
                ? {
                    // Fast Planing Motion Sequence:
                    // 0%: Floating idle
                    // 16%: Bow rises up as outboard throttles full power, planing across waves rightwards
                    // 36%: Skimming over ocean swells towards right screen
                    // 48%: Crosses right screen completely
                    // 52%: Wraps around, entering at high speed from left screen
                    // 72%: Skimming gracefully across open water
                    // 88%: Throttles back smoothly, bow lowers, settling into water
                    // 100%: Reaches exact same starting spot, buoyant idle
                    x: [
                      "0vw",
                      "28vw",
                      "72vw",
                      "115vw",
                      "-115vw",
                      "-50vw",
                      "-12vw",
                      "0vw",
                    ],
                    y: [
                      "0px",
                      "-14px",
                      "-6px",
                      "-12px",
                      "-12px",
                      "-4px",
                      "-8px",
                      "0px",
                    ],
                    rotate: [
                      0,
                      -9,  // High bow-up attitude during rapid planing acceleration
                      -5,  // Fast skimming pitch
                      -7,  // Crossing edge
                      -8,  // Entering from left
                      -4,  // Open sea cruise
                      -2,  // Decelerating
                      0,   // Level floating at rest
                    ],
                    scale: [1, 1.18, 1.25, 1.25, 1.25, 1.22, 1.08, 1],
                    opacity: [1, 1, 0, 0, 1, 1],
                  }
                : { x: "0vw", y: "0px", rotate: 0, scale: 1, opacity: 1 }
            }
            transition={
              isActive
                ? {
                    duration: 7.8,
                    times: [0, 0.16, 0.36, 0.48, 0.52, 0.72, 0.88, 1],
                    ease: "easeInOut",
                    opacity: { duration: 7.8, times: [0, 0.478, 0.48, 0.52, 0.522, 1], ease: "linear" },
                  }
                : { duration: 0.3 }
            }
            className="relative w-full h-full flex items-center justify-center will-change-transform z-30"
          >
            <svg
              viewBox="0 0 200 130"
              className="w-full h-full filter drop-shadow-[0_12px_22px_rgba(0,0,0,0.6)] overflow-visible"
            >
              <defs>
                {/* Racing Speedboat Deep Yellow / Orange & White Hull */}
                <linearGradient id="speedHullTop" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="35%" stopColor="#facc15" />
                  <stop offset="75%" stopColor="#eab308" />
                  <stop offset="100%" stopColor="#ca8a04" />
                </linearGradient>

                <linearGradient id="speedHullSide" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ef4444" />
                  <stop offset="50%" stopColor="#dc2626" />
                  <stop offset="100%" stopColor="#991b1b" />
                </linearGradient>

                {/* Aerodynamic Tinted Windshield Glass */}
                <linearGradient id="speedWindshield" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#a5f3fc" stopOpacity="0.9" />
                  <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.75" />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0.9" />
                </linearGradient>

                {/* Natural Color Forward Searchlight Beam */}
                <linearGradient id="speedLightBeam" x1="0%" y1="0%" x2="100%" y2="35%">
                  <stop offset="0%" stopColor="rgba(255, 255, 255, 0.95)" />
                  <stop offset="35%" stopColor="rgba(254, 240, 138, 0.7)" />
                  <stop offset="75%" stopColor="rgba(250, 204, 21, 0.25)" />
                  <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
                </linearGradient>

                {/* High-Velocity White Water Rooster Tail & Outboard Churn */}
                <linearGradient id="speedRoosterTail" x1="100%" y1="50%" x2="0%" y2="50%">
                  <stop offset="0%" stopColor="rgba(255, 255, 255, 0.95)" />
                  <stop offset="40%" stopColor="rgba(224, 242, 254, 0.8)" />
                  <stop offset="75%" stopColor="rgba(56, 189, 248, 0.4)" />
                  <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
                </linearGradient>
              </defs>

              {/* ============================================================= */}
              {/* ROOSTER TAIL WATER SPRAY & HIGH-SPEED WAKE DISPLACEMENT      */}
              {/* ============================================================= */}
              {/* White Frothing Rooster Tail Arching from Transom */}
              <motion.path
                d="M 38,82 Q 10,65 -16,55 Q 0,85 36,92 Z"
                fill="url(#speedRoosterTail)"
                animate={{
                  d: [
                    "M 38,82 Q 10,65 -16,55 Q 0,85 36,92 Z",
                    "M 38,82 Q 6,60 -24,50 Q -5,90 36,92 Z",
                    "M 38,82 Q 10,65 -16,55 Q 0,85 36,92 Z",
                  ],
                  opacity: [0.75, 1, 0.75],
                }}
                transition={{ duration: 0.16, repeat: Infinity, ease: "easeInOut" }}
                filter="blur(1px)"
              />

              {/* High-Speed Hull Water Planing Spray */}
              <motion.ellipse
                cx="85"
                cy="92"
                rx="48"
                ry="6"
                fill="rgba(255,255,255,0.75)"
                animate={{ rx: [42, 54, 42], opacity: [0.6, 0.9, 0.6] }}
                transition={{ duration: 0.2, repeat: Infinity }}
                filter="blur(1.2px)"
              />

              {/* ============================================================= */}
              {/* NATURAL COLOR LIGHTS ON: FORWARD SEARCHLIGHT BEAM             */}
              {/* ============================================================= */}
              <polygon
                points="174,76 295,58 295,110 174,84"
                fill="url(#speedLightBeam)"
                filter="blur(2px)"
                opacity={isActive ? 1 : 0.85}
              />

              {/* ============================================================= */}
              {/* OUTBOARD MOTOR ASSEMBLY WITH SPINNING PROPELLER               */}
              {/* ============================================================= */}
              <g id="speed-outboard-motor" transform="translate(24, 68)">
                {/* Outboard Engine Cowling Housing */}
                <path
                  d="M 12 0 L 2 4 C -2 10, -2 18, 2 24 L 14 24 Z"
                  fill="#0f172a"
                  stroke="#334155"
                  strokeWidth="0.8"
                />
                <rect x="3" y="6" width="6" height="3" rx="0.5" fill="#ef4444" />
                {/* Engine Lower Unit Leg & Skeg */}
                <path d="M 6 24 L 8 36 L 14 36 L 12 24 Z" fill="#1e293b" />
                <polygon points="8,36 4,40 12,40 14,36" fill="#0f172a" />

                {/* Spinning Propeller Water Churn */}
                <motion.g
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 0.08, ease: "linear" }}
                  style={{ transformOrigin: "11px 37px" }}
                >
                  <circle cx="11" cy="37" r="4.5" fill="rgba(165, 243, 252, 0.65)" />
                  <line x1="11" y1="33" x2="11" y2="41" stroke="#f8fafc" strokeWidth="1.2" />
                  <line x1="7" y1="37" x2="15" y2="37" stroke="#f8fafc" strokeWidth="1.2" />
                </motion.g>
              </g>

              {/* ============================================================= */}
              {/* SPEEDBOAT HULL: V-HULL PLANING LINES, COCKPIT & PILOT         */}
              {/* ============================================================= */}
              {/* Lower Red Racing Chine & Keel */}
              <path
                d="M 36 82 
                   L 176 76 
                   C 168 88, 140 94, 95 94 
                   C 55 94, 38 88, 36 82 Z"
                fill="url(#speedHullSide)"
                stroke="#991b1b"
                strokeWidth="1.2"
              />

              {/* Upper Gloss Yellow / Gold Deck Shell */}
              <path
                d="M 36 78 
                   L 178 72 
                   L 182 75 
                   L 174 80 
                   L 36 83 Z"
                fill="url(#speedHullTop)"
                stroke="#ca8a04"
                strokeWidth="0.8"
              />

              {/* Cockpit Coaming & Rear Padded Bench */}
              <path
                d="M 44 68 
                   L 124 66 
                   L 122 78 
                   L 42 80 Z"
                fill="#f8fafc"
                stroke="#94a3b8"
                strokeWidth="0.8"
              />
              <rect x="48" y="70" width="16" height="8" rx="2" fill="#ef4444" />
              <rect x="74" y="70" width="14" height="8" rx="2" fill="#ef4444" />

              {/* Pilot in Sport Helmet / Sunglasses behind Steering Wheel */}
              <circle cx="82" cy="62" r="4.2" fill="#0f172a" />
              <rect x="80" y="66" width="6" height="8" rx="1.5" fill="#facc15" />
              <circle cx="85" cy="61" r="1.5" fill="#38bdf8" />
              <line x1="88" y1="67" x2="94" y2="69" stroke="#0f172a" strokeWidth="1.8" />

              {/* Wraparound Aerodynamic Tinted Windshield */}
              <path
                d="M 92 56 
                   L 126 56 
                   L 138 72 
                   L 90 72 Z"
                fill="url(#speedWindshield)"
                stroke="#0284c7"
                strokeWidth="1"
              />
              <line x1="110" y1="56" x2="114" y2="72" stroke="#ffffff" strokeWidth="1.2" opacity="0.85" />

              {/* Deck Bow Cleat & Mooring Fairlead */}
              <polygon points="160,70 166,70 164,73 158,73" fill="#cbd5e1" />

              {/* ============================================================= */}
              {/* NATURAL COLOR LIGHTS ON: HEADLIGHT, DASHBOARD & NAV LIGHTS    */}
              {/* ============================================================= */}
              {/* High-Intensity Forward Bow Light (Natural White / Golden) */}
              <circle cx="176" cy="76" r="3.2" fill="#ffffff" />
              <circle cx="176" cy="76" r="8" fill="#ffffff" opacity="0.9" filter="blur(1.5px)" />
              <circle cx="176" cy="76" r="14" fill="#fef08a" opacity="0.5" filter="blur(3px)" />

              {/* Starboard Green Running Light */}
              <circle cx="140" cy="71" r="2.2" fill="#22c55e" />
              <circle cx="140" cy="71" r="5.5" fill="#22c55e" opacity="0.85" filter="blur(1.2px)" />

              {/* Port Red Running Light */}
              <circle cx="44" cy="74" r="2.2" fill="#ef4444" />
              <circle cx="44" cy="74" r="5.5" fill="#ef4444" opacity="0.85" filter="blur(1.2px)" />

              {/* Warm Amber Cockpit Gauge / Dashboard Glow */}
              <circle cx="94" cy="69" r="4" fill="#f59e0b" opacity="0.75" filter="blur(1.2px)" />
            </svg>
          </motion.div>
        </ActiveMotionPortal>
      </div>
  );
};
