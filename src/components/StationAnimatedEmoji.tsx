import React, { useEffect, useState, useRef } from "react";
import { motion } from "motion/react";

interface StationAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const StationAnimatedEmoji: React.FC<StationAnimatedEmojiProps> = ({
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

  // 1 time sound in approx end motion: Authentic station departure chime & locomotive horn
  const playStationEndSound = () => {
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

      // 1. Classic Railway Station Departure Melody Chime (C5 -> E5 -> G5 -> C6)
      const playChimeNote = (startTime: number, freq: number, duration: number = 0.28) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(0.045, startTime + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + duration + 0.05);
      };

      playChimeNote(now + 0.00, 523.25, 0.22); // C5
      playChimeNote(now + 0.14, 659.25, 0.22); // E5
      playChimeNote(now + 0.28, 783.99, 0.22); // G5
      playChimeNote(now + 0.42, 1046.50, 0.38); // C6

      // 2. Train Locomotive Departure Air Horn Blast (Rich multi-tone Nathan K3LA / standard train chime chord)
      const hornStart = now + 0.52;
      const h1 = ctx.createOscillator();
      const h2 = ctx.createOscillator();
      const h3 = ctx.createOscillator();
      const hornGain = ctx.createGain();

      h1.type = "sawtooth";
      h2.type = "sawtooth";
      h3.type = "triangle";

      h1.frequency.setValueAtTime(311.13, hornStart); // D#4
      h2.frequency.setValueAtTime(370.00, hornStart); // F#4
      h3.frequency.setValueAtTime(466.16, hornStart); // A#4

      // Smooth envelope with authentic swell and echo release
      hornGain.gain.setValueAtTime(0.001, hornStart);
      hornGain.gain.linearRampToValueAtTime(0.075, hornStart + 0.04);
      hornGain.gain.setValueAtTime(0.075, hornStart + 0.42);
      hornGain.gain.linearRampToValueAtTime(0.0001, hornStart + 0.65);

      const hornFilter = ctx.createBiquadFilter();
      hornFilter.type = "lowpass";
      hornFilter.frequency.setValueAtTime(1400, hornStart);

      h1.connect(hornFilter);
      h2.connect(hornFilter);
      h3.connect(hornFilter);
      hornFilter.connect(hornGain);
      hornGain.connect(ctx.destination);

      h1.start(hornStart);
      h2.start(hornStart);
      h3.start(hornStart);
      h1.stop(hornStart + 0.68);
      h2.stop(hornStart + 0.68);
      h3.stop(hornStart + 0.68);

      activeAudioCleanupRef.current = () => {
        try {
          h1.stop();
          h2.stop();
          h3.stop();
          hornGain.disconnect();
          ctx.close().catch(() => {});
        } catch {
          // ignore
        }
      };
    } catch {
      // AudioContext unavailable
    }
  };

  // Subtle rail vehicle engine start hum and traction motor power-up
  const playEngineStartHum = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;

      // Low frequency diesel / electric locomotive idle rumble
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = "triangle";
      osc2.type = "sawtooth";

      osc1.frequency.setValueAtTime(48, now);
      osc1.frequency.linearRampToValueAtTime(75, now + 0.9);
      osc1.frequency.linearRampToValueAtTime(60, now + 1.8);

      osc2.frequency.setValueAtTime(96, now);
      osc2.frequency.linearRampToValueAtTime(150, now + 0.9);
      osc2.frequency.linearRampToValueAtTime(120, now + 1.8);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.035, now + 0.2);
      gain.gain.setValueAtTime(0.035, now + 1.2);
      gain.gain.linearRampToValueAtTime(0.0001, now + 1.8);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(450, now);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.85);
      osc2.stop(now + 1.85);
    } catch {}
  };

  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (soundTimeoutRef.current) clearTimeout(soundTimeoutRef.current);

    setIsActive(true);
    setEngineOn(true);
    setLightsOn(true);

    // Initial mechanical engine startup hum & vibration
    playEngineStartHum();

    // 1 time sound in approx end motion (at ~1.85s of a 2.8s motion)
    soundTimeoutRef.current = setTimeout(() => {
      playStationEndSound();
    }, 1850);

    // Settle after full motion sequence
    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
      setEngineOn(false);
      setLightsOn(false);
    }, 2800);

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
      whileTap={{ scale: 0.94 }}
      whileHover={{ scale: 1.04 }}
      className={`relative inline-flex items-center justify-center cursor-pointer select-none group my-2 ${className}`}
      title="🚉 Railway Station: Rail vehicles engine on, natural color headlights, 1-time end departure sound"
    >
      <div className="relative w-44 h-44 sm:w-48 sm:h-48 flex items-center justify-center overflow-visible">
        {/* Ambient Ground / Platform Headlight Beam Glow */}
        {lightsOn && (
          <motion.div
            key={`station-ambient-glow-${tapTrigger}`}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{
              opacity: [0, 0.92, 0.96, 0.9, 0],
              scale: [0.85, 1.25, 1.3, 1.2, 0.9],
            }}
            transition={{
              duration: 2.8,
              times: [0, 0.15, 0.65, 0.88, 1],
              ease: "easeInOut",
            }}
            className="absolute bottom-0 inset-x-0 h-36 rounded-full bg-gradient-to-t from-amber-300/30 via-yellow-200/20 to-transparent filter blur-xl pointer-events-none"
          />
        )}

        {/* Engine Vibration, Suspension Settling & Startup Motion */}
        <motion.div
          key={`station-motion-${tapTrigger}`}
          animate={
            isActive
              ? {
                  scale: [0.96, 1.05, 1.02, 1.04, 1],
                  y: [2, -3, 1, -0.5, 0],
                  x: [0, -0.8, 0.8, -0.4, 0.4, 0],
                }
              : { scale: 1, y: 0, x: 0 }
          }
          transition={{ duration: 2.8, ease: "easeOut" }}
          className="relative w-full h-full flex items-center justify-center will-change-transform"
        >
          <svg
            viewBox="0 0 180 180"
            className="w-full h-full filter drop-shadow-[0_12px_28px_rgba(0,0,0,0.55)] overflow-visible"
          >
            <defs>
              {/* 1. Station Platform Canopy Gradient */}
              <linearGradient id="stationRoofGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="50%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              {/* 2. Platform Concrete Gradient */}
              <linearGradient id="stationPlatformGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#94a3b8" />
                <stop offset="50%" stopColor="#64748b" />
                <stop offset="100%" stopColor="#475569" />
              </linearGradient>

              {/* 3. Train Body Gradient (Sleek Metallic Blue & Silver) */}
              <linearGradient id="stationTrainBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e3a8a" />
                <stop offset="25%" stopColor="#2563eb" />
                <stop offset="50%" stopColor="#3b82f6" />
                <stop offset="75%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#1e3a8a" />
              </linearGradient>

              {/* 4. Streamlined Train Front Nose Gradient */}
              <linearGradient id="stationTrainNoseGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="40%" stopColor="#f1f5f9" />
                <stop offset="85%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#94a3b8" />
              </linearGradient>

              {/* 5. Tinted Windshield Glass */}
              <linearGradient id="stationWindshieldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#030712" />
                <stop offset="50%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>

              {/* 6. Natural Warm Xenon / Halogen Headlight Projector Flare (4500K Crisp Warm White) */}
              <radialGradient id="stationHeadlightGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="30%" stopColor="#fffbeb" />
                <stop offset="65%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="rgba(254, 240, 138, 0)" />
              </radialGradient>

              {/* 7. Conical Natural Headlight Beams Projecting Down the Track */}
              <linearGradient id="stationHeadlightBeam" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.98)" />
                <stop offset="25%" stopColor="rgba(254, 240, 138, 0.8)" />
                <stop offset="70%" stopColor="rgba(253, 224, 71, 0.25)" />
                <stop offset="100%" stopColor="rgba(234, 179, 8, 0)" />
              </linearGradient>

              {/* 8. Passenger Cabin Interior Glow */}
              <linearGradient id="stationCabinGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>

            {/* ============================================================= */}
            {/* 1. RAILWAY STATION STRUCTURE & PLATFORM (🚉)                  */}
            {/* ============================================================= */}

            {/* Station Sky / Backdrop Soft Atmosphere */}
            <rect x="10" y="14" width="160" height="152" rx="14" fill="#0f172a" />
            <rect x="10" y="14" width="160" height="152" rx="14" fill="url(#stationRoofGrad)" opacity="0.4" />

            {/* Station Canopy Roof & Overhang Structure */}
            <g id="station-canopy">
              {/* Canopy Top Plate */}
              <polygon points="8,16 172,16 164,36 16,36" fill="url(#stationRoofGrad)" stroke="#475569" strokeWidth="1" />
              {/* Canopy Fascia Trim (Iconic Station Red / Navy Trim) */}
              <polygon points="16,36 164,36 162,42 18,42" fill="#ef4444" />
              <line x1="18" y1="42" x2="162" y2="42" stroke="#ffffff" strokeWidth="0.8" opacity="0.7" />

              {/* Roof Trusses & Cross-Beams */}
              {[30, 60, 90, 120, 150].map((tx) => (
                <line key={`truss-${tx}`} x1={tx} y1="20" x2={tx} y2="34" stroke="#64748b" strokeWidth="1.2" />
              ))}

              {/* Station Shelter Support Pillars */}
              <rect x="18" y="42" width="6" height="74" fill="#334155" stroke="#1e293b" strokeWidth="0.6" />
              <rect x="156" y="42" width="6" height="74" fill="#334155" stroke="#1e293b" strokeWidth="0.6" />

              {/* Overhead Station Lamps */}
              {[45, 90, 135].map((lx) => (
                <g key={`lamp-${lx}`}>
                  <rect x={lx - 1} y="36" width="2" height="7" fill="#64748b" />
                  <ellipse cx={lx} cy="43" rx="4" ry="2" fill="#334155" />
                  {/* Lamp Bulb / Glow */}
                  <circle cx={lx} cy="44" r="1.8" fill={lightsOn ? "#ffffff" : "#94a3b8"} />
                  {lightsOn && (
                    <circle cx={lx} cy="44" r="5" fill="#fef08a" opacity="0.4" filter="blur(1.5px)" />
                  )}
                </g>
              ))}

              {/* Station Clock & Departure Board */}
              <g transform="translate(90, 38)">
                <rect x="-18" y="0" width="36" height="13" rx="2" fill="#020617" stroke="#475569" strokeWidth="0.8" />
                <rect x="-16" y="2" width="32" height="9" rx="1" fill="#0f172a" />
                {/* Station Clock Face */}
                <circle cx="-9" cy="6.5" r="3.2" fill="#f8fafc" stroke="#0f172a" strokeWidth="0.5" />
                <line x1="-9" y1="6.5" x2="-9" y2="4.5" stroke="#0f172a" strokeWidth="0.6" />
                <line x1="-9" y1="6.5" x2="-7.5" y2="6.5" stroke="#0f172a" strokeWidth="0.6" />
                {/* Digital Destination Board: "STATION" */}
                <text x="2" y="9" fill={lightsOn ? "#22c55e" : "#64748b"} fontSize="4.5" fontFamily="monospace" fontWeight="bold">
                  STN
                </text>
              </g>
            </g>

            {/* Station Overhead Catenary (Electric Wire) */}
            <line x1="10" y1="52" x2="170" y2="52" stroke="#64748b" strokeWidth="1" strokeDasharray="4,2" opacity="0.7" />
            <line x1="10" y1="58" x2="170" y2="58" stroke="#94a3b8" strokeWidth="1.2" />

            {/* Station Platform Floor (Right Platform) */}
            <polygon points="126,88 174,88 174,152 116,152" fill="url(#stationPlatformGrad)" stroke="#334155" strokeWidth="0.8" />
            {/* Tactile Yellow Platform Safety Warning Line */}
            <polygon points="126,88 132,88 122,152 116,152" fill="#eab308" stroke="#ca8a04" strokeWidth="0.5" />
            {/* Platform Edge Drop Shadow onto Track */}
            <line x1="126" y1="88" x2="116" y2="152" stroke="#0f172a" strokeWidth="2.5" />

            {/* Track Bed, Concrete Sleepers, and Steel Rails */}
            <g id="station-tracks">
              {/* Sleepers */}
              {[100, 112, 124, 136, 148, 160].map((sy, i) => (
                <polygon
                  key={`sleeper-${i}`}
                  points={`14,${sy} 116,${sy} 113,${sy + 5} 12,${sy + 5}`}
                  fill="#334155"
                  stroke="#1e293b"
                  strokeWidth="0.6"
                />
              ))}

              {/* Steel Rails */}
              <line x1="28" y1="88" x2="18" y2="166" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
              <line x1="28" y1="88" x2="18" y2="166" stroke="#ffffff" strokeWidth="1" opacity="0.8" />

              <line x1="98" y1="88" x2="88" y2="166" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
              <line x1="98" y1="88" x2="88" y2="166" stroke="#ffffff" strokeWidth="1" opacity="0.8" />
            </g>

            {/* ============================================================= */}
            {/* 2. RAIL VEHICLE (PASSENGER TRAIN AT STATION PLATFORM)          */}
            {/* ============================================================= */}
            <g id="station-train">
              {/* Ground Shadow underneath Train Body */}
              <ellipse cx="62" cy="148" rx="46" ry="7" fill="rgba(0,0,0,0.6)" filter="blur(3px)" />

              {/* Train Under-Chassis & Bogie Assemblies */}
              <rect x="26" y="132" width="74" height="12" rx="2" fill="#0f172a" stroke="#1e293b" strokeWidth="0.8" />
              {/* Steel Wheels */}
              <circle cx="34" cy="144" r="6" fill="#475569" stroke="#0f172a" strokeWidth="1" />
              <circle cx="34" cy="144" r="3.5" fill="#94a3b8" />
              <circle cx="50" cy="144" r="6" fill="#475569" stroke="#0f172a" strokeWidth="1" />
              <circle cx="50" cy="144" r="3.5" fill="#94a3b8" />
              <circle cx="76" cy="144" r="6" fill="#475569" stroke="#0f172a" strokeWidth="1" />
              <circle cx="76" cy="144" r="3.5" fill="#94a3b8" />
              <circle cx="92" cy="144" r="6" fill="#475569" stroke="#0f172a" strokeWidth="1" />
              <circle cx="92" cy="144" r="3.5" fill="#94a3b8" />

              {/* Roof Pantograph (Connecting to Overhead Wire at y=58) */}
              <g id="train-pantograph">
                <rect x="52" y="66" width="22" height="3" fill="#1e293b" />
                <line x1="56" y1="66" x2="63" y2="58" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="70" y1="66" x2="63" y2="58" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="58" y1="58" x2="68" y2="58" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
                {/* Electric Contact Spark / Glow during engine startup */}
                {engineOn && (
                  <circle cx="63" cy="58" r="3" fill="#60a5fa" opacity="0.8" filter="blur(1px)" />
                )}
              </g>

              {/* Train Main Car Body */}
              <rect x="22" y="68" width="82" height="66" rx="8" fill="url(#stationTrainBodyGrad)" stroke="#1e293b" strokeWidth="1.2" />

              {/* Streamlined Train Front Nose (Aerodynamic White/Silver Cab) */}
              <path
                d="M 28 72 
                   C 28 72, 63 68, 98 72 
                   C 102 72, 102 128, 98 132 
                   C 63 134, 28 132, 28 132 
                   C 24 128, 24 72, 28 72 Z"
                fill="url(#stationTrainNoseGrad)"
                stroke="#64748b"
                strokeWidth="1"
              />

              {/* Royal Blue / Crimson Speed Livery Bands */}
              <rect x="25" y="96" width="76" height="8" fill="#1e3a8a" />
              <rect x="25" y="104" width="76" height="3" fill="#ef4444" />
              <rect x="25" y="122" width="76" height="5" fill="#1e3a8a" />

              {/* Streamlined Panoramic Driver Cab Windshield */}
              <path
                d="M 32 75 
                   C 36 73, 63 72, 94 75 
                   C 98 76, 96 93, 93 94 
                   C 63 95, 33 94, 33 94 
                   C 30 93, 30 76, 32 75 Z"
                fill="url(#stationWindshieldGrad)"
                stroke="#0f172a"
                strokeWidth="1.2"
              />

              {/* Windshield Wiper & Driver Silhouette */}
              <line x1="50" y1="94" x2="44" y2="82" stroke="#0f172a" strokeWidth="0.8" />
              <line x1="76" y1="94" x2="70" y2="82" stroke="#0f172a" strokeWidth="0.8" />
              <circle cx="58" cy="85" r="3" fill="#0f172a" opacity="0.85" />

              {/* Passenger Side Windows & Doors Aligned with Station Platform */}
              {[38, 54, 70, 86].map((wx, i) => (
                <g key={`win-${i}`}>
                  <rect
                    x={wx - 5}
                    y="109"
                    width="10"
                    height="11"
                    rx="1.5"
                    fill={engineOn ? "url(#stationCabinGlow)" : "url(#stationWindshieldGrad)"}
                    stroke="#0f172a"
                    strokeWidth="0.8"
                  />
                  {engineOn && (
                    <circle cx={wx} cy="114" r="1.8" fill="#0f172a" opacity="0.75" />
                  )}
                </g>
              ))}

              {/* Platform Boarding Door Outline */}
              <rect x="88" y="98" width="12" height="34" rx="1.5" fill="none" stroke="#475569" strokeWidth="0.8" strokeDasharray="2,2" />

              {/* Front Coupler / Cowcatcher on Low Nose */}
              <polygon points="56,134 70,134 68,142 58,142" fill="#1e293b" stroke="#0f172a" strokeWidth="0.8" />

              {/* ============================================================= */}
              {/* 3. HEADLIGHTS & NATURAL COLOR BEAMS                            */}
              {/* ============================================================= */}

              {/* Forward Natural Halogen Headlight Cones on Track / Platform */}
              {lightsOn && (
                <g id="station-headlight-beams">
                  {/* Left Headlight Downward Projector Beam */}
                  <polygon
                    points="42,126 12,176 56,176 46,126"
                    fill="url(#stationHeadlightBeam)"
                    opacity="0.9"
                  />
                  {/* Right Headlight Downward Projector Beam */}
                  <polygon
                    points="84,126 54,176 102,176 88,126"
                    fill="url(#stationHeadlightBeam)"
                    opacity="0.9"
                  />
                  {/* Center High-Beam Spotlight */}
                  <polygon
                    points="63,73 24,168 102,168 63,73"
                    fill="url(#stationHeadlightBeam)"
                    opacity="0.5"
                  />
                </g>
              )}

              {/* Dual Main Headlight Housings (Left & Right) */}
              <g id="station-headlights">
                {/* Left Headlight */}
                <circle cx="44" cy="126" r="4.5" fill="#0f172a" stroke="#334155" strokeWidth="0.8" />
                <circle cx="44" cy="126" r="3.2" fill={lightsOn ? "#ffffff" : "#cbd5e1"} stroke="#64748b" strokeWidth="0.5" />
                <circle cx="44" cy="126" r="2" fill={lightsOn ? "#fffbeb" : "#94a3b8"} />

                {/* Right Headlight */}
                <circle cx="82" cy="126" r="4.5" fill="#0f172a" stroke="#334155" strokeWidth="0.8" />
                <circle cx="82" cy="126" r="3.2" fill={lightsOn ? "#ffffff" : "#cbd5e1"} stroke="#64748b" strokeWidth="0.5" />
                <circle cx="82" cy="126" r="2" fill={lightsOn ? "#fffbeb" : "#94a3b8"} />

                {/* Top Cab Center Marker / Spotlight */}
                <circle cx="63" cy="73" r="3" fill="#0f172a" stroke="#334155" strokeWidth="0.6" />
                <circle cx="63" cy="73" r="2" fill={lightsOn ? "#ffffff" : "#cbd5e1"} />

                {/* Natural Warm Glow Flares when Lights are ON */}
                {lightsOn && (
                  <g>
                    {/* Left Headlight Natural Flare */}
                    <circle cx="44" cy="126" r="7" fill="url(#stationHeadlightGlow)" filter="blur(1px)" />
                    <circle cx="44" cy="126" r="14" fill="#fef08a" opacity="0.6" filter="blur(3.5px)" />
                    <circle cx="44" cy="126" r="2" fill="#ffffff" />

                    {/* Right Headlight Natural Flare */}
                    <circle cx="82" cy="126" r="7" fill="url(#stationHeadlightGlow)" filter="blur(1px)" />
                    <circle cx="82" cy="126" r="14" fill="#fef08a" opacity="0.6" filter="blur(3.5px)" />
                    <circle cx="82" cy="126" r="2" fill="#ffffff" />

                    {/* Top Spotlight Flare */}
                    <circle cx="63" cy="73" r="5" fill="url(#stationHeadlightGlow)" filter="blur(1px)" />
                    <circle cx="63" cy="73" r="10" fill="#fef08a" opacity="0.5" filter="blur(2.5px)" />
                  </g>
                )}
              </g>
            </g>
          </svg>
        </motion.div>
      </div>
    </motion.div>
  );
};
