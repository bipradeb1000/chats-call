import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { getSharedAudioContext } from "../utils/audio";
import { motion, AnimatePresence } from "motion/react";
import { ActiveMotionPortal } from "./ActiveMotionPortal";

interface RocketAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const RocketAnimatedEmoji: React.FC<RocketAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Audio: Rocket Booster Ignition, Roaring Rocket Thrust, Atmospheric Whoosh & Cosmic Chime
  // NO breaking system as requested.
  const playRocketAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. LAUNCH COUNTDOWN & IGNITION BEEP (High-tech space telemetry chirp)
      const playBeep = (freq: number, startTime: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(0.06, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.15);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.2);
      };

      playBeep(880, now + 0.05);
      playBeep(1174.66, now + 0.25);
      playBeep(1760, now + 0.45);

      // 2. MAIN ROCKET BOOSTER NOZZLE ROAR (Deep low-frequency combustion rumble)
      const rumbleOsc1 = ctx.createOscillator();
      const rumbleOsc2 = ctx.createOscillator();
      const rumbleGain = ctx.createGain();

      rumbleOsc1.type = "sawtooth";
      rumbleOsc2.type = "triangle";

      // Booster throttle up during launch and whole-screen maneuvers
      rumbleOsc1.frequency.setValueAtTime(45, now);
      rumbleOsc1.frequency.linearRampToValueAtTime(95, now + 1.5);
      rumbleOsc1.frequency.linearRampToValueAtTime(130, now + 4.0);
      rumbleOsc1.frequency.setValueAtTime(120, now + 6.5);
      rumbleOsc1.frequency.linearRampToValueAtTime(50, now + 8.6);

      rumbleOsc2.frequency.setValueAtTime(75, now);
      rumbleOsc2.frequency.linearRampToValueAtTime(160, now + 1.5);
      rumbleOsc2.frequency.linearRampToValueAtTime(190, now + 4.0);
      rumbleOsc2.frequency.setValueAtTime(180, now + 6.5);
      rumbleOsc2.frequency.linearRampToValueAtTime(80, now + 8.6);

      rumbleGain.gain.setValueAtTime(0.001, now);
      rumbleGain.gain.linearRampToValueAtTime(0.06, now + 0.6);
      rumbleGain.gain.setValueAtTime(0.06, now + 7.8);
      rumbleGain.gain.linearRampToValueAtTime(0.0001, now + 8.8);

      const rumbleFilter = ctx.createBiquadFilter();
      rumbleFilter.type = "lowpass";
      rumbleFilter.frequency.setValueAtTime(220, now);
      rumbleFilter.frequency.linearRampToValueAtTime(500, now + 2.0);
      rumbleFilter.frequency.linearRampToValueAtTime(220, now + 8.0);

      rumbleOsc1.connect(rumbleFilter);
      rumbleOsc2.connect(rumbleFilter);
      rumbleFilter.connect(rumbleGain);
      rumbleGain.connect(ctx.destination);

      rumbleOsc1.start(now);
      rumbleOsc2.start(now);
      rumbleOsc1.stop(now + 9.0);
      rumbleOsc2.stop(now + 9.0);

      // 3. SUPERSONIC FLAME JET EXHAUST NOISE (Turbulent fiery whoosh)
      const noiseBufferLength = Math.floor(ctx.sampleRate * 9.0);
      const noiseBuffer = ctx.createBuffer(1, noiseBufferLength, ctx.sampleRate);
      const nData = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBufferLength; i++) {
        nData[i] = Math.random() * 2 - 1;
      }

      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = "bandpass";
      noiseFilter.frequency.setValueAtTime(400, now);
      noiseFilter.frequency.linearRampToValueAtTime(1200, now + 2.0);
      noiseFilter.frequency.linearRampToValueAtTime(700, now + 6.0);
      noiseFilter.frequency.linearRampToValueAtTime(350, now + 8.5);
      noiseFilter.Q.setValueAtTime(1.8, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.001, now);
      noiseGain.gain.linearRampToValueAtTime(0.045, now + 0.5);
      noiseGain.gain.setValueAtTime(0.045, now + 8.0);
      noiseGain.gain.linearRampToValueAtTime(0.0001, now + 8.9);

      noiseSource.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      noiseSource.start(now);
      noiseSource.stop(now + 9.0);

      // 4. PERIODIC BOOSTER PULSES / THRUSTER POPS
      const playThrustPop = (time: number) => {
        const popOsc = ctx.createOscillator();
        const popGain = ctx.createGain();
        popOsc.type = "triangle";
        popOsc.frequency.setValueAtTime(300, time);
        popOsc.frequency.exponentialRampToValueAtTime(60, time + 0.08);

        popGain.gain.setValueAtTime(0.03, time);
        popGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.08);

        popOsc.connect(popGain);
        popGain.connect(ctx.destination);
        popOsc.start(time);
        popOsc.stop(time + 0.09);
      };

      for (let t = 0.8; t < 8.2; t += 0.45) {
        playThrustPop(now + t);
      }

      activeAudioCleanupRef.current = () => {
        try {
          rumbleOsc1.stop();
          rumbleOsc2.stop();
          noiseSource.stop();
          rumbleGain.disconnect();
          noiseGain.disconnect();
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
    playRocketAudio();

    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
    }, 8800);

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
      title="🚀 Rocket: Fires powerful plasma booster, flies across whole screen randomly, exits top of screen, enters from bottom, and returns smoothly to origin"
    >
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isActive && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 pointer-events-none z-40 overflow-hidden"
              >
                {/* Cosmic booster starburst dust sparkles */}
                {[
                  { top: "25%", left: "30%", delay: 0.8 },
                  { top: "60%", left: "75%", delay: 1.6 },
                  { top: "18%", left: "65%", delay: 2.8 },
                  { top: "72%", left: "20%", delay: 4.2 },
                  { top: "40%", left: "85%", delay: 5.4 },
                ].map((spark, idx) => (
                  <motion.div
                    key={`rocket-cosmic-sparkle-${idx}`}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: [0, 1.4, 0], opacity: [0, 0.9, 0] }}
                    transition={{ duration: 1.2, delay: spark.delay, ease: "easeOut" }}
                    className="absolute w-4 h-4 rounded-full bg-gradient-to-r from-amber-300 via-orange-400 to-yellow-200 blur-[1px] shadow-[0_0_12px_#f59e0b]"
                    style={{ top: spark.top, left: spark.left }}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      <ActiveMotionPortal active={isActive} className="relative w-28 h-28 sm:w-36 sm:h-36 flex items-center justify-center overflow-visible">

        {/* The Animated Rocket */}
        <motion.div
          key={`rocket-flight-${tapTrigger}`}
          animate={
            isActive
              ? {
                  // Flight path visiting whole screen randomly:
                  // 1. Ignition & liftoff tilt
                  // 2. Swoops to top-right screen quadrant
                  // 3. Sweeps down to bottom-left screen quadrant
                  // 4. Loops across mid-right screen
                  // 5. Crosses UPSIDE screen (blasts off top: y: -125vh)
                  // 6. Enters from DOWN SIDE screen (bottom: y: 125vh)
                  // 7. Decelerates and smoothly settles at same starting place (0, 0)
                  x: [
                    "0vw",
                    "8vw",
                    "36vw",
                    "-32vw",
                    "24vw",
                    "4vw",
                    "0vw",
                    "0vw",
                    "0vw",
                  ],
                  y: [
                    "0vh",
                    "-8vh",
                    "-38vh",
                    "30vh",
                    "-15vh",
                    "-125vh", // Exits upside screen!
                    "125vh",  // Enters from down side screen!
                    "22vh",
                    "0vh",    // Reaches same place where it started
                  ],
                  rotate: [
                    45,    // Default 45 deg angle
                    35,
                    55,
                    -40,
                    25,
                    -15,   // Pointing straight up as it exits top screen
                    -15,   // Entering from bottom pointing upwards
                    20,
                    45,    // Settle back to natural 45 deg angle
                  ],
                  scale: [1, 1.15, 1.25, 1.1, 1.3, 1.35, 1.25, 1.05, 1],
                  opacity: [1, 1, 0, 0, 1, 1],
                }
              : { x: "0vw", y: "0vh", rotate: 45, scale: 1, opacity: 1 }
          }
          transition={
            isActive
              ? {
                  duration: 8.6,
                  times: [0, 0.08, 0.24, 0.44, 0.60, 0.72, 0.76, 0.90, 1],
                  ease: "easeInOut",
                  opacity: { duration: 8.6, times: [0, 0.718, 0.72, 0.76, 0.762, 1], ease: "linear" },
                }
              : { duration: 0.3 }
          }
          className="relative w-full h-full flex items-center justify-center will-change-transform z-30"
        >
          <svg
            viewBox="0 0 160 160"
            className="w-full h-full filter drop-shadow-[0_12px_28px_rgba(0,0,0,0.6)] overflow-visible"
          >
            <defs>
              {/* Rocket Fuselage Metallic White / Silver Gradient */}
              <linearGradient id="rocketFuselageGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor="#f8fafc" />
                <stop offset="70%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#94a3b8" />
              </linearGradient>

              {/* Rocket Nosecone & Wing Red / Crimson Gradient */}
              <linearGradient id="rocketCrimsonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f87171" />
                <stop offset="30%" stopColor="#ef4444" />
                <stop offset="75%" stopColor="#dc2626" />
                <stop offset="100%" stopColor="#991b1b" />
              </linearGradient>

              {/* Rocket Booster Exhaust Metal Nozzle Gradient */}
              <linearGradient id="rocketNozzleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#64748b" />
                <stop offset="50%" stopColor="#475569" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>

              {/* Porthole Glass Glow Gradient */}
              <linearGradient id="rocketPortholeGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#a5f3fc" />
                <stop offset="40%" stopColor="#38bdf8" />
                <stop offset="80%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#0369a1" />
              </linearGradient>

              {/* Porthole Golden Natural Interior Warmth */}
              <radialGradient id="rocketWindowInteriorGlow" cx="50%" cy="50%" r="60%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="40%" stopColor="#fef08a" />
                <stop offset="85%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#ca8a04" />
              </radialGradient>

              {/* High-Energy Booster Jet Flame Gradient */}
              <linearGradient id="rocketBoosterFlameGrad" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="20%" stopColor="#fef08a" />
                <stop offset="45%" stopColor="#fbbf24" />
                <stop offset="70%" stopColor="#f97316" />
                <stop offset="90%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="rgba(220, 38, 38, 0)" />
              </linearGradient>

              {/* Inner Core Plasma Fire Gradient */}
              <linearGradient id="rocketInnerPlasmaGrad" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="40%" stopColor="#67e8f9" />
                <stop offset="75%" stopColor="#06b6d4" />
                <stop offset="100%" stopColor="rgba(6, 182, 212, 0)" />
              </linearGradient>
            </defs>

            {/* ================================================================= */}
            {/* ROCKET BOOSTER JET PLUME / EXHAUST FLAMES                         */}
            {/* ================================================================= */}
            <g id="rocket-booster-exhaust">
              {/* Outer Roaring Flame (Animated pulsation when active) */}
              <motion.path
                d="M 68 118 
                   C 60 135, 45 155, 80 178 
                   C 115 155, 100 135, 92 118 Z"
                fill="url(#rocketBoosterFlameGrad)"
                animate={
                  isActive
                    ? {
                        scaleY: [1, 1.45, 1.1, 1.6, 1.2],
                        scaleX: [1, 1.15, 0.95, 1.2, 1],
                        opacity: [0.85, 1, 0.9, 1, 0.85],
                      }
                    : { scaleY: 1, scaleX: 1, opacity: 0.75 }
                }
                transition={{ duration: 0.25, repeat: Infinity, ease: "easeInOut" }}
                style={{ originX: "80px", originY: "118px" }}
                filter="drop-shadow(0 0 16px rgba(249, 115, 22, 0.8))"
              />

              {/* Mid Fiery Core Plume */}
              <motion.path
                d="M 72 118 
                   C 66 130, 58 145, 80 165 
                   C 102 145, 94 130, 88 118 Z"
                fill="#fbbf24"
                animate={
                  isActive
                    ? { scaleY: [1, 1.35, 0.95, 1.4, 1.05] }
                    : { scaleY: 1 }
                }
                transition={{ duration: 0.18, repeat: Infinity, ease: "easeInOut" }}
                style={{ originX: "80px", originY: "118px" }}
              />

              {/* Intense Inner White-Hot Plasma Dart */}
              <motion.path
                d="M 75 118 
                   C 72 125, 70 138, 80 148 
                   C 90 138, 88 125, 85 118 Z"
                fill="url(#rocketInnerPlasmaGrad)"
                animate={
                  isActive
                    ? { scaleY: [1, 1.25, 1, 1.3, 1] }
                    : { scaleY: 1 }
                }
                transition={{ duration: 0.12, repeat: Infinity, ease: "easeInOut" }}
                style={{ originX: "80px", originY: "118px" }}
              />

              {/* Booster Sparkle Smoke Rings / Shock Diamonds */}
              {isActive && (
                <>
                  <ellipse cx="80" cy="132" rx="6" ry="2" fill="#ffffff" opacity="0.9" filter="blur(0.5px)" />
                  <ellipse cx="80" cy="148" rx="8" ry="2.5" fill="#fef08a" opacity="0.8" filter="blur(1px)" />
                </>
              )}
            </g>

            {/* ================================================================= */}
            {/* ROCKET BODY & AERODYNAMIC STRUCTURE                               */}
            {/* ================================================================= */}
            <g id="rocket-fuselage-and-wings">
              {/* Left Stabilizer Fin / Booster Pod */}
              <path
                d="M 64 88 
                   C 45 92, 34 110, 32 126 
                   C 46 124, 60 116, 68 108 Z"
                fill="url(#rocketCrimsonGrad)"
                stroke="#991b1b"
                strokeWidth="1"
              />
              {/* Left Fin Highlight */}
              <path d="M 40 120 C 42 108, 50 96, 62 92" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" strokeLinecap="round" />

              {/* Right Stabilizer Fin / Booster Pod */}
              <path
                d="M 96 88 
                   C 115 92, 126 110, 128 126 
                   C 114 124, 100 116, 92 108 Z"
                fill="url(#rocketCrimsonGrad)"
                stroke="#991b1b"
                strokeWidth="1"
              />
              {/* Right Fin Highlight */}
              <path d="M 120 120 C 118 108, 110 96, 98 92" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" strokeLinecap="round" />

              {/* Center Exhaust Engine Nozzle Assembly */}
              <path
                d="M 66 112 
                   L 68 120 
                   L 92 120 
                   L 94 112 Z"
                fill="url(#rocketNozzleGrad)"
                stroke="#0f172a"
                strokeWidth="1"
              />
              <line x1="72" y1="120" x2="88" y2="120" stroke="#f59e0b" strokeWidth="1.5" />

              {/* Central Rocket Fuselage Body */}
              <path
                d="M 80 18 
                   C 96 42, 102 78, 96 114 
                   L 64 114 
                   C 58 78, 64 42, 80 18 Z"
                fill="url(#rocketFuselageGrad)"
                stroke="#475569"
                strokeWidth="1.2"
              />

              {/* Rocket Aerodynamic Nosecone (Crimson Red) */}
              <path
                d="M 80 18 
                   C 88 32, 92 46, 94 56 
                   L 66 56 
                   C 68 46, 72 32, 80 18 Z"
                fill="url(#rocketCrimsonGrad)"
                stroke="#991b1b"
                strokeWidth="1"
              />

              {/* Nosecone Specular Reflection */}
              <path
                d="M 80 22 C 84 32, 86 42, 87 50"
                stroke="rgba(255,255,255,0.6)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />

              {/* Fuselage Gloss Highlight Streak */}
              <path
                d="M 74 58 C 72 74, 71 92, 72 108"
                stroke="rgba(255,255,255,0.7)"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* Central Center Ventral Fin */}
              <path
                d="M 78 86 
                   L 82 86 
                   L 83 116 
                   L 77 116 Z"
                fill="url(#rocketCrimsonGrad)"
                stroke="#991b1b"
                strokeWidth="0.8"
              />

              {/* =============================================================== */}
              {/* NATURAL CABIN PORTHOLE & COSMIC ASTRONAUT WINDOW                 */}
              {/* =============================================================== */}
              {/* Porthole Outer Bezel Ring */}
              <circle
                cx="80"
                cy="74"
                r="13"
                fill="#334155"
                stroke="#0f172a"
                strokeWidth="1"
              />
              <circle
                cx="80"
                cy="74"
                r="11"
                fill="#94a3b8"
              />
              {/* Porthole Bolts */}
              {[0, 60, 120, 180, 240, 300].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const bx = 80 + Math.cos(rad) * 11.8;
                const by = 74 + Math.sin(rad) * 11.8;
                return <circle key={`porthole-bolt-${deg}`} cx={bx} cy={by} r="0.8" fill="#1e293b" />;
              })}

              {/* Porthole Glass Window (Natural Warm Interior Lighting when engine on) */}
              <circle
                cx="80"
                cy="74"
                r="9.5"
                fill={isActive ? "url(#rocketWindowInteriorGlow)" : "url(#rocketPortholeGlow)"}
                stroke="#0369a1"
                strokeWidth="0.8"
              />

              {/* Astronaut Silhouette inside porthole */}
              <g id="astronaut-silhouette" opacity={isActive ? "0.9" : "0.6"}>
                <circle cx="80" cy="73" r="4.2" fill="#0f172a" />
                <path d="M 74 81 C 74 76, 86 76, 86 81 Z" fill="#1e293b" />
                {/* Astronaut Visor Glint */}
                <ellipse cx="80.5" cy="72.5" rx="2" ry="1.2" fill="#fef08a" />
              </g>

              {/* Glass Reflection Arc */}
              <path
                d="M 74 70 C 76 67, 83 67, 85 70"
                stroke="rgba(255,255,255,0.7)"
                strokeWidth="1.2"
                strokeLinecap="round"
                fill="none"
              />

              {/* Strobe Beacon Lights on Wingtips in Natural Color */}
              <circle cx="34" cy="124" r="2" fill={isActive ? "#ef4444" : "#991b1b"} />
              <circle cx="126" cy="124" r="2" fill={isActive ? "#22c55e" : "#15803d"} />
              {isActive && (
                <>
                  <circle cx="34" cy="124" r="5" fill="#ef4444" opacity="0.8" filter="blur(1.5px)" />
                  <circle cx="126" cy="124" r="5" fill="#22c55e" opacity="0.8" filter="blur(1.5px)" />
                </>
              )}
            </g>
          </svg>
        </motion.div>
      </ActiveMotionPortal>
    </div>
  );
};
