import React, { useEffect, useState, useRef } from "react";
import { motion } from "motion/react";

interface TramAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const TramAnimatedEmoji: React.FC<TramAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [engineOn, setEngineOn] = useState(false);
  const [lightsOn, setLightsOn] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const soundTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Play classic authentic streetcar tram double-bell chime ("Ding Ding!") in approx end motion
  const playTramSound = () => {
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

      // Realistic metallic tram bell strike (crisp resonant harmonics at 1760Hz [A6] with overtone at 3520Hz)
      const playBellDing = (startTime: number) => {
        const fundamental = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const gain = ctx.createGain();

        fundamental.type = "sine";
        overtone.type = "sine";

        fundamental.frequency.setValueAtTime(1760, startTime);
        overtone.frequency.setValueAtTime(3520, startTime);

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(0.12, startTime + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.35);

        fundamental.connect(gain);
        overtone.connect(gain);
        gain.connect(ctx.destination);

        fundamental.start(startTime);
        overtone.start(startTime);
        fundamental.stop(startTime + 0.4);
        overtone.stop(startTime + 0.4);
      };

      // Two crisp sequential streetcar dings: "Ding! ... Ding!"
      playBellDing(now);
      playBellDing(now + 0.18);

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

  // Play electric tram traction motor hum
  const playTramEngineHum = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(80, now);
      osc.frequency.linearRampToValueAtTime(140, now + 1.2);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.03, now + 0.1);
      gain.gain.linearRampToValueAtTime(0.0001, now + 1.3);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.4);
    } catch {}
  };

  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (soundTimeoutRef.current) clearTimeout(soundTimeoutRef.current);

    setIsActive(true);
    setEngineOn(true);
    setLightsOn(true);

    playTramEngineHum();

    // 1 time sound in approx end motion (at ~1.55s into the 2.5s motion)
    soundTimeoutRef.current = setTimeout(() => {
      playTramSound();
    }, 1550);

    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
      setEngineOn(false);
      setLightsOn(false);
    }, 2500);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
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
      title="🚊 Tap to turn tram engine on with natural headlights & bell chime sound"
    >
      <div className="relative w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center overflow-visible">
        {/* Ambient Warm Headlight Glow on Street / Rails */}
        {lightsOn && (
          <motion.div
            key={`tram-ambient-glow-${tapTrigger}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
              opacity: [0, 0.9, 0.95, 0.9, 0],
              scale: [0.8, 1.25, 1.3, 1.25, 0.9],
            }}
            transition={{ duration: 2.5, times: [0, 0.15, 0.6, 0.85, 1], ease: "easeInOut" }}
            className="absolute bottom-0 inset-x-0 h-32 rounded-full bg-gradient-to-t from-amber-300/30 via-yellow-200/20 to-transparent filter blur-xl pointer-events-none"
          />
        )}

        {/* Tram Glide & Street Rail Motion */}
        <motion.div
          key={`tram-motion-${tapTrigger}`}
          animate={
            isActive
              ? {
                  scale: [0.85, 1.15, 1.04, 1.07, 1],
                  y: [8, -5, 2, -1, 0],
                  x: [0, -1, 1, -0.5, 0.5, 0],
                }
              : { scale: 1, y: 0, x: 0 }
          }
          transition={{ duration: 2.5, ease: "easeOut" }}
          className="relative w-full h-full flex items-center justify-center will-change-transform"
        >
          <svg
            viewBox="0 0 160 160"
            className="w-full h-full filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.5)] overflow-visible"
          >
            <defs>
              {/* Premium Glossy Tram Paint Gradient (Classic City Emerald & Gold or Modern Cyan/Green) */}
              <linearGradient id="tramBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#047857" />
                <stop offset="25%" stopColor="#10b981" />
                <stop offset="50%" stopColor="#34d399" />
                <stop offset="75%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#047857" />
              </linearGradient>

              {/* Tinted Front Windshield */}
              <linearGradient id="tramWindshieldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#020617" />
                <stop offset="50%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>

              {/* Natural Warm Xenon Headlight Beam Flare */}
              <radialGradient id="tramNaturalHeadlightGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor="#fffbeb" />
                <stop offset="70%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="rgba(254,240,138,0)" />
              </radialGradient>

              {/* Conical Light Beams casting downwards onto rails */}
              <linearGradient id="tramHeadlightCone" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
                <stop offset="30%" stopColor="rgba(254,240,138,0.75)" />
                <stop offset="75%" stopColor="rgba(253,224,71,0.22)" />
                <stop offset="100%" stopColor="rgba(234,179,8,0)" />
              </linearGradient>
            </defs>

            {/* Street Asphalt & Cobblestone Embedded Rails */}
            <g opacity="0.85">
              <ellipse cx="80" cy="144" rx="64" ry="8" fill="rgba(0,0,0,0.6)" filter="blur(4px)" />
              <rect x="22" y="140" width="116" height="4" rx="1.5" fill="#334155" />
              {/* Grooved Tram Rails in Street */}
              <line x1="32" y1="146" x2="50" y2="128" stroke="#94a3b8" strokeWidth="2.8" strokeLinecap="round" />
              <line x1="128" y1="146" x2="110" y2="128" stroke="#94a3b8" strokeWidth="2.8" strokeLinecap="round" />
              <line x1="32" y1="146" x2="50" y2="128" stroke="#ffffff" strokeWidth="1" opacity="0.6" strokeLinecap="round" />
              <line x1="128" y1="146" x2="110" y2="128" stroke="#ffffff" strokeWidth="1" opacity="0.6" strokeLinecap="round" />
            </g>

            {/* Tram Bogie / Track Skirt */}
            <rect x="34" y="122" width="92" height="14" rx="3" fill="#0f172a" stroke="#020617" strokeWidth="1.5" />

            {/* Overhead Single Arm Pantograph */}
            <path d="M 66 22 L 74 10 L 88 16 L 94 6" fill="none" stroke="#64748b" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="76" y1="6" x2="102" y2="6" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            {engineOn && (
              <circle cx="89" cy="6" r="3" fill="#67e8f9" filter="drop-shadow(0 0 5px #38bdf8)" opacity="0.8" />
            )}

            {/* Main Tram Body Profile */}
            <path
              d="M 36 28 C 50 24 110 24 124 28 C 134 36 136 60 136 94 C 136 116 130 124 122 126 L 38 126 C 30 124 24 116 24 94 C 24 60 26 36 36 28 Z"
              fill="url(#tramBodyGrad)"
              stroke="#047857"
              strokeWidth="2"
            />

            {/* Cream / Golden Trim Accent Stripe */}
            <path
              d="M 25 86 C 45 92 115 92 135 86 L 135 94 C 115 100 45 100 25 94 Z"
              fill="#fef08a"
              stroke="#ca8a04"
              strokeWidth="0.8"
            />

            {/* Top Destination Lightbox Display */}
            <rect x="46" y="32" width="68" height="12" rx="3" fill="#0f172a" stroke="#34d399" strokeWidth="0.8" />
            <text x="80" y="41" fontSize="6.5" fontWeight="bold" textAnchor="middle" fill="#fde047" fontFamily="monospace">
              TRAM 04
            </text>

            {/* Front Wide Windshield */}
            <path
              d="M 36 48 C 50 44 110 44 124 48 C 128 56 128 68 126 76 C 104 80 56 80 34 76 C 32 68 32 56 36 48 Z"
              fill="url(#tramWindshieldGrad)"
              stroke="#0f172a"
              strokeWidth="1.5"
            />
            {/* Windshield Reflection */}
            <polygon points="40,48 54,46 44,74 36,74" fill="rgba(255,255,255,0.22)" />
            <polygon points="76,46 90,46 82,76 72,76" fill="rgba(255,255,255,0.18)" />

            {/* Windshield Wiper */}
            <line x1="80" y1="76" x2="94" y2="58" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />

            {/* Tram Driver Silhouette */}
            <circle cx="60" cy="62" r="5" fill="#020617" opacity="0.6" />
            <rect x="54" y="68" width="12" height="8" rx="2" fill="#020617" opacity="0.6" />

            {/* Front Tram Medallion / Route Logo */}
            <circle cx="80" cy="106" r="4.5" fill="#f8fafc" stroke="#047857" strokeWidth="1" />
            <polygon points="80,103 82,105.5 84,106 82,107.5 82.5,110 80,108.5 77.5,110 78,107.5 76,106 78,105.5" fill="#047857" />

            {/* Front Lower Bumper & Rail Fender */}
            <rect x="38" y="118" width="84" height="6" rx="2" fill="#0f172a" stroke="#334155" strokeWidth="1" />

            {/* ========================================================================= */}
            {/* DUAL FRONT TRAM HEADLIGHTS (TURN ON IN NATURAL CRISP COLOR ON SEND/TAP)   */}
            {/* ========================================================================= */}

            {/* --- LEFT HEADLIGHT (cx: 38, cy: 104) --- */}
            <g id="tram-left-headlight">
              <rect x="30" y="98" width="16" height="12" rx="3" fill="#0f172a" stroke="#475569" strokeWidth="1" />
              <circle cx="38" cy="104" r="4.5" fill={lightsOn ? "#ffffff" : "#cbd5e1"} />
              <circle cx="38" cy="104" r="2" fill={lightsOn ? "#fffbeb" : "#64748b"} />

              {lightsOn && (
                <motion.g
                  key={`tram-left-flare-${tapTrigger}`}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{
                    opacity: [0, 1, 0.95, 1, 0.95, 0],
                    scale: [0.6, 1.45, 1.4, 1.45, 1.4, 0.8],
                  }}
                  transition={{ duration: 2.5, times: [0, 0.12, 0.35, 0.65, 0.88, 1], ease: "easeInOut" }}
                  style={{ transformOrigin: "38px 104px" }}
                >
                  <polygon points="38,104 -15,165 70,165" fill="url(#tramHeadlightCone)" opacity="0.88" />
                  <circle cx="38" cy="104" r="14" fill="url(#tramNaturalHeadlightGlow)" />
                  <circle cx="38" cy="104" r="4.5" fill="#ffffff" filter="drop-shadow(0 0 6px #ffffff)" />
                  <line x1="14" y1="104" x2="62" y2="104" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="38" y1="84" x2="38" y2="124" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
                </motion.g>
              )}
            </g>

            {/* --- RIGHT HEADLIGHT (cx: 122, cy: 104) --- */}
            <g id="tram-right-headlight">
              <rect x="114" y="98" width="16" height="12" rx="3" fill="#0f172a" stroke="#475569" strokeWidth="1" />
              <circle cx="122" cy="104" r="4.5" fill={lightsOn ? "#ffffff" : "#cbd5e1"} />
              <circle cx="122" cy="104" r="2" fill={lightsOn ? "#fffbeb" : "#64748b"} />

              {lightsOn && (
                <motion.g
                  key={`tram-right-flare-${tapTrigger}`}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{
                    opacity: [0, 1, 0.95, 1, 0.95, 0],
                    scale: [0.6, 1.45, 1.4, 1.45, 1.4, 0.8],
                  }}
                  transition={{ duration: 2.5, times: [0, 0.12, 0.35, 0.65, 0.88, 1], ease: "easeInOut" }}
                  style={{ transformOrigin: "122px 104px" }}
                >
                  <polygon points="122,104 90,165 175,165" fill="url(#tramHeadlightCone)" opacity="0.88" />
                  <circle cx="122" cy="104" r="14" fill="url(#tramNaturalHeadlightGlow)" />
                  <circle cx="122" cy="104" r="4.5" fill="#ffffff" filter="drop-shadow(0 0 6px #ffffff)" />
                  <line x1="98" y1="104" x2="146" y2="104" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="122" y1="84" x2="122" y2="124" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
                </motion.g>
              )}
            </g>
          </svg>
        </motion.div>
      </div>
    </motion.div>
  );
};
