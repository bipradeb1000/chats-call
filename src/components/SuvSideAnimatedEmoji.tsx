import React, { useEffect, useState, useRef } from "react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";
import { motion, AnimatePresence } from "motion/react";

interface SuvSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const SuvSideAnimatedEmoji: React.FC<SuvSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [showBrakeDust, setShowBrakeDust] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dustTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  const playSuvAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. DEFENDER TURBO DIESEL / V8 4x4 ENGINE GROWL
      const engineOsc = ctx.createOscillator();
      const subOsc = ctx.createOscillator();
      const engineGain = ctx.createGain();
      const engineFilter = ctx.createBiquadFilter();

      engineOsc.type = "sawtooth";
      subOsc.type = "triangle";

      engineOsc.frequency.setValueAtTime(38, now);
      engineOsc.frequency.linearRampToValueAtTime(120, now + 0.4);
      engineOsc.frequency.linearRampToValueAtTime(75, now + 1.2);
      engineOsc.frequency.linearRampToValueAtTime(95, now + 3.8);

      subOsc.frequency.setValueAtTime(76, now);
      subOsc.frequency.linearRampToValueAtTime(240, now + 0.4);
      subOsc.frequency.linearRampToValueAtTime(150, now + 1.2);
      subOsc.frequency.linearRampToValueAtTime(190, now + 3.8);

      engineGain.gain.setValueAtTime(0.001, now);
      engineGain.gain.linearRampToValueAtTime(0.05, now + 0.1);
      engineGain.gain.setValueAtTime(0.05, now + 4.5);
      engineGain.gain.linearRampToValueAtTime(0.0001, now + 5.2);

      engineFilter.type = "lowpass";
      engineFilter.frequency.setValueAtTime(280, now);
      engineFilter.frequency.linearRampToValueAtTime(550, now + 0.8);

      engineOsc.connect(engineFilter);
      subOsc.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(ctx.destination);

      engineOsc.start(now);
      subOsc.start(now);
      engineOsc.stop(now + 5.3);
      subOsc.stop(now + 5.3);

      // 2. DEFENDER 4X4 POWERFUL DUAL HORN
      const playDefenderHorn = (hornStart: number) => {
        const h1 = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const hGain = ctx.createGain();

        h1.type = "sawtooth";
        h2.type = "triangle";
        h1.frequency.setValueAtTime(370, hornStart); // F#4
        h2.frequency.setValueAtTime(466.16, hornStart); // Bb4

        hGain.gain.setValueAtTime(0.001, hornStart);
        hGain.gain.linearRampToValueAtTime(0.055, hornStart + 0.02);
        hGain.gain.setValueAtTime(0.055, hornStart + 0.22);
        hGain.gain.linearRampToValueAtTime(0.0001, hornStart + 0.27);

        h1.connect(hGain);
        h2.connect(hGain);
        hGain.connect(ctx.destination);

        h1.start(hornStart);
        h2.start(hornStart);
        h1.stop(hornStart + 0.3);
        h2.stop(hornStart + 0.3);
      };

      playDefenderHorn(now + 0.4);
      playDefenderHorn(now + 0.7);
      playDefenderHorn(now + 2.1);

      // 3. BRAKE FRICTION at 4.3s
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
      screechFilter.frequency.setValueAtTime(2400, screechStartTime);
      screechFilter.frequency.linearRampToValueAtTime(1100, screechStartTime + screechDuration * 0.85);
      screechFilter.Q.setValueAtTime(5.0, screechStartTime);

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
          subOsc.stop();
          whiteNoise.stop();
          engineGain.disconnect();
          screechGain.disconnect();
        } catch {}
      };
    } catch {}
  };

  useEffect(() => {
    if (tapTrigger === 0) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (dustTimeoutRef.current) clearTimeout(dustTimeoutRef.current);

    setIsActive(true);
    setShowBrakeDust(false);
    playSuvAudio();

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
      title="🚙 Tap to start Land Rover Defender SUV, turn on Matrix LED lights, drive right to left, and brake with tyre dust"
    >
      <ActiveMotionPortal active={isActive} className="relative w-44 h-26 sm:w-52 sm:h-30 flex items-center justify-center overflow-visible">
        <motion.div
          key={`defender-suv-run-${tapTrigger}`}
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
            viewBox="0 0 185 100"
            className="w-full h-full filter drop-shadow-[0_10px_24px_rgba(0,0,0,0.5)] overflow-visible"
          >
            {/* Ground shadow */}
            <ellipse cx="90" cy="93" rx="78" ry="6" fill="rgba(0,0,0,0.45)" />

            <defs>
              {/* Defender Tasman Blue / Pangea Green Metallic Body Gradient */}
              <linearGradient id="defenderBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="30%" stopColor="#2563eb" />
                <stop offset="70%" stopColor="#1d4ed8" />
                <stop offset="100%" stopColor="#1e3a8a" />
              </linearGradient>

              {/* Defender Contrast Floating Roof (White or Gloss Black) */}
              <linearGradient id="defenderRoofGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="60%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#94a3b8" />
              </linearGradient>

              {/* Tinted Automotive Privacy Glass */}
              <linearGradient id="defenderGlassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#090d16" />
                <stop offset="50%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0284c7" />
              </linearGradient>

              {/* Defender Matrix LED Projector Beam */}
              <linearGradient id="defenderHeadlightBeam" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.98)" />
                <stop offset="25%" stopColor="rgba(224,242,254,0.75)" />
                <stop offset="65%" stopColor="rgba(186,230,253,0.3)" />
                <stop offset="100%" stopColor="rgba(37,99,235,0)" />
              </linearGradient>

              {/* Defender 5-Spoke Offroad Alloy Rim */}
              <radialGradient id="defenderOffroadRimGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="45%" stopColor="#cbd5e1" />
                <stop offset="80%" stopColor="#475569" />
                <stop offset="100%" stopColor="#0f172a" />
              </radialGradient>
            </defs>

            {/* Heavy-Duty Rugged Roof Expedition Rails */}
            <g id="defender-roof-rails">
              <rect x="52" y="15" width="94" height="2.5" rx="1.2" fill="#0f172a" />
              <rect x="58" y="17.5" width="4" height="3" fill="#334155" />
              <rect x="98" y="17.5" width="4" height="3" fill="#334155" />
              <rect x="138" y="17.5" width="4" height="3" fill="#334155" />
            </g>

            {/* Defender Tailgate Mounted Full-Size Spare Wheel */}
            <g id="defender-tailgate-spare" transform="translate(162, 54)">
              {/* Outer Rubber Tyre */}
              <rect x="0" y="-19" width="12" height="38" rx="6" fill="#090d16" stroke="#1e293b" strokeWidth="1.2" />
              {/* Rugged Tread Grooves */}
              <line x1="2" y1="-12" x2="10" y2="-12" stroke="#334155" strokeWidth="1.5" />
              <line x1="2" y1="-4" x2="10" y2="-4" stroke="#334155" strokeWidth="1.5" />
              <line x1="2" y1="4" x2="10" y2="4" stroke="#334155" strokeWidth="1.5" />
              <line x1="2" y1="12" x2="10" y2="12" stroke="#334155" strokeWidth="1.5" />
              {/* Rigid Defender Body-Color Cover */}
              <rect x="2" y="-16" width="8" height="32" rx="4" fill="url(#defenderBodyGrad)" stroke="#1e3a8a" strokeWidth="0.8" />
              {/* Defender Center Script Badge */}
              <rect x="4" y="-2" width="4" height="4" rx="1" fill="#0f172a" />
              <circle cx="6" cy="0" r="1.2" fill="#22c55e" />
            </g>

            {/* Defender Upright Boxy Body Silhouette (Facing Left) */}
            <path
              d="M 14 68 
                 C 14 54, 18 50, 32 50 
                 L 48 50 
                 L 54 22 
                 C 56 20, 60 19, 66 19 
                 L 150 19 
                 C 155 19, 158 22, 158 28 
                 L 158 76 
                 L 158 82 
                 L 142 82 
                 C 142 66, 114 66, 114 82 
                 L 66 82 
                 C 66 66, 38 66, 38 82 
                 L 14 82 Z"
              fill="url(#defenderBodyGrad)"
              stroke="#1e3a8a"
              strokeWidth="1.2"
            />

            {/* Contrast Floating Roof (Defender Signature Styling) */}
            <path
              d="M 52 23 L 54 20 C 56 19, 60 18.5, 66 18.5 L 152 18.5 C 156 18.5, 159 21, 159 26 L 159 29 L 52 29 Z"
              fill="url(#defenderRoofGrad)"
              stroke="#64748b"
              strokeWidth="0.8"
            />

            {/* Defender Alpine Roof Windows (Curved Skylights on Rear Roof Edge) */}
            <g id="defender-alpine-windows">
              <rect x="110" y="20.5" width="16" height="4.5" rx="1.5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.6" />
              <line x1="112" y1="22.5" x2="124" y2="22.5" stroke="#38bdf8" strokeWidth="1" opacity="0.8" />
              <rect x="132" y="20.5" width="16" height="4.5" rx="1.5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.6" />
              <line x1="134" y1="22.5" x2="146" y2="22.5" stroke="#38bdf8" strokeWidth="1" opacity="0.8" />
            </g>

            {/* Upright Front Windshield & Windows */}
            {/* Front Driver Window */}
            <path
              d="M 54 48 L 57 28 C 58 26, 62 25, 68 25 L 94 25 L 94 48 Z"
              fill="url(#defenderGlassGrad)"
              stroke="#0f172a"
              strokeWidth="1"
            />
            {/* Rear Passenger Window */}
            <path
              d="M 100 25 L 126 25 L 126 48 L 100 48 Z"
              fill="url(#defenderGlassGrad)"
              stroke="#0f172a"
              strokeWidth="1"
            />
            {/* Signature Floating Square C-Pillar Panel (Body Color) */}
            <rect x="126" y="24" width="15" height="25" rx="1" fill="url(#defenderBodyGrad)" stroke="#1e3a8a" strokeWidth="0.8" />
            {/* Rearmost Cargo Quarter Window */}
            <path
              d="M 142 25 L 154 25 C 156 25, 157 26, 157 29 L 157 48 L 142 48 Z"
              fill="url(#defenderGlassGrad)"
              stroke="#0f172a"
              strokeWidth="1"
            />

            {/* Black B-Pillar */}
            <rect x="94" y="24" width="6" height="25" fill="#0f172a" />

            {/* Window Light Glare Reflections */}
            <path d="M 72 27 L 58 46" stroke="rgba(255,255,255,0.4)" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M 116 27 L 104 46" stroke="rgba(255,255,255,0.4)" strokeWidth="1.6" strokeLinecap="round" />

            {/* Defender Squared-Off Heavy-Duty Wheel Arch Cladding */}
            {/* Front Arch */}
            <path
              d="M 32 82 L 32 63 C 32 60, 36 57, 40 57 L 64 57 C 68 57, 72 60, 72 63 L 72 82 Z"
              fill="none"
              stroke="#0f172a"
              strokeWidth="4"
            />
            {/* Rear Arch */}
            <path
              d="M 108 82 L 108 63 C 108 60, 112 57, 116 57 L 140 57 C 144 57, 148 60, 148 63 L 148 82 Z"
              fill="none"
              stroke="#0f172a"
              strokeWidth="4"
            />

            {/* Rugged Black Bottom Protective Cladding */}
            <path d="M 14 77 L 34 77 L 34 83 L 14 83 Z" fill="#0f172a" />
            <path d="M 70 78 L 110 78 L 110 83 L 70 83 Z" fill="#0f172a" />
            <path d="M 146 77 L 158 77 L 158 83 L 146 83 Z" fill="#0f172a" />

            {/* Aluminum Front Skid Plate / Bash Guard */}
            <polygon points="14,79 26,79 24,83 14,83" fill="#cbd5e1" stroke="#64748b" strokeWidth="0.6" />

            {/* Rugged Door Handles */}
            <rect x="76" y="55" width="9" height="3" rx="1.2" fill="#0f172a" stroke="#334155" strokeWidth="0.6" />
            <rect x="110" y="55" width="9" height="3" rx="1.2" fill="#0f172a" stroke="#334155" strokeWidth="0.6" />

            {/* Defender Side Bonnet Checkerplate Accent */}
            <polygon points="34,49 46,49 44,53 32,53" fill="#1e293b" stroke="#0f172a" strokeWidth="0.5" />
            <line x1="36" y1="51" x2="44" y2="51" stroke="#64748b" strokeWidth="0.6" strokeDasharray="1.5 1.5" />

            {/* Defender Signature Round-in-Square Matrix LED Headlamp */}
            <g id="defender-headlamp">
              <rect x="14" y="54" width="12" height="12" rx="2" fill="#0f172a" stroke="#334155" strokeWidth="0.8" />
              {/* Outer Circular Halo DRL */}
              <circle
                cx="20"
                cy="60"
                r="4.5"
                fill="none"
                stroke={isActive ? "#38bdf8" : "#cbd5e1"}
                strokeWidth="1.4"
                className={isActive ? "animate-pulse" : ""}
              />
              {/* Inner High-Beam Projector */}
              <circle cx="20" cy="60" r="2" fill={isActive ? "#ffffff" : "#64748b"} />
              {/* Land Rover Oval Green Badge */}
              <ellipse cx="28" cy="60" rx="2" ry="1.2" fill="#15803d" stroke="#166534" strokeWidth="0.4" />
            </g>

            {/* Defender Squared-Matrix Rear LED Taillights */}
            <g id="defender-taillights">
              <rect x="154" y="52" width="4" height="5" rx="1" fill={isActive ? "#ef4444" : "#7f1d1d"} stroke="#450a0a" strokeWidth="0.6" />
              <rect x="154" y="59" width="4" height="5" rx="1" fill={isActive ? "#ef4444" : "#7f1d1d"} stroke="#450a0a" strokeWidth="0.6" />
              {isActive && (
                <circle cx="156" cy="58" r="6" fill="#ef4444" opacity="0.6" filter="blur(2px)" />
              )}
            </g>

            {/* Active Matrix Headlight Forward Beam Flare */}
            {isActive && (
              <g>
                <polygon points="14,54 -80,22 -80,98 14,68" fill="url(#defenderHeadlightBeam)" opacity="0.8" />
                <circle cx="18" cy="60" r="9" fill="#ffffff" opacity="0.95" filter="blur(2px)" />
                <circle cx="18" cy="60" r="18" fill="#38bdf8" opacity="0.45" filter="blur(4px)" />
              </g>
            )}

            {/* ================= FRONT DEFENDER OFFROAD WHEEL ================= */}
            <g transform="translate(52, 82)">
              {/* Heavy Duty Chunky All-Terrain Tyre */}
              <circle cx="0" cy="0" r="19" fill="#090d16" />
              <circle cx="0" cy="0" r="16" fill="#1e293b" stroke="#0f172a" strokeWidth="1.4" />
              {/* Rotating 5-Spoke Defender Alloy Rim */}
              <motion.g
                animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="12" fill="url(#defenderOffroadRimGrad)" stroke="#334155" strokeWidth="0.8" />
                {/* 5 Robust Offroad Spokes */}
                {[0, 72, 144, 216, 288].map((deg) => (
                  <g key={deg} transform={`rotate(${deg})`}>
                    <line x1="0" y1="0" x2="0" y2="-11" stroke="#f1f5f9" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="0" cy="-6" r="1" fill="#0f172a" />
                  </g>
                ))}
                {/* Defender Green Center Cap */}
                <circle cx="0" cy="0" r="3.2" fill="#15803d" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="0" cy="0" r="1.2" fill="#ffffff" />
              </motion.g>
            </g>

            {/* ================= REAR DEFENDER OFFROAD WHEEL ================= */}
            <g transform="translate(128, 82)">
              <circle cx="0" cy="0" r="19" fill="#090d16" />
              <circle cx="0" cy="0" r="16" fill="#1e293b" stroke="#0f172a" strokeWidth="1.4" />
              <motion.g
                animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="12" fill="url(#defenderOffroadRimGrad)" stroke="#334155" strokeWidth="0.8" />
                {[0, 72, 144, 216, 288].map((deg) => (
                  <g key={deg} transform={`rotate(${deg})`}>
                    <line x1="0" y1="0" x2="0" y2="-11" stroke="#f1f5f9" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="0" cy="-6" r="1" fill="#0f172a" />
                  </g>
                ))}
                <circle cx="0" cy="0" r="3.2" fill="#15803d" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="0" cy="0" r="1.2" fill="#ffffff" />
              </motion.g>
            </g>
          </svg>
        </motion.div>

        {/* Dynamic Brake Dust Smoke when stopping */}
        <AnimatePresence>
          {showBrakeDust && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible">
              {[
                { cx: 32, cy: 75, r: 8, delay: 0 },
                { cx: 48, cy: 70, r: 13, delay: 0.05 },
                { cx: 62, cy: 78, r: 10, delay: 0.1 },
                { cx: 108, cy: 76, r: 9, delay: 0.02 },
                { cx: 124, cy: 72, r: 14, delay: 0.08 },
                { cx: 140, cy: 80, r: 11, delay: 0.12 },
              ].map((p, idx) => (
                <motion.div
                  key={`dust-${idx}`}
                  initial={{ opacity: 0, scale: 0.2, x: 0, y: 0 }}
                  animate={{
                    opacity: [0, 0.75, 0],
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
