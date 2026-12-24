import React, { useEffect, useState, useRef } from "react";
import { motion } from "motion/react";

interface MetroAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const MetroAnimatedEmoji: React.FC<MetroAnimatedEmojiProps> = ({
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

  // Play subway station arrival chime and air brake hiss (1 time in approx end motion)
  const playMetroSound = () => {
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

      // Classic harmonic dual-tone Metro transit chime (523.25Hz [C5] -> 659.25Hz [E5])
      const playChimeNote = (freq: number, startTime: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(0.09, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + duration + 0.05);
      };

      // 2-tone melodic metro door / arrival chime
      playChimeNote(523.25, now, 0.35);
      playChimeNote(659.25, now + 0.18, 0.45);

      // Soft air brake decompression hiss at stopping
      const bufferSize = ctx.sampleRate * 0.35;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1400, now + 0.2);
      filter.Q.setValueAtTime(2.0, now + 0.2);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.001, now + 0.2);
      noiseGain.gain.linearRampToValueAtTime(0.035, now + 0.25);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

      whiteNoise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      whiteNoise.start(now + 0.2);
      whiteNoise.stop(now + 0.6);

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

  // Play VVVF electric metro motor whine startup
  const playMetroEngineWhine = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;

      // Modern VVVF inverter induction motor pitch stepping
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.setValueAtTime(240, now + 0.2);
      osc.frequency.setValueAtTime(360, now + 0.4);
      osc.frequency.linearRampToValueAtTime(520, now + 1.1);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.035, now + 0.1);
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

    playMetroEngineWhine();

    // 1 time sound in approx end motion (at ~1.55s into the 2.5s motion)
    soundTimeoutRef.current = setTimeout(() => {
      playMetroSound();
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
      title="🚇 Tap to turn metro engine on with natural headlights & arrival chime sound"
    >
      <div className="relative w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center overflow-visible">
        {/* Ambient Natural Warm Glow emerging from subway tunnel */}
        {lightsOn && (
          <motion.div
            key={`metro-ambient-glow-${tapTrigger}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
              opacity: [0, 0.9, 0.95, 0.9, 0],
              scale: [0.8, 1.25, 1.3, 1.25, 0.9],
            }}
            transition={{ duration: 2.5, times: [0, 0.15, 0.6, 0.85, 1], ease: "easeInOut" }}
            className="absolute bottom-0 inset-x-0 h-32 rounded-full bg-gradient-to-t from-amber-300/30 via-yellow-200/20 to-transparent filter blur-xl pointer-events-none"
          />
        )}

        {/* Metro Emerging from Subway Tunnel Motion */}
        <motion.div
          key={`metro-motion-${tapTrigger}`}
          animate={
            isActive
              ? {
                  scale: [0.84, 1.16, 1.04, 1.07, 1],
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
              {/* Underground Subway Tunnel Portal Gradient */}
              <radialGradient id="metroTunnelGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="70%" stopColor="#090d16" />
                <stop offset="100%" stopColor="#020617" />
              </radialGradient>

              {/* Metallic Stainless Steel Subway Car Body */}
              <linearGradient id="metroBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#475569" />
                <stop offset="25%" stopColor="#94a3b8" />
                <stop offset="50%" stopColor="#e2e8f0" />
                <stop offset="75%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#475569" />
              </linearGradient>

              {/* Tinted Metro Front Windshield */}
              <linearGradient id="metroWindshieldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#020617" />
                <stop offset="50%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>

              {/* Natural Warm Xenon Headlight Beam Flare */}
              <radialGradient id="metroNaturalHeadlightGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor="#fffbeb" />
                <stop offset="70%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="rgba(254,240,138,0)" />
              </radialGradient>

              {/* Conical Light Beams casting downwards onto rails */}
              <linearGradient id="metroHeadlightCone" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
                <stop offset="30%" stopColor="rgba(254,240,138,0.75)" />
                <stop offset="75%" stopColor="rgba(253,224,71,0.22)" />
                <stop offset="100%" stopColor="rgba(234,179,8,0)" />
              </linearGradient>

              {/* Glowing Passenger Window Gradient */}
              <linearGradient id="metroWindowGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>

            {/* Circular Subway Tunnel Portal Background Wall */}
            <circle cx="80" cy="80" r="76" fill="url(#metroTunnelGrad)" stroke="#1e293b" strokeWidth="2.5" />
            <circle cx="80" cy="80" r="72" fill="none" stroke="#334155" strokeWidth="1" strokeDasharray="6,4" />

            {/* Underground Third Rail & Steel Tracks */}
            <g opacity="0.9">
              <ellipse cx="80" cy="144" rx="60" ry="8" fill="rgba(0,0,0,0.7)" filter="blur(4px)" />
              <rect x="26" y="140" width="108" height="4" rx="1.5" fill="#334155" />
              {/* Left & Right Rails */}
              <line x1="34" y1="146" x2="52" y2="128" stroke="#94a3b8" strokeWidth="2.8" strokeLinecap="round" />
              <line x1="126" y1="146" x2="108" y2="128" stroke="#94a3b8" strokeWidth="2.8" strokeLinecap="round" />
              <line x1="34" y1="146" x2="52" y2="128" stroke="#ffffff" strokeWidth="1" opacity="0.6" strokeLinecap="round" />
              <line x1="126" y1="146" x2="108" y2="128" stroke="#ffffff" strokeWidth="1" opacity="0.6" strokeLinecap="round" />
            </g>

            {/* Metro Undercarriage Bogie */}
            <rect x="36" y="122" width="88" height="14" rx="3" fill="#0f172a" stroke="#020617" strokeWidth="1.5" />

            {/* Main Metro Car Profile (Modern Boxy Stainless Steel with Curved Edges) */}
            <rect
              x="26"
              y="28"
              width="108"
              height="96"
              rx="18"
              fill="url(#metroBodyGrad)"
              stroke="#334155"
              strokeWidth="2"
            />

            {/* Iconic Transit Red/Orange Subway Line Identity Stripe */}
            <rect x="26" y="86" width="108" height="10" fill="#dc2626" />
            <line x1="26" y1="86" x2="134" y2="86" stroke="#991b1b" strokeWidth="0.8" />
            <line x1="26" y1="96" x2="134" y2="96" stroke="#991b1b" strokeWidth="0.8" />

            {/* Top Route Line Destination LED Screen */}
            <rect x="46" y="32" width="68" height="12" rx="3" fill="#0f172a" stroke="#475569" strokeWidth="0.8" />
            <text x="80" y="41" fontSize="6.5" fontWeight="bold" textAnchor="middle" fill="#ef4444" fontFamily="monospace">
              M LINE 1
            </text>

            {/* Front Wide Panoramic Subway Windshield */}
            <rect
              x="34"
              y="48"
              width="92"
              height="34"
              rx="6"
              fill="url(#metroWindshieldGrad)"
              stroke="#0f172a"
              strokeWidth="1.5"
            />

            {/* Windshield Center Divider & Reflection */}
            <line x1="80" y1="48" x2="80" y2="82" stroke="#0f172a" strokeWidth="1.5" />
            <polygon points="38,50 50,50 42,80 36,80" fill="rgba(255,255,255,0.22)" />
            <polygon points="84,50 96,50 88,80 82,80" fill="rgba(255,255,255,0.18)" />

            {/* Driver Silhouette & Controls */}
            <circle cx="56" cy="62" r="5" fill="#020617" opacity="0.65" />
            <rect x="50" y="68" width="12" height="10" rx="2" fill="#020617" opacity="0.65" />
            {/* Control Console */}
            <line x1="42" y1="78" x2="72" y2="78" stroke="#38bdf8" strokeWidth="1" opacity="0.8" />

            {/* Subway Emergency Intercom / Front Coupler */}
            <rect x="74" y="118" width="12" height="8" rx="2" fill="#0f172a" stroke="#334155" strokeWidth="1" />
            <circle cx="80" cy="122" r="2.5" fill="#64748b" />

            {/* Metro Logo / System Emblem */}
            <circle cx="80" cy="104" r="5.5" fill="#dc2626" stroke="#ffffff" strokeWidth="1" />
            <text x="80" y="107" fontSize="5.5" fontWeight="900" textAnchor="middle" fill="#ffffff" fontFamily="sans-serif">
              M
            </text>

            {/* ========================================================================= */}
            {/* DUAL FRONT METRO HEADLIGHTS (TURN ON IN NATURAL CRISP COLOR ON SEND/TAP)  */}
            {/* ========================================================================= */}

            {/* --- LEFT HEADLIGHT (cx: 44, cy: 104) --- */}
            <g id="metro-left-headlight">
              <rect x="36" y="98" width="16" height="12" rx="3" fill="#0f172a" stroke="#475569" strokeWidth="1" />
              <circle cx="44" cy="104" r="4.5" fill={lightsOn ? "#ffffff" : "#cbd5e1"} />
              <circle cx="44" cy="104" r="2" fill={lightsOn ? "#fffbeb" : "#64748b"} />

              {lightsOn && (
                <motion.g
                  key={`metro-left-flare-${tapTrigger}`}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{
                    opacity: [0, 1, 0.95, 1, 0.95, 0],
                    scale: [0.6, 1.45, 1.4, 1.45, 1.4, 0.8],
                  }}
                  transition={{ duration: 2.5, times: [0, 0.12, 0.35, 0.65, 0.88, 1], ease: "easeInOut" }}
                  style={{ transformOrigin: "44px 104px" }}
                >
                  <polygon points="44,104 -10,165 72,165" fill="url(#metroHeadlightCone)" opacity="0.88" />
                  <circle cx="44" cy="104" r="14" fill="url(#metroNaturalHeadlightGlow)" />
                  <circle cx="44" cy="104" r="4.5" fill="#ffffff" filter="drop-shadow(0 0 6px #ffffff)" />
                  <line x1="20" y1="104" x2="68" y2="104" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="44" y1="84" x2="44" y2="124" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
                </motion.g>
              )}
            </g>

            {/* --- RIGHT HEADLIGHT (cx: 116, cy: 104) --- */}
            <g id="metro-right-headlight">
              <rect x="108" y="98" width="16" height="12" rx="3" fill="#0f172a" stroke="#475569" strokeWidth="1" />
              <circle cx="116" cy="104" r="4.5" fill={lightsOn ? "#ffffff" : "#cbd5e1"} />
              <circle cx="116" cy="104" r="2" fill={lightsOn ? "#fffbeb" : "#64748b"} />

              {lightsOn && (
                <motion.g
                  key={`metro-right-flare-${tapTrigger}`}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{
                    opacity: [0, 1, 0.95, 1, 0.95, 0],
                    scale: [0.6, 1.45, 1.4, 1.45, 1.4, 0.8],
                  }}
                  transition={{ duration: 2.5, times: [0, 0.12, 0.35, 0.65, 0.88, 1], ease: "easeInOut" }}
                  style={{ transformOrigin: "116px 104px" }}
                >
                  <polygon points="116,104 88,165 170,165" fill="url(#metroHeadlightCone)" opacity="0.88" />
                  <circle cx="116" cy="104" r="14" fill="url(#metroNaturalHeadlightGlow)" />
                  <circle cx="116" cy="104" r="4.5" fill="#ffffff" filter="drop-shadow(0 0 6px #ffffff)" />
                  <line x1="92" y1="104" x2="140" y2="104" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="116" y1="84" x2="116" y2="124" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
                </motion.g>
              )}
            </g>

            {/* Red Tail Marker Lights on Top Corners */}
            <circle cx="34" cy="34" r="2.5" fill="#ef4444" />
            <circle cx="126" cy="34" r="2.5" fill="#ef4444" />
          </svg>
        </motion.div>
      </div>
    </motion.div>
  );
};
