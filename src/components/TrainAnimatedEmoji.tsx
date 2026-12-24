import React, { useEffect, useState, useRef } from "react";
import { motion } from "motion/react";

interface TrainAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const TrainAnimatedEmoji: React.FC<TrainAnimatedEmojiProps> = ({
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

  // Play realistic train horn / locomotive chime (1 time in approx end motion)
  const playTrainSound = () => {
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

      // Authentic Nathan AirChime K3LA Train Horn chords (approx D#, F#, A# frequencies: 311Hz, 370Hz, 470Hz)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const osc3 = ctx.createOscillator();
      const hornGain = ctx.createGain();

      osc1.type = "sawtooth";
      osc2.type = "sawtooth";
      osc3.type = "sawtooth";

      osc1.frequency.setValueAtTime(311, now);
      osc2.frequency.setValueAtTime(370, now);
      osc3.frequency.setValueAtTime(470, now);

      // Natural acoustic swell and trail off
      hornGain.gain.setValueAtTime(0.001, now);
      hornGain.gain.linearRampToValueAtTime(0.08, now + 0.05);
      hornGain.gain.setValueAtTime(0.08, now + 0.45);
      hornGain.gain.linearRampToValueAtTime(0.0001, now + 0.65);

      osc1.connect(hornGain);
      osc2.connect(hornGain);
      osc3.connect(hornGain);
      hornGain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc3.start(now);
      osc1.stop(now + 0.7);
      osc2.stop(now + 0.7);
      osc3.stop(now + 0.7);

      activeAudioCleanupRef.current = () => {
        try {
          osc1.stop();
          osc2.stop();
          osc3.stop();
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

  // Play subtle engine start hum at begin
  const playEngineStartHum = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;

      // Low frequency diesel/electric locomotive rumble
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(55, now);
      osc.frequency.linearRampToValueAtTime(90, now + 1.2);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.03, now + 0.15);
      gain.gain.linearRampToValueAtTime(0.0001, now + 1.4);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.5);
    } catch {}
  };

  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (soundTimeoutRef.current) clearTimeout(soundTimeoutRef.current);

    setIsActive(true);
    setEngineOn(true);
    setLightsOn(true);

    // Initial low engine startup hum
    playEngineStartHum();

    // 1 time sound in approx end motion (around 1.55s of a 2.4s motion)
    soundTimeoutRef.current = setTimeout(() => {
      playTrainSound();
    }, 1550);

    // Settle after full motion sequence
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
      title="🚆 Tap to turn rail engine on with natural headlights & end horn sound"
    >
      <div className="relative w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center overflow-visible">
        {/* Ambient Natural Headlight Beam on Ground / Track */}
        {lightsOn && (
          <motion.div
            key={`train-ambient-glow-${tapTrigger}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
              opacity: [0, 0.9, 0.95, 0.9, 0],
              scale: [0.8, 1.25, 1.3, 1.25, 0.9],
            }}
            transition={{ duration: 2.5, times: [0, 0.15, 0.6, 0.85, 1], ease: "easeInOut" }}
            className="absolute bottom-0 inset-x-0 h-32 rounded-full bg-gradient-to-t from-amber-300/30 via-yellow-200/20 to-transparent filter blur-xl pointer-events-none"
          />
        )}

        {/* Train Vibration, Rail Track Rumble & Approach Motion */}
        <motion.div
          key={`train-motion-${tapTrigger}`}
          animate={
            isActive
              ? {
                  scale: [0.85, 1.15, 1.04, 1.08, 1],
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
              {/* Sleek Bullet Train Body Gradient (Aerodynamic Navy/Metallic Blue & White) */}
              <linearGradient id="trainBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e3a8a" />
                <stop offset="25%" stopColor="#3b82f6" />
                <stop offset="50%" stopColor="#60a5fa" />
                <stop offset="75%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#1e3a8a" />
              </linearGradient>

              {/* Tinted Panoramic Train Windshield */}
              <linearGradient id="trainWindshieldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#030712" />
                <stop offset="50%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>

              {/* Natural Warm Xenon Headlight Beam Flare (Crisp Halogen / 4500K) */}
              <radialGradient id="trainNaturalHeadlightGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor="#fffbeb" />
                <stop offset="70%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="rgba(254,240,138,0)" />
              </radialGradient>

              {/* Conical Light Beams casting downwards onto rails */}
              <linearGradient id="trainHeadlightCone" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
                <stop offset="30%" stopColor="rgba(254,240,138,0.75)" />
                <stop offset="75%" stopColor="rgba(253,224,71,0.22)" />
                <stop offset="100%" stopColor="rgba(234,179,8,0)" />
              </linearGradient>
            </defs>

            {/* Railroad Track Sleepers & Steel Rails */}
            <g opacity="0.85">
              {/* Ground Shadow */}
              <ellipse cx="80" cy="146" rx="68" ry="8" fill="rgba(0,0,0,0.6)" filter="blur(4px)" />

              {/* Wooden / Concrete Sleepers (Ties) */}
              <rect x="20" y="142" width="120" height="4" rx="1.5" fill="#475569" stroke="#1e293b" strokeWidth="0.8" />
              <rect x="32" y="136" width="96" height="3" rx="1" fill="#64748b" opacity="0.7" />

              {/* Left & Right Parallel Steel Rails */}
              <line x1="28" y1="148" x2="48" y2="128" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
              <line x1="132" y1="148" x2="112" y2="128" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
              <line x1="28" y1="148" x2="48" y2="128" stroke="#ffffff" strokeWidth="1" opacity="0.6" strokeLinecap="round" />
              <line x1="132" y1="148" x2="112" y2="128" stroke="#ffffff" strokeWidth="1" opacity="0.6" strokeLinecap="round" />
            </g>

            {/* Train Bogie / Wheel Carriage Base */}
            <rect x="36" y="122" width="88" height="14" rx="4" fill="#0f172a" stroke="#020617" strokeWidth="1.5" />
            <circle cx="48" cy="132" r="6" fill="#334155" stroke="#020617" strokeWidth="1" />
            <circle cx="112" cy="132" r="6" fill="#334155" stroke="#020617" strokeWidth="1" />

            {/* Main Aerodynamic Train Nose & Cabin Structure */}
            <path
              d="M 44 26 C 60 18 100 18 116 26 C 132 36 138 60 138 92 C 138 114 132 124 122 126 L 38 126 C 28 124 22 114 22 92 C 22 60 28 36 44 26 Z"
              fill="url(#trainBodyGrad)"
              stroke="#1e3a8a"
              strokeWidth="2"
            />

            {/* High-Speed Red / Orange Speed Stripe Accents */}
            <path
              d="M 23 90 C 45 96 115 96 137 90 L 137 98 C 115 104 45 104 23 98 Z"
              fill="#ef4444"
              stroke="#b91c1c"
              strokeWidth="0.8"
            />

            {/* Roof Pantograph (Power collector on electric rail) */}
            <path d="M 64 18 L 80 8 L 96 18" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />
            <line x1="72" y1="8" x2="88" y2="8" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            {engineOn && (
              <circle cx="80" cy="8" r="3" fill="#67e8f9" filter="drop-shadow(0 0 5px #38bdf8)" opacity="0.8" />
            )}

            {/* Large Aerodynamic Cockpit Windshield */}
            <path
              d="M 46 36 C 60 28 100 28 114 36 C 124 44 126 62 126 72 C 104 76 56 76 34 72 C 34 62 36 44 46 36 Z"
              fill="url(#trainWindshieldGrad)"
              stroke="#0f172a"
              strokeWidth="1.5"
            />
            {/* Windshield Reflection */}
            <polygon points="50,36 64,32 46,70 38,70" fill="rgba(255,255,255,0.22)" />
            <polygon points="76,30 90,30 80,72 70,72" fill="rgba(255,255,255,0.18)" />

            {/* Train Driver Silhouette */}
            <circle cx="62" cy="54" r="5" fill="#020617" opacity="0.6" />
            <rect x="56" y="60" width="12" height="10" rx="2" fill="#020617" opacity="0.6" />

            {/* Front Cowcatcher / Pilot Plow Grille */}
            <polygon points="44,124 80,132 116,124 116,120 44,120" fill="#0f172a" stroke="#334155" strokeWidth="1" />
            <line x1="80" y1="120" x2="80" y2="132" stroke="#64748b" strokeWidth="1.5" />

            {/* Train Locomotive Number Badge */}
            <rect x="70" y="104" width="20" height="7" rx="1.5" fill="#0f172a" stroke="#64748b" strokeWidth="0.8" />
            <text x="80" y="109.5" fontSize="4.5" fontWeight="bold" textAnchor="middle" fill="#f8fafc" fontFamily="monospace">
              TR-99
            </text>

            {/* ========================================================================= */}
            {/* TRIPLE TRAIN HEADLIGHT CLUSTER (TURN ON IN NATURAL COLOR ON SEND/TAP)     */}
            {/* ========================================================================= */}

            {/* 1. TOP CENTER SPOTLIGHT (cx: 80, cy: 26) */}
            <g id="train-top-light">
              <circle cx="80" cy="26" r="4.5" fill={lightsOn ? "#ffffff" : "#cbd5e1"} stroke="#0f172a" strokeWidth="1" />
              <circle cx="80" cy="26" r="2" fill={lightsOn ? "#fffbeb" : "#64748b"} />

              {lightsOn && (
                <motion.g
                  key={`train-top-flare-${tapTrigger}`}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{
                    opacity: [0, 1, 0.95, 1, 0.95, 0],
                    scale: [0.6, 1.4, 1.35, 1.4, 1.35, 0.8],
                  }}
                  transition={{ duration: 2.5, times: [0, 0.12, 0.35, 0.65, 0.88, 1], ease: "easeInOut" }}
                  style={{ transformOrigin: "80px 26px" }}
                >
                  <circle cx="80" cy="26" r="14" fill="url(#trainNaturalHeadlightGlow)" />
                  <circle cx="80" cy="26" r="4" fill="#ffffff" filter="drop-shadow(0 0 6px #ffffff)" />
                  <line x1="56" y1="26" x2="104" y2="26" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
                  <line x1="80" y1="8" x2="80" y2="44" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
                </motion.g>
              )}
            </g>

            {/* 2. LOWER LEFT HEADLIGHT (cx: 38, cy: 110) */}
            <g id="train-left-light">
              <rect x="30" y="104" width="16" height="12" rx="3" fill="#0f172a" stroke="#475569" strokeWidth="1" />
              <circle cx="38" cy="110" r="4.5" fill={lightsOn ? "#ffffff" : "#cbd5e1"} />
              <circle cx="38" cy="110" r="2" fill={lightsOn ? "#fffbeb" : "#64748b"} />

              {lightsOn && (
                <motion.g
                  key={`train-left-flare-${tapTrigger}`}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{
                    opacity: [0, 1, 0.95, 1, 0.95, 0],
                    scale: [0.6, 1.45, 1.4, 1.45, 1.4, 0.8],
                  }}
                  transition={{ duration: 2.5, times: [0, 0.12, 0.35, 0.65, 0.88, 1], ease: "easeInOut" }}
                  style={{ transformOrigin: "38px 110px" }}
                >
                  {/* Forward Optical Conical Light Beam */}
                  <polygon points="38,110 -15,165 70,165" fill="url(#trainHeadlightCone)" opacity="0.88" />
                  <circle cx="38" cy="110" r="14" fill="url(#trainNaturalHeadlightGlow)" />
                  <circle cx="38" cy="110" r="4.5" fill="#ffffff" filter="drop-shadow(0 0 6px #ffffff)" />
                  <line x1="14" y1="110" x2="62" y2="110" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="38" y1="92" x2="38" y2="128" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
                </motion.g>
              )}
            </g>

            {/* 3. LOWER RIGHT HEADLIGHT (cx: 122, cy: 110) */}
            <g id="train-right-light">
              <rect x="114" y="104" width="16" height="12" rx="3" fill="#0f172a" stroke="#475569" strokeWidth="1" />
              <circle cx="122" cy="110" r="4.5" fill={lightsOn ? "#ffffff" : "#cbd5e1"} />
              <circle cx="122" cy="110" r="2" fill={lightsOn ? "#fffbeb" : "#64748b"} />

              {lightsOn && (
                <motion.g
                  key={`train-right-flare-${tapTrigger}`}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{
                    opacity: [0, 1, 0.95, 1, 0.95, 0],
                    scale: [0.6, 1.45, 1.4, 1.45, 1.4, 0.8],
                  }}
                  transition={{ duration: 2.5, times: [0, 0.12, 0.35, 0.65, 0.88, 1], ease: "easeInOut" }}
                  style={{ transformOrigin: "122px 110px" }}
                >
                  {/* Forward Optical Conical Light Beam */}
                  <polygon points="122,110 90,165 175,165" fill="url(#trainHeadlightCone)" opacity="0.88" />
                  <circle cx="122" cy="110" r="14" fill="url(#trainNaturalHeadlightGlow)" />
                  <circle cx="122" cy="110" r="4.5" fill="#ffffff" filter="drop-shadow(0 0 6px #ffffff)" />
                  <line x1="98" y1="110" x2="146" y2="110" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="122" y1="92" x2="122" y2="128" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
                </motion.g>
              )}
            </g>
          </svg>
        </motion.div>
      </div>
    </motion.div>
  );
};
