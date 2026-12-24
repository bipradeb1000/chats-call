import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { getSharedAudioContext } from "../utils/audio";
import { motion, AnimatePresence } from "motion/react";
import { ActiveMotionPortal } from "./ActiveMotionPortal";

interface ShipAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const ShipAnimatedEmoji: React.FC<ShipAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Audio: Deep Ocean Liner Steam Horn ("BWOOOOOM"), Massive Low-Frequency Marine Diesel/Steam Engine Throb, Heavy Water Displacement & Gentle Ocean Swell (NO BRAKING NOISE)
  const playShipAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. DEEP OCEAN LINER HORN BLAST (Low resonant steam horn)
      const playDeepSteamHorn = (freq: number, startTime: number, duration: number) => {
        const hornOsc1 = ctx.createOscillator();
        const hornOsc2 = ctx.createOscillator();
        const hornGain = ctx.createGain();

        hornOsc1.type = "sawtooth";
        hornOsc2.type = "triangle";

        hornOsc1.frequency.setValueAtTime(freq, startTime);
        hornOsc2.frequency.setValueAtTime(freq * 1.5, startTime); // Perfect 5th harmonic for rich depth

        hornGain.gain.setValueAtTime(0.001, startTime);
        hornGain.gain.linearRampToValueAtTime(0.07, startTime + 0.15);
        hornGain.gain.setValueAtTime(0.07, startTime + duration - 0.25);
        hornGain.gain.linearRampToValueAtTime(0.0001, startTime + duration);

        const hornFilter = ctx.createBiquadFilter();
        hornFilter.type = "lowpass";
        hornFilter.frequency.setValueAtTime(360, startTime);

        hornOsc1.connect(hornFilter);
        hornOsc2.connect(hornFilter);
        hornFilter.connect(hornGain);
        hornGain.connect(ctx.destination);

        hornOsc1.start(startTime);
        hornOsc2.start(startTime);
        hornOsc1.stop(startTime + duration + 0.05);
        hornOsc2.stop(startTime + duration + 0.05);
      };

      playDeepSteamHorn(92, now + 0.25, 1.8); // Deep ocean steam horn blast

      // 2. MASSIVE ENGINE CYLINDER STROKE THROB
      const engineOsc = ctx.createOscillator();
      const engineGain = ctx.createGain();
      engineOsc.type = "sawtooth";
      engineOsc.frequency.setValueAtTime(38, now);
      engineOsc.frequency.linearRampToValueAtTime(54, now + 2.0);
      engineOsc.frequency.setValueAtTime(54, now + 6.0);
      engineOsc.frequency.linearRampToValueAtTime(34, now + 8.0);

      engineGain.gain.setValueAtTime(0.001, now);
      engineGain.gain.linearRampToValueAtTime(0.045, now + 0.5);
      engineGain.gain.setValueAtTime(0.045, now + 6.8);
      engineGain.gain.linearRampToValueAtTime(0.0001, now + 8.2);

      const engineFilter = ctx.createBiquadFilter();
      engineFilter.type = "lowpass";
      engineFilter.frequency.setValueAtTime(200, now);
      engineFilter.frequency.linearRampToValueAtTime(320, now + 2.0);
      engineFilter.frequency.linearRampToValueAtTime(180, now + 7.5);

      engineOsc.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(ctx.destination);

      engineOsc.start(now);
      engineOsc.stop(now + 8.3);

      // 3. HEAVY OCEAN SWELL & SEA WATER SURF
      const noiseBufferLength = Math.floor(ctx.sampleRate * 8.2);
      const noiseBuffer = ctx.createBuffer(1, noiseBufferLength, ctx.sampleRate);
      const nData = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBufferLength; i++) {
        nData[i] = Math.random() * 2 - 1;
      }

      const waterSource = ctx.createBufferSource();
      waterSource.buffer = noiseBuffer;

      const waterFilter = ctx.createBiquadFilter();
      waterFilter.type = "lowpass";
      waterFilter.frequency.setValueAtTime(280, now);
      waterFilter.frequency.linearRampToValueAtTime(680, now + 2.0);
      waterFilter.frequency.linearRampToValueAtTime(300, now + 7.5);

      const waterGain = ctx.createGain();
      waterGain.gain.setValueAtTime(0.001, now);
      waterGain.gain.linearRampToValueAtTime(0.06, now + 0.6);
      waterGain.gain.setValueAtTime(0.06, now + 7.0);
      waterGain.gain.linearRampToValueAtTime(0.0001, now + 8.2);

      waterSource.connect(waterFilter);
      waterFilter.connect(waterGain);
      waterGain.connect(ctx.destination);

      waterSource.start(now);
      waterSource.stop(now + 8.3);

      activeAudioCleanupRef.current = () => {
        try {
          engineOsc.stop();
          waterSource.stop();
          engineGain.disconnect();
          waterGain.disconnect();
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
    playShipAudio();

    // Ocean Liner voyage routine in ~8.2s
    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
    }, 8200);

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
      title="🚢 Ship / Ocean Liner: Ocean currents & lot of water flow right to left end to end, grand ocean vessel turns on lights and steam engines, sounds deep horn, sails across ocean waves, wraps around and reaches starting spot (no breaking system)"
    >
      {/* ===================================================================== */}
      {/* FULL-WIDTH OCEAN CURRENTS & LOT OF WATER (RIGHT TO LEFT END TO END)   */}
      {/* ===================================================================== */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isActive && (
              <div className="fixed inset-x-0 bottom-0 top-[28vh] pointer-events-none z-30 overflow-hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-x-0 bottom-0 h-[48vh] bg-gradient-to-t from-slate-950 via-sky-950/90 to-blue-950/40 backdrop-blur-[1px]"
            >
              {/* Ocean Currents Flowing Right to Left */}
              <div className="absolute inset-0 overflow-hidden">
                <motion.div
                  animate={{ x: ["0%", "-50%"] }}
                  transition={{ repeat: Infinity, duration: 3.6, ease: "linear" }}
                  className="w-[200%] h-full flex"
                >
                  <svg className="w-1/2 h-full" viewBox="0 0 1200 300" preserveAspectRatio="none">
                    <path
                      d="M 0,60 Q 150,25 300,60 T 600,60 T 900,60 T 1200,60 L 1200,300 L 0,300 Z"
                      fill="rgba(3, 105, 161, 0.5)"
                    />
                    <path
                      d="M 0,95 Q 200,50 400,95 T 800,95 T 1200,95 L 1200,300 L 0,300 Z"
                      fill="rgba(2, 132, 199, 0.55)"
                    />
                  </svg>
                  <svg className="w-1/2 h-full" viewBox="0 0 1200 300" preserveAspectRatio="none">
                    <path
                      d="M 0,60 Q 150,25 300,60 T 600,60 T 900,60 T 1200,60 L 1200,300 L 0,300 Z"
                      fill="rgba(3, 105, 161, 0.5)"
                    />
                    <path
                      d="M 0,95 Q 200,50 400,95 T 800,95 T 1200,95 L 1200,300 L 0,300 Z"
                      fill="rgba(2, 132, 199, 0.55)"
                    />
                  </svg>
                </motion.div>
              </div>

              {/* Surface Foam Streaks */}
              <div className="absolute inset-x-0 top-6 h-28 overflow-hidden">
                <motion.div
                  animate={{ x: ["0%", "-50%"] }}
                  transition={{ repeat: Infinity, duration: 2.2, ease: "linear" }}
                  className="w-[200%] h-full flex"
                >
                  <svg className="w-1/2 h-full" viewBox="0 0 1000 120" preserveAspectRatio="none">
                    <path
                      d="M 0,30 Q 120,5 240,30 T 480,30 T 720,30 T 960,30 T 1000,30"
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.75)"
                      strokeWidth="3.5"
                    />
                  </svg>
                  <svg className="w-1/2 h-full" viewBox="0 0 1000 120" preserveAspectRatio="none">
                    <path
                      d="M 0,30 Q 120,5 240,30 T 480,30 T 720,30 T 960,30 T 1000,30"
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.75)"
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
      {/* OCEAN LINER SHIP MOTION ACROSS SCREEN                                */}
      {/* ===================================================================== */}
        <ActiveMotionPortal active={isActive} className="relative w-36 h-36 sm:w-44 sm:h-44 flex items-center justify-center overflow-visible">
          <motion.div
            key={`ship-motion-${tapTrigger}`}
            animate={
              isActive
                ? {
                    x: [
                      "0vw",
                      "24vw",
                      "65vw",
                      "115vw",
                      "-115vw",
                      "-55vw",
                      "-15vw",
                      "0vw",
                    ],
                    y: [
                      "0px",
                      "-6px",
                      "4px",
                      "-6px",
                      "-6px",
                      "4px",
                      "-2px",
                      "0px",
                    ],
                    rotate: [
                      0,
                      -3,  // Slow majestic bow lift
                      -1,  // Deep wave crest
                      -2,  // Crossing edge
                      -3,  // Entering from left
                      -1,  // Cruising
                      0,   // Settling
                      0,   // Level floating at rest
                    ],
                    scale: [1, 1.12, 1.18, 1.18, 1.18, 1.16, 1.05, 1],
                    opacity: [1, 1, 0, 0, 1, 1],
                  }
                : { x: "0vw", y: "0px", rotate: 0, scale: 1, opacity: 1 }
            }
            transition={
              isActive
                ? {
                    duration: 8.2,
                    times: [0, 0.18, 0.38, 0.48, 0.52, 0.72, 0.88, 1],
                    ease: "easeInOut",
                    opacity: { duration: 8.2, times: [0, 0.478, 0.48, 0.52, 0.522, 1], ease: "linear" },
                  }
                : { duration: 0.3 }
            }
            className="relative w-full h-full flex items-center justify-center will-change-transform z-30"
          >
            <svg
              viewBox="0 0 220 145"
              className="w-full h-full filter drop-shadow-[0_14px_26px_rgba(0,0,0,0.65)] overflow-visible"
            >
              <defs>
                {/* Classic Ocean Liner Superstructure */}
                <linearGradient id="shipSuperstructure" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="50%" stopColor="#f8fafc" />
                  <stop offset="100%" stopColor="#cbd5e1" />
                </linearGradient>

                {/* Classic Pitch Black Hull */}
                <linearGradient id="shipHull" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#334155" />
                  <stop offset="35%" stopColor="#1e293b" />
                  <stop offset="75%" stopColor="#0f172a" />
                  <stop offset="100%" stopColor="#020617" />
                </linearGradient>
                <linearGradient id="shipHullBottom" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#dc2626" />
                  <stop offset="100%" stopColor="#991b1b" />
                </linearGradient>

                {/* Iconic Ocean Liner Funnels (Red with Black Top Rim) */}
                <linearGradient id="shipFunnelRed" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ef4444" />
                  <stop offset="60%" stopColor="#dc2626" />
                  <stop offset="100%" stopColor="#991b1b" />
                </linearGradient>

                {/* Natural Color Lights: Warm Golden Portholes & Deck Beams */}
                <linearGradient id="shipLightBeam" x1="0%" y1="0%" x2="100%" y2="35%">
                  <stop offset="0%" stopColor="rgba(255, 255, 255, 0.95)" />
                  <stop offset="35%" stopColor="rgba(254, 240, 138, 0.7)" />
                  <stop offset="75%" stopColor="rgba(250, 204, 21, 0.22)" />
                  <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
                </linearGradient>

                {/* Bow Wave Foam Displacement */}
                <linearGradient id="shipBowWake" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="rgba(255, 255, 255, 0)" />
                  <stop offset="50%" stopColor="rgba(186, 230, 253, 0.7)" />
                  <stop offset="100%" stopColor="rgba(255, 255, 255, 0.95)" />
                </linearGradient>
              </defs>

              {/* ============================================================= */}
              {/* WATER WAKE DISPLACEMENT UNDER OCEAN LINER                     */}
              {/* ============================================================= */}
              {/* Stern Propeller Foam Churn */}
              <motion.ellipse
                cx="28"
                cy="114"
                rx="30"
                ry="7"
                fill="rgba(255,255,255,0.75)"
                animate={{ rx: [26, 36, 26], opacity: [0.65, 0.95, 0.65] }}
                transition={{ duration: 0.25, repeat: Infinity, ease: "easeInOut" }}
                filter="blur(1.2px)"
              />
              {/* Bow Wave Spray Slicing Water */}
              <motion.ellipse
                cx="192"
                cy="112"
                rx="16"
                ry="5"
                fill="url(#shipBowWake)"
                animate={{ rx: [12, 22, 12], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 0.2, repeat: Infinity }}
                filter="blur(0.8px)"
              />

              {/* ============================================================= */}
              {/* NATURAL COLOR LIGHTS ON: FORWARD PROJECTION BEAM              */}
              {/* ============================================================= */}
              <polygon
                points="194,96 315,76 315,130 194,106"
                fill="url(#shipLightBeam)"
                filter="blur(2.5px)"
                opacity={isActive ? 1 : 0.85}
              />

              {/* ============================================================= */}
              {/* ICONIC DUAL STEAMSHIP FUNNELS & ENGINE SMOKE PUFFS           */}
              {/* ============================================================= */}
              <g id="ship-funnels">
                {/* Forward Funnel */}
                <path d="M 92 34 L 106 34 L 102 52 L 88 52 Z" fill="url(#shipFunnelRed)" stroke="#0f172a" strokeWidth="0.8" />
                <polygon points="90,34 108,34 106,39 88,39" fill="#020617" />

                {/* Aft Funnel */}
                <path d="M 68 36 L 82 36 L 78 54 L 64 54 Z" fill="url(#shipFunnelRed)" stroke="#0f172a" strokeWidth="0.8" />
                <polygon points="66,36 84,36 82,41 64,41" fill="#020617" />

                {/* Faint Steam / Heat Shimmer from Funnels */}
                <motion.ellipse
                  cx="98"
                  cy="28"
                  rx="6"
                  ry="3.5"
                  fill="rgba(255,255,255,0.45)"
                  animate={{ y: [0, -8, -16], opacity: [0.6, 0.3, 0], scale: [0.8, 1.5, 2.2] }}
                  transition={{ repeat: Infinity, duration: 1.2, ease: "easeOut" }}
                  filter="blur(1px)"
                />
                <motion.ellipse
                  cx="74"
                  cy="30"
                  rx="5.5"
                  ry="3"
                  fill="rgba(255,255,255,0.45)"
                  animate={{ y: [0, -8, -16], opacity: [0.6, 0.3, 0], scale: [0.8, 1.5, 2.2] }}
                  transition={{ repeat: Infinity, duration: 1.2, delay: 0.4, ease: "easeOut" }}
                  filter="blur(1px)"
                />

                {/* Fore and Aft Cargo Rigging Masts */}
                <line x1="150" y1="24" x2="150" y2="76" stroke="#475569" strokeWidth="2.5" />
                <line x1="150" y1="42" x2="136" y2="76" stroke="#94a3b8" strokeWidth="1" />
                <line x1="150" y1="42" x2="168" y2="76" stroke="#94a3b8" strokeWidth="1" />

                <line x1="42" y1="32" x2="42" y2="78" stroke="#475569" strokeWidth="2.5" />
                <line x1="42" y1="48" x2="28" y2="78" stroke="#94a3b8" strokeWidth="1" />
                <line x1="42" y1="48" x2="56" y2="78" stroke="#94a3b8" strokeWidth="1" />
              </g>

              {/* ============================================================= */}
              {/* WHITE SUPERSTRUCTURE, BRIDGE & WOODEN LIFEBOATS              */}
              {/* ============================================================= */}
              {/* Upper Deckhouse Level */}
              <polygon points="56,52 134,52 138,62 52,62" fill="url(#shipSuperstructure)" stroke="#cbd5e1" strokeWidth="0.8" />
              {[62, 74, 86, 98, 110, 122].map((wx) => (
                <rect key={`ship-w-top-${wx}`} x={wx} y="54" width="6" height="5" rx="0.5" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.5" />
              ))}

              {/* Promenade Deck with Lifeboats */}
              <polygon points="46,62 144,62 150,74 42,74" fill="url(#shipSuperstructure)" stroke="#cbd5e1" strokeWidth="0.8" />
              {[52, 68, 84, 100, 116, 132].map((lx) => (
                <g key={`ship-lifeboat-${lx}`}>
                  <rect x={lx} y="64" width="12" height="4.5" rx="2" fill="#ffffff" stroke="#94a3b8" strokeWidth="0.6" />
                  <rect x={lx + 1} y="67" width="10" height="1" fill="#b45309" />
                </g>
              ))}

              {/* Forward Navigation Bridge with Panoramic Windows */}
              <polygon points="144,62 168,62 164,74 140,74" fill="url(#shipSuperstructure)" stroke="#cbd5e1" strokeWidth="0.8" />
              <polygon points="146,64 166,64 162,70 144,70" fill="#0284c7" stroke="#0f172a" strokeWidth="0.6" />
              <line x1="148" y1="65" x2="164" y2="65" stroke="#38bdf8" strokeWidth="1.2" />

              {/* Main Deckhouse Level */}
              <polygon points="34,74 172,74 182,86 28,86" fill="url(#shipSuperstructure)" stroke="#cbd5e1" strokeWidth="0.8" />
              {[40, 52, 64, 76, 88, 100, 112, 124, 136, 148, 160].map((wx) => (
                <rect key={`ship-w-mid-${wx}`} x={wx} y="77" width="6" height="5" rx="0.5" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.5" />
              ))}

              {/* ============================================================= */}
              {/* SHIP HULL: GRAND BLACK TOP HULL & RED ANTI-FOULING BOTTOM    */}
              {/* ============================================================= */}
              {/* Classic Pitch Black Hull Top */}
              <path
                d="M 22 86 
                   L 196 84 
                   L 186 106 
                   L 28 108 Z"
                fill="url(#shipHull)"
                stroke="#0f172a"
                strokeWidth="1.2"
              />

              {/* Red Anti-Fouling Lower Keel */}
              <path
                d="M 28 106 
                   L 186 104 
                   C 172 118, 136 124, 88 124 
                   C 48 124, 34 118, 28 106 Z"
                fill="url(#shipHullBottom)"
                stroke="#991b1b"
                strokeWidth="1.2"
              />
              <line x1="24" y1="92" x2="192" y2="90" stroke="#ffffff" strokeWidth="1.6" />

              {/* Round Hull Portholes with Warm Golden Light */}
              {[38, 52, 66, 80, 94, 108, 122, 136, 150, 164, 178].map((px) => (
                <circle key={`ship-port-${px}`} cx={px} cy="98" r="2.2" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.5" />
              ))}

              {/* Heavy Steel Bow Anchor */}
              <circle cx="182" cy="94" r="2.5" fill="#0f172a" stroke="#475569" strokeWidth="0.8" />

              {/* ============================================================= */}
              {/* NATURAL COLOR LIGHTS ON: HEADLIGHT, MASTHEAD & NAV LIGHTS    */}
              {/* ============================================================= */}
              {/* Forward Bow Searchlight (Natural White / Warm Light) */}
              <circle cx="196" cy="96" r="3.2" fill="#ffffff" />
              <circle cx="196" cy="96" r="8" fill="#ffffff" opacity="0.9" filter="blur(1.5px)" />
              <circle cx="196" cy="96" r="14" fill="#fef08a" opacity="0.5" filter="blur(3px)" />

              {/* Starboard Green Navigation Light */}
              <circle cx="178" cy="85" r="2.4" fill="#22c55e" />
              <circle cx="178" cy="85" r="6" fill="#22c55e" opacity="0.85" filter="blur(1.2px)" />

              {/* Port Red Navigation Light */}
              <circle cx="24" cy="88" r="2.4" fill="#ef4444" />
              <circle cx="24" cy="88" r="6" fill="#ef4444" opacity="0.85" filter="blur(1.2px)" />

              {/* Masthead Steaming White Light on Fore-Mast */}
              <circle cx="150" cy="24" r="2.5" fill="#ffffff" />
              <circle cx="150" cy="24" r="6.5" fill="#fef08a" opacity="0.85" filter="blur(1.2px)" />
            </svg>
          </motion.div>
        </ActiveMotionPortal>
      </div>
  );
};
