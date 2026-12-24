import React, { useEffect, useState, useRef } from "react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";
import { motion, AnimatePresence } from "motion/react";

interface TaxiSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const TaxiSideAnimatedEmoji: React.FC<TaxiSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [showBrakeDust, setShowBrakeDust] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dustTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  const playTaxiAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. BMW INLINE-6 ENGINE START & SMOOTH ACCELERATION
      const engineOsc1 = ctx.createOscillator();
      const engineOsc2 = ctx.createOscillator();
      const engineGain = ctx.createGain();
      const engineFilter = ctx.createBiquadFilter();

      engineOsc1.type = "sawtooth";
      engineOsc2.type = "triangle";

      engineOsc1.frequency.setValueAtTime(55, now);
      engineOsc1.frequency.linearRampToValueAtTime(160, now + 0.35);
      engineOsc1.frequency.linearRampToValueAtTime(110, now + 1.2);
      engineOsc1.frequency.linearRampToValueAtTime(135, now + 3.8);

      engineOsc2.frequency.setValueAtTime(110, now);
      engineOsc2.frequency.linearRampToValueAtTime(320, now + 0.35);
      engineOsc2.frequency.linearRampToValueAtTime(220, now + 1.2);
      engineOsc2.frequency.linearRampToValueAtTime(270, now + 3.8);

      engineGain.gain.setValueAtTime(0.001, now);
      engineGain.gain.linearRampToValueAtTime(0.045, now + 0.08);
      engineGain.gain.setValueAtTime(0.045, now + 4.5);
      engineGain.gain.linearRampToValueAtTime(0.0001, now + 5.2);

      engineFilter.type = "lowpass";
      engineFilter.frequency.setValueAtTime(380, now);
      engineFilter.frequency.linearRampToValueAtTime(650, now + 0.8);

      engineOsc1.connect(engineFilter);
      engineOsc2.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(ctx.destination);

      engineOsc1.start(now);
      engineOsc2.start(now);
      engineOsc1.stop(now + 5.3);
      engineOsc2.stop(now + 5.3);

      // 2. BMW DUAL-TONE EUROPEAN HORN ("BEEP BEEP!")
      const playBmwHorn = (hornStart: number) => {
        const h1 = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const hGain = ctx.createGain();

        h1.type = "sine";
        h2.type = "triangle";
        h1.frequency.setValueAtTime(440, hornStart); // A4
        h2.frequency.setValueAtTime(554.37, hornStart); // C#5

        hGain.gain.setValueAtTime(0.001, hornStart);
        hGain.gain.linearRampToValueAtTime(0.055, hornStart + 0.015);
        hGain.gain.setValueAtTime(0.055, hornStart + 0.18);
        hGain.gain.linearRampToValueAtTime(0.0001, hornStart + 0.23);

        h1.connect(hGain);
        h2.connect(hGain);
        hGain.connect(ctx.destination);

        h1.start(hornStart);
        h2.start(hornStart);
        h1.stop(hornStart + 0.25);
        h2.stop(hornStart + 0.25);
      };

      playBmwHorn(now + 0.35);
      playBmwHorn(now + 0.65);
      playBmwHorn(now + 2.0);

      // 3. BMW M-SPORT DISC BRAKE STOPPING FRICTION at 4.3s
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
      screechFilter.frequency.setValueAtTime(2600, screechStartTime);
      screechFilter.frequency.linearRampToValueAtTime(1300, screechStartTime + screechDuration * 0.85);
      screechFilter.Q.setValueAtTime(5.5, screechStartTime);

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
          engineOsc1.stop();
          engineOsc2.stop();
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
    playTaxiAudio();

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
      title="🚕 Tap to start BMW luxury Taxi, illuminate laser angel-eye headlights & aerodynamic TAXI sign, drive right to left, and brake with tyre dust"
    >
      <ActiveMotionPortal active={isActive} className="relative w-44 h-26 sm:w-52 sm:h-30 flex items-center justify-center overflow-visible">
        <motion.div
          key={`bmw-taxi-run-${tapTrigger}`}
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
            viewBox="0 0 180 100"
            className="w-full h-full filter drop-shadow-[0_8px_22px_rgba(0,0,0,0.45)] overflow-visible"
          >
            {/* Ground shadow */}
            <ellipse cx="90" cy="92" rx="76" ry="6" fill="rgba(0,0,0,0.42)" />

            <defs>
              {/* BMW Luxury Taxi Yellow Metallic Body Gradient */}
              <linearGradient id="bmwTaxiBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="25%" stopColor="#fde047" />
                <stop offset="60%" stopColor="#eab308" />
                <stop offset="90%" stopColor="#ca8a04" />
                <stop offset="100%" stopColor="#a16207" />
              </linearGradient>

              {/* BMW Roof Light Sign Gradient */}
              <linearGradient id="bmwTaxiSignGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="40%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>

              {/* Tinted German Luxury Automotive Glass */}
              <linearGradient id="bmwGlassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#090d16" />
                <stop offset="45%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0369a1" />
              </linearGradient>

              {/* BMW Laser Headlight Projector Beam */}
              <linearGradient id="bmwHeadlightBeam" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.98)" />
                <stop offset="20%" stopColor="rgba(186,230,253,0.8)" />
                <stop offset="55%" stopColor="rgba(254,240,138,0.4)" />
                <stop offset="100%" stopColor="rgba(234,179,8,0)" />
              </linearGradient>

              {/* BMW M-Sport Diamond Cut Rim Radial */}
              <radialGradient id="bmwRimGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="45%" stopColor="#e2e8f0" />
                <stop offset="75%" stopColor="#64748b" />
                <stop offset="100%" stopColor="#0f172a" />
              </radialGradient>
            </defs>

            {/* Aerodynamic Shark-Fin Antenna (BMW Signature on roof) */}
            <path d="M 126 26 C 128 20, 131 19, 133 26 Z" fill="#ca8a04" stroke="#854d0e" strokeWidth="0.8" />

            {/* Aerodynamic Low-Profile Modern TAXI Roof Pod */}
            <g id="bmw-taxi-roof-sign">
              {/* Aerodynamic Base */}
              <path d="M 80 25 L 114 25 L 112 21 L 82 21 Z" fill="#0f172a" />
              {/* Glowing Sign Pod */}
              <rect
                x="82"
                y="14"
                width="30"
                height="8.5"
                rx="2.5"
                fill={isActive ? "url(#bmwTaxiSignGrad)" : "#fef08a"}
                stroke="#854d0e"
                strokeWidth="0.9"
              />
              <text
                x="97"
                y="20.5"
                fontSize="5.2"
                fontWeight="900"
                textAnchor="middle"
                fill="#000000"
                fontFamily="sans-serif"
                letterSpacing="0.8"
              >
                TAXI
              </text>
              {isActive && (
                <ellipse cx="97" cy="18" rx="22" ry="8" fill="#fef08a" opacity="0.5" filter="blur(3px)" />
              )}
            </g>

            {/* BMW 5-Series Sedan Silhouette (Facing Left) */}
            {/* Aerodynamic sculpted body line */}
            <path
              d="M 12 70 
                 C 13 60, 18 56, 32 55 
                 L 46 54
                 L 60 35 
                 C 68 26, 78 25, 96 25 
                 L 130 25 
                 C 142 25, 150 33, 158 48 
                 L 168 53 
                 C 174 57, 175 63, 175 73 
                 L 175 82 
                 L 150 82 
                 C 150 68, 126 68, 126 82 
                 L 62 82 
                 C 62 68, 38 68, 38 82 
                 L 12 82 Z"
              fill="url(#bmwTaxiBodyGrad)"
              stroke="#854d0e"
              strokeWidth="1.2"
            />

            {/* BMW Front Kidney Grille (Front Nose Profile) */}
            <g id="bmw-kidney-grille-profile">
              <path
                d="M 12 66 C 10 68, 10 74, 13 76 L 15 76 C 15 71, 14 67, 12 66 Z"
                fill="#000000"
                stroke="#cbd5e1"
                strokeWidth="0.9"
              />
              <line x1="12" y1="68" x2="14" y2="68" stroke="#cbd5e1" strokeWidth="0.6" />
              <line x1="12" y1="71" x2="14" y2="71" stroke="#cbd5e1" strokeWidth="0.6" />
              <line x1="12" y1="74" x2="14" y2="74" stroke="#cbd5e1" strokeWidth="0.6" />
            </g>

            {/* BMW Hood Roundel Badge (Blue & White Circle on Front Hood) */}
            <g transform="translate(25, 54)">
              <circle cx="0" cy="0" r="2.2" fill="#000000" stroke="#cbd5e1" strokeWidth="0.4" />
              <path d="M 0 0 L -1.8 0 A 1.8 1.8 0 0 1 0 -1.8 Z" fill="#0284c7" />
              <path d="M 0 0 L 0 -1.8 A 1.8 1.8 0 0 1 1.8 0 Z" fill="#ffffff" />
              <path d="M 0 0 L 1.8 0 A 1.8 1.8 0 0 1 0 1.8 Z" fill="#0284c7" />
              <path d="M 0 0 L 0 1.8 A 1.8 1.8 0 0 1 -1.8 0 Z" fill="#ffffff" />
            </g>

            {/* BMW Rear Trunk Roundel Badge */}
            <g transform="translate(173, 56)">
              <circle cx="0" cy="0" r="1.6" fill="#000000" stroke="#cbd5e1" strokeWidth="0.4" />
              <path d="M 0 0 L -1.3 0 A 1.3 1.3 0 0 1 0 -1.3 Z" fill="#0284c7" />
              <path d="M 0 0 L 0 -1.3 A 1.3 1.3 0 0 1 1.3 0 Z" fill="#ffffff" />
              <path d="M 0 0 L 1.3 0 A 1.3 1.3 0 0 1 0 1.3 Z" fill="#0284c7" />
              <path d="M 0 0 L 0 1.3 A 1.3 1.3 0 0 1 -1.3 0 Z" fill="#ffffff" />
            </g>

            {/* BMW Hofmeister Kink & Side Windows (High-Gloss Black Shadowline Trim) */}
            {/* Front Driver Window */}
            <path
              d="M 48 53 L 61 36 C 66 30, 74 29, 88 29 L 88 53 Z"
              fill="url(#bmwGlassGrad)"
              stroke="#0f172a"
              strokeWidth="1.1"
            />
            {/* Rear Passenger Window with iconic Hofmeister Kink angle on rear edge */}
            <path
              d="M 94 29 L 126 29 C 135 29, 142 35, 148 44 L 140 53 L 94 53 Z"
              fill="url(#bmwGlassGrad)"
              stroke="#0f172a"
              strokeWidth="1.1"
            />

            {/* High-Gloss Black B-Pillar */}
            <rect x="88" y="27.5" width="6" height="26" fill="#0f172a" />

            {/* Hofmeister Kink Chrome Accent on C-Pillar */}
            <path
              d="M 126 28 C 137 28, 144 35, 151 46 L 143 54"
              fill="none"
              stroke="#cbd5e1"
              strokeWidth="1"
              strokeLinecap="round"
            />

            {/* Window Light Glare Reflections */}
            <path d="M 72 31 L 55 51" stroke="rgba(255,255,255,0.45)" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M 116 31 L 100 51" stroke="rgba(255,255,255,0.45)" strokeWidth="1.6" strokeLinecap="round" />

            {/* BMW Sculpted Shoulder / Swage Character Line */}
            <path
              d="M 28 58 L 168 58"
              fill="none"
              stroke="rgba(255,255,255,0.7)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path
              d="M 30 59.5 L 166 59.5"
              fill="none"
              stroke="#ca8a04"
              strokeWidth="0.8"
              strokeLinecap="round"
            />

            {/* BMW Aerodynamic Side Mirror with LED Turn Signal */}
            <g transform="translate(48, 51)">
              <path d="M 0 0 C -2 -3, 6 -3, 8 -1 C 8 2, 4 3, 0 1 Z" fill="#ca8a04" stroke="#854d0e" strokeWidth="0.7" />
              <line x1="1" y1="0.5" x2="6" y2="0.5" stroke="#fef08a" strokeWidth="0.8" />
            </g>

            {/* Elegant Checkered German Taxi Stripe */}
            <g transform="translate(30, 62)">
              {Array.from({ length: 24 }).map((_, i) => (
                <rect
                  key={`bmw-top-check-${i}`}
                  x={i * 5.2}
                  y={0}
                  width={2.6}
                  height={2.2}
                  fill={i % 2 === 0 ? "#0f172a" : "#ffffff"}
                />
              ))}
              {Array.from({ length: 24 }).map((_, i) => (
                <rect
                  key={`bmw-bot-check-${i}`}
                  x={i * 5.2}
                  y={2.2}
                  width={2.6}
                  height={2.2}
                  fill={i % 2 === 1 ? "#0f172a" : "#ffffff"}
                />
              ))}
            </g>

            {/* BMW Flush Door Handles with LED lights */}
            <rect x="74" y="66" width="8.5" height="2" rx="1" fill="#cbd5e1" stroke="#475569" strokeWidth="0.5" />
            <rect x="114" y="66" width="8.5" height="2" rx="1" fill="#cbd5e1" stroke="#475569" strokeWidth="0.5" />

            {/* BMW Angel-Eye / Laser LED Headlamp Assembly */}
            <g id="bmw-laser-headlight">
              <path
                d="M 12 62 C 12 57, 18 55, 26 55 L 26 66 L 14 66 C 12 66, 12 64, 12 62 Z"
                fill="#0f172a"
                stroke="#475569"
                strokeWidth="0.8"
              />
              {/* Twin BMW Angel-Eye / Halo LED Rings */}
              <circle
                cx="16"
                cy="60.5"
                r="3"
                fill="none"
                stroke={isActive ? "#38bdf8" : "#cbd5e1"}
                strokeWidth="1.2"
                className={isActive ? "animate-pulse" : ""}
              />
              <circle
                cx="22"
                cy="60.5"
                r="3"
                fill="none"
                stroke={isActive ? "#38bdf8" : "#cbd5e1"}
                strokeWidth="1.2"
                className={isActive ? "animate-pulse" : ""}
              />
              <circle cx="16" cy="60.5" r="1.2" fill={isActive ? "#ffffff" : "#64748b"} />
              <circle cx="22" cy="60.5" r="1.2" fill={isActive ? "#ffffff" : "#64748b"} />
            </g>

            {/* BMW L-Shaped OLED Taillight Cluster */}
            <g id="bmw-taillight">
              <path
                d="M 166 55 C 172 58, 175 62, 175 67 L 160 67 L 160 55 Z"
                fill={isActive ? "#ef4444" : "#7f1d1d"}
                stroke="#450a0a"
                strokeWidth="0.8"
              />
              {/* Signature L-blade LED light guide */}
              <path
                d="M 162 58 L 172 58 C 174 61, 174 64, 172 65 L 164 65"
                fill="none"
                stroke={isActive ? "#ffffff" : "#ef4444"}
                strokeWidth="1.1"
                strokeLinecap="round"
              />
              {isActive && (
                <circle cx="170" cy="61" r="5" fill="#ef4444" opacity="0.6" filter="blur(2px)" />
              )}
            </g>

            {/* M-Sport Dual Chrome Exhaust Tips at Rear Bumper */}
            <ellipse cx="174" cy="80" rx="2.5" ry="1.5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.8" />
            <ellipse cx="170" cy="80" rx="2.5" ry="1.5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.8" />

            {/* M-Sport Aerodynamic Lower Skirts & Diffuser */}
            <path d="M 12 79 L 34 79 L 34 82 L 12 82 Z" fill="#0f172a" />
            <path d="M 66 80 L 122 80 L 122 82 L 66 82 Z" fill="#0f172a" />
            <path d="M 154 79 L 175 79 L 175 82 L 154 82 Z" fill="#0f172a" />

            {/* Active Laser Headlight Forward Beam Flare */}
            {isActive && (
              <g>
                <polygon points="12,58 -80,26 -80,98 12,70" fill="url(#bmwHeadlightBeam)" opacity="0.8" />
                <circle cx="14" cy="61" r="8" fill="#ffffff" opacity="0.9" filter="blur(2px)" />
                <circle cx="14" cy="61" r="16" fill="#38bdf8" opacity="0.45" filter="blur(4px)" />
              </g>
            )}

            {/* ================= FRONT BMW M-SPORT WHEEL ================= */}
            <g transform="translate(50, 82)">
              <circle cx="0" cy="0" r="18" fill="#090d16" />
              <circle cx="0" cy="0" r="15" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
              {/* Blue BMW M-Performance Brake Caliper behind spokes */}
              <rect x="-8" y="-12" width="6" height="10" rx="2" fill="#0284c7" stroke="#0369a1" strokeWidth="0.5" />
              {/* Drilled Brake Disc */}
              <circle cx="0" cy="0" r="11" fill="#475569" opacity="0.6" />

              {/* Rotating M-Sport Twin-Spoke Alloy Rim */}
              <motion.g
                animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="13" fill="url(#bmwRimGrad)" stroke="#334155" strokeWidth="0.8" />
                {/* 5 Double M-Spokes */}
                {[0, 72, 144, 216, 288].map((deg) => (
                  <g key={deg} transform={`rotate(${deg})`}>
                    <line x1="-1.5" y1="0" x2="-1.5" y2="-12" stroke="#f8fafc" strokeWidth="1.4" strokeLinecap="round" />
                    <line x1="1.5" y1="0" x2="1.5" y2="-12" stroke="#f8fafc" strokeWidth="1.4" strokeLinecap="round" />
                    <circle cx="0" cy="-8" r="0.8" fill="#0f172a" />
                  </g>
                ))}
                {/* BMW Center Roundel Emblem Cap */}
                <circle cx="0" cy="0" r="3.2" fill="#000000" stroke="#cbd5e1" strokeWidth="0.6" />
                <path d="M 0 0 L -2.5 0 A 2.5 2.5 0 0 1 0 -2.5 Z" fill="#0284c7" />
                <path d="M 0 0 L 0 -2.5 A 2.5 2.5 0 0 1 2.5 0 Z" fill="#ffffff" />
                <path d="M 0 0 L 2.5 0 A 2.5 2.5 0 0 1 0 2.5 Z" fill="#0284c7" />
                <path d="M 0 0 L 0 2.5 A 2.5 2.5 0 0 1 -2.5 0 Z" fill="#ffffff" />
              </motion.g>
            </g>

            {/* ================= REAR BMW M-SPORT WHEEL ================= */}
            <g transform="translate(138, 82)">
              <circle cx="0" cy="0" r="18" fill="#090d16" />
              <circle cx="0" cy="0" r="15" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
              {/* Blue BMW M Brake Caliper */}
              <rect x="-8" y="-12" width="6" height="10" rx="2" fill="#0284c7" stroke="#0369a1" strokeWidth="0.5" />
              <circle cx="0" cy="0" r="11" fill="#475569" opacity="0.6" />

              {/* Rotating M-Sport Twin-Spoke Alloy Rim */}
              <motion.g
                animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="13" fill="url(#bmwRimGrad)" stroke="#334155" strokeWidth="0.8" />
                {[0, 72, 144, 216, 288].map((deg) => (
                  <g key={deg} transform={`rotate(${deg})`}>
                    <line x1="-1.5" y1="0" x2="-1.5" y2="-12" stroke="#f8fafc" strokeWidth="1.4" strokeLinecap="round" />
                    <line x1="1.5" y1="0" x2="1.5" y2="-12" stroke="#f8fafc" strokeWidth="1.4" strokeLinecap="round" />
                    <circle cx="0" cy="-8" r="0.8" fill="#0f172a" />
                  </g>
                ))}
                <circle cx="0" cy="0" r="3.2" fill="#000000" stroke="#cbd5e1" strokeWidth="0.6" />
                <path d="M 0 0 L -2.5 0 A 2.5 2.5 0 0 1 0 -2.5 Z" fill="#0284c7" />
                <path d="M 0 0 L 0 -2.5 A 2.5 2.5 0 0 1 2.5 0 Z" fill="#ffffff" />
                <path d="M 0 0 L 2.5 0 A 2.5 2.5 0 0 1 0 2.5 Z" fill="#0284c7" />
                <path d="M 0 0 L 0 2.5 A 2.5 2.5 0 0 1 -2.5 0 Z" fill="#ffffff" />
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
                { cx: 115, cy: 76, r: 9, delay: 0.02 },
                { cx: 130, cy: 72, r: 14, delay: 0.08 },
                { cx: 145, cy: 80, r: 11, delay: 0.12 },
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
