import React, { useEffect, useState, useRef } from "react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";
import { motion, AnimatePresence } from "motion/react";

interface AutomobileSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const AutomobileSideAnimatedEmoji: React.FC<AutomobileSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [showBrakeDust, setShowBrakeDust] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dustTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  const playCarAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. CAR ENGINE START + SMOOTH RUNNING ENGINE HUM
      const starterOsc = ctx.createOscillator();
      const starterGain = ctx.createGain();
      starterOsc.type = "sawtooth";
      starterOsc.frequency.setValueAtTime(35, now);
      starterOsc.frequency.linearRampToValueAtTime(140, now + 0.35);
      starterOsc.frequency.linearRampToValueAtTime(80, now + 1.2);
      starterOsc.frequency.linearRampToValueAtTime(95, now + 4.0);

      starterGain.gain.setValueAtTime(0.001, now);
      starterGain.gain.linearRampToValueAtTime(0.05, now + 0.1);
      starterGain.gain.setValueAtTime(0.05, now + 4.5);
      starterGain.gain.linearRampToValueAtTime(0.0001, now + 5.2);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(280, now);

      starterOsc.connect(filter);
      filter.connect(starterGain);
      starterGain.connect(ctx.destination);

      starterOsc.start(now);
      starterOsc.stop(now + 5.3);

      // 2. CAR HORN ("Beep Beep!") at 0.5s and 1.8s
      const playHorn = (hornStart: number) => {
        const h1 = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const hGain = ctx.createGain();

        h1.type = "sine";
        h2.type = "triangle";
        h1.frequency.setValueAtTime(440, hornStart);
        h2.frequency.setValueAtTime(554, hornStart);

        hGain.gain.setValueAtTime(0.001, hornStart);
        hGain.gain.linearRampToValueAtTime(0.045, hornStart + 0.02);
        hGain.gain.setValueAtTime(0.045, hornStart + 0.18);
        hGain.gain.linearRampToValueAtTime(0.0001, hornStart + 0.22);

        h1.connect(hGain);
        h2.connect(hGain);
        hGain.connect(ctx.destination);

        h1.start(hornStart);
        h2.start(hornStart);
        h1.stop(hornStart + 0.25);
        h2.stop(hornStart + 0.25);
      };

      playHorn(now + 0.4);
      playHorn(now + 0.65);

      // 3. BRAKE SCREECH at 4.3s
      const screechStartTime = now + 4.3;
      const screechDuration = 0.65;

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
      screechFilter.frequency.linearRampToValueAtTime(1400, screechStartTime + screechDuration * 0.8);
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
          starterOsc.stop();
          whiteNoise.stop();
          starterGain.disconnect();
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
    playCarAudio();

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
      title="🚗 Tap to start Audi engine, ignite Matrix LED headlights, drive right to left, and brake with tire dust"
    >
      <ActiveMotionPortal active={isActive} className="relative w-40 h-24 sm:w-48 sm:h-28 flex items-center justify-center overflow-visible">
        <motion.div
          key={`car-run-${tapTrigger}`}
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
            viewBox="0 0 175 100"
            className="w-full h-full filter drop-shadow-[0_8px_22px_rgba(0,0,0,0.45)] overflow-visible"
          >
            {/* Ground shadow */}
            <ellipse cx="88" cy="92" rx="74" ry="6" fill="rgba(0,0,0,0.45)" />

            <defs>
              {/* Audi Tango Red Metallic Pearl Gradient */}
              <linearGradient id="audiRedBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f87171" />
                <stop offset="20%" stopColor="#ef4444" />
                <stop offset="60%" stopColor="#dc2626" />
                <stop offset="85%" stopColor="#b91c1c" />
                <stop offset="100%" stopColor="#7f1d1d" />
              </linearGradient>

              {/* Roof & Tornado Shoulder Specular Highlight */}
              <linearGradient id="audiRoofGlossGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(255,255,255,0)" />
                <stop offset="25%" stopColor="rgba(255,255,255,0.4)" />
                <stop offset="50%" stopColor="rgba(255,255,255,0.9)" />
                <stop offset="75%" stopColor="rgba(255,255,255,0.4)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>

              {/* Audi Dark Tinted Acoustic Privacy Glass */}
              <linearGradient id="audiGlassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#020617" />
                <stop offset="45%" stopColor="#0f172a" />
                <stop offset="85%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>

              {/* Audi Matrix LED Laser Headlight Beam */}
              <linearGradient id="audiLaserBeam" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.98)" />
                <stop offset="20%" stopColor="rgba(224,242,254,0.85)" />
                <stop offset="60%" stopColor="rgba(186,230,253,0.3)" />
                <stop offset="100%" stopColor="rgba(56,189,248,0)" />
              </linearGradient>

              {/* Audi Chrome 4-Rings / Aluminum Trim Gradient */}
              <linearGradient id="audiChromeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="40%" stopColor="#e2e8f0" />
                <stop offset="70%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#64748b" />
              </linearGradient>

              {/* Audi RS Diamond Cut Rotor Rim Gradient */}
              <radialGradient id="audiRotorRimGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor="#cbd5e1" />
                <stop offset="70%" stopColor="#334155" />
                <stop offset="100%" stopColor="#0f172a" />
              </radialGradient>
            </defs>

            {/* Audi Lower Gloss Black Aerodynamic Diffuser & RS Side Skirt */}
            <path d="M 12 78 L 38 78 L 38 82 L 12 82 Z" fill="#0f172a" />
            <path d="M 68 80 L 118 80 L 118 83 L 68 83 Z" fill="#0f172a" />
            <path d="M 148 78 L 168 78 L 168 83 L 148 83 Z" fill="#0f172a" />

            {/* Rear RS Twin Oval Exhaust Tips */}
            <rect x="165" y="78" width="5" height="3" rx="1.5" fill="url(#audiChromeGrad)" stroke="#334155" strokeWidth="0.5" />
            <circle cx="169" cy="79.5" r="1.2" fill="#020617" />

            {/* Main Audi Sportback Car Body Silhouette (Facing Left) */}
            <path
              d="M 12 68 
                 C 11 58, 22 55, 38 53 
                 L 54 36 
                 C 64 24, 82 22, 102 22 
                 L 124 22 
                 C 138 22, 150 32, 160 48 
                 L 168 53 
                 C 171 56, 172 62, 171 72 
                 L 170 82 
                 L 148 82 
                 C 148 68, 122 68, 122 82 
                 L 64 82 
                 C 64 68, 38 68, 38 82 
                 L 12 82 Z"
              fill="url(#audiRedBodyGrad)"
              stroke="#7f1d1d"
              strokeWidth="1.2"
            />

            {/* Audi Muscular Quattro Blister Flared Wheel Arches */}
            {/* Front Quattro Flare */}
            <path
              d="M 34 82 C 34 66, 68 66, 68 82"
              fill="none"
              stroke="#ef4444"
              strokeWidth="2.5"
              opacity="0.8"
            />
            {/* Rear Quattro Flare */}
            <path
              d="M 118 82 C 118 66, 152 66, 152 82"
              fill="none"
              stroke="#ef4444"
              strokeWidth="2.5"
              opacity="0.8"
            />

            {/* Audi Aerodynamic Integrated Ducktail Rear Lip Spoiler */}
            <path
              d="M 158 48 L 169 52 C 170 53, 170 55, 167 56 L 158 56 Z"
              fill="#0f172a"
              stroke="#7f1d1d"
              strokeWidth="0.8"
            />

            {/* Audi Razor-Sharp "Tornado" Shoulder Line */}
            <path
              d="M 14 62 L 40 55 L 168 54"
              fill="none"
              stroke="url(#audiRoofGlossGrad)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />

            {/* Glossy Specular Reflection along Coupé Roofline & Low Hood */}
            <path
              d="M 40 53 L 54 36 C 64 24, 82 23, 102 23 L 124 23 C 137 23, 148 33, 158 48"
              fill="none"
              stroke="url(#audiRoofGlossGrad)"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.85"
            />

            {/* Low Hood Center Power Dome Creases */}
            <path d="M 16 66 C 24 58, 32 55, 42 54" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M 14 70 L 36 62" fill="none" stroke="#7f1d1d" strokeWidth="0.8" />

            {/* Audi Frameless Glasshouse with Satin Aluminum Shadowline Trim */}
            {/* Trim Surround */}
            <path
              d="M 42 52 L 55 35 C 64 25, 80 24, 100 24 L 124 24 C 136 24, 146 33, 154 48 L 155 52 L 42 52 Z"
              fill="#1e293b"
              stroke="url(#audiChromeGrad)"
              strokeWidth="1.2"
            />

            {/* Front Windshield & Front Side Glass */}
            <path
              d="M 44 51 L 56 36 C 63 27, 72 26, 88 26 L 88 51 Z"
              fill="url(#audiGlassGrad)"
            />
            {/* Rear Sportback Passenger Glass & Quarter Window */}
            <path
              d="M 94 26 L 122 26 C 132 26, 142 34, 150 48 L 152 51 L 94 51 Z"
              fill="url(#audiGlassGrad)"
            />

            {/* Gloss Black B-Pillar & Quarter Window Divider */}
            <rect x="88" y="25" width="6" height="26" fill="#020617" />
            <line x1="130" y1="26" x2="136" y2="51" stroke="#020617" strokeWidth="1.5" />

            {/* Interior Audi Virtual Cockpit & RS Sport Seat Silhouette */}
            <circle cx="80" cy="38" r="4" fill="#020617" opacity="0.85" />
            <path d="M 50 47 L 55 40" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />

            {/* Glass Glare Dynamic Reflection Lines */}
            <path d="M 68 28 L 50 49" stroke="rgba(255,255,255,0.4)" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M 116 28 L 98 49" stroke="rgba(255,255,255,0.4)" strokeWidth="1.8" strokeLinecap="round" />

            {/* Audi S/RS Satin Aluminum Side Mirror with Integrated Dynamic LED Indicator */}
            <path
              d="M 47 49 C 44 47, 44 45, 50 45 L 54 47 C 55 49, 53 51, 49 51 Z"
              fill="url(#audiChromeGrad)"
              stroke="#475569"
              strokeWidth="0.8"
            />
            <line x1="46" y1="48" x2="52" y2="48" stroke={isActive ? "#f59e0b" : "#ffffff"} strokeWidth="1" strokeLinecap="round" />

            {/* Sleek Flush Door Handles */}
            <rect x="74" y="56" width="9" height="2.2" rx="1.1" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="0.6" />
            <rect x="110" y="56" width="9" height="2.2" rx="1.1" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="0.6" />

            {/* AUDI 4-RINGS LOGO BADGE (Interlocking Chrome Rings on C-Pillar) */}
            <g id="audi-four-rings-badge" transform="translate(132, 42)">
              {[0, 2.6, 5.2, 7.8].map((offset, i) => (
                <circle
                  key={`audi-ring-${i}`}
                  cx={offset}
                  cy="0"
                  r="2.2"
                  fill="none"
                  stroke="url(#audiChromeGrad)"
                  strokeWidth="0.7"
                />
              ))}
            </g>

            {/* Audi Front Fender "RS / quattro" Badge */}
            <rect x="36" y="59" width="6" height="2.2" rx="0.5" fill="#020617" />
            <rect x="36" y="59" width="2" height="2.2" rx="0.5" fill="#ef4444" />
            <text x="39" y="60.8" fontSize="1.6" fontWeight="bold" fill="#ffffff" fontFamily="sans-serif">RS</text>

            {/* Audi Singleframe Front Grille Bevel (Facing Left) */}
            <path d="M 12 64 L 18 56 L 24 56 L 22 74 L 12 74 Z" fill="#020617" stroke="#334155" strokeWidth="0.8" />
            <line x1="14" y1="62" x2="20" y2="62" stroke="#475569" strokeWidth="0.8" />
            <line x1="15" y1="68" x2="21" y2="68" stroke="#475569" strokeWidth="0.8" />

            {/* AUDI MATRIX LED HEADLIGHT ASSEMBLY (Razor Sharp Geometric Signature) */}
            <path
              d="M 12 63 L 26 56 L 26 66 L 16 66 Z"
              fill={isActive ? "#ffffff" : "#cbd5e1"}
              stroke="#020617"
              strokeWidth="0.8"
            />
            {/* Audi Geometric Segmented Matrix DRL Eyebrow */}
            <line x1="14" y1="58" x2="25" y2="57" stroke={isActive ? "#38bdf8" : "#94a3b8"} strokeWidth="1.2" strokeDasharray="2,1" />
            {/* Amber Turn Indicator Accent */}
            <rect x="23" y="58" width="2.5" height="6" rx="0.5" fill="#f59e0b" />

            {/* AUDI OLED DYNAMIC CONNECTED TAILLIGHT CLUSTER */}
            <path
              d="M 160 54 L 170 54 C 171 58, 171 63, 168 66 L 158 66 Z"
              fill={isActive ? "#ef4444" : "#991b1b"}
              stroke="#7f1d1d"
              strokeWidth="0.8"
            />
            {/* Segmented OLED Light Elements */}
            <line x1="160" y1="57" x2="169" y2="57" stroke="#fecaca" strokeWidth="1" strokeDasharray="1.5,1" />
            {isActive && (
              <circle cx="166" cy="60" r="5" fill="#ef4444" opacity="0.65" filter="blur(2px)" />
            )}

            {/* AUDI MATRIX LASER BEAM FLARE (Illuminates to the left when running) */}
            {isActive && (
              <g>
                <polygon points="12,58 -80,24 -80,96 12,70" fill="url(#audiLaserBeam)" opacity="0.85" />
                <circle cx="14" cy="62" r="7" fill="#ffffff" opacity="0.95" filter="blur(2px)" />
                <circle cx="14" cy="62" r="15" fill="#38bdf8" opacity="0.45" filter="blur(4px)" />
              </g>
            )}

            {/* FRONT AUDI RS 5-ARM ROTOR WHEEL (x: 51, y: 82, r: 16) */}
            <g transform="translate(51, 82)">
              {/* Wheel Well Arch Shadow */}
              <circle cx="0" cy="0" r="18" fill="#020617" />
              {/* Performance Low-Profile Tire */}
              <circle cx="0" cy="0" r="15" fill="#0f172a" stroke="#020617" strokeWidth="1.5" />
              {/* Cross-Drilled Carbon Ceramic Brake Rotor */}
              <circle cx="0" cy="0" r="11" fill="#475569" stroke="#64748b" strokeWidth="0.5" strokeDasharray="1,1" />
              {/* Audi Sport Gloss-Red Brake Caliper */}
              <path d="M -4 -9 A 9 9 0 0 1 8 -4 L 6 -2 A 7 7 0 0 0 -2 -6 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="0.5" />
              {/* Rotating Audi RS 5-Arm Rotor Diamond Cut Rim */}
              <motion.g
                animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="9.5" fill="#1e293b" stroke="#475569" strokeWidth="0.8" />
                {/* 5-Arm Rotor Rotor Blades */}
                {[0, 72, 144, 216, 288].map((angle) => (
                  <g key={`front-blade-${angle}`} transform={`rotate(${angle})`}>
                    <polygon points="-1.5,0 1.5,0 3,-8.5 -2.5,-8.5" fill="url(#audiRotorRimGrad)" stroke="#64748b" strokeWidth="0.4" />
                    <line x1="0" y1="0" x2="0" y2="-8.5" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
                  </g>
                ))}
                {/* Audi 4-Rings Wheel Center Hub Cap */}
                <circle cx="0" cy="0" r="3" fill="#020617" stroke="url(#audiChromeGrad)" strokeWidth="0.6" />
                <circle cx="-1" cy="0" r="0.8" fill="none" stroke="#ffffff" strokeWidth="0.3" />
                <circle cx="0" cy="0" r="0.8" fill="none" stroke="#ffffff" strokeWidth="0.3" />
                <circle cx="1" cy="0" r="0.8" fill="none" stroke="#ffffff" strokeWidth="0.3" />
              </motion.g>
            </g>

            {/* REAR AUDI RS 5-ARM ROTOR WHEEL (x: 135, y: 82, r: 16) */}
            <g transform="translate(135, 82)">
              {/* Wheel Well Arch Shadow */}
              <circle cx="0" cy="0" r="18" fill="#020617" />
              {/* Performance Low-Profile Tire */}
              <circle cx="0" cy="0" r="15" fill="#0f172a" stroke="#020617" strokeWidth="1.5" />
              {/* Cross-Drilled Carbon Ceramic Brake Rotor */}
              <circle cx="0" cy="0" r="11" fill="#475569" stroke="#64748b" strokeWidth="0.5" strokeDasharray="1,1" />
              {/* Audi Sport Red Brake Caliper */}
              <path d="M -4 -9 A 9 9 0 0 1 8 -4 L 6 -2 A 7 7 0 0 0 -2 -6 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="0.5" />
              {/* Rotating Audi RS 5-Arm Rotor Diamond Cut Rim */}
              <motion.g
                animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="9.5" fill="#1e293b" stroke="#475569" strokeWidth="0.8" />
                {[0, 72, 144, 216, 288].map((angle) => (
                  <g key={`rear-blade-${angle}`} transform={`rotate(${angle})`}>
                    <polygon points="-1.5,0 1.5,0 3,-8.5 -2.5,-8.5" fill="url(#audiRotorRimGrad)" stroke="#64748b" strokeWidth="0.4" />
                    <line x1="0" y1="0" x2="0" y2="-8.5" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
                  </g>
                ))}
                {/* Audi 4-Rings Wheel Center Hub Cap */}
                <circle cx="0" cy="0" r="3" fill="#020617" stroke="url(#audiChromeGrad)" strokeWidth="0.6" />
                <circle cx="-1" cy="0" r="0.8" fill="none" stroke="#ffffff" strokeWidth="0.3" />
                <circle cx="0" cy="0" r="0.8" fill="none" stroke="#ffffff" strokeWidth="0.3" />
                <circle cx="1" cy="0" r="0.8" fill="none" stroke="#ffffff" strokeWidth="0.3" />
              </motion.g>
            </g>
          </svg>
        </motion.div>

        {/* Dynamic Brake Dust / Skid Smoke when stopping */}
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
