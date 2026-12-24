import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { getSharedAudioContext } from "../utils/audio";
import { motion, AnimatePresence } from "motion/react";
import { ActiveMotionPortal } from "./ActiveMotionPortal";

interface SailboatAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const SailboatAnimatedEmoji: React.FC<SailboatAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Audio: Coastal Sea Breeze, Ocean Current Waves, Wood Rigging Creak, Water Hull Slapping & Auxiliary Marine Tiller (NO BRAKING NOISE)
  const playSailboatAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. OCEAN SEA SWELL & CURRENT WAVES (Brownian Noise Filtered for Rolling Surf)
      const noiseBufferLength = Math.floor(ctx.sampleRate * 8.2);
      const noiseBuffer = ctx.createBuffer(1, noiseBufferLength, ctx.sampleRate);
      const nData = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < noiseBufferLength; i++) {
        const white = Math.random() * 2 - 1;
        nData[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = nData[i];
        nData[i] *= 3.5;
      }

      const waveSource = ctx.createBufferSource();
      waveSource.buffer = noiseBuffer;

      const waveFilter = ctx.createBiquadFilter();
      waveFilter.type = "lowpass";
      waveFilter.frequency.setValueAtTime(320, now);
      waveFilter.frequency.linearRampToValueAtTime(750, now + 2.0);
      waveFilter.frequency.linearRampToValueAtTime(400, now + 7.5);

      const waveGain = ctx.createGain();
      waveGain.gain.setValueAtTime(0.001, now);
      waveGain.gain.linearRampToValueAtTime(0.065, now + 0.6);
      waveGain.gain.setValueAtTime(0.065, now + 7.0);
      waveGain.gain.linearRampToValueAtTime(0.0001, now + 8.2);

      // Wave swell LFO
      const swellLfo = ctx.createOscillator();
      const swellLfoGain = ctx.createGain();
      swellLfo.frequency.setValueAtTime(0.4, now); // Slow rolling wave rhythm
      swellLfoGain.gain.setValueAtTime(0.03, now);
      swellLfo.connect(swellLfoGain);
      swellLfoGain.connect(waveGain.gain);

      waveSource.connect(waveFilter);
      waveFilter.connect(waveGain);
      waveGain.connect(ctx.destination);

      waveSource.start(now);
      swellLfo.start(now);
      waveSource.stop(now + 8.3);
      swellLfo.stop(now + 8.3);

      // 2. WIND IN BILLOWING CANVAS SAILS (High-pass breeze whistle)
      const windSource = ctx.createBufferSource();
      windSource.buffer = noiseBuffer;
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = "bandpass";
      windFilter.frequency.setValueAtTime(650, now);
      windFilter.frequency.linearRampToValueAtTime(1100, now + 2.5);
      windFilter.frequency.linearRampToValueAtTime(600, now + 7.5);
      windFilter.Q.setValueAtTime(2.2, now);

      const windGain = ctx.createGain();
      windGain.gain.setValueAtTime(0.001, now);
      windGain.gain.linearRampToValueAtTime(0.04, now + 0.8);
      windGain.gain.setValueAtTime(0.04, now + 6.8);
      windGain.gain.linearRampToValueAtTime(0.0001, now + 8.2);

      windSource.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(ctx.destination);

      windSource.start(now);
      windSource.stop(now + 8.3);

      // 3. AUXILIARY SMALL MARINE OUTBOARD MOTOR / WATER RUDDER CHURN
      const engineOsc = ctx.createOscillator();
      const engineGain = ctx.createGain();
      engineOsc.type = "triangle";
      engineOsc.frequency.setValueAtTime(95, now);
      engineOsc.frequency.linearRampToValueAtTime(140, now + 1.8);
      engineOsc.frequency.setValueAtTime(140, now + 6.2);
      engineOsc.frequency.linearRampToValueAtTime(80, now + 8.0);

      engineGain.gain.setValueAtTime(0.001, now);
      engineGain.gain.linearRampToValueAtTime(0.025, now + 0.5);
      engineGain.gain.setValueAtTime(0.025, now + 6.8);
      engineGain.gain.linearRampToValueAtTime(0.0001, now + 8.2);

      engineOsc.connect(engineGain);
      engineGain.connect(ctx.destination);

      engineOsc.start(now);
      engineOsc.stop(now + 8.3);

      activeAudioCleanupRef.current = () => {
        try {
          waveSource.stop();
          windSource.stop();
          swellLfo.stop();
          engineOsc.stop();
          waveGain.disconnect();
          windGain.disconnect();
          engineGain.disconnect();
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
    playSailboatAudio();

    // Sailboat voyage routine across screen in ~8.0s
    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
    }, 8000);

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
      title="⛵️ Sailboat: Ocean currents & lots of water appear end-to-end right-to-left, sailboat floats on waves with lights on, engine on, sails across screen, wraps around and reaches original spot smoothly (no breaking system)"
    >
      {/* ===================================================================== */}
      {/* FULL-WIDTH OCEAN CURRENTS & LOTS OF WATER (RIGHT TO LEFT END TO END)   */}
      {/* ===================================================================== */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isActive && (
              <div className="fixed inset-x-0 bottom-0 top-[28vh] pointer-events-none z-30 overflow-hidden">
            {/* 1. DEEP OCEAN CURRENT WATER STREAM LAYER (Right to Left End to End) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="absolute inset-x-0 bottom-0 h-[48vh] bg-gradient-to-t from-sky-950 via-blue-900/90 to-cyan-900/40 backdrop-blur-[1px]"
            >
              {/* Dynamic Ocean Current Wave Ribbons flowing Right to Left */}
              <div className="absolute inset-0 overflow-hidden">
                <motion.div
                  animate={{ x: ["0%", "-50%"] }}
                  transition={{ repeat: Infinity, duration: 3.5, ease: "linear" }}
                  className="w-[200%] h-full flex"
                >
                  <svg className="w-1/2 h-full" viewBox="0 0 1200 300" preserveAspectRatio="none">
                    <path
                      d="M 0,60 Q 150,20 300,60 T 600,60 T 900,60 T 1200,60 L 1200,300 L 0,300 Z"
                      fill="rgba(14, 116, 144, 0.45)"
                    />
                    <path
                      d="M 0,90 Q 200,45 400,90 T 800,90 T 1200,90 L 1200,300 L 0,300 Z"
                      fill="rgba(3, 105, 161, 0.6)"
                    />
                    <path
                      d="M 0,130 Q 180,85 360,130 T 720,130 T 1080,130 T 1200,130 L 1200,300 L 0,300 Z"
                      fill="rgba(2, 132, 199, 0.55)"
                    />
                  </svg>
                  <svg className="w-1/2 h-full" viewBox="0 0 1200 300" preserveAspectRatio="none">
                    <path
                      d="M 0,60 Q 150,20 300,60 T 600,60 T 900,60 T 1200,60 L 1200,300 L 0,300 Z"
                      fill="rgba(14, 116, 144, 0.45)"
                    />
                    <path
                      d="M 0,90 Q 200,45 400,90 T 800,90 T 1200,90 L 1200,300 L 0,300 Z"
                      fill="rgba(3, 105, 161, 0.6)"
                    />
                    <path
                      d="M 0,130 Q 180,85 360,130 T 720,130 T 1080,130 T 1200,130 L 1200,300 L 0,300 Z"
                      fill="rgba(2, 132, 199, 0.55)"
                    />
                  </svg>
                </motion.div>
              </div>

              {/* 2. FAST SURFACE WATER CURRENT & SEA FOAM RIPPLES (Right to Left) */}
              <div className="absolute inset-x-0 top-6 h-28 overflow-hidden">
                <motion.div
                  animate={{ x: ["0%", "-50%"] }}
                  transition={{ repeat: Infinity, duration: 2.2, ease: "linear" }}
                  className="w-[200%] h-full flex"
                >
                  <svg className="w-1/2 h-full" viewBox="0 0 1000 120" preserveAspectRatio="none">
                    <path
                      d="M 0,30 Q 100,0 200,30 T 400,30 T 600,30 T 800,30 T 1000,30"
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.75)"
                      strokeWidth="3.5"
                    />
                    <path
                      d="M 0,55 Q 120,25 240,55 T 480,55 T 720,55 T 960,55 T 1000,55"
                      fill="none"
                      stroke="rgba(165, 243, 252, 0.65)"
                      strokeWidth="2.5"
                    />
                  </svg>
                  <svg className="w-1/2 h-full" viewBox="0 0 1000 120" preserveAspectRatio="none">
                    <path
                      d="M 0,30 Q 100,0 200,30 T 400,30 T 600,30 T 800,30 T 1000,30"
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.75)"
                      strokeWidth="3.5"
                    />
                    <path
                      d="M 0,55 Q 120,25 240,55 T 480,55 T 720,55 T 960,55 T 1000,55"
                      fill="none"
                      stroke="rgba(165, 243, 252, 0.65)"
                      strokeWidth="2.5"
                    />
                  </svg>
                </motion.div>
              </div>

              {/* 3. FLOATING OCEAN SPRAY WATER DROPLETS & BUBBLES */}
              {Array.from({ length: 16 }).map((_, i) => {
                const leftPos = `${(i * 6.5 + (i % 3) * 2)}%`;
                const delay = (i * 0.22) % 2.0;
                return (
                  <motion.div
                    key={`sea-spray-${i}`}
                    animate={{
                      y: [0, -18, -4],
                      x: [0, -40, -90],
                      opacity: [0, 0.85, 0],
                      scale: [0.4, 1.2, 0.2],
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 1.8,
                      delay: delay,
                      ease: "easeOut",
                    }}
                    style={{ left: leftPos, bottom: `${35 + (i % 5) * 8}px` }}
                    className="absolute w-3 h-3 rounded-full bg-gradient-to-tr from-cyan-200 to-white blur-[0.8px] shadow-[0_0_8px_rgba(255,255,255,0.8)]"
                  />
                );
              })}
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
          document.body
        )}

      {/* ===================================================================== */}
      {/* SAILBOAT FLOATING & VOYAGING ACROSS OCEAN SCREEN                      */}
      {/* ===================================================================== */}
        <ActiveMotionPortal active={isActive} className="relative w-32 h-32 sm:w-40 sm:h-40 flex items-center justify-center overflow-visible">
          <motion.div
            key={`sailboat-motion-${tapTrigger}`}
            animate={
              isActive
                ? {
                    // Voyage Motion Sequence:
                    // 0%: Origin floating at rest
                    // 18%: Engine & wind caught, begins sailing rightwards across sea
                    // 38%: Sailing through deep ocean waves towards right edge
                    // 48%: Crosses right screen completely
                    // 52%: Seamlessly wraps, entering from left screen floating on ocean current
                    // 72%: Sailing smoothly across center water
                    // 88%: Gliding into harbor approach (no braking system)
                    // 100%: Buoyantly floats at exact starting place
                    x: [
                      "0vw",
                      "25vw",
                      "65vw",
                      "115vw",
                      "-115vw",
                      "-55vw",
                      "-15vw",
                      "0vw",
                    ],
                    y: [
                      "0px",
                      "-10px",
                      "8px",
                      "-8px",
                      "-10px",
                      "6px",
                      "-6px",
                      "0px",
                    ],
                    rotate: [
                      0,
                      4,   // Heel to starboard catching wind
                      -5,  // Heaving over crest
                      3,   // Level glide
                      -4,  // Entering from left on wave
                      5,   // Sailing roll
                      -2,  // Settling
                      0,   // Level float at rest
                    ],
                    scale: [1, 1.15, 1.2, 1.2, 1.2, 1.18, 1.05, 1],
                    opacity: [1, 1, 0, 0, 1, 1],
                  }
                : { x: "0vw", y: "0px", rotate: 0, scale: 1, opacity: 1 }
            }
            transition={
              isActive
                ? {
                    duration: 8.0,
                    times: [0, 0.18, 0.38, 0.48, 0.52, 0.72, 0.88, 1],
                    ease: "easeInOut",
                    opacity: { duration: 8.0, times: [0, 0.478, 0.48, 0.52, 0.522, 1], ease: "linear" },
                  }
                : { duration: 0.3 }
            }
            className="relative w-full h-full flex items-center justify-center will-change-transform z-30"
          >
            <svg
              viewBox="0 0 180 150"
              className="w-full h-full filter drop-shadow-[0_12px_22px_rgba(0,0,0,0.55)] overflow-visible"
            >
              <defs>
                {/* Hull Gradients (Classic Marine Blue & Teak Deck) */}
                <linearGradient id="sailHullGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="40%" stopColor="#0284c7" />
                  <stop offset="85%" stopColor="#0369a1" />
                  <stop offset="100%" stopColor="#075985" />
                </linearGradient>
                <linearGradient id="sailHullBottom" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#dc2626" />
                  <stop offset="100%" stopColor="#991b1b" />
                </linearGradient>

                {/* Billowing White/Ivory Canvas Sails */}
                <linearGradient id="sailMainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="50%" stopColor="#f8fafc" />
                  <stop offset="85%" stopColor="#e2e8f0" />
                  <stop offset="100%" stopColor="#cbd5e1" />
                </linearGradient>
                <linearGradient id="sailJibGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="40%" stopColor="#f1f5f9" />
                  <stop offset="80%" stopColor="#e2e8f0" />
                  <stop offset="100%" stopColor="#94a3b8" />
                </linearGradient>

                {/* Natural Color Lights: Warm Golden Deck & Masthead Beam */}
                <radialGradient id="sailWarmLightGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="35%" stopColor="#fef08a" />
                  <stop offset="75%" stopColor="#f59e0b" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="sailBowLightBeam" x1="0%" y1="0%" x2="100%" y2="35%">
                  <stop offset="0%" stopColor="rgba(255, 255, 255, 0.95)" />
                  <stop offset="35%" stopColor="rgba(254, 240, 138, 0.65)" />
                  <stop offset="75%" stopColor="rgba(250, 204, 21, 0.2)" />
                  <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
                </linearGradient>

                {/* Ocean Splash Ripple Gradient under the Hull */}
                <linearGradient id="sailWakeGrad" x1="100%" y1="50%" x2="0%" y2="50%">
                  <stop offset="0%" stopColor="rgba(255, 255, 255, 0.9)" />
                  <stop offset="50%" stopColor="rgba(165, 243, 252, 0.7)" />
                  <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
                </linearGradient>
              </defs>

              {/* ============================================================= */}
              {/* WATER DISPLACEMENT & BOW WAKE FOAM UNDER SAILBOAT             */}
              {/* ============================================================= */}
              {/* Stern Propeller & Hull Churn Foam */}
              <motion.ellipse
                cx="35"
                cy="118"
                rx="22"
                ry="5.5"
                fill="url(#sailWakeGrad)"
                animate={{ rx: [18, 28, 18], opacity: [0.65, 0.95, 0.65] }}
                transition={{ duration: 0.25, repeat: Infinity, ease: "easeInOut" }}
                filter="blur(1.2px)"
              />
              {/* Bow Splashing Water Waves */}
              <motion.path
                d="M 148,114 Q 165,110 174,118 Q 160,122 144,116"
                fill="rgba(255,255,255,0.85)"
                animate={{ d: [
                  "M 148,114 Q 165,110 174,118 Q 160,122 144,116",
                  "M 148,112 Q 170,108 178,116 Q 162,124 144,114",
                  "M 148,114 Q 165,110 174,118 Q 160,122 144,116"
                ] }}
                transition={{ duration: 0.2, repeat: Infinity }}
                filter="blur(0.8px)"
              />

              {/* ============================================================= */}
              {/* NATURAL COLOR LIGHTS ON: FORWARD BOW SEARCHLIGHT BEAM         */}
              {/* ============================================================= */}
              <polygon
                points="152,106 240,92 240,132 152,112"
                fill="url(#sailBowLightBeam)"
                filter="blur(2px)"
                opacity={isActive ? 0.95 : 0.8}
              />

              {/* ============================================================= */}
              {/* WOODEN MAST, FORESTAY RIGGING & STAINLESS SPREADERS          */}
              {/* ============================================================= */}
              {/* Aluminum/Carbon Center Mast */}
              <line x1="88" y1="12" x2="88" y2="108" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="88" y1="14" x2="88" y2="106" stroke="#e2e8f0" strokeWidth="1.2" />

              {/* Stainless Steel Rigging Stays */}
              <line x1="88" y1="16" x2="152" y2="106" stroke="#94a3b8" strokeWidth="1.2" opacity="0.85" />
              <line x1="88" y1="16" x2="26" y2="106" stroke="#94a3b8" strokeWidth="1.2" opacity="0.85" />
              <line x1="88" y1="58" x2="116" y2="106" stroke="#cbd5e1" strokeWidth="0.9" opacity="0.75" />

              {/* Boom Spar (Horizontal Support for Mainsail) */}
              <line x1="88" y1="94" x2="30" y2="98" stroke="#334155" strokeWidth="3" strokeLinecap="round" />

              {/* ============================================================= */}
              {/* BILLOWING SAILS: MAINSAIL (REAR) & JIB FORESAIL (FRONT)       */}
              {/* ============================================================= */}
              {/* 1. Mainsail (Large triangular sail caught in sea wind) */}
              <motion.path
                d="M 85,20 Q 42,60 32,96 L 85,92 Z"
                fill="url(#sailMainGrad)"
                stroke="#cbd5e1"
                strokeWidth="1.2"
                animate={{
                  d: [
                    "M 85,20 Q 42,60 32,96 L 85,92 Z",
                    "M 85,20 Q 38,58 32,96 L 85,92 Z",
                    "M 85,20 Q 42,60 32,96 L 85,92 Z",
                  ],
                }}
                transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
              />
              {/* Mainsail Battens & Red Racing Stripe */}
              <path d="M 85,42 Q 62,64 52,82" stroke="#cbd5e1" strokeWidth="0.8" fill="none" opacity="0.8" />
              <path d="M 85,62 Q 70,78 64,90" stroke="#cbd5e1" strokeWidth="0.8" fill="none" opacity="0.8" />
              <circle cx="65" cy="58" r="4.5" fill="#ef4444" opacity="0.9" />

              {/* 2. Jib / Genoa Foresail (Front triangular sail) */}
              <motion.path
                d="M 91,24 Q 124,65 148,102 L 91,96 Z"
                fill="url(#sailJibGrad)"
                stroke="#cbd5e1"
                strokeWidth="1.2"
                animate={{
                  d: [
                    "M 91,24 Q 124,65 148,102 L 91,96 Z",
                    "M 91,24 Q 128,63 148,102 L 91,96 Z",
                    "M 91,24 Q 124,65 148,102 L 91,96 Z",
                  ],
                }}
                transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
              />
              {/* Jib Blue Racing Accent Wave */}
              <path d="M 91,82 Q 120,90 144,101 L 148,102 L 91,96 Z" fill="#0284c7" opacity="0.85" />

              {/* Masthead Red Pennant / Wind Vane Flapping */}
              <motion.polygon
                points="88,12 88,6 102,9"
                fill="#ef4444"
                animate={{ points: ["88,12 88,6 102,9", "88,12 88,6 106,8", "88,12 88,6 102,9"] }}
                transition={{ repeat: Infinity, duration: 0.3 }}
              />

              {/* ============================================================= */}
              {/* HULL: SLEEK KEEL, CABIN DECKHOUSE & TRANSOM                   */}
              {/* ============================================================= */}
              {/* Hull Cabin Roof / Deckhouse */}
              <polygon points="62,98 120,98 126,106 58,106" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.8" />
              {/* Cabin Porthole Windows with Natural Warm Interior Light */}
              {[70, 84, 98, 112].map((wx) => (
                <circle key={`sail-port-${wx}`} cx={wx} cy="102" r="2.2" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.6" />
              ))}

              {/* Main Streamlined Hull */}
              <path
                d="M 22 104 
                   L 154 104 
                   C 142 120, 112 128, 76 128 
                   C 42 128, 26 120, 22 104 Z"
                fill="url(#sailHullGrad)"
                stroke="#0369a1"
                strokeWidth="1.5"
              />

              {/* Red Anti-Fouling Waterline Stripe & Lower Keel */}
              <path
                d="M 32 118 
                   C 50 128, 98 128, 138 116 
                   C 122 126, 94 130, 74 130 
                   C 50 130, 38 126, 32 118 Z"
                fill="url(#sailHullBottom)"
              />
              <line x1="24" y1="108" x2="152" y2="108" stroke="#facc15" strokeWidth="1.8" />

              {/* Teak Deck Gunwale & Stern Cockpit */}
              <rect x="22" y="103" width="132" height="2.5" rx="1" fill="#b45309" />

              {/* Helmsman Silhouette at Tiller */}
              <circle cx="48" cy="97" r="3" fill="#1e293b" />
              <rect x="46" y="100" width="4.5" height="5" rx="1" fill="#0284c7" />
              <line x1="48" y1="102" x2="38" y2="105" stroke="#b45309" strokeWidth="1.5" />

              {/* ============================================================= */}
              {/* NATURAL COLOR LIGHTS ON: MASTHEAD, BOW & STERN LIGHTS        */}
              {/* ============================================================= */}
              {/* Masthead 360° All-Round White Steaming Light */}
              <circle cx="88" cy="14" r="2.8" fill="#ffffff" />
              <circle cx="88" cy="14" r="7" fill="url(#sailWarmLightGlow)" opacity="0.9" />

              {/* Starboard (Bow / Right) Green Navigation Running Light */}
              <circle cx="152" cy="105" r="2.2" fill="#22c55e" />
              <circle cx="152" cy="105" r="5.5" fill="#22c55e" opacity="0.85" filter="blur(1.2px)" />

              {/* Port (Stern / Left) Red Navigation Running Light */}
              <circle cx="24" cy="105" r="2.2" fill="#ef4444" />
              <circle cx="24" cy="105" r="5.5" fill="#ef4444" opacity="0.85" filter="blur(1.2px)" />

              {/* Warm Golden Cabin Lantern Glow */}
              <circle cx="98" cy="102" r="5" fill="#fef08a" opacity="0.6" filter="blur(1.5px)" />
            </svg>
          </motion.div>
        </ActiveMotionPortal>
      </div>
  );
};
