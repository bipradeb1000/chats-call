import React, { useEffect, useState, useRef } from "react";
import { motion } from "motion/react";

interface OncomingAutomobileAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const OncomingAutomobileAnimatedEmoji: React.FC<OncomingAutomobileAnimatedEmojiProps> = ({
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

  // Play realistic automobile car horn (1 time in the middle of motion)
  const playCarHornAudio = () => {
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

      // Dual harmonic car horn (420Hz & 510Hz - European/American standard vehicle horn)
      const horn1 = ctx.createOscillator();
      const horn2 = ctx.createOscillator();
      const hornGain = ctx.createGain();

      horn1.type = "sawtooth";
      horn2.type = "sawtooth";
      horn1.frequency.setValueAtTime(420, now);
      horn2.frequency.setValueAtTime(510, now);

      hornGain.gain.setValueAtTime(0.001, now);
      hornGain.gain.linearRampToValueAtTime(0.075, now + 0.03);
      hornGain.gain.setValueAtTime(0.075, now + 0.32);
      hornGain.gain.linearRampToValueAtTime(0.0001, now + 0.38);

      horn1.connect(hornGain);
      horn2.connect(hornGain);
      hornGain.connect(ctx.destination);

      horn1.start(now);
      horn2.start(now);
      horn1.stop(now + 0.42);
      horn2.stop(now + 0.42);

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

    // 1 time sound in middle motion (at 0.65s into the 2.4s motion)
    soundTimeoutRef.current = setTimeout(() => {
      playCarHornAudio();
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
      title="🚘 Tap to turn on headlights in natural color with car horn sound"
    >
      <div className="relative w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center overflow-visible">
        {/* Ambient Warm Headlight Glow on Ground */}
        {lightsOn && (
          <motion.div
            key={`car-ambient-glow-${tapTrigger}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
              opacity: [0, 0.9, 0.95, 0.9, 0],
              scale: [0.8, 1.25, 1.3, 1.25, 0.9],
            }}
            transition={{ duration: 2.4, times: [0, 0.15, 0.5, 0.85, 1], ease: "easeInOut" }}
            className="absolute bottom-0 inset-x-0 h-28 rounded-full bg-gradient-to-t from-amber-300/30 via-yellow-200/20 to-transparent filter blur-xl pointer-events-none"
          />
        )}

        {/* Automobile Approach Motion & Suspension Surge */}
        <motion.div
          key={`automobile-motion-${tapTrigger}`}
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
              {/* Premium Glossy Red Car Paint Finish (Metallic Crimson/Ruby) */}
              <linearGradient id="carBodyRedGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#991b1b" />
                <stop offset="25%" stopColor="#dc2626" />
                <stop offset="50%" stopColor="#ef4444" />
                <stop offset="75%" stopColor="#dc2626" />
                <stop offset="100%" stopColor="#991b1b" />
              </linearGradient>

              {/* Tinted Front Windshield */}
              <linearGradient id="carWindshieldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#020617" />
                <stop offset="50%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>

              {/* Natural Warm Xenon Headlight Beam Flare */}
              <radialGradient id="carNaturalHeadlightGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor="#fffbeb" />
                <stop offset="70%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="rgba(254,240,138,0)" />
              </radialGradient>

              {/* Forward Projector Light Cone downwards onto road */}
              <linearGradient id="carHeadlightCone" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
                <stop offset="30%" stopColor="rgba(254,240,138,0.75)" />
                <stop offset="75%" stopColor="rgba(253,224,71,0.22)" />
                <stop offset="100%" stopColor="rgba(234,179,8,0)" />
              </linearGradient>

              {/* Front Honeycomb Chrome Grille */}
              <linearGradient id="carChromeGrille" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="50%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#020617" />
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

            {/* Tinted Front Windshield Glass */}
            <path
              d="M 42 54 C 50 42 62 41 80 41 C 98 41 110 42 118 54 L 128 78 C 108 81 80 81 80 81 C 80 81 52 81 32 78 Z"
              fill="url(#carWindshieldGrad)"
              stroke="#1e293b"
              strokeWidth="1.2"
            />
            {/* Specular Diagonal Windshield Reflection */}
            <polygon points="48,54 60,54 42,77 34,77" fill="rgba(255,255,255,0.24)" />
            <polygon points="70,48 84,48 74,79 64,79" fill="rgba(255,255,255,0.18)" />

            {/* Rearview Mirror */}
            <rect x="76" y="44" width="8" height="4" rx="1.5" fill="#334155" stroke="#0f172a" strokeWidth="0.6" />

            {/* Aerodynamic Side Mirrors */}
            <path d="M 22 74 L 12 70 C 10 70 9 74 11 77 L 20 80 Z" fill="#991b1b" stroke="#7f1d1d" strokeWidth="1" />
            <path d="M 138 74 L 148 70 C 150 70 151 74 149 77 L 140 80 Z" fill="#991b1b" stroke="#7f1d1d" strokeWidth="1" />

            {/* Front Hood & Sculpted Aerodynamic Car Body */}
            <path
              d="M 20 86 C 20 82 46 79 80 79 C 114 79 140 82 140 86 L 147 108 C 147 116 140 122 134 122 L 26 122 C 20 122 13 116 13 108 Z"
              fill="url(#carBodyRedGrad)"
              stroke="#7f1d1d"
              strokeWidth="1.8"
            />

            {/* Hood Character Crease Lines */}
            <path d="M 44 82 L 48 106" stroke="#b91c1c" strokeWidth="1.5" fill="none" />
            <path d="M 116 82 L 112 106" stroke="#b91c1c" strokeWidth="1.5" fill="none" />
            <path d="M 80 80 L 80 106" stroke="rgba(255,255,255,0.25)" strokeWidth="1" fill="none" />

            {/* Audi Singleframe Hexagonal Honeycomb Sports Grille */}
            <polygon
              points="48,102 112,102 106,124 54,124"
              fill="url(#carChromeGrille)"
              stroke="#64748b"
              strokeWidth="1.5"
            />
            <line x1="50" y1="108" x2="110" y2="108" stroke="#334155" strokeWidth="1" strokeDasharray="3,2" />
            <line x1="52" y1="114" x2="108" y2="114" stroke="#334155" strokeWidth="1" strokeDasharray="3,2" />
            <line x1="54" y1="120" x2="106" y2="120" stroke="#334155" strokeWidth="1" strokeDasharray="3,2" />

            {/* Audi 4 Interlocking Chrome Rings Grille Emblem */}
            <g id="audi-front-four-rings" transform="translate(80, 108)">
              {[-4.5, -1.5, 1.5, 4.5].map((xOffset, i) => (
                <circle
                  key={`audi-front-ring-${i}`}
                  cx={xOffset}
                  cy="0"
                  r="2.8"
                  fill="none"
                  stroke="#f8fafc"
                  strokeWidth="0.85"
                  filter="drop-shadow(0 0 1px rgba(0,0,0,0.8))"
                />
              ))}
            </g>

            {/* Audi RS Grille Badge */}
            <rect x="58" y="112" width="6" height="2.2" rx="0.4" fill="#020617" />
            <rect x="58" y="112" width="2" height="2.2" rx="0.4" fill="#ef4444" />
            <text x="61" y="113.8" fontSize="1.6" fontWeight="bold" fill="#ffffff" fontFamily="sans-serif">RS</text>

            {/* Front License Plate */}
            <rect x="70" y="125" width="20" height="6.5" rx="1" fill="#f8fafc" stroke="#1e293b" strokeWidth="0.8" />
            <text x="80" y="130" fontSize="4.2" fontWeight="bold" textAnchor="middle" fill="#0f172a" fontFamily="monospace">AUDI-RS</text>

            {/* ========================================================================= */}
            {/* DUAL FRONT HEADLIGHTS (TURN ON IN NATURAL CRISP COLOR ON SEND/TAP)        */}
            {/* ========================================================================= */}

            {/* --- LEFT HEADLIGHT HOUSING (cx: 31, cy: 108) --- */}
            <g id="car-left-headlight">
              <path d="M 20 102 L 42 102 L 40 116 L 22 116 Z" fill="#0f172a" stroke="#475569" strokeWidth="1" />
              <circle cx="27" cy="109" r="4.5" fill={lightsOn ? "#ffffff" : "#cbd5e1"} />
              <circle cx="35" cy="109" r="3.5" fill={lightsOn ? "#ffffff" : "#94a3b8"} />

              {/* Natural Color Headlight Turn-On Effect */}
              {lightsOn && (
                <motion.g
                  key={`car-left-light-${tapTrigger}`}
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
                    fill="url(#carHeadlightCone)"
                    opacity="0.88"
                  />
                  {/* Intense Xenon Projector Flares */}
                  <circle cx="27" cy="109" r="13" fill="url(#carNaturalHeadlightGlow)" />
                  <circle cx="27" cy="109" r="4.5" fill="#ffffff" filter="drop-shadow(0 0 6px #ffffff)" />
                  <circle cx="35" cy="109" r="10" fill="url(#carNaturalHeadlightGlow)" />
                  <circle cx="35" cy="109" r="3.5" fill="#ffffff" filter="drop-shadow(0 0 5px #ffffff)" />
                  {/* Anamorphic Horizontal Optical Streak */}
                  <line x1="6" y1="109" x2="56" y2="109" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="27" y1="92" x2="27" y2="126" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
                </motion.g>
              )}
            </g>

            {/* --- RIGHT HEADLIGHT HOUSING (cx: 129, cy: 108) --- */}
            <g id="car-right-headlight">
              <path d="M 118 102 L 140 102 L 138 116 L 120 116 Z" fill="#0f172a" stroke="#475569" strokeWidth="1" />
              <circle cx="125" cy="109" r="3.5" fill={lightsOn ? "#ffffff" : "#94a3b8"} />
              <circle cx="133" cy="109" r="4.5" fill={lightsOn ? "#ffffff" : "#cbd5e1"} />

              {/* Natural Color Headlight Turn-On Effect */}
              {lightsOn && (
                <motion.g
                  key={`car-right-light-${tapTrigger}`}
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
                    fill="url(#carHeadlightCone)"
                    opacity="0.88"
                  />
                  {/* Intense Xenon Projector Flares */}
                  <circle cx="125" cy="109" r="10" fill="url(#carNaturalHeadlightGlow)" />
                  <circle cx="125" cy="109" r="3.5" fill="#ffffff" filter="drop-shadow(0 0 5px #ffffff)" />
                  <circle cx="133" cy="109" r="13" fill="url(#carNaturalHeadlightGlow)" />
                  <circle cx="133" cy="109" r="4.5" fill="#ffffff" filter="drop-shadow(0 0 6px #ffffff)" />
                  {/* Anamorphic Horizontal Optical Streak */}
                  <line x1="104" y1="109" x2="154" y2="109" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="133" y1="92" x2="133" y2="126" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
                </motion.g>
              )}
            </g>

            {/* Fog Lamps / Lower DRLs */}
            <circle cx="28" cy="124" r="2.5" fill="#f8fafc" />
            <circle cx="132" cy="124" r="2.5" fill="#f8fafc" />
          </svg>
        </motion.div>
      </div>
    </motion.div>
  );
};
