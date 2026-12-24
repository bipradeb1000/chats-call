import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { getSharedAudioContext } from "../utils/audio";
import { motion, AnimatePresence } from "motion/react";
import { ActiveMotionPortal } from "./ActiveMotionPortal";

interface MotorBoatAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const MotorBoatAnimatedEmoji: React.FC<MotorBoatAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Audio: Luxury Twin Inboard Diesel Yacht Rumble, Water Exhaust Bubbling, Ocean Wave Slap & Smooth Hydrodynamic Glide (NO BRAKING NOISE)
  const playMotorBoatAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. TWIN INBOARD MARINE TURBODIESEL ENGINE THROB (Low frequency rhythmic hum)
      const dieselOsc1 = ctx.createOscillator();
      const dieselOsc2 = ctx.createOscillator();
      const dieselGain = ctx.createGain();

      dieselOsc1.type = "sawtooth";
      dieselOsc2.type = "triangle";

      dieselOsc1.frequency.setValueAtTime(68, now);
      dieselOsc1.frequency.linearRampToValueAtTime(145, now + 1.8);
      dieselOsc1.frequency.setValueAtTime(145, now + 5.8);
      dieselOsc1.frequency.linearRampToValueAtTime(62, now + 8.0);

      dieselOsc2.frequency.setValueAtTime(136, now);
      dieselOsc2.frequency.linearRampToValueAtTime(290, now + 1.8);
      dieselOsc2.frequency.setValueAtTime(290, now + 5.8);
      dieselOsc2.frequency.linearRampToValueAtTime(124, now + 8.0);

      dieselGain.gain.setValueAtTime(0.001, now);
      dieselGain.gain.linearRampToValueAtTime(0.05, now + 0.6);
      dieselGain.gain.setValueAtTime(0.05, now + 6.8);
      dieselGain.gain.linearRampToValueAtTime(0.0001, now + 8.2);

      const dieselFilter = ctx.createBiquadFilter();
      dieselFilter.type = "lowpass";
      dieselFilter.frequency.setValueAtTime(450, now);
      dieselFilter.frequency.linearRampToValueAtTime(900, now + 2.0);
      dieselFilter.frequency.linearRampToValueAtTime(400, now + 7.5);

      dieselOsc1.connect(dieselFilter);
      dieselOsc2.connect(dieselFilter);
      dieselFilter.connect(dieselGain);
      dieselGain.connect(ctx.destination);

      dieselOsc1.start(now);
      dieselOsc2.start(now);
      dieselOsc1.stop(now + 8.3);
      dieselOsc2.stop(now + 8.3);

      // 2. WATER EXHAUST BUBBLING & ROLLING SEA SWELL
      const noiseBufferLength = Math.floor(ctx.sampleRate * 8.2);
      const noiseBuffer = ctx.createBuffer(1, noiseBufferLength, ctx.sampleRate);
      const nData = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBufferLength; i++) {
        nData[i] = Math.random() * 2 - 1;
      }

      const waterSource = ctx.createBufferSource();
      waterSource.buffer = noiseBuffer;

      const waterFilter = ctx.createBiquadFilter();
      waterFilter.type = "bandpass";
      waterFilter.frequency.setValueAtTime(550, now);
      waterFilter.frequency.linearRampToValueAtTime(1300, now + 2.0);
      waterFilter.frequency.linearRampToValueAtTime(500, now + 7.5);
      waterFilter.Q.setValueAtTime(1.8, now);

      const waterGain = ctx.createGain();
      waterGain.gain.setValueAtTime(0.001, now);
      waterGain.gain.linearRampToValueAtTime(0.055, now + 0.6);
      waterGain.gain.setValueAtTime(0.055, now + 6.8);
      waterGain.gain.linearRampToValueAtTime(0.0001, now + 8.2);

      waterSource.connect(waterFilter);
      waterFilter.connect(waterGain);
      waterGain.connect(ctx.destination);

      waterSource.start(now);
      waterSource.stop(now + 8.3);

      activeAudioCleanupRef.current = () => {
        try {
          dieselOsc1.stop();
          dieselOsc2.stop();
          waterSource.stop();
          dieselGain.disconnect();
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
    playMotorBoatAudio();

    // Motor Boat cruise routine in ~8.0s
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
      title="🛥 Motor Boat: Ocean currents & water flow right to left end to end, luxury motor yacht turns on lights and twin engines, cruises gracefully on waves, crosses right screen, comes from left, and reaches starting place smoothly (no breaking system)"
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
              className="absolute inset-x-0 bottom-0 h-[48vh] bg-gradient-to-t from-slate-950 via-sky-950/90 to-blue-900/40 backdrop-blur-[1px]"
            >
              {/* Ocean Currents Flowing Right to Left */}
              <div className="absolute inset-0 overflow-hidden">
                <motion.div
                  animate={{ x: ["0%", "-50%"] }}
                  transition={{ repeat: Infinity, duration: 3.2, ease: "linear" }}
                  className="w-[200%] h-full flex"
                >
                  <svg className="w-1/2 h-full" viewBox="0 0 1200 300" preserveAspectRatio="none">
                    <path
                      d="M 0,55 Q 160,20 320,55 T 640,55 T 960,55 T 1200,55 L 1200,300 L 0,300 Z"
                      fill="rgba(3, 105, 161, 0.5)"
                    />
                    <path
                      d="M 0,90 Q 200,45 400,90 T 800,90 T 1200,90 L 1200,300 L 0,300 Z"
                      fill="rgba(2, 132, 199, 0.55)"
                    />
                  </svg>
                  <svg className="w-1/2 h-full" viewBox="0 0 1200 300" preserveAspectRatio="none">
                    <path
                      d="M 0,55 Q 160,20 320,55 T 640,55 T 960,55 T 1200,55 L 1200,300 L 0,300 Z"
                      fill="rgba(3, 105, 161, 0.5)"
                    />
                    <path
                      d="M 0,90 Q 200,45 400,90 T 800,90 T 1200,90 L 1200,300 L 0,300 Z"
                      fill="rgba(2, 132, 199, 0.55)"
                    />
                  </svg>
                </motion.div>
              </div>

              {/* Surface Foam Streaks */}
              <div className="absolute inset-x-0 top-6 h-28 overflow-hidden">
                <motion.div
                  animate={{ x: ["0%", "-50%"] }}
                  transition={{ repeat: Infinity, duration: 2.0, ease: "linear" }}
                  className="w-[200%] h-full flex"
                >
                  <svg className="w-1/2 h-full" viewBox="0 0 1000 120" preserveAspectRatio="none">
                    <path
                      d="M 0,30 Q 120,0 240,30 T 480,30 T 720,30 T 960,30 T 1000,30"
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.75)"
                      strokeWidth="3.5"
                    />
                  </svg>
                  <svg className="w-1/2 h-full" viewBox="0 0 1000 120" preserveAspectRatio="none">
                    <path
                      d="M 0,30 Q 120,0 240,30 T 480,30 T 720,30 T 960,30 T 1000,30"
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
      {/* MOTOR BOAT / LUXURY MOTOR YACHT MOTION ACROSS SCREEN                  */}
      {/* ===================================================================== */}
        <ActiveMotionPortal active={isActive} className="relative w-32 h-32 sm:w-40 sm:h-40 flex items-center justify-center overflow-visible">
          <motion.div
            key={`motorboat-motion-${tapTrigger}`}
            animate={
              isActive
                ? {
                    x: [
                      "0vw",
                      "26vw",
                      "68vw",
                      "115vw",
                      "-115vw",
                      "-52vw",
                      "-14vw",
                      "0vw",
                    ],
                    y: [
                      "0px",
                      "-10px",
                      "6px",
                      "-8px",
                      "-8px",
                      "6px",
                      "-4px",
                      "0px",
                    ],
                    rotate: [
                      0,
                      -6,  // Smooth bow rise under twin diesel power
                      -2,  // Cruising pitch
                      -4,  // Crossing edge
                      -5,  // Entering from left
                      -2,  // Cruising
                      -1,  // Settling
                      0,   // Level floating at rest
                    ],
                    scale: [1, 1.15, 1.22, 1.22, 1.22, 1.2, 1.06, 1],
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
              viewBox="0 0 200 135"
              className="w-full h-full filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.6)] overflow-visible"
            >
              <defs>
                {/* Luxury Yacht Pearl White & Navy Hull */}
                <linearGradient id="yachtHullTop" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="60%" stopColor="#f1f5f9" />
                  <stop offset="100%" stopColor="#cbd5e1" />
                </linearGradient>

                <linearGradient id="yachtHullBottom" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#0284c7" />
                  <stop offset="50%" stopColor="#0369a1" />
                  <stop offset="100%" stopColor="#0c4a6e" />
                </linearGradient>

                {/* Tinted Panoramic Salon Windows */}
                <linearGradient id="yachtSalonGlass" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fef08a" stopOpacity="0.85" />
                  <stop offset="40%" stopColor="#f59e0b" stopOpacity="0.75" />
                  <stop offset="85%" stopColor="#0284c7" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#0f172a" stopOpacity="0.95" />
                </linearGradient>

                {/* Natural Color Forward Searchlight Beam */}
                <linearGradient id="yachtLightBeam" x1="0%" y1="0%" x2="100%" y2="35%">
                  <stop offset="0%" stopColor="rgba(255, 255, 255, 0.95)" />
                  <stop offset="35%" stopColor="rgba(254, 240, 138, 0.7)" />
                  <stop offset="75%" stopColor="rgba(250, 204, 21, 0.22)" />
                  <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
                </linearGradient>

                {/* Transom Foam & Propeller Water Wake */}
                <linearGradient id="yachtWakeGrad" x1="100%" y1="50%" x2="0%" y2="50%">
                  <stop offset="0%" stopColor="rgba(255, 255, 255, 0.9)" />
                  <stop offset="50%" stopColor="rgba(186, 230, 253, 0.7)" />
                  <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
                </linearGradient>
              </defs>

              {/* ============================================================= */}
              {/* WATER WAKE & BOW SPLASH DISPLACEMENT                          */}
              {/* ============================================================= */}
              {/* Stern Twin Propeller Foam Wake */}
              <motion.ellipse
                cx="32"
                cy="98"
                rx="28"
                ry="6"
                fill="url(#yachtWakeGrad)"
                animate={{ rx: [24, 34, 24], opacity: [0.7, 0.95, 0.7] }}
                transition={{ duration: 0.22, repeat: Infinity, ease: "easeInOut" }}
                filter="blur(1.2px)"
              />
              {/* Bow Spray Splashes */}
              <motion.ellipse
                cx="170"
                cy="96"
                rx="14"
                ry="4"
                fill="rgba(255,255,255,0.85)"
                animate={{ rx: [10, 18, 10], opacity: [0.6, 0.95, 0.6] }}
                transition={{ duration: 0.2, repeat: Infinity }}
                filter="blur(0.8px)"
              />

              {/* ============================================================= */}
              {/* NATURAL COLOR LIGHTS ON: FORWARD SEARCHLIGHT BEAM             */}
              {/* ============================================================= */}
              <polygon
                points="176,82 295,64 295,116 176,90"
                fill="url(#yachtLightBeam)"
                filter="blur(2px)"
                opacity={isActive ? 1 : 0.85}
              />

              {/* ============================================================= */}
              {/* FLYBRIDGE, RADAR ARCH SCANNER & SUNROOF                       */}
              {/* ============================================================= */}
              {/* Sleek Aerodynamic Flybridge Radar Arch */}
              <path
                d="M 60 52 Q 74 36 94 36 Q 106 36 112 52"
                fill="none"
                stroke="#ffffff"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <line x1="68" y1="52" x2="108" y2="52" stroke="#cbd5e1" strokeWidth="2" />

              {/* Rotating Marine Radar Scanner */}
              <g transform="translate(86, 34)">
                <motion.g
                  animate={{ scaleX: [1, 0.1, -1, -0.1, 1] }}
                  transition={{ repeat: Infinity, duration: 1.0, ease: "linear" }}
                >
                  <rect x="-10" y="-3" width="20" height="4" rx="1.5" fill="#f8fafc" stroke="#334155" strokeWidth="0.8" />
                  <rect x="-8" y="-2" width="4" height="2" fill="#0284c7" />
                </motion.g>
                <circle cx="0" cy="0" r="2.5" fill="#475569" />
              </g>

              {/* Flybridge Windscreen & Helmsman */}
              <path d="M 94 52 L 118 52 L 126 62 L 90 62 Z" fill="url(#yachtSalonGlass)" stroke="#0284c7" strokeWidth="0.8" />
              <circle cx="102" cy="56" r="3.2" fill="#0f172a" />
              <circle cx="104" cy="55" r="1" fill="#38bdf8" />

              {/* ============================================================= */}
              {/* MAIN SALON DECKHOUSE & CABIN WINDOWS (WARM INTERIOR GLOW)     */}
              {/* ============================================================= */}
              {/* Upper Superstructure Deckhouse */}
              <path
                d="M 46 64 
                   L 142 64 
                   L 156 80 
                   L 42 80 Z"
                fill="url(#yachtHullTop)"
                stroke="#cbd5e1"
                strokeWidth="1"
              />

              {/* Swept Panoramic Salon Tinted Windows with Natural Warm Light */}
              <path
                d="M 52 68 
                   L 134 68 
                   L 148 78 
                   L 50 78 Z"
                fill="url(#yachtSalonGlass)"
                stroke="#0f172a"
                strokeWidth="0.8"
              />
              <line x1="78" y1="68" x2="76" y2="78" stroke="#ffffff" strokeWidth="1.2" />
              <line x1="106" y1="68" x2="104" y2="78" stroke="#ffffff" strokeWidth="1.2" />

              {/* Stainless Steel Bow Pulpit & Deck Safety Rails */}
              <path
                d="M 138 80 L 176 80 L 178 84 L 138 84"
                fill="none"
                stroke="#94a3b8"
                strokeWidth="1.4"
              />
              <line x1="150" y1="80" x2="150" y2="84" stroke="#94a3b8" strokeWidth="1" />
              <line x1="164" y1="80" x2="164" y2="84" stroke="#94a3b8" strokeWidth="1" />

              {/* ============================================================= */}
              {/* MAIN HULL: DEEP-V OFFSHORE YACHT LINES & TEAK SWIM PLATFORM   */}
              {/* ============================================================= */}
              {/* Primary White Yacht Topside Hull */}
              <path
                d="M 26 84 
                   L 182 82 
                   L 174 94 
                   L 32 96 Z"
                fill="url(#yachtHullTop)"
                stroke="#94a3b8"
                strokeWidth="1"
              />

              {/* Navy Blue Lower Hull & Waterline Boot-Stripe */}
              <path
                d="M 32 94 
                   L 176 92 
                   C 164 104, 134 110, 88 110 
                   C 48 110, 34 104, 32 94 Z"
                fill="url(#yachtHullBottom)"
                stroke="#0c4a6e"
                strokeWidth="1.2"
              />
              <line x1="28" y1="88" x2="180" y2="86" stroke="#0284c7" strokeWidth="1.8" />

              {/* Lower Hull Oval Portholes with Warm Lights */}
              {[54, 72, 90, 108, 126, 144].map((px) => (
                <ellipse
                  key={`yacht-porthole-${px}`}
                  cx={px}
                  cy="90"
                  rx="3.2"
                  ry="2"
                  fill="#fef08a"
                  stroke="#ca8a04"
                  strokeWidth="0.6"
                />
              ))}

              {/* Teak Wood Swim Platform & Transom Boarding Ladder */}
              <rect x="22" y="94" width="12" height="3.5" rx="1" fill="#b45309" stroke="#78350f" strokeWidth="0.6" />

              {/* ============================================================= */}
              {/* NATURAL COLOR LIGHTS ON: HEADLIGHT, BEACONS & TRANSOM GLOW   */}
              {/* ============================================================= */}
              {/* High-Intensity Forward Bow Light */}
              <circle cx="178" cy="83" r="3.2" fill="#ffffff" />
              <circle cx="178" cy="83" r="8" fill="#ffffff" opacity="0.9" filter="blur(1.5px)" />
              <circle cx="178" cy="83" r="14" fill="#fef08a" opacity="0.45" filter="blur(3px)" />

              {/* Starboard Green Running Light */}
              <circle cx="150" cy="81" r="2.2" fill="#22c55e" />
              <circle cx="150" cy="81" r="5.5" fill="#22c55e" opacity="0.85" filter="blur(1.2px)" />

              {/* Port Red Running Light */}
              <circle cx="34" cy="85" r="2.2" fill="#ef4444" />
              <circle cx="34" cy="85" r="5.5" fill="#ef4444" opacity="0.85" filter="blur(1.2px)" />

              {/* Masthead All-Round White Steaming Light */}
              <circle cx="86" cy="32" r="2.5" fill="#ffffff" />
              <circle cx="86" cy="32" r="6.5" fill="#fef08a" opacity="0.85" filter="blur(1.2px)" />

              {/* Underwater LED Transom Glow under Swim Platform */}
              <ellipse cx="28" cy="98" rx="8" ry="3" fill="#38bdf8" opacity="0.75" filter="blur(2px)" />
            </svg>
          </motion.div>
        </ActiveMotionPortal>
      </div>
  );
};
