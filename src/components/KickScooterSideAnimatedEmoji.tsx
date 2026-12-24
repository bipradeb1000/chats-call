import React, { useEffect, useState, useRef } from "react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";
import { motion } from "motion/react";

interface KickScooterSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const KickScooterSideAnimatedEmoji: React.FC<KickScooterSideAnimatedEmojiProps> = ({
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

  const playKickScooterAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. DIGITAL POWER-ON & MOTOR INIT (0.2s - 0.7s)
      const p1 = ctx.createOscillator();
      const p2 = ctx.createOscillator();
      const pGain = ctx.createGain();

      p1.type = "sine";
      p2.type = "sine";
      p1.frequency.setValueAtTime(587.33, now + 0.2); // D5
      p1.frequency.setValueAtTime(880, now + 0.35); // A5
      p1.frequency.setValueAtTime(1174.66, now + 0.5); // D6

      p2.frequency.setValueAtTime(1174.66, now + 0.2);
      p2.frequency.setValueAtTime(1760, now + 0.35);
      p2.frequency.setValueAtTime(2349.32, now + 0.5);

      pGain.gain.setValueAtTime(0.001, now + 0.2);
      pGain.gain.linearRampToValueAtTime(0.045, now + 0.25);
      pGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.68);

      p1.connect(pGain);
      p2.connect(pGain);
      pGain.connect(ctx.destination);

      p1.start(now + 0.2);
      p2.start(now + 0.2);
      p1.stop(now + 0.7);
      p2.stop(now + 0.7);

      // 2. BRUSHLESS ELECTRIC MOTOR ACCELERATION & WHINE (0.65s - 9.2s)
      const motorStart = now + 0.65;
      const motorDuration = 8.6;

      const motorOsc = ctx.createOscillator();
      const motorHarmonic = ctx.createOscillator();
      const motorFilter = ctx.createBiquadFilter();
      const motorGain = ctx.createGain();

      motorOsc.type = "triangle";
      motorHarmonic.type = "sawtooth";

      // Smooth electric whine frequency curve
      motorOsc.frequency.setValueAtTime(180, motorStart);
      motorOsc.frequency.linearRampToValueAtTime(320, motorStart + 0.8);
      motorOsc.frequency.linearRampToValueAtTime(540, motorStart + 3.0);
      motorOsc.frequency.linearRampToValueAtTime(580, motorStart + 4.5);
      motorOsc.frequency.linearRampToValueAtTime(520, motorStart + 6.0);
      motorOsc.frequency.linearRampToValueAtTime(280, motorStart + 7.8);
      motorOsc.frequency.linearRampToValueAtTime(160, motorStart + 8.3);

      motorHarmonic.frequency.setValueAtTime(360, motorStart);
      motorHarmonic.frequency.linearRampToValueAtTime(1080, motorStart + 3.0);
      motorHarmonic.frequency.linearRampToValueAtTime(320, motorStart + 8.3);

      motorFilter.type = "lowpass";
      motorFilter.frequency.setValueAtTime(900, motorStart);
      motorFilter.frequency.linearRampToValueAtTime(2200, motorStart + 3.0);
      motorFilter.frequency.linearRampToValueAtTime(800, motorStart + 8.3);
      motorFilter.Q.setValueAtTime(2.5, motorStart);

      motorGain.gain.setValueAtTime(0.001, motorStart);
      motorGain.gain.linearRampToValueAtTime(0.045, motorStart + 0.3);
      motorGain.gain.setValueAtTime(0.045, motorStart + 7.8);
      motorGain.gain.linearRampToValueAtTime(0.0001, motorStart + motorDuration);

      motorOsc.connect(motorFilter);
      motorHarmonic.connect(motorFilter);
      motorFilter.connect(motorGain);
      motorGain.connect(ctx.destination);

      motorOsc.start(motorStart);
      motorHarmonic.start(motorStart);
      motorOsc.stop(motorStart + motorDuration);
      motorHarmonic.stop(motorStart + motorDuration);

      // 3. ELECTRIC SCOOTER ELECTRONIC HORN / CHIME (Chime 1 at 3.8s, Chime 2 at 6.8s)
      const playScooterHorn = (hornTime: number) => {
        const h1 = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const hGain = ctx.createGain();

        h1.type = "sine";
        h2.type = "triangle";

        h1.frequency.setValueAtTime(1318.5, hornTime); // E6
        h2.frequency.setValueAtTime(1760, hornTime); // A6

        hGain.gain.setValueAtTime(0.001, hornTime);
        hGain.gain.linearRampToValueAtTime(0.065, hornTime + 0.02);
        hGain.gain.setValueAtTime(0.065, hornTime + 0.16);
        hGain.gain.linearRampToValueAtTime(0.0001, hornTime + 0.22);

        h1.connect(hGain);
        h2.connect(hGain);
        hGain.connect(ctx.destination);

        h1.start(hornTime);
        h2.start(hornTime);
        h1.stop(hornTime + 0.24);
        h2.stop(hornTime + 0.24);
      };

      playScooterHorn(now + 3.8);
      playScooterHorn(now + 6.8);

      // 4. REGEN & DISC BRAKE STOPPING FRICTION (at 8.25s)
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
      brakeFilter.frequency.setValueAtTime(3200, brakeTime);
      brakeFilter.frequency.linearRampToValueAtTime(1100, brakeTime + brakeDuration * 0.85);
      brakeFilter.Q.setValueAtTime(5.0, brakeTime);

      const brakeGain = ctx.createGain();
      brakeGain.gain.setValueAtTime(0.001, brakeTime);
      brakeGain.gain.linearRampToValueAtTime(0.06, brakeTime + 0.04);
      brakeGain.gain.linearRampToValueAtTime(0.0001, brakeTime + brakeDuration);

      brakeNoise.connect(brakeFilter);
      brakeFilter.connect(brakeGain);
      brakeGain.connect(ctx.destination);

      brakeNoise.start(brakeTime);
      brakeNoise.stop(brakeTime + brakeDuration + 0.05);

      activeAudioCleanupRef.current = () => {
        try {
          motorOsc.stop();
          motorHarmonic.stop();
          brakeNoise.stop();
          motorGain.disconnect();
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

    playKickScooterAudio();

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
      title="🛴 Tap to start electric motor, turn on natural head-back lights, drive with rotating wheels, and brake with tyre dust at origin"
    >
      <ActiveMotionPortal active={isActive} className="relative w-44 h-36 sm:w-52 sm:h-40 flex items-center justify-center overflow-visible">
        {/* Whole Scooter Moving Entity */}
        <motion.div
          key={`scooter-motion-${tapTrigger}`}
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
              {/* Scooter Frame Gradient (Dark Gunmetal with Cyan Accents) */}
              <linearGradient id="scootFrameGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="50%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              {/* Alloy Rim Gradient */}
              <radialGradient id="scootRimGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="45%" stopColor="#cbd5e1" />
                <stop offset="75%" stopColor="#64748b" />
                <stop offset="100%" stopColor="#0f172a" />
              </radialGradient>

              {/* Natural Warm Halogen/LED Headlight Beam */}
              <linearGradient id="scootHeadlightBeam" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255, 253, 231, 0.95)" />
                <stop offset="25%" stopColor="rgba(254, 240, 138, 0.65)" />
                <stop offset="60%" stopColor="rgba(253, 224, 71, 0.22)" />
                <stop offset="100%" stopColor="rgba(250, 204, 21, 0)" />
              </linearGradient>

              {/* Natural Ruby Red Taillight Glow */}
              <radialGradient id="scootTailLightGlow" cx="40%" cy="50%" r="60%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 1)" />
                <stop offset="35%" stopColor="rgba(239, 68, 68, 0.95)" />
                <stop offset="75%" stopColor="rgba(185, 28, 28, 0.45)" />
                <stop offset="100%" stopColor="rgba(127, 29, 29, 0)" />
              </radialGradient>
            </defs>

            {/* ================= NATURAL HEAD-BACK LIGHTS ================= */}
            {lightsOn && (
              <g id="scoot-natural-lights">
                {/* 1. FRONT NATURAL HEADLIGHT BEAM (Left-projecting) */}
                <polygon
                  points="42,50 -80,22 -95,96 42,56"
                  fill="url(#scootHeadlightBeam)"
                  className="filter blur-[1px]"
                />
                <ellipse
                  cx="-25"
                  cy="134"
                  rx="45"
                  ry="9"
                  fill="rgba(254, 240, 138, 0.32)"
                  className="filter blur-[2px]"
                />

                {/* 2. REAR NATURAL RUBY RED BACK LIGHT */}
                <ellipse
                  cx="156"
                  cy="114"
                  rx="22"
                  ry="15"
                  fill="url(#scootTailLightGlow)"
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

            {/* ================= REAR ROTATING WHEEL ================= */}
            <g id="scoot-rear-wheel">
              <circle cx="152" cy="122" r="14" fill="#1e293b" stroke="#0f172a" strokeWidth="1.6" />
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
                style={{ transformOrigin: "152px 122px" }}
              >
                <circle cx="152" cy="122" r="11.5" fill="none" stroke="#475569" strokeWidth="1.2" strokeDasharray="3 2" />
                <circle cx="152" cy="122" r="7.5" fill="url(#scootRimGrad)" stroke="#334155" strokeWidth="0.8" />
                <line x1="152" y1="112" x2="152" y2="132" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
                <line x1="142" y1="122" x2="162" y2="122" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="152" cy="122" r="3.2" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="152" cy="122" r="1.5" fill="#38bdf8" />
              </motion.g>
              {/* Rear Mudguard & Foot Brake */}
              <path
                d="M 136 116 C 142 108 156 108 162 118"
                fill="none"
                stroke="#0f172a"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </g>

            {/* ================= FRONT ROTATING WHEEL ================= */}
            <g id="scoot-front-wheel">
              <circle cx="48" cy="122" r="14" fill="#1e293b" stroke="#0f172a" strokeWidth="1.6" />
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
                style={{ transformOrigin: "48px 122px" }}
              >
                <circle cx="48" cy="122" r="11.5" fill="none" stroke="#475569" strokeWidth="1.2" strokeDasharray="3 2" />
                <circle cx="48" cy="122" r="7.5" fill="url(#scootRimGrad)" stroke="#334155" strokeWidth="0.8" />
                <line x1="48" y1="112" x2="48" y2="132" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
                <line x1="38" y1="122" x2="58" y2="122" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="48" cy="122" r="3.2" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="48" cy="122" r="1.5" fill="#38bdf8" />
              </motion.g>
              {/* Front Fork Suspension */}
              <line x1="48" y1="122" x2="56" y2="104" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
              <line x1="50" y1="118" x2="54" y2="108" stroke="#ef4444" strokeWidth="4.5" strokeDasharray="2 1.5" />
            </g>

            {/* ================= SCOOTER DECK & FRAME ================= */}
            {/* Low Slung Floorboard Deck */}
            <path
              d="M 54 116 L 140 116 C 144 116 146 120 144 122 L 56 122 C 52 122 50 118 54 116 Z"
              fill="url(#scootFrameGrad)"
              stroke="#0f172a"
              strokeWidth="1"
            />
            {/* Grip Tape Deck Pattern */}
            <rect x="62" y="115" width="72" height="2.5" rx="1" fill="#0284c7" />
            <line x1="68" y1="116.2" x2="128" y2="116.2" stroke="#38bdf8" strokeWidth="0.8" strokeDasharray="4 2" />

            {/* Folding Hinge Latch */}
            <circle cx="56" cy="106" r="4" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.8" />
            <line x1="56" y1="104" x2="54" y2="98" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />

            {/* Steering Column Stem */}
            <line x1="56" y1="106" x2="50" y2="44" stroke="url(#scootFrameGrad)" strokeWidth="4.5" strokeLinecap="round" />
            {/* Red Accent Trim Ring */}
            <line x1="54" y1="78" x2="52" y2="82" stroke="#ef4444" strokeWidth="5.5" strokeLinecap="round" />

            {/* T-Bar Handlebars & Ergonomic Grips */}
            <ellipse cx="49" cy="42" rx="2.5" ry="3.5" fill="#38bdf8" />
            <path d="M 44 42 L 56 42" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <rect x="40" y="40" width="6" height="4" rx="1.5" fill="#1e293b" stroke="#0f172a" strokeWidth="0.6" />
            <rect x="54" y="40" width="6" height="4" rx="1.5" fill="#1e293b" stroke="#0f172a" strokeWidth="0.6" />

            {/* Digital Dashboard Display */}
            <rect x="47" y="38" width="6" height="5" rx="1" fill="#020617" stroke="#38bdf8" strokeWidth="0.6" />
            <circle cx="50" cy="40.5" r="1" fill="#22c55e" />

            {/* Front High-Mounted LED Headlamp */}
            <g id="scoot-headlamp">
              <rect x="42" y="49" width="6" height="7" rx="1.5" fill="#0f172a" stroke="#475569" strokeWidth="0.6" />
              <circle
                cx="42"
                cy="52.5"
                r="2.8"
                fill={lightsOn ? "#fef08a" : "#fef9c3"}
                stroke="#ca8a04"
                strokeWidth="0.5"
              />
              <circle
                cx="42"
                cy="52.5"
                r="1.2"
                fill={lightsOn ? "#ffffff" : "#fef08a"}
                className={lightsOn ? "animate-pulse" : ""}
              />
            </g>

            {/* Rear Integrated Taillight */}
            <g id="scoot-taillamp">
              <rect x="156" y="112" width="3" height="5" rx="1" fill="#0f172a" />
              <rect
                x="156.5"
                y="112.5"
                width="2"
                height="4"
                rx="0.5"
                fill={lightsOn ? "#ef4444" : "#991b1b"}
                className={lightsOn ? "animate-pulse" : ""}
              />
            </g>

            {/* ================= BRAKE DUST ON TYRE & ROAD ================= */}
            {showBrakeDust && (
              <g id="scoot-brake-dust" className="animate-pulse">
                <ellipse cx="44" cy="128" rx="9" ry="5" fill="rgba(148, 163, 184, 0.65)" className="animate-ping" />
                <ellipse cx="34" cy="130" rx="13" ry="6" fill="rgba(203, 213, 225, 0.45)" />
                <ellipse cx="146" cy="128" rx="10" ry="5" fill="rgba(148, 163, 184, 0.65)" className="animate-ping" />
                <ellipse cx="136" cy="130" rx="15" ry="7" fill="rgba(203, 213, 225, 0.5)" />
                <line x1="28" y1="133" x2="54" y2="133" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
                <line x1="130" y1="133" x2="156" y2="133" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
              </g>
            )}
          </svg>
        </motion.div>
      </ActiveMotionPortal>
    </motion.div>
  );
};
