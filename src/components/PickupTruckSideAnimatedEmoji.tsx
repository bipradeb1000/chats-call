import React, { useEffect, useState, useRef } from "react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";
import { motion, AnimatePresence } from "motion/react";

interface PickupTruckSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const PickupTruckSideAnimatedEmoji: React.FC<PickupTruckSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [showBrakeDust, setShowBrakeDust] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dustTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  const playPickupAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. HEAVY V8 TRUCK ENGINE RUMBLE
      const truckOsc = ctx.createOscillator();
      const truckGain = ctx.createGain();
      truckOsc.type = "sawtooth";
      truckOsc.frequency.setValueAtTime(34, now);
      truckOsc.frequency.linearRampToValueAtTime(135, now + 0.4);
      truckOsc.frequency.linearRampToValueAtTime(75, now + 1.2);
      truckOsc.frequency.linearRampToValueAtTime(85, now + 3.8);

      truckGain.gain.setValueAtTime(0.001, now);
      truckGain.gain.linearRampToValueAtTime(0.055, now + 0.1);
      truckGain.gain.setValueAtTime(0.055, now + 4.5);
      truckGain.gain.linearRampToValueAtTime(0.0001, now + 5.2);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(250, now);

      truckOsc.connect(filter);
      filter.connect(truckGain);
      truckGain.connect(ctx.destination);

      truckOsc.start(now);
      truckOsc.stop(now + 5.3);

      // 2. PICKUP TRUCK HORN
      const playTruckHorn = (hornStart: number) => {
        const h1 = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const hGain = ctx.createGain();

        h1.type = "sawtooth";
        h2.type = "triangle";
        h1.frequency.setValueAtTime(320, hornStart);
        h2.frequency.setValueAtTime(400, hornStart);

        hGain.gain.setValueAtTime(0.001, hornStart);
        hGain.gain.linearRampToValueAtTime(0.05, hornStart + 0.02);
        hGain.gain.setValueAtTime(0.05, hornStart + 0.22);
        hGain.gain.linearRampToValueAtTime(0.0001, hornStart + 0.28);

        h1.connect(hGain);
        h2.connect(hGain);
        hGain.connect(ctx.destination);

        h1.start(hornStart);
        h2.start(hornStart);
        h1.stop(hornStart + 0.3);
        h2.stop(hornStart + 0.3);
      };

      playTruckHorn(now + 0.4);
      playTruckHorn(now + 0.75);

      // 3. BRAKE SCREECH at 4.3s
      const screechStartTime = now + 4.3;
      const screechDuration = 0.7;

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
      screechFilter.frequency.setValueAtTime(2300, screechStartTime);
      screechFilter.frequency.linearRampToValueAtTime(1300, screechStartTime + screechDuration * 0.8);
      screechFilter.Q.setValueAtTime(6.0, screechStartTime);

      const screechGain = ctx.createGain();
      screechGain.gain.setValueAtTime(0.001, screechStartTime);
      screechGain.gain.linearRampToValueAtTime(0.065, screechStartTime + 0.04);
      screechGain.gain.linearRampToValueAtTime(0.0001, screechStartTime + screechDuration);

      whiteNoise.connect(screechFilter);
      screechFilter.connect(screechGain);
      screechGain.connect(ctx.destination);

      whiteNoise.start(screechStartTime);
      whiteNoise.stop(screechStartTime + screechDuration + 0.05);

      activeAudioCleanupRef.current = () => {
        try {
          truckOsc.stop();
          whiteNoise.stop();
          truckGain.disconnect();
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
    playPickupAudio();

    dustTimeoutRef.current = setTimeout(() => {
      setShowBrakeDust(true);
    }, 4300);

    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
      setShowBrakeDust(false);
    }, 5500);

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
      title="🛻 Tap to start pickup truck, turn on headlights & taillights, drive right to left, and brake with tire dust"
    >
      <ActiveMotionPortal active={isActive} className="relative w-42 h-26 sm:w-50 sm:h-30 flex items-center justify-center overflow-visible">
        <motion.div
          key={`pickup-run-${tapTrigger}`}
          animate={
            isActive
              ? {
                  x: ["0vw", "1vw", "-30vw", "-120vw", "120vw", "30vw", "0vw", "-1.5vw", "0vw"],
                  y: [0, -1, 1, 0, 0, 1, -2, 1, 0],
                  rotate: [0, 1, -1.5, -1.5, -1.5, -1.5, 2.5, -1, 0],
                  opacity: [1, 1, 0, 0, 1, 1],
                }
              : { x: "0vw", y: 0, rotate: 0, opacity: 1 }
          }
          transition={
            isActive
              ? {
                  duration: 5.4,
                  times: [0, 0.05, 0.25, 0.44, 0.46, 0.68, 0.81, 0.89, 1],
                  ease: "easeInOut",
                  opacity: { duration: 5.4, times: [0, 0.438, 0.44, 0.46, 0.462, 1], ease: "linear" },
                }
              : { duration: 0.3 }
          }
          className="relative w-full h-full flex items-center justify-center will-change-transform"
        >
          <svg
            viewBox="0 0 170 100"
            className="w-full h-full filter drop-shadow-[0_8px_20px_rgba(0,0,0,0.4)] overflow-visible"
          >
            {/* Ground shadow */}
            <ellipse cx="85" cy="92" rx="70" ry="6" fill="rgba(0,0,0,0.4)" />

            <defs>
              {/* Vibrant Metallic Teal / Cyan Pickup Body Gradient */}
              <linearGradient id="pickupTealGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#2dd4bf" />
                <stop offset="30%" stopColor="#0d9488" />
                <stop offset="70%" stopColor="#0f766e" />
                <stop offset="100%" stopColor="#115e59" />
              </linearGradient>

              {/* Tinted Automotive Glass */}
              <linearGradient id="pickupGlassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#020617" />
                <stop offset="60%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>

              {/* Headlight Beam */}
              <linearGradient id="pickupHeadlightBeam" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
                <stop offset="25%" stopColor="rgba(254,240,138,0.7)" />
                <stop offset="70%" stopColor="rgba(253,224,71,0.2)" />
                <stop offset="100%" stopColor="rgba(234,179,8,0)" />
              </linearGradient>

              {/* Heavy Offroad Rim Radial */}
              <radialGradient id="pickupRimGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="40%" stopColor="#cbd5e1" />
                <stop offset="80%" stopColor="#475569" />
                <stop offset="100%" stopColor="#0f172a" />
              </radialGradient>
            </defs>

            {/* Heavy-Duty Tubular Roll Bar & Bed Rails */}
            <path d="M 104 32 L 104 54 L 109 54 L 109 32 Z" fill="#0f172a" />
            <path d="M 104 32 L 136 54 L 131 54 L 104 35 Z" fill="#0f172a" />
            <rect x="106" y="52" width="58" height="3" fill="#1e293b" />

            {/* Pickup Truck Body (Cab + Open Cargo Bed, Facing Left) */}
            <path
              d="M 14 68 
                 C 14 56, 24 52, 42 52 
                 L 56 34 
                 C 62 25, 72 24, 84 24 
                 L 104 24 
                 L 104 54 
                 L 164 54 
                 L 164 82 
                 L 146 82 
                 C 146 68, 122 68, 122 82 
                 L 64 82 
                 C 64 68, 40 68, 40 82 
                 L 14 82 Z"
              fill="url(#pickupTealGrad)"
              stroke="#042f2e"
              strokeWidth="1.2"
            />

            {/* Gloss Highlight on Hood & Cab Roof */}
            <path
              d="M 42 52 L 56 35 C 62 26, 72 25, 84 25 L 103 25"
              fill="none"
              stroke="rgba(255,255,255,0.75)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path d="M 106 54 L 163 54" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" strokeLinecap="round" />

            {/* Open Cargo Bed Interior Area */}
            <rect x="106" y="55" width="56" height="8" fill="#0f172a" />
            <line x1="110" y1="58" x2="158" y2="58" stroke="#1e293b" strokeWidth="1" />
            <line x1="110" y1="60" x2="158" y2="60" stroke="#1e293b" strokeWidth="1" />

            {/* Cab Glass Windows (Front Windshield & Extended Cab Rear Window) */}
            {/* Front Glass */}
            <path
              d="M 44 51 L 56 36 C 60 29, 66 28, 76 28 L 76 51 Z"
              fill="url(#pickupGlassGrad)"
              stroke="#0f172a"
              strokeWidth="1"
            />
            {/* Rear Cab Window */}
            <path
              d="M 82 28 L 100 28 L 100 51 L 82 51 Z"
              fill="url(#pickupGlassGrad)"
              stroke="#0f172a"
              strokeWidth="1"
            />

            {/* B-Pillar */}
            <rect x="76" y="26" width="6" height="26" fill="#0f172a" />

            {/* Driver Silhouette */}
            <circle cx="68" cy="38" r="4" fill="#0f172a" opacity="0.8" />
            <path d="M 48 46 L 52 41" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" opacity="0.9" />

            {/* Window Glare Slants */}
            <path d="M 60 30 L 50 48" stroke="rgba(255,255,255,0.4)" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M 94 30 L 86 48" stroke="rgba(255,255,255,0.4)" strokeWidth="1.8" strokeLinecap="round" />

            {/* Rugged Black Wheel Arch Flares */}
            <path d="M 36 82 C 36 65, 68 65, 68 82" fill="none" stroke="#0f172a" strokeWidth="4" />
            <path d="M 118 82 C 118 65, 150 65, 150 82" fill="none" stroke="#0f172a" strokeWidth="4" />

            {/* Heavy-Duty Metal Side Step */}
            <rect x="68" y="78" width="50" height="4" rx="1" fill="#0f172a" />
            <line x1="72" y1="80" x2="114" y2="80" stroke="#cbd5e1" strokeWidth="1.5" />

            {/* Chrome Door Handle */}
            <rect x="68" y="56" width="7" height="2.2" rx="1.1" fill="#cbd5e1" stroke="#475569" strokeWidth="0.5" />

            {/* Side Mirror */}
            <path
              d="M 44 50 C 42 48, 42 46, 47 46 L 52 48 C 53 50, 51 52, 47 52 Z"
              fill="#0d9488"
              stroke="#042f2e"
              strokeWidth="0.8"
            />

            {/* Front Headlight Assembly */}
            <path
              d="M 14 62 C 14 56, 18 54, 26 54 L 26 66 L 16 66 C 14 66, 14 64, 14 62 Z"
              fill={isActive ? "#fef08a" : "#cbd5e1"}
              stroke="#042f2e"
              strokeWidth="0.8"
            />
            <rect x="23" y="55" width="3" height="8" rx="0.5" fill="#f59e0b" />

            {/* Rear Tailgate Taillight */}
            <rect x="160" y="54" width="4" height="14" rx="1" fill={isActive ? "#ef4444" : "#991b1b"} stroke="#7f1d1d" strokeWidth="0.8" />
            {isActive && (
              <circle cx="162" cy="61" r="5" fill="#ef4444" opacity="0.5" filter="blur(2px)" />
            )}

            {/* Heavy Bumper & Skid Plate */}
            <path d="M 14 78 L 36 78 L 36 82 L 14 82 Z" fill="#1e293b" />
            <path d="M 150 78 L 164 78 L 164 82 L 150 82 Z" fill="#1e293b" />

            {/* Active Headlight Beam */}
            {isActive && (
              <g>
                <polygon points="14,56 -70,26 -70,95 14,68" fill="url(#pickupHeadlightBeam)" opacity="0.75" />
                <circle cx="14" cy="60" r="7" fill="#ffffff" opacity="0.9" filter="blur(2px)" />
                <circle cx="14" cy="60" r="14" fill="#fef08a" opacity="0.4" filter="blur(4px)" />
              </g>
            )}

            {/* Front Off-Road Wheel (x: 52, y: 82, r: 16) */}
            <g transform="translate(52, 82)">
              <circle cx="0" cy="0" r="18" fill="#0f172a" />
              <circle cx="0" cy="0" r="16" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
              <motion.g
                animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="10" fill="url(#pickupRimGrad)" stroke="#334155" strokeWidth="0.8" />
                {/* 6-Bolt Rugged Beadlock Alloy */}
                {[0, 60, 120, 180, 240, 300].map((deg) => (
                  <circle
                    key={deg}
                    cx={7.5 * Math.cos((deg * Math.PI) / 180)}
                    cy={7.5 * Math.sin((deg * Math.PI) / 180)}
                    r="1.2"
                    fill="#0f172a"
                  />
                ))}
                <circle cx="0" cy="0" r="3" fill="#0d9488" stroke="#042f2e" strokeWidth="0.5" />
              </motion.g>
            </g>

            {/* Rear Off-Road Wheel (x: 134, y: 82, r: 16) */}
            <g transform="translate(134, 82)">
              <circle cx="0" cy="0" r="18" fill="#0f172a" />
              <circle cx="0" cy="0" r="16" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
              <motion.g
                animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="10" fill="url(#pickupRimGrad)" stroke="#334155" strokeWidth="0.8" />
                {[0, 60, 120, 180, 240, 300].map((deg) => (
                  <circle
                    key={deg}
                    cx={7.5 * Math.cos((deg * Math.PI) / 180)}
                    cy={7.5 * Math.sin((deg * Math.PI) / 180)}
                    r="1.2"
                    fill="#0f172a"
                  />
                ))}
                <circle cx="0" cy="0" r="3" fill="#0d9488" stroke="#042f2e" strokeWidth="0.5" />
              </motion.g>
            </g>
          </svg>
        </motion.div>

        {/* Dynamic Brake Dust Smoke when stopping */}
        <AnimatePresence>
          {showBrakeDust && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible">
              {[
                { cx: 30, cy: 75, r: 8, delay: 0 },
                { cx: 45, cy: 70, r: 12, delay: 0.05 },
                { cx: 60, cy: 78, r: 10, delay: 0.1 },
                { cx: 110, cy: 76, r: 9, delay: 0.02 },
                { cx: 125, cy: 72, r: 14, delay: 0.08 },
                { cx: 140, cy: 80, r: 11, delay: 0.12 },
              ].map((p, idx) => (
                <motion.div
                  key={`dust-${idx}`}
                  initial={{ opacity: 0, scale: 0.2, x: 0, y: 0 }}
                  animate={{
                    opacity: [0, 0.7, 0],
                    scale: [0.3, 1.8, 2.5],
                    x: (Math.random() - 0.5) * 25,
                    y: -15 - Math.random() * 15,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.0, delay: p.delay, ease: "easeOut" }}
                  className="absolute rounded-full bg-slate-300/60 blur-sm"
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
