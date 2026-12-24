import React, { useEffect, useState, useRef } from "react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";
import { motion } from "motion/react";

interface BicycleSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const BicycleSideAnimatedEmoji: React.FC<BicycleSideAnimatedEmojiProps> = ({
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

  const playBicycleAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. FREEWHEEL RATCHET / CHAIN SPIN STARTUP (0.2s - 0.7s)
      const playRatchetClick = (time: number) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1200 + Math.random() * 400, time);
        g.gain.setValueAtTime(0.04, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.02);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(time);
        osc.stop(time + 0.03);
      };

      for (let i = 0; i < 12; i++) {
        playRatchetClick(now + 0.2 + i * 0.04);
      }

      // 2. RHYTHMIC GEAR & PEDAL CHAIN WHIR (0.65s - 9.2s)
      const bikeStart = now + 0.65;
      const bikeDuration = 8.6;

      const chainWhir = ctx.createOscillator();
      const chainMod = ctx.createOscillator();
      const chainModGain = ctx.createGain();
      const chainFilter = ctx.createBiquadFilter();
      const chainGain = ctx.createGain();

      chainWhir.type = "sawtooth";
      chainMod.type = "sine";

      chainWhir.frequency.setValueAtTime(140, bikeStart);
      chainWhir.frequency.linearRampToValueAtTime(220, bikeStart + 3.0);
      chainWhir.frequency.linearRampToValueAtTime(120, bikeStart + 8.0);

      chainMod.frequency.setValueAtTime(4.5, bikeStart); // Cadence ~70 RPM
      chainMod.frequency.linearRampToValueAtTime(7.5, bikeStart + 3.0);
      chainMod.frequency.linearRampToValueAtTime(3.5, bikeStart + 8.0);

      chainModGain.gain.setValueAtTime(35, bikeStart);
      chainModGain.gain.linearRampToValueAtTime(65, bikeStart + 3.0);

      chainMod.connect(chainWhir.frequency);

      chainFilter.type = "bandpass";
      chainFilter.frequency.setValueAtTime(800, bikeStart);
      chainFilter.Q.setValueAtTime(3.0, bikeStart);

      chainGain.gain.setValueAtTime(0.001, bikeStart);
      chainGain.gain.linearRampToValueAtTime(0.035, bikeStart + 0.3);
      chainGain.gain.setValueAtTime(0.035, bikeStart + 7.8);
      chainGain.gain.linearRampToValueAtTime(0.0001, bikeStart + bikeDuration);

      chainWhir.connect(chainFilter);
      chainFilter.connect(chainGain);
      chainGain.connect(ctx.destination);

      chainMod.start(bikeStart);
      chainWhir.start(bikeStart);
      chainMod.stop(bikeStart + bikeDuration);
      chainWhir.stop(bikeStart + bikeDuration);

      // 3. CLASSIC BRASS BICYCLE BELL "RING-RING!" (Bell 1 at 3.8s, Bell 2 at 6.8s)
      const playBicycleBell = (bellTime: number) => {
        const ringStrike = (strikeOffset: number) => {
          const t = bellTime + strikeOffset;
          const b1 = ctx.createOscillator();
          const b2 = ctx.createOscillator();
          const bGain = ctx.createGain();

          b1.type = "sine";
          b2.type = "sine";

          b1.frequency.setValueAtTime(2093, t); // C7
          b2.frequency.setValueAtTime(2793.8, t); // F7

          bGain.gain.setValueAtTime(0.001, t);
          bGain.gain.linearRampToValueAtTime(0.08, t + 0.005);
          bGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);

          b1.connect(bGain);
          b2.connect(bGain);
          bGain.connect(ctx.destination);

          b1.start(t);
          b2.start(t);
          b1.stop(t + 0.25);
          b2.stop(t + 0.25);
        };

        ringStrike(0.0);
        ringStrike(0.12);
      };

      playBicycleBell(now + 3.8);
      playBicycleBell(now + 6.8);

      // 4. RIM RUBBER BRAKE FRICTION & TYRE STOP (at 8.25s)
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
      brakeFilter.frequency.setValueAtTime(2600, brakeTime);
      brakeFilter.frequency.linearRampToValueAtTime(900, brakeTime + brakeDuration * 0.85);
      brakeFilter.Q.setValueAtTime(4.5, brakeTime);

      const brakeGain = ctx.createGain();
      brakeGain.gain.setValueAtTime(0.001, brakeTime);
      brakeGain.gain.linearRampToValueAtTime(0.055, brakeTime + 0.04);
      brakeGain.gain.linearRampToValueAtTime(0.0001, brakeTime + brakeDuration);

      brakeNoise.connect(brakeFilter);
      brakeFilter.connect(brakeGain);
      brakeGain.connect(ctx.destination);

      brakeNoise.start(brakeTime);
      brakeNoise.stop(brakeTime + brakeDuration + 0.05);

      activeAudioCleanupRef.current = () => {
        try {
          chainWhir.stop();
          chainMod.stop();
          brakeNoise.stop();
          chainGain.disconnect();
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

    playBicycleAudio();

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
      title="🚲 Tap to start gear chain, turn on natural head-back lights, drive with rotating spoked wheels, ring bell, and brake with tyre dust at origin"
    >
      <ActiveMotionPortal active={isActive} className="relative w-44 h-36 sm:w-52 sm:h-40 flex items-center justify-center overflow-visible">
        {/* Whole Bicycle Moving Entity */}
        <motion.div
          key={`bicycle-motion-${tapTrigger}`}
          animate={
            isActive
              ? {
                  x: [
                    "0vw",
                    "0vw",
                    "-0.4vw",
                    "0.3vw",
                    "-0.2vw",
                    "0vw",
                    "-25vw",
                    "-65vw",
                    "-125vw",
                    "125vw",
                    "70vw",
                    "25vw",
                    "0vw",
                    "-1.4vw",
                    "0vw",
                  ],
                  y: [0, 0, -1, 1, -0.8, 0, 1, -1, 0, 0, 1, -1, -2.5, 1, 0],
                  rotate: [0, 0, 0.6, -0.6, 0.3, 0, -1, -1.2, -1, -1, -1, -1, 3.2, -0.6, 0],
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
            className="w-full h-full filter drop-shadow-[0_10px_24px_rgba(0,0,0,0.55)] overflow-visible"
          >
            {/* Ground Contact Shadow */}
            <ellipse
              cx="98"
              cy="134"
              rx={lightsOn ? "76" : "68"}
              ry="6"
              fill="rgba(0,0,0,0.4)"
            />

            <defs>
              {/* Bicycle Frame Gradient (Azure Blue) */}
              <linearGradient id="bikeFrameGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="40%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#0369a1" />
              </linearGradient>

              {/* Polished Chrome Gradient */}
              <linearGradient id="bikeChromeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="45%" stopColor="#e2e8f0" />
                <stop offset="70%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#475569" />
              </linearGradient>

              {/* Natural Warm Halogen Headlight Beam */}
              <linearGradient id="bikeHeadlightBeam" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255, 253, 231, 0.95)" />
                <stop offset="25%" stopColor="rgba(254, 240, 138, 0.65)" />
                <stop offset="60%" stopColor="rgba(253, 224, 71, 0.22)" />
                <stop offset="100%" stopColor="rgba(250, 204, 21, 0)" />
              </linearGradient>

              {/* Natural Ruby Red Taillight Glow */}
              <radialGradient id="bikeTailLightGlow" cx="40%" cy="50%" r="60%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 1)" />
                <stop offset="35%" stopColor="rgba(239, 68, 68, 0.95)" />
                <stop offset="75%" stopColor="rgba(185, 28, 28, 0.45)" />
                <stop offset="100%" stopColor="rgba(127, 29, 29, 0)" />
              </radialGradient>
            </defs>

            {/* ================= NATURAL HEAD-BACK LIGHTS ================= */}
            {lightsOn && (
              <g id="bike-natural-lights">
                {/* 1. FRONT NATURAL HEADLIGHT BEAM (Left-projecting) */}
                <polygon
                  points="36,68 -85,38 -98,110 36,74"
                  fill="url(#bikeHeadlightBeam)"
                  className="filter blur-[1px]"
                />
                <ellipse
                  cx="-30"
                  cy="134"
                  rx="48"
                  ry="9"
                  fill="rgba(254, 240, 138, 0.32)"
                  className="filter blur-[2px]"
                />

                {/* 2. REAR NATURAL RUBY RED BACK LIGHT */}
                <ellipse
                  cx="156"
                  cy="76"
                  rx="22"
                  ry="15"
                  fill="url(#bikeTailLightGlow)"
                  className={showBrakeDust ? "animate-pulse" : ""}
                />
                <ellipse
                  cx="160"
                  cy="134"
                  rx="24"
                  ry="5"
                  fill="rgba(239, 68, 68, 0.28)"
                  className="filter blur-[1.5px]"
                />
              </g>
            )}

            {/* ================= REAR ROTATING SPOKED WHEEL ================= */}
            <g id="bike-rear-wheel">
              {/* Outer Rubber Tyre */}
              <circle cx="146" cy="112" r="22" fill="none" stroke="#1e293b" strokeWidth="3" />
              {/* Inner Silver Rim */}
              <circle cx="146" cy="112" r="20" fill="none" stroke="#cbd5e1" strokeWidth="1.2" />

              {/* Rotating Wire Spokes & Valve Stem */}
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
                style={{ transformOrigin: "146px 112px" }}
              >
                {/* 12 Wire Spokes */}
                <line x1="146" y1="92" x2="146" y2="132" stroke="#94a3b8" strokeWidth="0.75" />
                <line x1="126" y1="112" x2="166" y2="112" stroke="#94a3b8" strokeWidth="0.75" />
                <line x1="132" y1="98" x2="160" y2="126" stroke="#94a3b8" strokeWidth="0.75" />
                <line x1="132" y1="126" x2="160" y2="98" stroke="#94a3b8" strokeWidth="0.75" />
                <line x1="138" y1="93" x2="154" y2="131" stroke="#94a3b8" strokeWidth="0.75" />
                <line x1="154" y1="93" x2="138" y2="131" stroke="#94a3b8" strokeWidth="0.75" />
                {/* Orange Wheel Reflector */}
                <rect x="144" y="96" width="4" height="6" rx="1" fill="#f59e0b" />
                {/* Valve stem */}
                <line x1="146" y1="92" x2="146" y2="94.5" stroke="#000000" strokeWidth="1.2" />
                {/* Center Hub */}
                <circle cx="146" cy="112" r="3.5" fill="#334155" stroke="#cbd5e1" strokeWidth="0.8" />
                <circle cx="146" cy="112" r="1.5" fill="#f8fafc" />
              </motion.g>
            </g>

            {/* ================= FRONT ROTATING SPOKED WHEEL ================= */}
            <g id="bike-front-wheel">
              <circle cx="44" cy="112" r="22" fill="none" stroke="#1e293b" strokeWidth="3" />
              <circle cx="44" cy="112" r="20" fill="none" stroke="#cbd5e1" strokeWidth="1.2" />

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
                style={{ transformOrigin: "44px 112px" }}
              >
                <line x1="44" y1="92" x2="44" y2="132" stroke="#94a3b8" strokeWidth="0.75" />
                <line x1="24" y1="112" x2="64" y2="112" stroke="#94a3b8" strokeWidth="0.75" />
                <line x1="30" y1="98" x2="58" y2="126" stroke="#94a3b8" strokeWidth="0.75" />
                <line x1="30" y1="126" x2="58" y2="98" stroke="#94a3b8" strokeWidth="0.75" />
                <line x1="36" y1="93" x2="52" y2="131" stroke="#94a3b8" strokeWidth="0.75" />
                <line x1="52" y1="93" x2="36" y2="131" stroke="#94a3b8" strokeWidth="0.75" />
                <rect x="42" y="96" width="4" height="6" rx="1" fill="#f59e0b" />
                <line x1="44" y1="92" x2="44" y2="94.5" stroke="#000000" strokeWidth="1.2" />
                <circle cx="44" cy="112" r="3.5" fill="#334155" stroke="#cbd5e1" strokeWidth="0.8" />
                <circle cx="44" cy="112" r="1.5" fill="#f8fafc" />
              </motion.g>
            </g>

            {/* ================= BICYCLE DIAMOND FRAME & DRIVETRAIN ================= */}
            {/* Front Fork */}
            <line x1="44" y1="112" x2="58" y2="64" stroke="url(#bikeFrameGrad)" strokeWidth="3.5" strokeLinecap="round" />

            {/* Rear Chainstay & Seatstay */}
            <line x1="146" y1="112" x2="98" y2="112" stroke="url(#bikeFrameGrad)" strokeWidth="3" strokeLinecap="round" />
            <line x1="146" y1="112" x2="120" y2="70" stroke="url(#bikeFrameGrad)" strokeWidth="3" strokeLinecap="round" />

            {/* Main Triangle: Seat tube, Top tube, Down tube */}
            <line x1="98" y1="112" x2="120" y2="70" stroke="url(#bikeFrameGrad)" strokeWidth="3.8" strokeLinecap="round" />
            <line x1="120" y1="70" x2="58" y2="68" stroke="url(#bikeFrameGrad)" strokeWidth="3.8" strokeLinecap="round" />
            <line x1="98" y1="112" x2="58" y2="68" stroke="url(#bikeFrameGrad)" strokeWidth="3.8" strokeLinecap="round" />

            {/* Head tube */}
            <line x1="58" y1="64" x2="58" y2="72" stroke="url(#bikeFrameGrad)" strokeWidth="4.5" strokeLinecap="round" />

            {/* Handlebar Stem & Handlebars */}
            <line x1="58" y1="64" x2="54" y2="52" stroke="url(#bikeChromeGrad)" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M 54 52 Q 46 50 42 54" fill="none" stroke="url(#bikeChromeGrad)" strokeWidth="3.5" strokeLinecap="round" />
            <ellipse cx="41" cy="55" rx="3" ry="2" fill="#1e293b" />

            {/* Classic Brass Bell on Handlebar */}
            <circle cx="48" cy="48" r="3.2" fill="#facc15" stroke="#ca8a04" strokeWidth="0.6" />
            <circle cx="48" cy="48" r="1.2" fill="#fef08a" />

            {/* Padded Saddle Seat & Seat Post */}
            <line x1="120" y1="70" x2="123" y2="58" stroke="url(#bikeChromeGrad)" strokeWidth="3" strokeLinecap="round" />
            <path
              d="M 108 58 C 114 55 132 55 136 58 C 137 61 133 63 126 62 C 118 61 110 61 108 58 Z"
              fill="#0f172a"
              stroke="#334155"
              strokeWidth="0.8"
            />

            {/* Bicycle Chain & Rear Sprocket */}
            <path d="M 98 112 L 146 110 L 146 114 L 98 116 Z" fill="none" stroke="#475569" strokeWidth="1.5" />
            <circle cx="98" cy="112" r="7.5" fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 1.5" />

            {/* Rotating Pedal Crankset */}
            <motion.g
              animate={
                isActive
                  ? {
                      rotate: [
                        0, 0, 0, 0, 0, 0,
                        -720, -1800, -3240,
                        -3240,
                        -4680, -6120, -7200,
                        -7200, -7200,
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
              style={{ transformOrigin: "98px 112px" }}
            >
              <line x1="98" y1="112" x2="98" y2="124" stroke="url(#bikeChromeGrad)" strokeWidth="2.5" strokeLinecap="round" />
              <rect x="94" y="123" width="8" height="3" rx="1" fill="#1e293b" stroke="#f59e0b" strokeWidth="0.5" />
              <line x1="98" y1="112" x2="98" y2="100" stroke="url(#bikeChromeGrad)" strokeWidth="2.5" strokeLinecap="round" />
              <rect x="94" y="97" width="8" height="3" rx="1" fill="#1e293b" stroke="#f59e0b" strokeWidth="0.5" />
              <circle cx="98" cy="112" r="3.2" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.8" />
            </motion.g>

            {/* Front LED Dynamo Headlight */}
            <g id="bike-headlamp">
              <rect x="36" y="67" width="6" height="8" rx="1.5" fill="url(#bikeChromeGrad)" stroke="#475569" strokeWidth="0.6" />
              <circle
                cx="36"
                cy="71"
                r="3.2"
                fill={lightsOn ? "#fef08a" : "#fef9c3"}
                stroke="#ca8a04"
                strokeWidth="0.5"
              />
              <circle
                cx="36"
                cy="71"
                r="1.4"
                fill={lightsOn ? "#ffffff" : "#fef08a"}
                className={lightsOn ? "animate-pulse" : ""}
              />
            </g>

            {/* Rear Safety Reflector & Taillight */}
            <g id="bike-taillamp">
              <rect x="154" y="73" width="3" height="6" rx="1" fill="#0f172a" />
              <rect
                x="154.5"
                y="74"
                width="2"
                height="4"
                rx="0.5"
                fill={lightsOn ? "#ef4444" : "#991b1b"}
                className={lightsOn ? "animate-pulse" : ""}
              />
            </g>

            {/* ================= BRAKE DUST ON TYRE & ROAD ================= */}
            {showBrakeDust && (
              <g id="bike-brake-dust" className="animate-pulse">
                <ellipse cx="40" cy="126" rx="10" ry="5" fill="rgba(148, 163, 184, 0.65)" className="animate-ping" />
                <ellipse cx="30" cy="128" rx="14" ry="7" fill="rgba(203, 213, 225, 0.45)" />
                <ellipse cx="140" cy="126" rx="11" ry="5" fill="rgba(148, 163, 184, 0.65)" className="animate-ping" />
                <ellipse cx="128" cy="128" rx="16" ry="8" fill="rgba(203, 213, 225, 0.5)" />
                <line x1="22" y1="132" x2="52" y2="132" stroke="#334155" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
                <line x1="122" y1="132" x2="152" y2="132" stroke="#334155" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
              </g>
            )}
          </svg>
        </motion.div>
      </ActiveMotionPortal>
    </motion.div>
  );
};
