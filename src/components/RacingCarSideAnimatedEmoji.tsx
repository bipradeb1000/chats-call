import React, { useEffect, useState, useRef } from "react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";
import { motion, AnimatePresence } from "motion/react";

interface RacingCarSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const RacingCarSideAnimatedEmoji: React.FC<RacingCarSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [showBrakeDust, setShowBrakeDust] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dustTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  const playF1Audio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. HIGH-REV V10 RACING ENGINE ACCELERATION & SCREAM
      const f1Osc1 = ctx.createOscillator();
      const f1Osc2 = ctx.createOscillator();
      const f1Gain = ctx.createGain();

      f1Osc1.type = "sawtooth";
      f1Osc2.type = "triangle";

      f1Osc1.frequency.setValueAtTime(120, now);
      f1Osc1.frequency.exponentialRampToValueAtTime(880, now + 0.8);
      f1Osc1.frequency.setValueAtTime(750, now + 1.2);
      f1Osc1.frequency.exponentialRampToValueAtTime(1100, now + 2.2);
      f1Osc1.frequency.exponentialRampToValueAtTime(450, now + 3.8);

      f1Osc2.frequency.setValueAtTime(240, now);
      f1Osc2.frequency.exponentialRampToValueAtTime(1760, now + 0.8);
      f1Osc2.frequency.setValueAtTime(1500, now + 1.2);
      f1Osc2.frequency.exponentialRampToValueAtTime(2200, now + 2.2);
      f1Osc2.frequency.exponentialRampToValueAtTime(900, now + 3.8);

      f1Gain.gain.setValueAtTime(0.001, now);
      f1Gain.gain.linearRampToValueAtTime(0.06, now + 0.05);
      f1Gain.gain.setValueAtTime(0.06, now + 4.2);
      f1Gain.gain.linearRampToValueAtTime(0.0001, now + 5.0);

      const f1Filter = ctx.createBiquadFilter();
      f1Filter.type = "bandpass";
      f1Filter.frequency.setValueAtTime(1200, now);
      f1Filter.Q.setValueAtTime(2.0, now);

      f1Osc1.connect(f1Filter);
      f1Osc2.connect(f1Filter);
      f1Filter.connect(f1Gain);
      f1Gain.connect(ctx.destination);

      f1Osc1.start(now);
      f1Osc2.start(now);
      f1Osc1.stop(now + 5.1);
      f1Osc2.stop(now + 5.1);

      // 2. RACING BRAKE SCREECH & TIRE SMOKE at 4.2s
      const screechStartTime = now + 4.1;
      const screechDuration = 0.8;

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
      screechFilter.frequency.setValueAtTime(3200, screechStartTime);
      screechFilter.frequency.linearRampToValueAtTime(1600, screechStartTime + screechDuration * 0.8);
      screechFilter.Q.setValueAtTime(7.0, screechStartTime);

      const screechGain = ctx.createGain();
      screechGain.gain.setValueAtTime(0.001, screechStartTime);
      screechGain.gain.linearRampToValueAtTime(0.08, screechStartTime + 0.04);
      screechGain.gain.linearRampToValueAtTime(0.0001, screechStartTime + screechDuration);

      whiteNoise.connect(screechFilter);
      screechFilter.connect(screechGain);
      screechGain.connect(ctx.destination);

      whiteNoise.start(screechStartTime);
      whiteNoise.stop(screechStartTime + screechDuration + 0.05);

      activeAudioCleanupRef.current = () => {
        try {
          f1Osc1.stop();
          f1Osc2.stop();
          whiteNoise.stop();
          f1Gain.disconnect();
          screechGain.disconnect();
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
    if (dustTimeoutRef.current) clearTimeout(dustTimeoutRef.current);

    setIsActive(true);
    setShowBrakeDust(false);
    playF1Audio();

    dustTimeoutRef.current = setTimeout(() => {
      setShowBrakeDust(true);
    }, 4100);

    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
      setShowBrakeDust(false);
    }, 5400);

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
      title="🏎 Tap to scream across the screen with nitro booster flames & tire smoke"
    >
      <ActiveMotionPortal active={isActive} className="relative w-44 h-24 sm:w-52 sm:h-28 flex items-center justify-center overflow-visible">
        <motion.div
          key={`racing-run-${tapTrigger}`}
          animate={
            isActive
              ? {
                  x: ["0vw", "2vw", "-35vw", "-130vw", "130vw", "35vw", "0vw", "-2vw", "0vw"],
                  y: [0, -1, 1, 0, 0, 1, -2, 1, 0],
                  rotate: [0, 1.5, -2, -2, -2, -2, 3, -1, 0],
                  opacity: [1, 1, 0, 0, 1, 1],
                }
              : { x: "0vw", y: 0, rotate: 0, opacity: 1 }
          }
          transition={
            isActive
              ? {
                  duration: 5.2,
                  times: [0, 0.04, 0.22, 0.42, 0.44, 0.65, 0.8, 0.88, 1],
                  ease: "easeInOut",
                  opacity: { duration: 5.2, times: [0, 0.418, 0.42, 0.44, 0.442, 1], ease: "linear" },
                }
              : { duration: 0.3 }
          }
          className="relative w-full h-full flex items-center justify-center will-change-transform"
        >
          <svg
            viewBox="0 0 180 100"
            className="w-full h-full filter drop-shadow-[0_8px_20px_rgba(0,0,0,0.4)] overflow-visible"
          >
            {/* Ground shadow */}
            <ellipse cx="90" cy="92" rx="78" ry="5" fill="rgba(0,0,0,0.45)" />

            <defs>
              {/* Racing Red Monocoque Gradient */}
              <linearGradient id="f1RedGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ff4d4d" />
                <stop offset="25%" stopColor="#ef4444" />
                <stop offset="70%" stopColor="#dc2626" />
                <stop offset="100%" stopColor="#991b1b" />
              </linearGradient>

              {/* Carbon Fiber Composite */}
              <linearGradient id="carbonFiberGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="50%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#020617" />
              </linearGradient>

              {/* Nitro Exhaust Rocket Flame */}
              <linearGradient id="nitroFlameGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="20%" stopColor="#38bdf8" />
                <stop offset="55%" stopColor="#f59e0b" />
                <stop offset="85%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="rgba(239,68,68,0)" />
              </linearGradient>

              {/* Center Lock Racing Rim */}
              <radialGradient id="f1RimGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="35%" stopColor="#0f172a" />
                <stop offset="85%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#020617" />
              </radialGradient>
            </defs>

            {/* Nitro Boost Exhaust Flames when running */}
            {isActive && (
              <g transform="translate(162, 66)">
                {/* Outer Flame Cone */}
                <motion.polygon
                  points="0,-4 38,0 0,4"
                  fill="url(#nitroFlameGrad)"
                  animate={{ scaleX: [1, 1.4, 0.9, 1.3, 1], opacity: [0.9, 1, 0.8, 1, 0.9] }}
                  transition={{ duration: 0.15, repeat: Infinity }}
                />
                {/* Blue Core Plasma */}
                <polygon points="0,-2 16,0 0,2" fill="#38bdf8" opacity="0.9" />
                <polygon points="0,-1 8,0 0,1" fill="#ffffff" />
                <circle cx="2" cy="0" r="8" fill="#38bdf8" opacity="0.4" filter="blur(3px)" />
              </g>
            )}

            {/* Rear High-Downforce Aero Wing */}
            {/* Wing Pylons / Endplates */}
            <rect x="156" y="32" width="4" height="42" fill="url(#carbonFiberGrad)" stroke="#0f172a" strokeWidth="0.8" />
            <rect x="146" y="30" width="22" height="6" rx="1.5" fill="#dc2626" stroke="#991b1b" strokeWidth="0.8" />
            <rect x="144" y="24" width="6" height="18" rx="1" fill="url(#carbonFiberGrad)" />
            <rect x="164" y="24" width="6" height="18" rx="1" fill="url(#carbonFiberGrad)" />
            {/* DRS Flap */}
            <line x1="146" y1="31" x2="168" y2="31" stroke="#ffffff" strokeWidth="1.2" />

            {/* F1 Engine Airbox Intake Scoop (Overhead) */}
            <path
              d="M 94 48 L 102 30 C 104 28, 110 28, 116 30 L 140 48 Z"
              fill="url(#f1RedGrad)"
              stroke="#7f1d1d"
              strokeWidth="0.8"
            />
            {/* Airbox Intake Hole */}
            <ellipse cx="106" cy="33" rx="4" ry="3" fill="#020617" />

            {/* Racing Driver in Cockpit */}
            <g transform="translate(86, 44)">
              {/* Driver Helmet (Yellow/Red Racing Helmet with Visor) */}
              <circle cx="0" cy="0" r="7" fill="#fbbf24" stroke="#d97706" strokeWidth="1" />
              {/* Red Racing Stripe on Helmet */}
              <path d="M -7 0 A 7 7 0 0 1 7 0 Z" fill="#ef4444" />
              {/* Tinted Black Visor */}
              <path d="M -6 -2 L 1 -2 L 1 2 L -6 2 Z" fill="#020617" />
              <line x1="-5" y1="-1" x2="0" y2="-1" stroke="#38bdf8" strokeWidth="1" />
            </g>

            {/* F1 Main Monocoque Chassis Silhouette (Facing Left) */}
            <path
              d="M 12 76 
                 L 26 76 
                 L 46 64 
                 L 80 58 
                 L 90 50 
                 L 142 50 
                 L 158 64 
                 L 164 74 
                 L 164 82 
                 L 142 82 
                 C 142 68, 118 68, 118 82 
                 L 64 82 
                 C 64 68, 40 68, 40 82 
                 L 12 82 Z"
              fill="url(#f1RedGrad)"
              stroke="#7f1d1d"
              strokeWidth="1.2"
            />

            {/* Gloss Highlight along Aerodynamic Body */}
            <path
              d="M 18 75 L 46 63 L 80 57 L 90 49 L 140 49"
              fill="none"
              stroke="rgba(255,255,255,0.8)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />

            {/* Front Aerodynamic Nosecone & Multi-Tier Front Wing */}
            {/* Front Wing Mainplane & Endplate */}
            <polygon points="4,78 30,78 30,82 4,82" fill="url(#carbonFiberGrad)" stroke="#0f172a" strokeWidth="0.8" />
            <rect x="4" y="72" width="3" height="11" rx="0.5" fill="#ef4444" />
            {/* Wing Cascades */}
            <line x1="8" y1="76" x2="26" y2="76" stroke="#ffffff" strokeWidth="1.2" />

            {/* Sidepod Aerodynamic Air Intake & Bargeboard */}
            <path d="M 68 62 L 78 58 L 84 76 L 68 76 Z" fill="url(#carbonFiberGrad)" />
            <polygon points="66,58 72,58 72,78 66,78" fill="#1e293b" />

            {/* Racing Number '1' Roundel Badge */}
            <circle cx="112" cy="62" r="7.5" fill="#ffffff" stroke="#dc2626" strokeWidth="1" />
            <text x="112" y="66" fontSize="8" fontWeight="900" textAnchor="middle" fill="#000000" fontFamily="sans-serif">
              1
            </text>

            {/* Yellow Racing Sponsor Decal Stripes */}
            <path d="M 40 68 L 60 62 L 60 65 L 40 71 Z" fill="#fbbf24" />
            <rect x="94" y="70" width="30" height="3" fill="#ffffff" />
            <rect x="94" y="73" width="30" height="2" fill="#fbbf24" />

            {/* Front Racing Slick Wheel (x: 52, y: 82, r: 16) */}
            <g transform="translate(52, 82)">
              <circle cx="0" cy="0" r="18" fill="#020617" />
              {/* Wide Slick Racing Tire */}
              <circle cx="0" cy="0" r="15" fill="#1e293b" stroke="#020617" strokeWidth="2" />
              {/* Yellow Pirelli-style Sidewall Ring */}
              <circle cx="0" cy="0" r="13" fill="none" stroke="#fbbf24" strokeWidth="1" />
              {/* Rotating Center-Lock Racing Wheel */}
              <motion.g
                animate={isActive ? { rotate: -360 * 8 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.2, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="9" fill="url(#f1RimGrad)" stroke="#334155" strokeWidth="0.8" />
                {/* 5-Twin Spoke Ultra-Lightweight Wheel */}
                {[0, 72, 144, 216, 288].map((deg) => (
                  <line
                    key={deg}
                    x1="0"
                    y1="0"
                    x2={8 * Math.cos((deg * Math.PI) / 180)}
                    y2={8 * Math.sin((deg * Math.PI) / 180)}
                    stroke="#e2e8f0"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                ))}
                {/* Red Center-Lock Nut */}
                <circle cx="0" cy="0" r="2.8" fill="#ef4444" stroke="#7f1d1d" strokeWidth="0.5" />
              </motion.g>
            </g>

            {/* Rear Racing Slick Wheel (Extra Wide, x: 130, y: 80, r: 18) */}
            <g transform="translate(130, 80)">
              <circle cx="0" cy="0" r="20" fill="#020617" />
              <circle cx="0" cy="0" r="17" fill="#1e293b" stroke="#020617" strokeWidth="2" />
              <circle cx="0" cy="0" r="15" fill="none" stroke="#fbbf24" strokeWidth="1" />
              <motion.g
                animate={isActive ? { rotate: -360 * 8 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.2, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="10" fill="url(#f1RimGrad)" stroke="#334155" strokeWidth="0.8" />
                {[0, 72, 144, 216, 288].map((deg) => (
                  <line
                    key={deg}
                    x1="0"
                    y1="0"
                    x2={9 * Math.cos((deg * Math.PI) / 180)}
                    y2={9 * Math.sin((deg * Math.PI) / 180)}
                    stroke="#e2e8f0"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                ))}
                <circle cx="0" cy="0" r="3" fill="#ef4444" stroke="#7f1d1d" strokeWidth="0.5" />
              </motion.g>
            </g>
          </svg>
        </motion.div>

        {/* Dynamic High-Speed Tire Smoke / Dust when braking */}
        <AnimatePresence>
          {showBrakeDust && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible">
              {[
                { cx: 30, cy: 75, r: 10, delay: 0 },
                { cx: 45, cy: 70, r: 16, delay: 0.05 },
                { cx: 60, cy: 78, r: 12, delay: 0.1 },
                { cx: 110, cy: 74, r: 14, delay: 0.02 },
                { cx: 130, cy: 70, r: 18, delay: 0.08 },
                { cx: 145, cy: 78, r: 14, delay: 0.12 },
              ].map((p, idx) => (
                <motion.div
                  key={`dust-${idx}`}
                  initial={{ opacity: 0, scale: 0.2, x: 0, y: 0 }}
                  animate={{
                    opacity: [0, 0.8, 0],
                    scale: [0.4, 2.0, 2.8],
                    x: (Math.random() - 0.5) * 30,
                    y: -15 - Math.random() * 20,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.1, delay: p.delay, ease: "easeOut" }}
                  className="absolute rounded-full bg-slate-300/70 blur-sm"
                  style={{
                    width: `${p.r * 2}px`,
                    height: `${p.r * 2}px`,
                    left: `calc(50% - 90px + ${p.cx}px)`,
                    top: `calc(50% - 50px + ${p.cy}px)`,
                  }}
                />
              ))}
            </div>
          )}
        </AnimatePresence>
      </ActiveMotionPortal>
    </motion.div>
  );
};
