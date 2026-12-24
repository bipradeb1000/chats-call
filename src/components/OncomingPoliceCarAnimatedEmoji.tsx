import React, { useEffect, useState, useRef } from "react";
import { motion } from "motion/react";

interface OncomingPoliceCarAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const OncomingPoliceCarAnimatedEmoji: React.FC<OncomingPoliceCarAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Synthesize realistic police interceptor "Pull Over / Trying To Stop Me" siren + air horn + pursuit engine sound
  const playStopMeSirenAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;

      // 1. URGENT POLICE AIR HORN "PULL OVER" WARNING BLASTS (0.0s - 0.75s)
      // Police electronic air horn honk (dual dissonant square waves at 295Hz & 435Hz)
      const playHornBlast = (startTime: number, duration: number) => {
        const horn1 = ctx.createOscillator();
        const horn2 = ctx.createOscillator();
        const hornGain = ctx.createGain();

        horn1.type = "sawtooth";
        horn2.type = "square";
        horn1.frequency.setValueAtTime(295, startTime);
        horn2.frequency.setValueAtTime(435, startTime);

        hornGain.gain.setValueAtTime(0.001, startTime);
        hornGain.gain.linearRampToValueAtTime(0.07, startTime + 0.03);
        hornGain.gain.setValueAtTime(0.07, startTime + duration - 0.04);
        hornGain.gain.linearRampToValueAtTime(0.0001, startTime + duration);

        horn1.connect(hornGain);
        horn2.connect(hornGain);
        hornGain.connect(ctx.destination);

        horn1.start(startTime);
        horn2.start(startTime);
        horn1.stop(startTime + duration + 0.05);
        horn2.stop(startTime + duration + 0.05);
      };

      // Two rapid, authoritative warning honks
      playHornBlast(now + 0.05, 0.28);
      playHornBlast(now + 0.38, 0.32);

      // 2. FAST PIERCING "YELP / PHASER" PURSUIT SIREN ("Trying to stop me" wail)
      const sirenOsc = ctx.createOscillator();
      const sirenGain = ctx.createGain();
      sirenOsc.type = "sawtooth";

      const yelpStartTime = now + 0.75;
      const yelpCount = 10;
      const yelpPeriod = 0.35;

      for (let i = 0; i < yelpCount; i++) {
        const yStart = yelpStartTime + i * yelpPeriod;
        sirenOsc.frequency.setValueAtTime(680, yStart);
        sirenOsc.frequency.linearRampToValueAtTime(1580, yStart + yelpPeriod * 0.55);
        sirenOsc.frequency.linearRampToValueAtTime(680, yStart + yelpPeriod * 0.98);
      }

      sirenGain.gain.setValueAtTime(0.001, now);
      sirenGain.gain.setValueAtTime(0.001, yelpStartTime);
      sirenGain.gain.linearRampToValueAtTime(0.06, yelpStartTime + 0.05);
      sirenGain.gain.setValueAtTime(0.06, yelpStartTime + 3.4);
      sirenGain.gain.linearRampToValueAtTime(0.0001, yelpStartTime + 3.8);

      sirenOsc.connect(sirenGain);
      sirenGain.connect(ctx.destination);

      sirenOsc.start(yelpStartTime);
      sirenOsc.stop(yelpStartTime + 3.9);

      // 3. LOW V8 ENGINE ACCELERATION & IDLE RUMBLE (0.0s - 4.4s)
      const engineOsc = ctx.createOscillator();
      const engineGain = ctx.createGain();
      const engineFilter = ctx.createBiquadFilter();

      engineOsc.type = "sawtooth";
      engineFilter.type = "lowpass";
      engineFilter.frequency.setValueAtTime(160, now);
      engineFilter.frequency.linearRampToValueAtTime(380, now + 0.6);
      engineFilter.frequency.linearRampToValueAtTime(220, now + 2.5);

      engineOsc.frequency.setValueAtTime(52, now);
      engineOsc.frequency.linearRampToValueAtTime(125, now + 0.6);
      engineOsc.frequency.linearRampToValueAtTime(68, now + 2.5);

      engineGain.gain.setValueAtTime(0.001, now);
      engineGain.gain.linearRampToValueAtTime(0.045, now + 0.15);
      engineGain.gain.setValueAtTime(0.045, now + 3.9);
      engineGain.gain.linearRampToValueAtTime(0.0001, now + 4.3);

      engineOsc.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(ctx.destination);

      engineOsc.start(now);
      engineOsc.stop(now + 4.4);

      activeAudioCleanupRef.current = () => {
        try {
          sirenOsc.stop();
          engineOsc.stop();
          sirenGain.disconnect();
          engineGain.disconnect();
          ctx.close().catch(() => {});
        } catch {
          // ignore
        }
      };
    } catch {
      // AudioContext unavailable or restricted
    }
  };

  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    setIsActive(true);
    playStopMeSirenAudio();

    // Active pursuit pull-over duration (4.4 seconds)
    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
    }, 4400);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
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
      className={`relative inline-flex items-center justify-center cursor-pointer select-none group my-1.5 ${className}`}
      title="🚔 Tap to trigger police cruiser stop sirens, red-blue emergency strobes & headlights"
    >
      <div className="relative w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center overflow-visible">
        
        {/* Ambient Red & Blue Flashing Emergency Halo around Cruiser */}
        {isActive && (
          <motion.div
            key={`ambient-halo-${tapTrigger}`}
            animate={{
              opacity: [0.3, 0.95, 0.25, 0.95, 0.3],
              scale: [0.95, 1.25, 0.95, 1.25, 0.95],
            }}
            transition={{ duration: 0.38, repeat: 11, ease: "linear" }}
            className="absolute -top-4 inset-x-0 h-40 rounded-full bg-gradient-to-r from-red-600/40 via-transparent to-blue-600/40 filter blur-2xl pointer-events-none"
          />
        )}

        {/* Dynamic Forward Oncoming Rush & Suspension Dip ("Trying to stop me" Interceptor Motion) */}
        <motion.div
          key={`cop-body-motion-${tapTrigger}`}
          animate={
            isActive
              ? {
                  scale: [0.86, 1.18, 1.05, 1.15, 1.07, 1.14, 1.02, 1],
                  y: [6, -4, 2, -2, 1, -1, 0],
                  rotate: [0, -1, 1, -0.5, 0.5, 0],
                }
              : { scale: 1, y: 0, rotate: 0 }
          }
          transition={{ duration: 4.4, ease: "easeOut" }}
          className="relative w-full h-full flex items-center justify-center will-change-transform"
        >
          <svg
            viewBox="0 0 160 160"
            className="w-full h-full filter drop-shadow-[0_10px_25px_rgba(0,0,0,0.55)] overflow-visible"
          >
            <defs>
              {/* Premium Glossy Black Cruiser Body Paint */}
              <linearGradient id="copBodyBlackGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#090d16" />
                <stop offset="25%" stopColor="#1e293b" />
                <stop offset="50%" stopColor="#0f172a" />
                <stop offset="75%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#090d16" />
              </linearGradient>

              {/* High-Gloss White Hood Center Section */}
              <linearGradient id="copHoodWhiteGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#cbd5e1" />
                <stop offset="25%" stopColor="#ffffff" />
                <stop offset="85%" stopColor="#f1f5f9" />
                <stop offset="100%" stopColor="#94a3b8" />
              </linearGradient>

              {/* Tinted Front Windshield Glass */}
              <linearGradient id="copWindshieldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#020617" />
                <stop offset="45%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>

              {/* Natural Crisp Warm-White Xenon Headlight Beam Radial Glow */}
              <radialGradient id="xenonHeadlightGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor="#fffbeb" />
                <stop offset="70%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="rgba(254,240,138,0)" />
              </radialGradient>

              {/* Natural High-Intensity Red Emergency Strobe Flare */}
              <radialGradient id="copNaturalRedStrobe" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="25%" stopColor="#ff4d4d" />
                <stop offset="65%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="rgba(239,68,68,0)" />
              </radialGradient>

              {/* Natural High-Intensity Blue Emergency Strobe Flare */}
              <radialGradient id="copNaturalBlueStrobe" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="25%" stopColor="#60a5fa" />
                <stop offset="65%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="rgba(37,99,235,0)" />
              </radialGradient>

              {/* Headlight Forward Optical Cone Casting Towards User */}
              <linearGradient id="headlightForwardCone" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
                <stop offset="30%" stopColor="rgba(254,240,138,0.75)" />
                <stop offset="80%" stopColor="rgba(253,224,71,0.25)" />
                <stop offset="100%" stopColor="rgba(234,179,8,0)" />
              </linearGradient>
            </defs>

            {/* 1. Ground Contact Shadow & Road Surface */}
            <ellipse cx="80" cy="142" rx="66" ry="10" fill="rgba(0,0,0,0.6)" filter="blur(4px)" />

            {/* 2. Wide Grip Front Tires (Left & Right) */}
            {/* Left Tire */}
            <path d="M 20 114 L 32 114 L 32 138 C 32 143 20 143 20 138 Z" fill="#090d16" stroke="#020617" strokeWidth="1.5" />
            <line x1="24" y1="120" x2="24" y2="136" stroke="#1e293b" strokeWidth="1.5" />
            {/* Right Tire */}
            <path d="M 128 114 L 140 114 L 140 138 C 140 143 128 143 128 138 Z" fill="#090d16" stroke="#020617" strokeWidth="1.5" />
            <line x1="136" y1="120" x2="136" y2="136" stroke="#1e293b" strokeWidth="1.5" />

            {/* 3. Roof Cabin & Pillars */}
            <path
              d="M 38 52 C 44 38 60 36 80 36 C 100 36 116 38 122 52 L 132 80 C 132 80 102 84 80 84 C 58 84 28 80 28 80 Z"
              fill="#0f172a"
              stroke="#020617"
              strokeWidth="1.5"
            />

            {/* 4. Tinted Front Windshield Glass */}
            <path
              d="M 44 54 C 52 42 64 41 80 41 C 96 41 108 42 116 54 L 126 78 C 106 81 80 81 80 81 C 80 81 54 81 34 78 Z"
              fill="url(#copWindshieldGrad)"
              stroke="#1e293b"
              strokeWidth="1.2"
            />
            {/* Specular Diagonal Windshield Glare */}
            <polygon points="50,54 62,54 44,77 36,77" fill="rgba(255,255,255,0.22)" />
            <polygon points="72,48 86,48 76,79 66,79" fill="rgba(255,255,255,0.18)" />
            
            {/* Rearview Mirror */}
            <rect x="76" y="44" width="8" height="4" rx="1.5" fill="#334155" stroke="#0f172a" strokeWidth="0.6" />

            {/* 5. Aerodynamic Side Mirrors with Integrated Flasher */}
            {/* Left Mirror */}
            <path d="M 24 74 L 14 70 C 12 70 11 74 13 77 L 22 80 Z" fill="#0f172a" stroke="#1e293b" strokeWidth="1" />
            <rect x="15" y="72" width="6" height="2.5" rx="1" fill="#38bdf8" />
            {/* Right Mirror */}
            <path d="M 136 74 L 146 70 C 148 70 149 74 147 77 L 138 80 Z" fill="#0f172a" stroke="#1e293b" strokeWidth="1" />
            <rect x="139" y="72" width="6" height="2.5" rx="1" fill="#f87171" />

            {/* 6. Front Hood & Body Sculpting */}
            <path
              d="M 22 86 C 22 82 48 79 80 79 C 112 79 138 82 138 86 L 145 106 C 145 114 138 120 132 120 L 28 120 C 22 120 15 114 15 106 Z"
              fill="url(#copBodyBlackGrad)"
              stroke="#0f172a"
              strokeWidth="2"
            />

            {/* Contrast High-Gloss White Center Hood Insert */}
            <path
              d="M 44 82 L 116 82 L 112 104 L 48 104 Z"
              fill="url(#copHoodWhiteGrad)"
              stroke="#94a3b8"
              strokeWidth="0.8"
            />
            {/* Police Star Badge Emblem on Hood */}
            <circle cx="80" cy="93" r="5.5" fill="#f59e0b" stroke="#d97706" strokeWidth="0.8" />
            <polygon points="80,89 81.5,92 84.5,92.5 82,94.5 82.5,97.5 80,96 77.5,97.5 78,94.5 75.5,92.5 78.5,92" fill="#ffffff" />

            {/* Hood Crease Accent Lines */}
            <line x1="48" y1="84" x2="52" y2="104" stroke="#475569" strokeWidth="1.2" />
            <line x1="112" y1="84" x2="108" y2="104" stroke="#475569" strokeWidth="1.2" />

            {/* 7. Front Grille & Heavy-Duty Push Bumper (Bull Bar) */}
            {/* Dark Honeycomb Grille */}
            <rect x="52" y="106" width="56" height="20" rx="3" fill="#090d16" stroke="#334155" strokeWidth="1.5" />
            <line x1="52" y1="112" x2="108" y2="112" stroke="#1e293b" strokeWidth="1" strokeDasharray="3,2" />
            <line x1="52" y1="118" x2="108" y2="118" stroke="#1e293b" strokeWidth="1" strokeDasharray="3,2" />
            <line x1="52" y1="124" x2="108" y2="124" stroke="#1e293b" strokeWidth="1" strokeDasharray="3,2" />

            {/* Metallic Police Center Shield */}
            <circle cx="80" cy="116" r="4.5" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
            <polygon points="80,113 81,115.5 83.5,116 81.5,117.5 82,120 80,118.5 78,120 78.5,117.5 76.5,116 79,115.5" fill="#0f172a" />

            {/* Front License Plate */}
            <rect x="70" y="126" width="20" height="7" rx="1" fill="#f8fafc" stroke="#1e293b" strokeWidth="1" />
            <text x="80" y="131" fontSize="4.5" fontWeight="bold" textAnchor="middle" fill="#0f172a" fontFamily="monospace">POLICE</text>

            {/* Heavy-Duty Steel Push Bumper (Bull Bar Bars) */}
            <rect x="46" y="102" width="6" height="26" rx="2" fill="#0f172a" stroke="#334155" strokeWidth="1" />
            <rect x="108" y="102" width="6" height="26" rx="2" fill="#0f172a" stroke="#334155" strokeWidth="1" />
            <line x1="48" y1="107" x2="112" y2="107" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
            <line x1="48" y1="123" x2="112" y2="123" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />

            {/* ========================================================================= */}
            {/* 8. DUAL FRONT HEADLIGHTS (NATURAL COLOR WARM/XENON WIG-WAG BLINKING)     */}
            {/* ========================================================================= */}

            {/* --- LEFT HEADLIGHT HOUSING (cx: 32, cy: 108) --- */}
            <g id="left-headlight-assembly">
              <path d="M 22 102 L 44 102 L 42 116 L 24 116 Z" fill="#0f172a" stroke="#475569" strokeWidth="1" />
              {/* Dual Projector Lenses */}
              <circle cx="29" cy="109" r="4.5" fill="#334155" />
              <circle cx="37" cy="109" r="3.5" fill="#334155" />

              {/* Natural Xenon Headlight Blinking (Alternating Wig-Wag & Strobe) */}
              {isActive ? (
                <motion.g
                  key={`left-hl-${tapTrigger}`}
                  animate={{
                    opacity: [1, 0.2, 1, 0.2, 1, 0.15, 0.2, 1, 0.15, 1],
                    scale: [1.3, 0.85, 1.35, 0.85, 1.4, 0.7, 0.8, 1.35, 0.7, 1.25],
                  }}
                  transition={{ duration: 0.55, repeat: Infinity, ease: "linear" }}
                  style={{ transformOrigin: "33px 109px" }}
                >
                  {/* Forward Optical Light Cone towards user */}
                  <polygon
                    points="33,109 -20,165 60,165"
                    fill="url(#headlightForwardCone)"
                    opacity="0.85"
                  />
                  {/* Intense Xenon Projector Flares */}
                  <circle cx="29" cy="109" r="12" fill="url(#xenonHeadlightGlow)" />
                  <circle cx="29" cy="109" r="4.5" fill="#ffffff" filter="drop-shadow(0 0 6px #ffffff)" />
                  <circle cx="37" cy="109" r="10" fill="url(#xenonHeadlightGlow)" />
                  <circle cx="37" cy="109" r="3.5" fill="#ffffff" filter="drop-shadow(0 0 5px #ffffff)" />
                  {/* Anamorphic Horizontal Streak */}
                  <line x1="8" y1="109" x2="56" y2="109" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                </motion.g>
              ) : (
                <>
                  <circle cx="29" cy="109" r="3" fill="#f8fafc" />
                  <circle cx="37" cy="109" r="2.2" fill="#f8fafc" />
                </>
              )}
            </g>

            {/* --- RIGHT HEADLIGHT HOUSING (cx: 128, cy: 108) --- */}
            <g id="right-headlight-assembly">
              <path d="M 116 102 L 138 102 L 136 116 L 118 116 Z" fill="#0f172a" stroke="#475569" strokeWidth="1" />
              {/* Dual Projector Lenses */}
              <circle cx="123" cy="109" r="3.5" fill="#334155" />
              <circle cx="131" cy="109" r="4.5" fill="#334155" />

              {/* Natural Xenon Headlight Blinking (Alternating Wig-Wag & Strobe) */}
              {isActive ? (
                <motion.g
                  key={`right-hl-${tapTrigger}`}
                  animate={{
                    opacity: [0.2, 1, 0.15, 1, 0.2, 1, 0.15, 0.2, 1, 0.2],
                    scale: [0.85, 1.3, 0.7, 1.35, 0.85, 1.4, 0.7, 0.8, 1.35, 0.8],
                  }}
                  transition={{ duration: 0.55, repeat: Infinity, ease: "linear" }}
                  style={{ transformOrigin: "127px 109px" }}
                >
                  {/* Forward Optical Light Cone towards user */}
                  <polygon
                    points="127,109 100,165 180,165"
                    fill="url(#headlightForwardCone)"
                    opacity="0.85"
                  />
                  {/* Intense Xenon Projector Flares */}
                  <circle cx="123" cy="109" r="10" fill="url(#xenonHeadlightGlow)" />
                  <circle cx="123" cy="109" r="3.5" fill="#ffffff" filter="drop-shadow(0 0 5px #ffffff)" />
                  <circle cx="131" cy="109" r="12" fill="url(#xenonHeadlightGlow)" />
                  <circle cx="131" cy="109" r="4.5" fill="#ffffff" filter="drop-shadow(0 0 6px #ffffff)" />
                  {/* Anamorphic Horizontal Streak */}
                  <line x1="104" y1="109" x2="152" y2="109" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                </motion.g>
              ) : (
                <>
                  <circle cx="123" cy="109" r="2.2" fill="#f8fafc" />
                  <circle cx="131" cy="109" r="3" fill="#f8fafc" />
                </>
              )}
            </g>

            {/* ========================================================================= */}
            {/* 9. ROOF EMERGENCY LIGHTBAR (NATURAL RED & BLUE STROBE BLINKING)           */}
            {/* ========================================================================= */}
            <g id="roof-emergency-lightbar">
              {/* Lightbar Mounting Feet */}
              <rect x="52" y="32" width="6" height="5" fill="#1e293b" />
              <rect x="102" y="32" width="6" height="5" fill="#1e293b" />

              {/* Lightbar Frame & Clear Aero Dome */}
              <rect x="46" y="24" width="68" height="9" rx="3.5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
              {/* Left Red LED Strobe Module */}
              <rect x="48" y="25.5" width="28" height="6" rx="2" fill="#dc2626" />
              {/* Center Amber/White Flasher */}
              <rect x="77.5" y="25.5" width="5" height="6" rx="1.5" fill="#f59e0b" />
              {/* Right Blue LED Strobe Module */}
              <rect x="84" y="25.5" width="28" height="6" rx="2" fill="#2563eb" />

              {/* --- NATURAL RED STROBE FLARE (LEFT) --- */}
              {isActive && (
                <motion.g
                  key={`roof-red-strobe-${tapTrigger}`}
                  animate={{
                    opacity: [1, 0, 1, 0, 1, 0, 0.05, 0.05, 0.1, 0],
                    scale: [1.6, 0.8, 1.7, 0.85, 1.8, 0.7, 0.8, 0.8, 0.9, 0.7],
                  }}
                  transition={{ duration: 0.44, repeat: Infinity, ease: "linear" }}
                  style={{ transformOrigin: "62px 28px" }}
                >
                  <circle cx="62" cy="28" r="22" fill="url(#copNaturalRedStrobe)" />
                  <circle cx="62" cy="28" r="5" fill="#ffffff" />
                  {/* Broad horizontal light burst streak */}
                  <line x1="24" y1="28" x2="100" y2="28" stroke="#ff4d4d" strokeWidth="4" strokeLinecap="round" />
                  <line x1="42" y1="28" x2="82" y2="28" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
                  {/* Vertical Star Flare */}
                  <line x1="62" y1="12" x2="62" y2="44" stroke="#ff4d4d" strokeWidth="3" strokeLinecap="round" />
                </motion.g>
              )}

              {/* --- NATURAL BLUE STROBE FLARE (RIGHT) --- */}
              {isActive && (
                <motion.g
                  key={`roof-blue-strobe-${tapTrigger}`}
                  animate={{
                    opacity: [0.05, 0.05, 0.1, 0, 1, 0, 1, 0, 1, 0],
                    scale: [0.8, 0.8, 0.9, 0.7, 1.6, 0.8, 1.7, 0.85, 1.8, 0.7],
                  }}
                  transition={{ duration: 0.44, repeat: Infinity, ease: "linear" }}
                  style={{ transformOrigin: "98px 28px" }}
                >
                  <circle cx="98" cy="28" r="22" fill="url(#copNaturalBlueStrobe)" />
                  <circle cx="98" cy="28" r="5" fill="#ffffff" />
                  {/* Broad horizontal light burst streak */}
                  <line x1="60" y1="28" x2="136" y2="28" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" />
                  <line x1="78" y1="28" x2="118" y2="28" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
                  {/* Vertical Star Flare */}
                  <line x1="98" y1="12" x2="98" y2="44" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
                </motion.g>
              )}

              {/* Top Dome Specular Highlight */}
              <line x1="50" y1="26" x2="110" y2="26" stroke="rgba(255,255,255,0.6)" strokeWidth="1" strokeLinecap="round" />
            </g>

            {/* 10. Bullbar Strobe LED Flashers */}
            <rect x="47" y="108" width="4" height="4" rx="1" fill="#ef4444" />
            <rect x="109" y="108" width="4" height="4" rx="1" fill="#3b82f6" />
          </svg>
        </motion.div>
      </div>
    </motion.div>
  );
};
