import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { getSharedAudioContext } from "../utils/audio";
import { motion, AnimatePresence } from "motion/react";
import { ActiveMotionPortal } from "./ActiveMotionPortal";

interface PassengerShipAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const PassengerShipAnimatedEmoji: React.FC<PassengerShipAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Audio: Majestic Cruise Ship Fog Horn ("TOOO-TOOO"), Massive Diesel-Electric Turbine Hum, Rolling Deep Ocean Currents & Water Displacement (NO BRAKING NOISE)
  const playPassengerShipAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. MAJESTIC CRUISE SHIP HORN BLASTS
      const playShipHorn = (freq: number, startTime: number, duration: number) => {
        const hornOsc1 = ctx.createOscillator();
        const hornOsc2 = ctx.createOscillator();
        const hornGain = ctx.createGain();

        hornOsc1.type = "sawtooth";
        hornOsc2.type = "triangle";

        hornOsc1.frequency.setValueAtTime(freq, startTime);
        hornOsc2.frequency.setValueAtTime(freq * 1.25, startTime); // Major 3rd harmonic

        hornGain.gain.setValueAtTime(0.001, startTime);
        hornGain.gain.linearRampToValueAtTime(0.065, startTime + 0.1);
        hornGain.gain.setValueAtTime(0.065, startTime + duration - 0.2);
        hornGain.gain.linearRampToValueAtTime(0.0001, startTime + duration);

        const hornFilter = ctx.createBiquadFilter();
        hornFilter.type = "lowpass";
        hornFilter.frequency.setValueAtTime(450, startTime);

        hornOsc1.connect(hornFilter);
        hornOsc2.connect(hornFilter);
        hornFilter.connect(hornGain);
        hornGain.connect(ctx.destination);

        hornOsc1.start(startTime);
        hornOsc2.start(startTime);
        hornOsc1.stop(startTime + duration + 0.05);
        hornOsc2.stop(startTime + duration + 0.05);
      };

      playShipHorn(125, now + 0.3, 1.2); // First horn blast
      playShipHorn(125, now + 1.8, 1.0); // Second horn blast

      // 2. MASSIVE CRUISE SHIP DIESEL-ELECTRIC AZIPOD PROPULSION RUMBLE
      const propOsc = ctx.createOscillator();
      const propGain = ctx.createGain();
      propOsc.type = "sawtooth";
      propOsc.frequency.setValueAtTime(48, now);
      propOsc.frequency.linearRampToValueAtTime(64, now + 2.0);
      propOsc.frequency.setValueAtTime(64, now + 6.0);
      propOsc.frequency.linearRampToValueAtTime(45, now + 8.0);

      propGain.gain.setValueAtTime(0.001, now);
      propGain.gain.linearRampToValueAtTime(0.045, now + 0.5);
      propGain.gain.setValueAtTime(0.045, now + 6.8);
      propGain.gain.linearRampToValueAtTime(0.0001, now + 8.2);

      const propFilter = ctx.createBiquadFilter();
      propFilter.type = "lowpass";
      propFilter.frequency.setValueAtTime(260, now);
      propFilter.frequency.linearRampToValueAtTime(400, now + 2.0);
      propFilter.frequency.linearRampToValueAtTime(220, now + 7.5);

      propOsc.connect(propFilter);
      propFilter.connect(propGain);
      propGain.connect(ctx.destination);

      propOsc.start(now);
      propOsc.stop(now + 8.3);

      // 3. ROLLING DEEP OCEAN CURRENT WATER DISPLACEMENT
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
      waterFilter.frequency.setValueAtTime(320, now);
      waterFilter.frequency.linearRampToValueAtTime(750, now + 2.0);
      waterFilter.frequency.linearRampToValueAtTime(350, now + 7.5);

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
          propOsc.stop();
          waterSource.stop();
          propGain.disconnect();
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
    playPassengerShipAudio();

    // Passenger Ship voyage routine in ~8.2s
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
      title="🛳 Passenger Ship / Cruise Ferry: Ocean currents & water flow right to left end to end, grand cruise liner turns on lights and diesel-electric engines, horns blast, sails smoothly across waves, wraps around and reaches starting spot (no breaking system)"
    >
      {/* ===================================================================== */}
      {/* FULL-WIDTH OCEAN CURRENTS & ROLLING SEA WATER (RIGHT TO LEFT)         */}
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
                  transition={{ repeat: Infinity, duration: 3.5, ease: "linear" }}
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
      {/* PASSENGER CRUISE LINER MOTION ACROSS SCREEN                           */}
      {/* ===================================================================== */}
        <ActiveMotionPortal active={isActive} className="relative w-36 h-36 sm:w-44 sm:h-44 flex items-center justify-center overflow-visible">
          <motion.div
            key={`passengership-motion-${tapTrigger}`}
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
                      -3,  // Majestic slow pitch up
                      -1,  // Deep ocean swell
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
                {/* Grand Cruise White Superstructure */}
                <linearGradient id="cruiseSuperstructure" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="60%" stopColor="#f8fafc" />
                  <stop offset="100%" stopColor="#e2e8f0" />
                </linearGradient>

                {/* Dark Blue / Charcoal Cruise Hull */}
                <linearGradient id="cruiseHull" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#1e293b" />
                  <stop offset="45%" stopColor="#0f172a" />
                  <stop offset="100%" stopColor="#020617" />
                </linearGradient>
                <linearGradient id="cruiseHullBottom" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#dc2626" />
                  <stop offset="100%" stopColor="#991b1b" />
                </linearGradient>

                {/* Modern Red / Blue Cruise Funnel Smokestack */}
                <linearGradient id="cruiseFunnel" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ef4444" />
                  <stop offset="70%" stopColor="#dc2626" />
                  <stop offset="100%" stopColor="#991b1b" />
                </linearGradient>

                {/* Natural Color Lights: Warm Golden Portholes & Deck Beams */}
                <linearGradient id="cruiseLightBeam" x1="0%" y1="0%" x2="100%" y2="35%">
                  <stop offset="0%" stopColor="rgba(255, 255, 255, 0.95)" />
                  <stop offset="35%" stopColor="rgba(254, 240, 138, 0.7)" />
                  <stop offset="75%" stopColor="rgba(250, 204, 21, 0.22)" />
                  <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
                </linearGradient>

                {/* Bow Wave Foam Displacement */}
                <linearGradient id="cruiseBowWake" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="rgba(255, 255, 255, 0)" />
                  <stop offset="50%" stopColor="rgba(186, 230, 253, 0.7)" />
                  <stop offset="100%" stopColor="rgba(255, 255, 255, 0.95)" />
                </linearGradient>
              </defs>

              {/* ============================================================= */}
              {/* WATER WAKE DISPLACEMENT UNDER CRUISE LINER                    */}
              {/* ============================================================= */}
              {/* Stern Azipod Thruster Froth */}
              <motion.ellipse
                cx="30"
                cy="114"
                rx="30"
                ry="7"
                fill="rgba(255,255,255,0.75)"
                animate={{ rx: [26, 36, 26], opacity: [0.65, 0.95, 0.65] }}
                transition={{ duration: 0.25, repeat: Infinity, ease: "easeInOut" }}
                filter="blur(1.2px)"
              />
              {/* Bow Bulb Water Slicing Spray */}
              <motion.ellipse
                cx="192"
                cy="112"
                rx="16"
                ry="5"
                fill="url(#cruiseBowWake)"
                animate={{ rx: [12, 22, 12], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 0.2, repeat: Infinity }}
                filter="blur(0.8px)"
              />

              {/* ============================================================= */}
              {/* NATURAL COLOR LIGHTS ON: FORWARD PROJECTION BEAM              */}
              {/* ============================================================= */}
              <polygon
                points="194,96 315,76 315,130 194,106"
                fill="url(#cruiseLightBeam)"
                filter="blur(2.5px)"
                opacity={isActive ? 1 : 0.85}
              />

              {/* ============================================================= */}
              {/* FUNNELS / SMOKESTACKS WITH WING SPOILERS & FAINT STEAM        */}
              {/* ============================================================= */}
              {/* Twin Modern Cruise Funnels */}
              <g id="cruise-funnels">
                {/* Forward Funnel */}
                <path d="M 88 32 L 102 32 L 98 48 L 84 48 Z" fill="url(#cruiseFunnel)" stroke="#0f172a" strokeWidth="0.8" />
                <polygon points="86,32 104,32 102,36 84,36" fill="#0f172a" />
                <path d="M 90 38 Q 96 36 100 38" stroke="#ffffff" strokeWidth="1.2" fill="none" />

                {/* Aft Funnel */}
                <path d="M 68 36 L 80 36 L 76 50 L 64 50 Z" fill="url(#cruiseFunnel)" stroke="#0f172a" strokeWidth="0.8" />
                <polygon points="66,36 82,36 80,40 64,40" fill="#0f172a" />

                {/* Radar Mast & Satellite Communication Domes */}
                <line x1="112" y1="26" x2="112" y2="48" stroke="#475569" strokeWidth="2" />
                <ellipse cx="112" cy="24" rx="4" ry="4" fill="#ffffff" stroke="#94a3b8" strokeWidth="0.6" />
                <ellipse cx="122" cy="38" rx="3.5" ry="3.5" fill="#ffffff" stroke="#94a3b8" strokeWidth="0.6" />

                {/* Faint Steam / Heat Shimmer from Funnels */}
                <motion.ellipse
                  cx="94"
                  cy="27"
                  rx="6"
                  ry="3"
                  fill="rgba(255,255,255,0.4)"
                  animate={{ y: [0, -8, -16], opacity: [0.6, 0.3, 0], scale: [0.8, 1.5, 2.2] }}
                  transition={{ repeat: Infinity, duration: 1.2, ease: "easeOut" }}
                  filter="blur(1px)"
                />
              </g>

              {/* ============================================================= */}
              {/* MULTI-TIERED CRUISE SUPERSTRUCTURE & PASSENGER DECKS          */}
              {/* ============================================================= */}
              {/* Top Observation Deck / Sun Deck with Pool Canopy */}
              <polygon points="56,48 136,48 142,56 50,56" fill="url(#cruiseSuperstructure)" stroke="#cbd5e1" strokeWidth="0.8" />
              {/* Swimming Pool Teal Glow */}
              <rect x="104" y="49" width="16" height="3" rx="1" fill="#38bdf8" />

              {/* Deck 10 - Stateroom Balconies */}
              <polygon points="46,56 148,56 154,66 40,66" fill="url(#cruiseSuperstructure)" stroke="#cbd5e1" strokeWidth="0.8" />
              {[54, 66, 78, 90, 102, 114, 126, 138].map((bx) => (
                <rect key={`deck10-b-${bx}`} x={bx} y="58" width="8" height="5" rx="0.5" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.5" />
              ))}

              {/* Deck 9 - Stateroom Balconies */}
              <polygon points="38,66 160,66 168,76 32,76" fill="url(#cruiseSuperstructure)" stroke="#cbd5e1" strokeWidth="0.8" />
              {[46, 58, 70, 82, 94, 106, 118, 130, 142, 154].map((bx) => (
                <rect key={`deck9-b-${bx}`} x={bx} y="68" width="8" height="5" rx="0.5" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.5" />
              ))}

              {/* Deck 8 - Promenade & Lifeboats */}
              <polygon points="30,76 172,76 182,86 24,86" fill="url(#cruiseSuperstructure)" stroke="#cbd5e1" strokeWidth="0.8" />
              {/* Modern Orange Lifeboats along Promenade */}
              {[42, 58, 74, 90, 106, 122, 138, 154].map((lx) => (
                <g key={`lifeboat-${lx}`}>
                  <rect x={lx} y="77" width="12" height="4.5" rx="2" fill="#f97316" stroke="#c2410c" strokeWidth="0.6" />
                  <rect x={lx + 2} y="76" width="8" height="1.5" fill="#ffffff" />
                </g>
              ))}

              {/* Bridge Deck Navigation Windows (Wraparound Panoramic Glass) */}
              <polygon points="166,66 184,66 178,74 162,74" fill="#0284c7" stroke="#0f172a" strokeWidth="0.8" />
              <line x1="168" y1="67" x2="182" y2="67" stroke="#38bdf8" strokeWidth="1.2" />

              {/* ============================================================= */}
              {/* SHIP HULL: MAJESTIC DARK NAVY/BLACK & RED LOWER HULL         */}
              {/* ============================================================= */}
              {/* Main Dark Hull Shell */}
              <path
                d="M 18 86 
                   L 198 84 
                   L 188 106 
                   L 26 108 Z"
                fill="url(#cruiseHull)"
                stroke="#0f172a"
                strokeWidth="1.2"
              />

              {/* Red Anti-Fouling Lower Keel */}
              <path
                d="M 26 106 
                   L 188 104 
                   C 174 118, 136 124, 88 124 
                   C 48 124, 32 118, 26 106 Z"
                fill="url(#cruiseHullBottom)"
                stroke="#991b1b"
                strokeWidth="1.2"
              />
              <line x1="20" y1="92" x2="194" y2="90" stroke="#facc15" strokeWidth="1.8" />

              {/* Hull Passenger Cabin Portholes (Warm Light Glowing from All Rooms) */}
              {[36, 50, 64, 78, 92, 106, 120, 134, 148, 162, 176].map((px) => (
                <g key={`porthole-col-${px}`}>
                  <circle cx={px} cy="96" r="2.2" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.5" />
                  <circle cx={px} cy="102" r="2.2" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.5" />
                </g>
              ))}

              {/* Bulwark Bow Anchor in Hawsepipe */}
              <circle cx="184" cy="94" r="2.5" fill="#0f172a" stroke="#475569" strokeWidth="0.8" />

              {/* ============================================================= */}
              {/* NATURAL COLOR LIGHTS ON: SEARCHLIGHT, BEACONS & PROMENADE     */}
              {/* ============================================================= */}
              {/* Forward Bow Searchlight (Natural White / Warm Light) */}
              <circle cx="196" cy="98" r="3.2" fill="#ffffff" />
              <circle cx="196" cy="98" r="8" fill="#ffffff" opacity="0.9" filter="blur(1.5px)" />
              <circle cx="196" cy="98" r="14" fill="#fef08a" opacity="0.5" filter="blur(3px)" />

              {/* Starboard Green Running Light */}
              <circle cx="180" cy="85" r="2.4" fill="#22c55e" />
              <circle cx="180" cy="85" r="6" fill="#22c55e" opacity="0.85" filter="blur(1.2px)" />

              {/* Port Red Running Light */}
              <circle cx="20" cy="88" r="2.4" fill="#ef4444" />
              <circle cx="20" cy="88" r="6" fill="#ef4444" opacity="0.85" filter="blur(1.2px)" />

              {/* Masthead Steaming Anchor Light */}
              <circle cx="112" cy="22" r="2.4" fill="#ffffff" />
              <circle cx="112" cy="22" r="6" fill="#fef08a" opacity="0.85" filter="blur(1.2px)" />
            </svg>
          </motion.div>
        </ActiveMotionPortal>
      </div>
  );
};
