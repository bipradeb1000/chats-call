import React, { useEffect, useState, useRef } from "react";
import { motion } from "motion/react";

interface OncomingTaxiAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const OncomingTaxiAnimatedEmoji: React.FC<OncomingTaxiAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [lightsOn, setLightsOn] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lightTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const soundTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Play realistic vibrant city taxi cab horn (1 time in the middle of motion)
  const playTaxiHornAudio = () => {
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

      // Classic vibrant NYC Taxi Cab double-tap horn honk (440Hz & 550Hz)
      const playSingleBeep = (startTime: number, duration: number) => {
        const horn1 = ctx.createOscillator();
        const horn2 = ctx.createOscillator();
        const hornGain = ctx.createGain();

        horn1.type = "sawtooth";
        horn2.type = "sawtooth";
        horn1.frequency.setValueAtTime(440, startTime);
        horn2.frequency.setValueAtTime(550, startTime);

        hornGain.gain.setValueAtTime(0.001, startTime);
        hornGain.gain.linearRampToValueAtTime(0.075, startTime + 0.02);
        hornGain.gain.setValueAtTime(0.075, startTime + duration - 0.03);
        hornGain.gain.linearRampToValueAtTime(0.0001, startTime + duration);

        horn1.connect(hornGain);
        horn2.connect(hornGain);
        hornGain.connect(ctx.destination);

        horn1.start(startTime);
        horn2.start(startTime);
        horn1.stop(startTime + duration + 0.05);
        horn2.stop(startTime + duration + 0.05);
      };

      // Crisp energetic taxi honk (1 time sound in middle motion)
      playSingleBeep(now, 0.32);

      activeAudioCleanupRef.current = () => {
        try {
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
    if (lightTimeoutRef.current) clearTimeout(lightTimeoutRef.current);
    if (soundTimeoutRef.current) clearTimeout(soundTimeoutRef.current);

    setIsActive(true);
    // Turn on headlights & roof taxi sign immediately with natural glow
    setLightsOn(true);

    // 1 time sound in middle motion (at 0.65s into the 2.4s motion)
    soundTimeoutRef.current = setTimeout(() => {
      playTaxiHornAudio();
    }, 650);

    // Settle after arrival motion
    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
      setLightsOn(false);
    }, 2400);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (lightTimeoutRef.current) clearTimeout(lightTimeoutRef.current);
      if (soundTimeoutRef.current) clearTimeout(soundTimeoutRef.current);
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
      title="🚖 Tap to turn on headlights & TAXI roof light in natural color with cab horn sound"
    >
      <div className="relative w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center overflow-visible">
        {/* Ambient Warm Headlight & Taxi Yellow Glow on Ground */}
        {lightsOn && (
          <motion.div
            key={`taxi-ambient-glow-${tapTrigger}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
              opacity: [0, 0.9, 0.95, 0.9, 0],
              scale: [0.8, 1.25, 1.3, 1.25, 0.9],
            }}
            transition={{ duration: 2.4, times: [0, 0.15, 0.5, 0.85, 1], ease: "easeInOut" }}
            className="absolute bottom-0 inset-x-0 h-28 rounded-full bg-gradient-to-t from-amber-300/30 via-yellow-200/20 to-transparent filter blur-xl pointer-events-none"
          />
        )}

        {/* Taxi Cab Approach Motion & Suspension Surge */}
        <motion.div
          key={`taxi-motion-${tapTrigger}`}
          animate={
            isActive
              ? {
                  scale: [0.86, 1.15, 1.03, 1.07, 1],
                  y: [8, -5, 2, -1, 0],
                }
              : { scale: 1, y: 0 }
          }
          transition={{ duration: 2.4, ease: "easeOut" }}
          className="relative w-full h-full flex items-center justify-center will-change-transform"
        >
          <svg
            viewBox="0 0 160 160"
            className="w-full h-full filter drop-shadow-[0_10px_22px_rgba(0,0,0,0.45)] overflow-visible"
          >
            <defs>
              {/* Premium Glossy NYC Yellow Taxi Cab Paint */}
              <linearGradient id="taxiBodyYellowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#d97706" />
                <stop offset="25%" stopColor="#f59e0b" />
                <stop offset="50%" stopColor="#fbbf24" />
                <stop offset="75%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>

              {/* Tinted Front Windshield */}
              <linearGradient id="taxiWindshieldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#020617" />
                <stop offset="50%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>

              {/* Natural Warm Xenon Headlight Beam Flare */}
              <radialGradient id="taxiNaturalHeadlightGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor="#fffbeb" />
                <stop offset="70%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="rgba(254,240,138,0)" />
              </radialGradient>

              {/* Forward Projector Light Cone downwards onto road */}
              <linearGradient id="taxiHeadlightCone" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
                <stop offset="30%" stopColor="rgba(254,240,138,0.75)" />
                <stop offset="75%" stopColor="rgba(253,224,71,0.22)" />
                <stop offset="100%" stopColor="rgba(234,179,8,0)" />
              </linearGradient>

              {/* Illuminated Taxi Roof Dome Sign */}
              <linearGradient id="taxiRoofSignGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="40%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="#eab308" />
              </linearGradient>
            </defs>

            {/* Ground Contact Shadow */}
            <ellipse cx="80" cy="142" rx="66" ry="10" fill="rgba(0,0,0,0.6)" filter="blur(4px)" />

            {/* Left & Right Wide Grip Tires */}
            <path d="M 18 114 L 30 114 L 30 138 C 30 143 18 143 18 138 Z" fill="#090d16" stroke="#020617" strokeWidth="1.5" />
            <path d="M 130 114 L 142 114 L 142 138 C 142 143 130 143 130 138 Z" fill="#090d16" stroke="#020617" strokeWidth="1.5" />

            {/* Roof Cabin & Pillars */}
            <path
              d="M 36 52 C 44 38 60 36 80 36 C 100 36 116 38 124 52 L 134 80 C 134 80 102 84 80 84 C 58 84 26 80 26 80 Z"
              fill="#0f172a"
              stroke="#020617"
              strokeWidth="1.5"
            />

            {/* ========================================================================= */}
            {/* ROOF TAXI SIGN DOME (ILLUMINATES IN WARM AMBER ON SEND/TAP)               */}
            {/* ========================================================================= */}
            <g id="taxi-roof-sign">
              {/* Roof Mounting Base */}
              <rect x="62" y="32" width="36" height="5" rx="1.5" fill="#0f172a" stroke="#1e293b" strokeWidth="0.8" />
              {/* Taxi Lightbox Housing */}
              <path
                d="M 64 32 L 67 24 C 67 22, 93 22, 93 24 L 96 32 Z"
                fill={lightsOn ? "url(#taxiRoofSignGrad)" : "#fef08a"}
                stroke="#d97706"
                strokeWidth="1"
              />
              <text
                x="80"
                y="30"
                fontSize="6"
                fontWeight="900"
                textAnchor="middle"
                fill="#0f172a"
                fontFamily="sans-serif"
                letterSpacing="1"
              >
                TAXI
              </text>
              {/* Top Roof Sign Flare Glow */}
              {lightsOn && (
                <circle cx="80" cy="28" r="14" fill="url(#taxiNaturalHeadlightGlow)" opacity="0.75" />
              )}
            </g>

            {/* Tinted Front Windshield Glass */}
            <path
              d="M 42 54 C 50 42 62 41 80 41 C 98 41 110 42 118 54 L 128 78 C 108 81 80 81 80 81 C 80 81 52 81 32 78 Z"
              fill="url(#taxiWindshieldGrad)"
              stroke="#1e293b"
              strokeWidth="1.2"
            />
            {/* Specular Diagonal Windshield Reflection */}
            <polygon points="48,54 60,54 42,77 34,77" fill="rgba(255,255,255,0.24)" />
            <polygon points="70,48 84,48 74,79 64,79" fill="rgba(255,255,255,0.18)" />

            {/* Rearview Mirror */}
            <rect x="76" y="44" width="8" height="4" rx="1.5" fill="#334155" stroke="#0f172a" strokeWidth="0.6" />

            {/* Aerodynamic Side Mirrors */}
            <path d="M 22 74 L 12 70 C 10 70 9 74 11 77 L 20 80 Z" fill="#d97706" stroke="#b45309" strokeWidth="1" />
            <path d="M 138 74 L 148 70 C 150 70 151 74 149 77 L 140 80 Z" fill="#d97706" stroke="#b45309" strokeWidth="1" />

            {/* Front Hood & Sculpted Yellow Taxi Body */}
            <path
              d="M 20 86 C 20 82 46 79 80 79 C 114 79 140 82 140 86 L 147 108 C 147 116 140 122 134 122 L 26 122 C 20 122 13 116 13 108 Z"
              fill="url(#taxiBodyYellowGrad)"
              stroke="#b45309"
              strokeWidth="1.8"
            />

            {/* Iconic NYC Taxi Black & White Checker Stripe on Hood */}
            <g transform="translate(46, 88)">
              <rect x="0" y="0" width="11.3" height="4" fill="#0f172a" />
              <rect x="11.3" y="0" width="11.3" height="4" fill="#f8fafc" />
              <rect x="22.6" y="0" width="11.3" height="4" fill="#0f172a" />
              <rect x="33.9" y="0" width="11.3" height="4" fill="#f8fafc" />
              <rect x="45.2" y="0" width="11.3" height="4" fill="#0f172a" />
              <rect x="56.5" y="0" width="11.5" height="4" fill="#f8fafc" />
            </g>

            {/* Front Honeycomb Chrome Grille */}
            <rect x="50" y="106" width="60" height="18" rx="4" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
            <line x1="52" y1="112" x2="108" y2="112" stroke="#334155" strokeWidth="1" strokeDasharray="3,2" />
            <line x1="52" y1="118" x2="108" y2="118" stroke="#334155" strokeWidth="1" strokeDasharray="3,2" />

            {/* Taxi Medallion Emblem */}
            <circle cx="80" cy="115" r="4.5" fill="#f59e0b" stroke="#b45309" strokeWidth="1" />
            <text x="80" y="117.5" fontSize="4.5" fontWeight="bold" textAnchor="middle" fill="#0f172a" fontFamily="sans-serif">NYC</text>

            {/* Front License Plate */}
            <rect x="70" y="125" width="20" height="6.5" rx="1" fill="#f8fafc" stroke="#1e293b" strokeWidth="0.8" />
            <text x="80" y="130" fontSize="4.2" fontWeight="bold" textAnchor="middle" fill="#0f172a" fontFamily="monospace">TAXI-88</text>

            {/* ========================================================================= */}
            {/* DUAL FRONT HEADLIGHTS (TURN ON IN NATURAL CRISP COLOR ON SEND/TAP)        */}
            {/* ========================================================================= */}

            {/* --- LEFT HEADLIGHT HOUSING (cx: 31, cy: 108) --- */}
            <g id="taxi-left-headlight">
              <path d="M 20 102 L 42 102 L 40 116 L 22 116 Z" fill="#0f172a" stroke="#475569" strokeWidth="1" />
              <circle cx="27" cy="109" r="4.5" fill={lightsOn ? "#ffffff" : "#cbd5e1"} />
              <circle cx="35" cy="109" r="3.5" fill={lightsOn ? "#ffffff" : "#94a3b8"} />

              {/* Natural Color Headlight Turn-On Effect */}
              {lightsOn && (
                <motion.g
                  key={`taxi-left-light-${tapTrigger}`}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{
                    opacity: [0, 1, 0.95, 1, 0.95, 0],
                    scale: [0.6, 1.45, 1.4, 1.45, 1.4, 0.8],
                  }}
                  transition={{ duration: 2.4, times: [0, 0.12, 0.35, 0.65, 0.88, 1], ease: "easeInOut" }}
                  style={{ transformOrigin: "31px 109px" }}
                >
                  {/* Forward Optical Conical Light Beam */}
                  <polygon
                    points="31,109 -25,165 65,165"
                    fill="url(#taxiHeadlightCone)"
                    opacity="0.88"
                  />
                  {/* Intense Xenon Projector Flares */}
                  <circle cx="27" cy="109" r="13" fill="url(#taxiNaturalHeadlightGlow)" />
                  <circle cx="27" cy="109" r="4.5" fill="#ffffff" filter="drop-shadow(0 0 6px #ffffff)" />
                  <circle cx="35" cy="109" r="10" fill="url(#taxiNaturalHeadlightGlow)" />
                  <circle cx="35" cy="109" r="3.5" fill="#ffffff" filter="drop-shadow(0 0 5px #ffffff)" />
                  {/* Anamorphic Horizontal Optical Streak */}
                  <line x1="6" y1="109" x2="56" y2="109" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="27" y1="92" x2="27" y2="126" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
                </motion.g>
              )}
            </g>

            {/* --- RIGHT HEADLIGHT HOUSING (cx: 129, cy: 108) --- */}
            <g id="taxi-right-headlight">
              <path d="M 118 102 L 140 102 L 138 116 L 120 116 Z" fill="#0f172a" stroke="#475569" strokeWidth="1" />
              <circle cx="125" cy="109" r="3.5" fill={lightsOn ? "#ffffff" : "#94a3b8"} />
              <circle cx="133" cy="109" r="4.5" fill={lightsOn ? "#ffffff" : "#cbd5e1"} />

              {/* Natural Color Headlight Turn-On Effect */}
              {lightsOn && (
                <motion.g
                  key={`taxi-right-light-${tapTrigger}`}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{
                    opacity: [0, 1, 0.95, 1, 0.95, 0],
                    scale: [0.6, 1.45, 1.4, 1.45, 1.4, 0.8],
                  }}
                  transition={{ duration: 2.4, times: [0, 0.12, 0.35, 0.65, 0.88, 1], ease: "easeInOut" }}
                  style={{ transformOrigin: "129px 109px" }}
                >
                  {/* Forward Optical Conical Light Beam */}
                  <polygon
                    points="129,109 95,165 185,165"
                    fill="url(#taxiHeadlightCone)"
                    opacity="0.88"
                  />
                  {/* Intense Xenon Projector Flares */}
                  <circle cx="125" cy="109" r="10" fill="url(#taxiNaturalHeadlightGlow)" />
                  <circle cx="125" cy="109" r="3.5" fill="#ffffff" filter="drop-shadow(0 0 5px #ffffff)" />
                  <circle cx="133" cy="109" r="13" fill="url(#taxiNaturalHeadlightGlow)" />
                  <circle cx="133" cy="109" r="4.5" fill="#ffffff" filter="drop-shadow(0 0 6px #ffffff)" />
                  {/* Anamorphic Horizontal Optical Streak */}
                  <line x1="104" y1="109" x2="154" y2="109" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="133" y1="92" x2="133" y2="126" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
                </motion.g>
              )}
            </g>

            {/* Amber Turn Indicators */}
            <circle cx="24" cy="116" r="2" fill="#f59e0b" />
            <circle cx="136" cy="116" r="2" fill="#f59e0b" />
          </svg>
        </motion.div>
      </div>
    </motion.div>
  );
};
