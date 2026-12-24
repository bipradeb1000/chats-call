import React, { useEffect, useState, useRef } from "react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";
import { motion } from "motion/react";

interface MotorcycleSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const MotorcycleSideAnimatedEmoji: React.FC<MotorcycleSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [lightsOn, setLightsOn] = useState(false);
  const [showBrakeDust, setShowBrakeDust] = useState(false);

  const activeAudioCleanupRef = useRef<(() => void) | null>(null);
  const timeoutsRef = useRef<NodeJS.Timeout[]>([]);

  const clearAllTimeouts = () => {
    timeoutsRef.current.forEach((t) => clearTimeout(t));
    timeoutsRef.current = [];
  };

  const playMotorcycleAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. HAYABUSA STARTER MOTOR CRANK (0.15s - 0.7s)
      const starterOsc = ctx.createOscillator();
      const starterGain = ctx.createGain();
      starterOsc.type = "sawtooth";
      starterOsc.frequency.setValueAtTime(45, now + 0.15);
      starterOsc.frequency.linearRampToValueAtTime(110, now + 0.55);
      starterOsc.frequency.linearRampToValueAtTime(180, now + 0.7);

      starterGain.gain.setValueAtTime(0.001, now + 0.15);
      starterGain.gain.linearRampToValueAtTime(0.04, now + 0.25);
      starterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

      starterOsc.connect(starterGain);
      starterGain.connect(ctx.destination);
      starterOsc.start(now + 0.15);
      starterOsc.stop(now + 0.75);

      // 2. HAYABUSA 1,340cc 4-CYLINDER ENGINE REVVING & ACCELERATION (0.65s - 9.2s)
      const engineStart = now + 0.65;
      const engineDuration = 8.6;

      const carrier = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();
      const engineFilter = ctx.createBiquadFilter();
      const engineGain = ctx.createGain();

      carrier.type = "sawtooth";
      sub.type = "triangle";
      mod.type = "sine";

      // Superbike 4-cylinder engine pitch progression
      carrier.frequency.setValueAtTime(90, engineStart);
      carrier.frequency.linearRampToValueAtTime(160, engineStart + 0.6);
      carrier.frequency.linearRampToValueAtTime(320, engineStart + 2.5); // High speed scream
      carrier.frequency.linearRampToValueAtTime(360, engineStart + 4.5);
      carrier.frequency.linearRampToValueAtTime(290, engineStart + 6.0);
      carrier.frequency.linearRampToValueAtTime(140, engineStart + 7.8);
      carrier.frequency.linearRampToValueAtTime(85, engineStart + 8.3);

      sub.frequency.setValueAtTime(45, engineStart);
      sub.frequency.linearRampToValueAtTime(80, engineStart + 0.6);
      sub.frequency.linearRampToValueAtTime(160, engineStart + 2.5);
      sub.frequency.linearRampToValueAtTime(42, engineStart + 8.3);

      mod.frequency.setValueAtTime(25, engineStart);
      mod.frequency.linearRampToValueAtTime(70, engineStart + 3.0);
      mod.frequency.linearRampToValueAtTime(22, engineStart + 8.3);

      modGain.gain.setValueAtTime(30, engineStart);
      modGain.gain.linearRampToValueAtTime(90, engineStart + 3.0);
      modGain.gain.linearRampToValueAtTime(20, engineStart + 8.3);

      mod.connect(modGain);
      modGain.connect(carrier.frequency);

      engineFilter.type = "lowpass";
      engineFilter.frequency.setValueAtTime(700, engineStart);
      engineFilter.frequency.linearRampToValueAtTime(2400, engineStart + 3.0);
      engineFilter.frequency.linearRampToValueAtTime(600, engineStart + 8.3);
      engineFilter.Q.setValueAtTime(3.5, engineStart);

      engineGain.gain.setValueAtTime(0.001, engineStart);
      engineGain.gain.linearRampToValueAtTime(0.055, engineStart + 0.25);
      engineGain.gain.setValueAtTime(0.055, engineStart + 7.8);
      engineGain.gain.linearRampToValueAtTime(0.0001, engineStart + engineDuration);

      carrier.connect(engineFilter);
      sub.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(ctx.destination);

      carrier.start(engineStart);
      sub.start(engineStart);
      mod.start(engineStart);

      carrier.stop(engineStart + engineDuration);
      sub.stop(engineStart + engineDuration);
      mod.stop(engineStart + engineDuration);

      // 3. HAYABUSA DUAL HIGH-PITCH SPORT HORN (Horn 1 at 3.8s, Horn 2 at 6.8s)
      const playHayabusaHorn = (hornTime: number) => {
        const h1 = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const hGain = ctx.createGain();

        h1.type = "sawtooth";
        h2.type = "triangle";

        h1.frequency.setValueAtTime(440, hornTime); // A4
        h2.frequency.setValueAtTime(554.37, hornTime); // C#5

        hGain.gain.setValueAtTime(0.001, hornTime);
        hGain.gain.linearRampToValueAtTime(0.07, hornTime + 0.02);
        hGain.gain.setValueAtTime(0.07, hornTime + 0.18);
        hGain.gain.linearRampToValueAtTime(0.0001, hornTime + 0.24);

        h1.connect(hGain);
        h2.connect(hGain);
        hGain.connect(ctx.destination);

        h1.start(hornTime);
        h2.start(hornTime);
        h1.stop(hornTime + 0.25);
        h2.stop(hornTime + 0.25);
      };

      playHayabusaHorn(now + 3.8);
      playHayabusaHorn(now + 6.8);

      // 4. DISC BRAKE FRICTION & TYRE SCREECH STOP (at 8.25s)
      const brakeTime = now + 8.25;
      const brakeDuration = 0.65;

      const noiseBufferSize = Math.floor(ctx.sampleRate * brakeDuration);
      const noiseBuffer = ctx.createBuffer(1, noiseBufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const brakeNoise = ctx.createBufferSource();
      brakeNoise.buffer = noiseBuffer;

      const brakeFilter = ctx.createBiquadFilter();
      brakeFilter.type = "bandpass";
      brakeFilter.frequency.setValueAtTime(3400, brakeTime);
      brakeFilter.frequency.linearRampToValueAtTime(1200, brakeTime + brakeDuration * 0.85);
      brakeFilter.Q.setValueAtTime(5.5, brakeTime);

      const brakeGain = ctx.createGain();
      brakeGain.gain.setValueAtTime(0.001, brakeTime);
      brakeGain.gain.linearRampToValueAtTime(0.065, brakeTime + 0.04);
      brakeGain.gain.linearRampToValueAtTime(0.0001, brakeTime + brakeDuration);

      brakeNoise.connect(brakeFilter);
      brakeFilter.connect(brakeGain);
      brakeGain.connect(ctx.destination);

      brakeNoise.start(brakeTime);
      brakeNoise.stop(brakeTime + brakeDuration + 0.05);

      activeAudioCleanupRef.current = () => {
        try {
          starterOsc.stop();
          carrier.stop();
          sub.stop();
          mod.stop();
          brakeNoise.stop();
          starterGain.disconnect();
          engineGain.disconnect();
          brakeGain.disconnect();
        } catch {}
      };
    } catch {}
  };

  useEffect(() => {
    if (tapTrigger === 0) return;
    clearAllTimeouts();

    setIsActive(true);
    setLightsOn(false);
    setShowBrakeDust(false);

    playMotorcycleAudio();

    // 1. Turn on head-back lights in natural color (1.2s)
    const t1 = setTimeout(() => {
      setLightsOn(true);
    }, 1200);

    // 2. Return to start position and brake with tyre dust (8.3s)
    const t2 = setTimeout(() => {
      setShowBrakeDust(true);
    }, 8300);

    // 3. Settle sequence (9.4s)
    const t3 = setTimeout(() => {
      setIsActive(false);
      setShowBrakeDust(false);
      setLightsOn(false);
    }, 9400);

    timeoutsRef.current = [t1, t2, t3];

    return () => {
      clearAllTimeouts();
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
      whileHover={{ scale: 1.05 }}
      className={`relative inline-flex items-center justify-center cursor-pointer select-none group my-2 ${className}`}
      title="🏍 Tap to start Suzuki Hayabusa superbike, illuminate projector headlight, drive with rotating alloy wheels, and brake with tyre dust at origin"
    >
      <ActiveMotionPortal active={isActive} className="relative w-44 h-36 sm:w-52 sm:h-40 flex items-center justify-center overflow-visible">
        {/* Whole Hayabusa Moving Entity */}
        <motion.div
          key={`hayabusa-motion-${tapTrigger}`}
          animate={
            isActive
              ? {
                  x: [
                    "0vw",
                    "0vw",
                    "-0.6vw",
                    "0.4vw",
                    "-0.3vw",
                    "0vw",
                    "-25vw",
                    "-65vw",
                    "-125vw",
                    "125vw",
                    "70vw",
                    "25vw",
                    "0vw",
                    "-1.6vw",
                    "0vw",
                  ],
                  y: [0, 0, -1, 1, -0.8, 0, 1.2, -1.2, 0, 0, 1.2, -1.2, -3.2, 1.2, 0],
                  rotate: [0, 0, 0.8, -0.8, 0.4, 0, -1.2, -1.5, -1.2, -1.2, -1.2, -1.2, 4.2, -0.8, 0],
                  opacity: [1, 1, 0, 0, 1, 1],
                }
              : { x: "0vw", y: 0, rotate: 0, opacity: 1 }
          }
          transition={
            isActive
              ? {
                  duration: 9.3,
                  times: [
                    0, 0.08, 0.14, 0.18, 0.22, 0.26, 0.38, 0.48, 0.59, 0.61, 0.72, 0.81, 0.89, 0.93,
                    1.0,
                  ],
                  ease: "linear",
                  opacity: { duration: 9.3, times: [0, 0.588, 0.59, 0.61, 0.612, 1], ease: "linear" },
                }
              : { duration: 0.3 }
          }
          className="relative w-full h-full flex items-center justify-center will-change-transform"
        >
          <svg
            viewBox="0 0 200 150"
            className="w-full h-full filter drop-shadow-[0_12px_28px_rgba(0,0,0,0.6)] overflow-visible"
          >
            {/* Ground Contact Shadow */}
            <ellipse
              cx="98"
              cy="134"
              rx={lightsOn ? "78" : "70"}
              ry="6.5"
              fill="rgba(0,0,0,0.45)"
            />

            <defs>
              {/* Hayabusa Metallic Copper / Pearl Brilliant White / Glass Sparkle Black Body Gradient */}
              <linearGradient id="hayabusaBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f97316" />
                <stop offset="25%" stopColor="#ea580c" />
                <stop offset="55%" stopColor="#1e293b" />
                <stop offset="90%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#020617" />
              </linearGradient>

              {/* Aerodynamic Fairing Orange/Gold Accent Gradient */}
              <linearGradient id="hayabusaAccentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#fdba74" />
                <stop offset="50%" stopColor="#f97316" />
                <stop offset="100%" stopColor="#c2410c" />
              </linearGradient>

              {/* Gold Inverted USD Forks Gradient */}
              <linearGradient id="hayabusaForkGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="50%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#854d0e" />
              </linearGradient>

              {/* Chrome / Titanium Dual Exhaust Pipe Gradient */}
              <linearGradient id="hayabusaExhaustGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="35%" stopColor="#cbd5e1" />
                <stop offset="65%" stopColor="#64748b" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>

              {/* Superbike Rim Radial Gradient */}
              <radialGradient id="hayabusaRimGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor="#cbd5e1" />
                <stop offset="70%" stopColor="#334155" />
                <stop offset="100%" stopColor="#0f172a" />
              </radialGradient>

              {/* Hayabusa Projector Headlight Beam */}
              <linearGradient id="hayabusaHeadlightBeam" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.98)" />
                <stop offset="20%" stopColor="rgba(254, 240, 138, 0.75)" />
                <stop offset="60%" stopColor="rgba(253, 224, 71, 0.25)" />
                <stop offset="100%" stopColor="rgba(250, 204, 21, 0)" />
              </linearGradient>

              {/* Ruby Red LED Taillight Glow */}
              <radialGradient id="hayabusaTailLightGlow" cx="40%" cy="50%" r="60%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 1)" />
                <stop offset="35%" stopColor="rgba(239, 68, 68, 0.95)" />
                <stop offset="75%" stopColor="rgba(185, 28, 28, 0.45)" />
                <stop offset="100%" stopColor="rgba(127, 29, 29, 0)" />
              </radialGradient>
            </defs>

            {/* ================= NATURAL HEAD-BACK LIGHTS ================= */}
            {lightsOn && (
              <g id="hayabusa-lights">
                {/* 1. FRONT PROJECTOR HEADLIGHT BEAM */}
                <polygon
                  points="36,66 -90,26 -110,105 36,76"
                  fill="url(#hayabusaHeadlightBeam)"
                  className="filter blur-[1px]"
                />
                <ellipse
                  cx="-30"
                  cy="134"
                  rx="50"
                  ry="10"
                  fill="rgba(254, 240, 138, 0.35)"
                  className="filter blur-[2px]"
                />

                {/* 2. REAR AERODYNAMIC RUBY RED TAILLIGHT */}
                <ellipse
                  cx="165"
                  cy="75"
                  rx="24"
                  ry="15"
                  fill="url(#hayabusaTailLightGlow)"
                  className={showBrakeDust ? "animate-pulse" : ""}
                />
                <ellipse
                  cx="168"
                  cy="134"
                  rx="26"
                  ry="5.5"
                  fill="rgba(239, 68, 68, 0.3)"
                  className="filter blur-[1.5px]"
                />
              </g>
            )}

            {/* ================= REAR WHEEL & BRAKE ================= */}
            <g id="hayabusa-rear-wheel">
              {/* High-Speed Radial Tyre */}
              <circle cx="152" cy="116" r="20" fill="#090d16" stroke="#1e293b" strokeWidth="1.8" />
              {/* Rotating 3-Spoke Hayabusa Alloy Rim */}
              <motion.g
                animate={
                  isActive
                    ? {
                        rotate: [
                          0, 0, 0, 0, 0, 0,
                          -1080, -2520, -4320,
                          -4320,
                          -6120, -7920, -9000,
                          -9000, -9000,
                        ],
                      }
                    : { rotate: 0 }
                }
                transition={
                  isActive
                    ? {
                        duration: 9.3,
                        times: [
                          0, 0.08, 0.14, 0.18, 0.22, 0.26,
                          0.38, 0.48, 0.59,
                          0.61,
                          0.72, 0.81, 0.89,
                          0.93, 1.0,
                        ],
                        ease: "linear",
                      }
                    : { duration: 0.3 }
                }
                style={{ transformOrigin: "152px 116px" }}
              >
                <circle cx="152" cy="116" r="14" fill="url(#hayabusaRimGrad)" stroke="#334155" strokeWidth="0.8" />
                {/* 3 Curved High-Strength Superbike Spokes */}
                {[0, 120, 240].map((deg) => (
                  <g key={deg} transform={`rotate(${deg}, 152, 116)`}>
                    <path d="M 152 116 Q 155 106 152 103" stroke="#f8fafc" strokeWidth="3" strokeLinecap="round" />
                  </g>
                ))}
                {/* Rear Drilled Disc */}
                <circle cx="152" cy="116" r="9" fill="none" stroke="#64748b" strokeWidth="1.8" strokeDasharray="2 1.5" />
                {/* Gold Rim Stripe */}
                <circle cx="152" cy="116" r="13.5" fill="none" stroke="#f97316" strokeWidth="0.8" />
                <circle cx="152" cy="116" r="4.2" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.8" />
                <circle cx="152" cy="116" r="1.8" fill="#f97316" />
              </motion.g>
              {/* Rear Swingarm */}
              <polygon points="152,116 112,106 112,114 152,120" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />
            </g>

            {/* ================= FRONT WHEEL & FORKS ================= */}
            <g id="hayabusa-front-wheel">
              {/* Front Tyre */}
              <circle cx="48" cy="116" r="20" fill="#090d16" stroke="#1e293b" strokeWidth="1.8" />
              {/* Rotating 3-Spoke Alloy Rim */}
              <motion.g
                animate={
                  isActive
                    ? {
                        rotate: [
                          0, 0, 0, 0, 0, 0,
                          -1080, -2520, -4320,
                          -4320,
                          -6120, -7920, -9000,
                          -9000, -9000,
                        ],
                      }
                    : { rotate: 0 }
                }
                transition={
                  isActive
                    ? {
                        duration: 9.3,
                        times: [
                          0, 0.08, 0.14, 0.18, 0.22, 0.26,
                          0.38, 0.48, 0.59,
                          0.61,
                          0.72, 0.81, 0.89,
                          0.93, 1.0,
                        ],
                        ease: "linear",
                      }
                    : { duration: 0.3 }
                }
                style={{ transformOrigin: "48px 116px" }}
              >
                <circle cx="48" cy="116" r="14" fill="url(#hayabusaRimGrad)" stroke="#334155" strokeWidth="0.8" />
                {[0, 120, 240].map((deg) => (
                  <g key={deg} transform={`rotate(${deg}, 48, 116)`}>
                    <path d="M 48 116 Q 51 106 48 103" stroke="#f8fafc" strokeWidth="3" strokeLinecap="round" />
                  </g>
                ))}
                {/* Twin Drilled Floating Brake Discs */}
                <circle cx="48" cy="116" r="11" fill="none" stroke="#94a3b8" strokeWidth="2.2" strokeDasharray="2 1.5" />
                {/* Gold Rim Stripe */}
                <circle cx="48" cy="116" r="13.5" fill="none" stroke="#f97316" strokeWidth="0.8" />
                <circle cx="48" cy="116" r="4.2" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.8" />
                <circle cx="48" cy="116" r="1.8" fill="#f97316" />
              </motion.g>
              {/* Radial Gold Brembo Brake Caliper */}
              <rect x="42" y="106" width="7" height="11" rx="1.5" fill="#eab308" stroke="#854d0e" strokeWidth="0.6" />

              {/* Inverted Gold USD Front Telescopic Suspension Forks */}
              <line x1="48" y1="116" x2="62" y2="68" stroke="url(#hayabusaForkGold)" strokeWidth="4.5" strokeLinecap="round" />
              <line x1="56" y1="88" x2="62" y2="68" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
              {/* Front Aerodynamic Mudguard */}
              <path
                d="M 32 110 C 34 98, 48 94, 62 102"
                fill="none"
                stroke="#ea580c"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </g>

            {/* ================= HAYABUSA EXHAUST SYSTEM ================= */}
            {/* Dual Swept-Up Chrome / Titanium Exhaust Silencer */}
            <path
              d="M 94 116 L 120 114 L 168 98 L 174 103 L 122 122 L 94 120 Z"
              fill="url(#hayabusaExhaustGrad)"
              stroke="#0f172a"
              strokeWidth="1"
            />
            {/* Exhaust End Cap */}
            <polygon points="168,98 174,103 170,107 164,102" fill="#0f172a" />
            <circle cx="168" cy="103" r="2" fill="#334155" />
            {/* Exhaust Heat Shield */}
            <rect x="114" y="112" width="22" height="3" rx="1" fill="#cbd5e1" stroke="#475569" strokeWidth="0.5" />

            {/* ================= HAYABUSA BULBOUS SCULPTED BODYWORK ================= */}
            {/* Aluminum Twin-Spar Frame */}
            <path
              d="M 64 68 L 102 74 L 112 102 L 98 106 L 80 84 Z"
              fill="#475569"
              stroke="#1e293b"
              strokeWidth="1"
            />

            {/* 1,340cc 4-Cylinder Engine Block */}
            <rect x="80" y="86" width="30" height="24" rx="3" fill="#1e293b" stroke="#0f172a" strokeWidth="1" />
            <line x1="84" y1="92" x2="106" y2="92" stroke="#475569" strokeWidth="1.5" />
            <line x1="84" y1="98" x2="106" y2="98" stroke="#475569" strokeWidth="1.5" />
            <line x1="84" y1="104" x2="106" y2="104" stroke="#475569" strokeWidth="1.5" />

            {/* Main Aerodynamic Fairing & Fuel Tank */}
            {/* Iconic Hayabusa bulbous teardrop side fairing */}
            <path
              d="M 34 68 
                 C 32 60, 44 48, 64 48 
                 C 74 44, 90 44, 102 54 
                 L 116 68 
                 C 126 64, 142 58, 158 64 
                 C 166 68, 168 76, 162 82 
                 L 142 86 
                 L 122 84 
                 L 106 106 
                 L 72 106 
                 L 48 88 
                 C 40 86, 34 78, 34 68 Z"
              fill="url(#hayabusaBodyGrad)"
              stroke="#0f172a"
              strokeWidth="1.2"
            />

            {/* Aerodynamic Side Air Scoop & Vent */}
            <polygon points="56,76 74,72 78,84 62,88" fill="#0f172a" stroke="#ea580c" strokeWidth="0.8" />
            <line x1="60" y1="78" x2="72" y2="76" stroke="#f97316" strokeWidth="1" />
            <line x1="64" y1="84" x2="76" y2="81" stroke="#f97316" strokeWidth="1" />

            {/* Hayabusa Side Fairing Contrast Accent Wing (Orange / Gold) */}
            <path
              d="M 52 70 Q 78 58 100 66 L 94 76 Q 74 68 56 78 Z"
              fill="url(#hayabusaAccentGrad)"
              stroke="#c2410c"
              strokeWidth="0.6"
            />

            {/* Iconic Hayabusa 隼 (Kanji "Peregrine Falcon") Calligraphy Emblem */}
            <g transform="translate(74, 66) scale(0.65)">
              <text
                x="0"
                y="14"
                fontSize="16"
                fontWeight="900"
                fontFamily="serif"
                fill="#ffffff"
                stroke="#c2410c"
                strokeWidth="0.6"
              >
                隼
              </text>
            </g>

            {/* Teardrop Aerodynamic Rear Passenger Seat Cowl (The Famous Hump) */}
            <path
              d="M 124 66 C 134 54, 154 56, 162 70 C 160 76, 146 78, 126 74 Z"
              fill="url(#hayabusaBodyGrad)"
              stroke="#ea580c"
              strokeWidth="0.8"
            />

            {/* Rider Ergonomic Saddle / Seat */}
            <path
              d="M 98 64 C 104 64, 114 66, 124 70 C 120 74, 108 74, 100 70 Z"
              fill="#090d16"
              stroke="#334155"
              strokeWidth="0.8"
            />

            {/* Fuel Tank Knee Indentation & Knee Grip */}
            <ellipse cx="86" cy="56" rx="12" ry="6" fill="#0f172a" opacity="0.6" />

            {/* Aerodynamic Windscreen Bubble (Clear Dark Smoke) */}
            <path
              d="M 40 58 C 42 46, 52 40, 62 44 L 64 54 Z"
              fill="rgba(15, 23, 42, 0.75)"
              stroke="#38bdf8"
              strokeWidth="0.8"
            />
            {/* Windscreen Glare */}
            <line x1="44" y1="52" x2="56" y2="44" stroke="rgba(255,255,255,0.6)" strokeWidth="1.2" strokeLinecap="round" />

            {/* Clip-On Racing Handlebars & Mirrors */}
            <line x1="58" y1="52" x2="66" y2="52" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="55" y="50.5" width="4" height="3" rx="1" fill="#0f172a" />
            {/* Aerodynamic Side Mirror */}
            <polygon points="50,46 56,44 54,48" fill="#ea580c" stroke="#0f172a" strokeWidth="0.6" />

            {/* Vertically Stacked Projector Headlight Nose Assembly */}
            <g id="hayabusa-headlamp">
              <polygon points="34,64 42,60 42,74 34,70" fill="#0f172a" stroke="#ea580c" strokeWidth="0.6" />
              {/* Projector Lens */}
              <circle
                cx="37"
                cy="67"
                r="3.5"
                fill={lightsOn ? "#fef08a" : "#f8fafc"}
                stroke="#ca8a04"
                strokeWidth="0.8"
              />
              <circle
                cx="37"
                cy="67"
                r="1.5"
                fill={lightsOn ? "#ffffff" : "#fef08a"}
                className={lightsOn ? "animate-pulse" : ""}
              />
              {/* Ram-Air Intake SRAD Vents on either side */}
              <ellipse cx="38" cy="62" rx="1.8" ry="1" fill="#020617" />
              <ellipse cx="38" cy="72" rx="1.8" ry="1" fill="#020617" />
            </g>

            {/* Rear Integrated LED Taillight */}
            <g id="hayabusa-taillamp">
              <polygon points="160,72 165,74 163,78 158,76" fill={lightsOn ? "#ef4444" : "#991b1b"} />
              {lightsOn && (
                <circle cx="163" cy="75" r="4.5" fill="#ef4444" opacity="0.6" filter="blur(1.5px)" />
              )}
            </g>

            {/* ================= BRAKE DUST BILLOWING ON STOP ================= */}
            {showBrakeDust && (
              <g id="hayabusa-brake-dust" className="animate-pulse">
                <ellipse cx="44" cy="126" rx="11" ry="6" fill="rgba(148, 163, 184, 0.7)" className="animate-ping" />
                <ellipse cx="32" cy="128" rx="15" ry="7" fill="rgba(203, 213, 225, 0.5)" />
                <ellipse cx="146" cy="126" rx="12" ry="6" fill="rgba(148, 163, 184, 0.7)" className="animate-ping" />
                <ellipse cx="134" cy="128" rx="18" ry="8" fill="rgba(203, 213, 225, 0.55)" />
                <line x1="24" y1="133" x2="56" y2="133" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
                <line x1="126" y1="133" x2="162" y2="133" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
              </g>
            )}
          </svg>
        </motion.div>
      </ActiveMotionPortal>
    </motion.div>
  );
};
