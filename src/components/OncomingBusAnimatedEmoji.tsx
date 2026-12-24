import React, { useEffect, useState, useRef } from "react";
import { motion } from "motion/react";

interface OncomingBusAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const OncomingBusAnimatedEmoji: React.FC<OncomingBusAnimatedEmojiProps> = ({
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

  // Play realistic deep dual-tone bus horn (1 time in the middle of motion)
  const playBusHornAudio = () => {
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

      // Heavy pneumatic dual-tone bus horn (310Hz & 370Hz)
      const horn1 = ctx.createOscillator();
      const horn2 = ctx.createOscillator();
      const hornGain = ctx.createGain();

      horn1.type = "sawtooth";
      horn2.type = "sawtooth";
      horn1.frequency.setValueAtTime(310, now);
      horn2.frequency.setValueAtTime(370, now);

      hornGain.gain.setValueAtTime(0.001, now);
      hornGain.gain.linearRampToValueAtTime(0.08, now + 0.04);
      hornGain.gain.setValueAtTime(0.08, now + 0.38);
      hornGain.gain.linearRampToValueAtTime(0.0001, now + 0.46);

      horn1.connect(hornGain);
      horn2.connect(hornGain);
      hornGain.connect(ctx.destination);

      horn1.start(now);
      horn2.start(now);
      horn1.stop(now + 0.5);
      horn2.stop(now + 0.5);

      activeAudioCleanupRef.current = () => {
        try {
          horn1.stop();
          horn2.stop();
          hornGain.disconnect();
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
    // Turn on headlights immediately with natural glow
    setLightsOn(true);

    // 1 time sound in middle motion (at 0.65s into the 2.2s motion)
    soundTimeoutRef.current = setTimeout(() => {
      playBusHornAudio();
    }, 650);

    // Stay lit and active during arrival motion, then settle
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
      title="🚍 Tap to turn on headlights in natural color with bus horn sound"
    >
      <div className="relative w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center overflow-visible">
        {/* Ambient Warm Headlight Glow on Ground & Surroundings */}
        {lightsOn && (
          <motion.div
            key={`bus-ambient-glow-${tapTrigger}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
              opacity: [0, 0.85, 0.9, 0.85, 0],
              scale: [0.8, 1.2, 1.25, 1.2, 0.9],
            }}
            transition={{ duration: 2.4, times: [0, 0.15, 0.5, 0.85, 1], ease: "easeInOut" }}
            className="absolute bottom-0 inset-x-0 h-28 rounded-full bg-gradient-to-t from-amber-300/30 via-yellow-200/20 to-transparent filter blur-xl pointer-events-none"
          />
        )}

        {/* Bus Approach & Suspension Dip Motion */}
        <motion.div
          key={`bus-motion-${tapTrigger}`}
          animate={
            isActive
              ? {
                  scale: [0.88, 1.12, 1.02, 1.06, 1],
                  y: [8, -4, 2, -1, 0],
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
              {/* Premium Glossy Bus Body Paint (Emerald Green / Blue City Bus Transit) */}
              <linearGradient id="busBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0284c7" />
                <stop offset="25%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#0284c7" />
                <stop offset="75%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#0369a1" />
              </linearGradient>

              {/* Tinted Front Windshield Glass */}
              <linearGradient id="busWindshieldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="60%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>

              {/* Natural Warm Xenon Headlight Beam Flare (Crisp Daylight Halogen 4500K) */}
              <radialGradient id="busNaturalHeadlightGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="30%" stopColor="#fffbeb" />
                <stop offset="65%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="rgba(254,240,138,0)" />
              </radialGradient>

              {/* Forward Projector Light Cone downwards onto road */}
              <linearGradient id="busHeadlightCone" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
                <stop offset="30%" stopColor="rgba(254,240,138,0.75)" />
                <stop offset="75%" stopColor="rgba(253,224,71,0.22)" />
                <stop offset="100%" stopColor="rgba(234,179,8,0)" />
              </linearGradient>

              {/* Destination Display Board Gradient */}
              <linearGradient id="busDestBoard" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#090d16" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
            </defs>

            {/* Ground Contact Shadow */}
            <ellipse cx="80" cy="144" rx="64" ry="9" fill="rgba(0,0,0,0.55)" filter="blur(4px)" />

            {/* Left & Right Tires */}
            <path d="M 22 118 L 34 118 L 34 140 C 34 144 22 144 22 140 Z" fill="#0f172a" stroke="#020617" strokeWidth="1.5" />
            <path d="M 126 118 L 138 118 L 138 140 C 138 144 126 144 126 140 Z" fill="#0f172a" stroke="#020617" strokeWidth="1.5" />

            {/* Main Tall Bus Body Structure */}
            <rect
              x="24"
              y="22"
              width="112"
              height="108"
              rx="16"
              fill="url(#busBodyGrad)"
              stroke="#0369a1"
              strokeWidth="2"
            />

            {/* Roof Air Conditioner & Escape Hatch */}
            <rect x="52" y="16" width="56" height="8" rx="3" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
            <line x1="60" y1="20" x2="100" y2="20" stroke="#64748b" strokeWidth="1" strokeDasharray="3,2" />

            {/* Top Destination LED Route Screen */}
            <rect x="42" y="28" width="76" height="12" rx="3" fill="url(#busDestBoard)" stroke="#38bdf8" strokeWidth="0.8" />
            <text x="80" y="37" fontSize="6.5" fontWeight="bold" textAnchor="middle" fill="#fde047" fontFamily="monospace">
              EXPRESS 77
            </text>

            {/* Roof Marker Clearance Lights (Amber & Red) */}
            <circle cx="32" cy="27" r="2.5" fill="#f59e0b" />
            <circle cx="128" cy="27" r="2.5" fill="#f59e0b" />

            {/* Large Panoramic Front Windshield */}
            <rect
              x="30"
              y="44"
              width="100"
              height="44"
              rx="8"
              fill="url(#busWindshieldGrad)"
              stroke="#0f172a"
              strokeWidth="1.5"
            />

            {/* Windshield Center Divider & Glass Glare */}
            <line x1="80" y1="44" x2="80" y2="88" stroke="#0f172a" strokeWidth="1.8" />
            <polygon points="34,46 48,46 38,86 32,86" fill="rgba(255,255,255,0.18)" />
            <polygon points="84,46 98,46 88,86 82,86" fill="rgba(255,255,255,0.16)" />

            {/* Driver & Passenger Seats Silhouette inside */}
            <circle cx="50" cy="62" r="5" fill="#0f172a" opacity="0.6" />
            <rect x="44" y="68" width="12" height="14" rx="2" fill="#0f172a" opacity="0.6" />
            {/* Steering Wheel */}
            <ellipse cx="50" cy="74" rx="6" ry="2.5" fill="none" stroke="#64748b" strokeWidth="1.5" />

            {/* Front Windshield Wipers */}
            <line x1="52" y1="84" x2="68" y2="68" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="102" y1="84" x2="118" y2="68" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />

            {/* Giant Side Mirrors */}
            <path d="M 24 50 L 14 46 L 14 62 L 24 58 Z" fill="#0f172a" stroke="#334155" strokeWidth="1" />
            <path d="M 136 50 L 146 46 L 146 62 L 136 58 Z" fill="#0f172a" stroke="#334155" strokeWidth="1" />

            {/* Lower Front Bumper Section & Chrome Grille */}
            <rect x="30" y="94" width="100" height="28" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1.2" />
            
            {/* Air Intake Grille Slits */}
            <g stroke="#38bdf8" strokeWidth="1" opacity="0.7">
              <line x1="58" y1="102" x2="102" y2="102" />
              <line x1="58" y1="106" x2="102" y2="106" />
              <line x1="58" y1="110" x2="102" y2="110" />
            </g>

            {/* Center Transit Logo / Bus Emblem */}
            <circle cx="80" cy="106" r="4.5" fill="#f8fafc" stroke="#38bdf8" strokeWidth="1" />
            <polygon points="80,103 82,105.5 84,106 82,107.5 82.5,110 80,108.5 77.5,110 78,107.5 76,106 78,105.5" fill="#0284c7" />

            {/* Front License Plate */}
            <rect x="70" y="115" width="20" height="6.5" rx="1" fill="#f8fafc" stroke="#1e293b" strokeWidth="0.8" />
            <text x="80" y="120" fontSize="4.2" fontWeight="bold" textAnchor="middle" fill="#0f172a" fontFamily="monospace">BUS-77</text>

            {/* ========================================================================= */}
            {/* DUAL FRONT HEADLIGHTS (TURN ON IN NATURAL CRISP COLOR ON SEND/TAP)        */}
            {/* ========================================================================= */}

            {/* --- LEFT HEADLIGHT (cx: 42, cy: 104) --- */}
            <g id="bus-left-headlight">
              <rect x="34" y="98" width="16" height="12" rx="3" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
              <circle cx="42" cy="104" r="4.5" fill={lightsOn ? "#ffffff" : "#cbd5e1"} />
              <circle cx="42" cy="104" r="2" fill={lightsOn ? "#fffbeb" : "#64748b"} />

              {/* Natural Color Headlight Turn-On Effect */}
              {lightsOn && (
                <motion.g
                  key={`bus-left-light-${tapTrigger}`}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{
                    opacity: [0, 1, 0.95, 1, 0.95, 0],
                    scale: [0.6, 1.4, 1.35, 1.4, 1.35, 0.8],
                  }}
                  transition={{ duration: 2.4, times: [0, 0.12, 0.35, 0.65, 0.88, 1], ease: "easeInOut" }}
                  style={{ transformOrigin: "42px 104px" }}
                >
                  {/* Forward Optical Conical Light Beam */}
                  <polygon
                    points="42,104 -10,165 75,165"
                    fill="url(#busHeadlightCone)"
                    opacity="0.88"
                  />
                  {/* Intense Natural Headlight Flare Halo */}
                  <circle cx="42" cy="104" r="14" fill="url(#busNaturalHeadlightGlow)" />
                  <circle cx="42" cy="104" r="4.5" fill="#ffffff" filter="drop-shadow(0 0 6px #ffffff)" />
                  {/* Anamorphic Optical Star Spikes */}
                  <line x1="16" y1="104" x2="68" y2="104" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="42" y1="84" x2="42" y2="124" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
                </motion.g>
              )}
            </g>

            {/* --- RIGHT HEADLIGHT (cx: 118, cy: 104) --- */}
            <g id="bus-right-headlight">
              <rect x="110" y="98" width="16" height="12" rx="3" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
              <circle cx="118" cy="104" r="4.5" fill={lightsOn ? "#ffffff" : "#cbd5e1"} />
              <circle cx="118" cy="104" r="2" fill={lightsOn ? "#fffbeb" : "#64748b"} />

              {/* Natural Color Headlight Turn-On Effect */}
              {lightsOn && (
                <motion.g
                  key={`bus-right-light-${tapTrigger}`}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{
                    opacity: [0, 1, 0.95, 1, 0.95, 0],
                    scale: [0.6, 1.4, 1.35, 1.4, 1.35, 0.8],
                  }}
                  transition={{ duration: 2.4, times: [0, 0.12, 0.35, 0.65, 0.88, 1], ease: "easeInOut" }}
                  style={{ transformOrigin: "118px 104px" }}
                >
                  {/* Forward Optical Conical Light Beam */}
                  <polygon
                    points="118,104 85,165 170,165"
                    fill="url(#busHeadlightCone)"
                    opacity="0.88"
                  />
                  {/* Intense Natural Headlight Flare Halo */}
                  <circle cx="118" cy="104" r="14" fill="url(#busNaturalHeadlightGlow)" />
                  <circle cx="118" cy="104" r="4.5" fill="#ffffff" filter="drop-shadow(0 0 6px #ffffff)" />
                  {/* Anamorphic Optical Star Spikes */}
                  <line x1="92" y1="104" x2="144" y2="104" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="118" y1="84" x2="118" y2="124" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
                </motion.g>
              )}
            </g>

            {/* Amber Turn Indicators */}
            <circle cx="37" cy="116" r="2" fill="#f59e0b" />
            <circle cx="123" cy="116" r="2" fill="#f59e0b" />
          </svg>
        </motion.div>
      </div>
    </motion.div>
  );
};
