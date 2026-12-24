import React, { useEffect, useState, useRef } from "react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";
import { motion } from "motion/react";

interface AutoRickshawSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const AutoRickshawSideAnimatedEmoji: React.FC<AutoRickshawSideAnimatedEmojiProps> = ({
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

  const playAutoRickshawAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. ENGINE STARTER LEVER / CRANK PULL (0.2s - 0.7s)
      const starterOsc = ctx.createOscillator();
      const starterGain = ctx.createGain();
      starterOsc.type = "sawtooth";
      starterOsc.frequency.setValueAtTime(140, now + 0.2);
      starterOsc.frequency.exponentialRampToValueAtTime(320, now + 0.4);
      starterOsc.frequency.exponentialRampToValueAtTime(70, now + 0.65);

      starterGain.gain.setValueAtTime(0.001, now + 0.2);
      starterGain.gain.linearRampToValueAtTime(0.065, now + 0.35);
      starterGain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);

      starterOsc.connect(starterGain);
      starterGain.connect(ctx.destination);
      starterOsc.start(now + 0.2);
      starterOsc.stop(now + 0.7);

      // 2. NORMAL VEHICLE & ENGINE SOUND (0.65s - 9.2s) - 2-stroke putt-putt & smooth acceleration
      const engineStart = now + 0.65;
      const engineDuration = 8.6;

      const carrier = ctx.createOscillator();
      const mod1 = ctx.createOscillator();
      const mod2 = ctx.createOscillator();
      const mod1Gain = ctx.createGain();
      const mod2Gain = ctx.createGain();
      const engineFilter = ctx.createBiquadFilter();
      const engineGain = ctx.createGain();

      carrier.type = "sawtooth";
      mod1.type = "square";
      mod2.type = "triangle";

      // 2-stroke engine RPM firing curve:
      // 0.65s: Start idle (36Hz)
      // 1.8s: Rev up throttle (58Hz)
      // 2.8s: Accelerate into slow cruising (72Hz)
      // 5.5s: Cruising screen left (76Hz)
      // 6.5s: Re-entering from right (68Hz)
      // 8.2s: Throttle off, decelerating (44Hz)
      // 8.8s: Idle brake stop (34Hz)
      carrier.frequency.setValueAtTime(36, engineStart);
      carrier.frequency.linearRampToValueAtTime(45, engineStart + 0.6);
      carrier.frequency.linearRampToValueAtTime(38, engineStart + 1.2);
      carrier.frequency.linearRampToValueAtTime(68, engineStart + 2.2);
      carrier.frequency.linearRampToValueAtTime(76, engineStart + 4.5);
      carrier.frequency.linearRampToValueAtTime(70, engineStart + 6.0);
      carrier.frequency.linearRampToValueAtTime(44, engineStart + 7.5);
      carrier.frequency.linearRampToValueAtTime(34, engineStart + 8.2);

      // Modulator 1: Sputtering 2-stroke exhaust pop
      mod1.frequency.setValueAtTime(72, engineStart);
      mod1.frequency.linearRampToValueAtTime(152, engineStart + 3.5);
      mod1.frequency.linearRampToValueAtTime(68, engineStart + 8.0);

      mod1Gain.gain.setValueAtTime(45, engineStart);
      mod1Gain.gain.linearRampToValueAtTime(110, engineStart + 3.5);
      mod1Gain.gain.linearRampToValueAtTime(30, engineStart + 8.0);

      // Modulator 2: Metallic vehicle body resonance
      mod2.frequency.setValueAtTime(144, engineStart);
      mod2.frequency.linearRampToValueAtTime(304, engineStart + 3.5);
      mod2.frequency.linearRampToValueAtTime(136, engineStart + 8.0);

      mod2Gain.gain.setValueAtTime(25, engineStart);
      mod2Gain.gain.linearRampToValueAtTime(60, engineStart + 3.5);
      mod2Gain.gain.linearRampToValueAtTime(20, engineStart + 8.0);

      mod1.connect(carrier.frequency);
      mod2.connect(carrier.frequency);

      engineFilter.type = "lowpass";
      engineFilter.frequency.setValueAtTime(480, engineStart);
      engineFilter.frequency.linearRampToValueAtTime(820, engineStart + 3.5);
      engineFilter.frequency.linearRampToValueAtTime(390, engineStart + 8.0);
      engineFilter.Q.setValueAtTime(3.2, engineStart);

      engineGain.gain.setValueAtTime(0.001, engineStart);
      engineGain.gain.linearRampToValueAtTime(0.055, engineStart + 0.2);
      engineGain.gain.setValueAtTime(0.055, engineStart + 7.8);
      engineGain.gain.linearRampToValueAtTime(0.0001, engineStart + engineDuration);

      carrier.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(ctx.destination);

      mod1.start(engineStart);
      mod2.start(engineStart);
      carrier.start(engineStart);
      mod1.stop(engineStart + engineDuration);
      mod2.stop(engineStart + engineDuration);
      carrier.stop(engineStart + engineDuration);

      // 3. VEHICLE DUAL-TONE HORN (Horn 1 at 3.8s, Horn 2 at 6.8s)
      const playVehicleHorn = (hornTime: number) => {
        const h1 = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const hGain = ctx.createGain();
        const hFilter = ctx.createBiquadFilter();

        h1.type = "sawtooth";
        h2.type = "square";

        h1.frequency.setValueAtTime(523.25, hornTime); // C5
        h2.frequency.setValueAtTime(659.25, hornTime); // E5

        hFilter.type = "bandpass";
        hFilter.frequency.setValueAtTime(600, hornTime);
        hFilter.Q.setValueAtTime(3.5, hornTime);

        hGain.gain.setValueAtTime(0.001, hornTime);
        hGain.gain.linearRampToValueAtTime(0.075, hornTime + 0.02);
        hGain.gain.setValueAtTime(0.075, hornTime + 0.19);
        hGain.gain.linearRampToValueAtTime(0.0001, hornTime + 0.24);

        h1.connect(hFilter);
        h2.connect(hFilter);
        hFilter.connect(hGain);
        hGain.connect(ctx.destination);

        h1.start(hornTime);
        h2.start(hornTime);
        h1.stop(hornTime + 0.26);
        h2.stop(hornTime + 0.26);
      };

      playVehicleHorn(now + 3.8); // 1st Horn
      playVehicleHorn(now + 6.8); // 2nd Horn

      // 4. BRAKE FRICTION & TIRE STOP SCREECH (at 8.25s when returning to exact starting place)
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
      brakeFilter.frequency.setValueAtTime(3100, brakeTime);
      brakeFilter.frequency.linearRampToValueAtTime(1400, brakeTime + brakeDuration * 0.85);
      brakeFilter.Q.setValueAtTime(6.0, brakeTime);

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
          starterOsc.stop();
          carrier.stop();
          mod1.stop();
          mod2.stop();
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

    playAutoRickshawAudio();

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
      title="🛺 Tap to start engine, turn on natural head-back lights, drive with rotating wheels, and brake with tyre dust at origin"
    >
      <ActiveMotionPortal active={isActive} className="relative w-44 h-36 sm:w-52 sm:h-40 flex items-center justify-center overflow-visible">
        {/* Whole Auto-Rickshaw Moving Entity */}
        <motion.div
          key={`auto-rickshaw-motion-${tapTrigger}`}
          animate={
            isActive
              ? {
                  // Sequence:
                  // 0s - 2.0s: At start (0vw), shaking/vibrating with engine start & lights on
                  // 2.0s - 5.5s: Going slowly right to left (0vw -> -125vw)
                  // 5.5s - 5.7s: Screen wrap (-125vw -> +125vw)
                  // 5.7s - 8.3s: Coming from right side to exact start (125vw -> 0vw)
                  // 8.3s - 9.2s: Reaches exact start, brakes with suspension nose-dive (-1.4vw -> 0vw)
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
                  rotate: [0, 0, 0.8, -0.8, 0.4, 0, -1, -1.2, -1, -1, -1, -1, 3.2, -0.6, 0],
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
              ry="7"
              fill="rgba(0,0,0,0.45)"
            />

            <defs>
              {/* 1. Yellow Canopy Gradient */}
              <linearGradient id="autoRoofGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="25%" stopColor="#fde047" />
                <stop offset="65%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#ca8a04" />
              </linearGradient>

              {/* 2. Lower Body Forest/Emerald Green Gradient */}
              <linearGradient id="autoBodyGreenGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#15803d" />
                <stop offset="35%" stopColor="#166534" />
                <stop offset="75%" stopColor="#14532d" />
                <stop offset="100%" stopColor="#052e16" />
              </linearGradient>

              {/* 3. Safety Warning Yellow Stripes & Livery */}
              <linearGradient id="autoStripeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#facc15" />
                <stop offset="50%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="#eab308" />
              </linearGradient>

              {/* 4. Natural Halogen Warm Headlight Beam (Facing Forward Left, 3200K warm natural tone) */}
              <linearGradient id="autoNaturalHeadlightBeam" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255, 253, 231, 0.95)" />
                <stop offset="25%" stopColor="rgba(254, 240, 138, 0.65)" />
                <stop offset="60%" stopColor="rgba(253, 224, 71, 0.22)" />
                <stop offset="100%" stopColor="rgba(250, 204, 21, 0)" />
              </linearGradient>

              {/* 5. Natural Ruby Red Tail Light Glow (Facing Backward Right) */}
              <radialGradient id="autoNaturalTailLightGlow" cx="40%" cy="50%" r="60%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 1)" />
                <stop offset="35%" stopColor="rgba(239, 68, 68, 0.95)" />
                <stop offset="75%" stopColor="rgba(185, 28, 28, 0.45)" />
                <stop offset="100%" stopColor="rgba(127, 29, 29, 0)" />
              </radialGradient>

              {/* 6. Steel Rim / Wheel Hub Gradient */}
              <radialGradient id="autoRimGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="45%" stopColor="#cbd5e1" />
                <stop offset="75%" stopColor="#64748b" />
                <stop offset="100%" stopColor="#1e293b" />
              </radialGradient>

              {/* 7. Chrome Pipes / Handlebar / Crash Guards */}
              <linearGradient id="autoChromeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="45%" stopColor="#e2e8f0" />
                <stop offset="70%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#475569" />
              </linearGradient>

              {/* 8. 2-Stroke Exhaust Smoke Gradient */}
              <radialGradient id="autoSmokeGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(224, 242, 254, 0.75)" />
                <stop offset="50%" stopColor="rgba(186, 230, 253, 0.45)" />
                <stop offset="100%" stopColor="rgba(147, 197, 253, 0)" />
              </radialGradient>
            </defs>

            {/* ================= NATURAL HEAD-BACK LIGHTS ================= */}
            {lightsOn && (
              <g id="auto-natural-lights">
                {/* 1. FRONT NATURAL WARM HALOGEN HEADLIGHT BEAM (Left-projecting cone) */}
                <polygon
                  points="28,82 -90,52 -105,124 28,88"
                  fill="url(#autoNaturalHeadlightBeam)"
                  className="filter blur-[1px]"
                />
                {/* Core Intense Hotspot */}
                <polygon
                  points="28,83 -60,68 -70,105 28,87"
                  fill="rgba(255, 255, 240, 0.45)"
                  className="filter blur-[0.5px]"
                />
                {/* Ground Illumination Oval Ahead on the road */}
                <ellipse
                  cx="-35"
                  cy="134"
                  rx="50"
                  ry="10"
                  fill="rgba(254, 240, 138, 0.32)"
                  className="filter blur-[2px]"
                />

                {/* 2. REAR NATURAL RUBY RED BACK LIGHT (Right-projecting glow) */}
                <ellipse
                  cx="170"
                  cy="98"
                  rx="24"
                  ry="16"
                  fill="url(#autoNaturalTailLightGlow)"
                  className={showBrakeDust ? "animate-pulse" : ""}
                />
                {/* Rear Ground Red Reflection */}
                <ellipse
                  cx="175"
                  cy="134"
                  rx="26"
                  ry="6"
                  fill="rgba(239, 68, 68, 0.3)"
                  className="filter blur-[1.5px]"
                />
              </g>
            )}

            {/* ================= VEHICLE CHASSIS & EXHAUST ================= */}

            {/* Exhaust Muffler & 2-Stroke Tail Pipe */}
            <path
              d="M 125 120 L 168 121 Q 174 121 176 118 Q 178 115 174 113 L 130 112 Z"
              fill="url(#autoChromeGrad)"
              stroke="#334155"
              strokeWidth="0.8"
            />
            <ellipse cx="172" cy="116" rx="2.5" ry="3.5" fill="#0f172a" />

            {/* 2-Stroke Smoke Puffs */}
            {isActive && (
              <g id="auto-smoke-puffs">
                <circle
                  cx="184"
                  cy="115"
                  r="7"
                  fill="url(#autoSmokeGrad)"
                  className="animate-ping opacity-60"
                />
                <circle
                  cx="198"
                  cy="110"
                  r="11"
                  fill="url(#autoSmokeGrad)"
                  className="animate-pulse opacity-40"
                />
                <circle
                  cx="212"
                  cy="106"
                  r="15"
                  fill="url(#autoSmokeGrad)"
                  className="opacity-25"
                />
              </g>
            )}

            {/* ================= ROTATING WHEELS ================= */}

            {/* REAR WHEEL (Center at cx=142, cy=118) */}
            <g id="auto-rear-wheel">
              {/* Outer Rubber Tyre */}
              <circle cx="142" cy="118" r="17" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
              
              {/* Rotating Rim, Spokes, and Tyre Tread Details */}
              <motion.g
                animate={
                  isActive
                    ? {
                        // Spins counter-clockwise while vehicle is moving left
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
                style={{ transformOrigin: "142px 118px" }}
              >
                {/* Tread Markings */}
                <circle
                  cx="142"
                  cy="118"
                  r="14.2"
                  fill="none"
                  stroke="#475569"
                  strokeWidth="1.6"
                  strokeDasharray="4 3"
                />
                {/* Steel Rim */}
                <circle cx="142" cy="118" r="9.5" fill="url(#autoRimGrad)" stroke="#334155" strokeWidth="0.8" />
                
                {/* High Contrast 4-Spoke Pattern */}
                <line x1="133" y1="118" x2="151" y2="118" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />
                <line x1="142" y1="109" x2="142" y2="127" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />
                <line x1="135.5" y1="111.5" x2="148.5" y2="124.5" stroke="#475569" strokeWidth="1.6" />
                <line x1="135.5" y1="124.5" x2="148.5" y2="111.5" stroke="#475569" strokeWidth="1.6" />

                {/* Center Hub & Chrome Lug Nuts */}
                <circle cx="142" cy="118" r="4.2" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="142" cy="118" r="2" fill="#e2e8f0" />
                <circle cx="138" cy="114" r="1.1" fill="#f8fafc" />
                <circle cx="146" cy="114" r="1.1" fill="#f8fafc" />
                <circle cx="138" cy="122" r="1.1" fill="#f8fafc" />
                <circle cx="146" cy="122" r="1.1" fill="#f8fafc" />
                {/* Red Valve Stem Indicator */}
                <circle cx="142" cy="105" r="1" fill="#ef4444" />
              </motion.g>
            </g>

            {/* FRONT WHEEL (Center at cx=44, cy=118) */}
            <g id="auto-front-wheel">
              {/* Outer Rubber Tyre */}
              <circle cx="44" cy="118" r="17" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />

              {/* Rotating Rim, Spokes, and Tyre Tread Details */}
              <motion.g
                animate={
                  isActive
                    ? {
                        // Spins counter-clockwise while vehicle is moving left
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
                style={{ transformOrigin: "44px 118px" }}
              >
                {/* Tread Markings */}
                <circle
                  cx="44"
                  cy="118"
                  r="14.2"
                  fill="none"
                  stroke="#475569"
                  strokeWidth="1.6"
                  strokeDasharray="4 3"
                />
                {/* Steel Rim */}
                <circle cx="44" cy="118" r="9.5" fill="url(#autoRimGrad)" stroke="#334155" strokeWidth="0.8" />

                {/* High Contrast 4-Spoke Pattern */}
                <line x1="35" y1="118" x2="53" y2="118" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />
                <line x1="44" y1="109" x2="44" y2="127" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />
                <line x1="37.5" y1="111.5" x2="50.5" y2="124.5" stroke="#475569" strokeWidth="1.6" />
                <line x1="37.5" y1="124.5" x2="50.5" y2="111.5" stroke="#475569" strokeWidth="1.6" />

                {/* Center Hub & Chrome Lug Nuts */}
                <circle cx="44" cy="118" r="4.2" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="44" cy="118" r="2" fill="#e2e8f0" />
                <circle cx="40" cy="114" r="1.1" fill="#f8fafc" />
                <circle cx="48" cy="114" r="1.1" fill="#f8fafc" />
                <circle cx="40" cy="122" r="1.1" fill="#f8fafc" />
                <circle cx="48" cy="122" r="1.1" fill="#f8fafc" />
                {/* Red Valve Stem Indicator */}
                <circle cx="44" cy="105" r="1" fill="#ef4444" />
              </motion.g>

              {/* Front Fork Suspension Assembly (Stationary connecting to axle) */}
              <path
                d="M 44 118 L 40 106 L 48 88"
                fill="none"
                stroke="url(#autoChromeGrad)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* Suspension Spring */}
              <path
                d="M 41 112 L 46 100"
                fill="none"
                stroke="#ef4444"
                strokeWidth="2.2"
                strokeDasharray="2 1.5"
              />
            </g>

            {/* AUTO RICKSHAW BODY SHELL */}
            {/* 1. Lower Green Metal Body */}
            <path
              d="M 32 106 
                 C 30 92 34 84 46 80 
                 L 70 78 
                 L 80 114 
                 L 165 114 
                 C 168 114 170 100 168 84 
                 L 112 84 
                 L 106 90 
                 L 82 90 
                 L 74 116 
                 L 38 116 
                 Z"
              fill="url(#autoBodyGreenGrad)"
              stroke="#052e16"
              strokeWidth="1.2"
            />

            {/* Rear Engine Cover Hatch / Louvers */}
            <path
              d="M 112 84 L 168 84 C 172 96 172 108 166 114 L 118 114 Z"
              fill="url(#autoBodyGreenGrad)"
              stroke="#052e16"
              strokeWidth="1"
            />
            {/* Cooling Air Vents on Engine Cover */}
            <line x1="130" y1="92" x2="156" y2="92" stroke="#022c22" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="128" y1="98" x2="158" y2="98" stroke="#022c22" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="126" y1="104" x2="156" y2="104" stroke="#022c22" strokeWidth="1.5" strokeLinecap="round" />

            {/* 2. Yellow Safety Stripe Livery */}
            <path
              d="M 36 94 L 68 93 L 72 98 L 38 99 Z"
              fill="url(#autoStripeGrad)"
            />
            <path
              d="M 114 87 L 167 87 L 166 91 L 115 91 Z"
              fill="url(#autoStripeGrad)"
            />

            {/* 3. Front Nose Fender & Mudguard */}
            <path
              d="M 32 106 C 28 98 36 96 46 98 C 50 100 52 105 50 112 C 42 108 35 108 32 106 Z"
              fill="url(#autoBodyGreenGrad)"
              stroke="#052e16"
              strokeWidth="1"
            />
            {/* Front Chrome Bumper Crash Guard */}
            <path
              d="M 24 104 L 28 116 L 36 116"
              fill="none"
              stroke="url(#autoChromeGrad)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* 4. Driver & Passenger Seats & Cabin Interior */}
            {/* Floorboard Runner */}
            <rect x="52" y="112" width="28" height="3" rx="1" fill="#0f172a" />
            {/* Driver Leather Cushion Seat */}
            <path
              d="M 68 96 C 70 88 74 86 86 86 L 90 98 L 70 98 Z"
              fill="#1e293b"
              stroke="#0f172a"
              strokeWidth="1"
            />
            {/* Passenger Bench Cushion */}
            <path
              d="M 122 84 L 160 84 L 158 92 L 120 92 Z"
              fill="#1e293b"
              stroke="#0f172a"
              strokeWidth="1"
            />
            {/* Passenger Backrest Cushion */}
            <rect x="156" y="58" width="8" height="26" rx="2" fill="#1e293b" stroke="#0f172a" strokeWidth="0.8" />
            {/* Passenger Chrome Safety Armrest / Grab Handle */}
            <path
              d="M 116 82 L 116 68 L 128 68"
              fill="none"
              stroke="url(#autoChromeGrad)"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* 5. Fare Meter on Front Right Pillar */}
            <g id="auto-fare-meter">
              <rect x="52" y="72" width="8" height="11" rx="1" fill="#020617" stroke="#94a3b8" strokeWidth="0.6" />
              <rect x="53.5" y="73.5" width="5" height="4" rx="0.5" fill="#f8fafc" />
              <text x="54" y="76.5" fontSize="2.8" fontFamily="monospace" fill="#ef4444" fontWeight="bold">
                ₹12
              </text>
              <line x1="56" y1="72" x2="56" y2="69" stroke="#ef4444" strokeWidth="1.2" strokeLinecap="round" />
            </g>

            {/* 6. Front Windshield Frame & Glass */}
            <polygon
              points="44,44 68,44 60,78 36,78"
              fill="#e0f2fe"
              opacity="0.75"
              stroke="#334155"
              strokeWidth="1"
            />
            <line x1="48" y1="76" x2="54" y2="58" stroke="#0f172a" strokeWidth="1.2" strokeLinecap="round" />

            {/* 7. Chrome Pillar Supports for Soft Canopy */}
            <line x1="36" y1="78" x2="44" y2="44" stroke="url(#autoChromeGrad)" strokeWidth="2.5" />
            <line x1="84" y1="90" x2="88" y2="44" stroke="url(#autoChromeGrad)" strokeWidth="2.5" />
            <line x1="164" y1="84" x2="164" y2="44" stroke="url(#autoChromeGrad)" strokeWidth="2.5" />

            {/* 8. ICONIC YELLOW SOFT CANOPY TOP / ROOF */}
            <path
              d="M 38 46 
                 C 40 40 50 36 85 36 
                 C 125 36 160 38 168 44 
                 C 170 46 168 54 164 54 
                 L 44 54 
                 C 38 54 36 50 38 46 Z"
              fill="url(#autoRoofGrad)"
              stroke="#ca8a04"
              strokeWidth="1.2"
            />
            <path d="M 68 36 C 68 42 66 54 66 54" stroke="#ca8a04" strokeWidth="1" />
            <path d="M 108 36 C 108 42 106 54 106 54" stroke="#ca8a04" strokeWidth="1" />
            <path d="M 140 37 C 140 42 138 54 138 54" stroke="#ca8a04" strokeWidth="1" />
            <path
              d="M 44 54 Q 50 57 56 54 Q 62 57 68 54 Q 74 57 80 54 Q 86 57 92 54 Q 98 57 104 54 Q 110 57 116 54 Q 122 57 128 54 Q 134 57 140 54 Q 146 57 152 54 Q 158 57 164 54"
              fill="none"
              stroke="#ca8a04"
              strokeWidth="1.2"
            />

            {/* 9. Handlebar & Driver Controls */}
            <line x1="48" y1="88" x2="56" y2="76" stroke="url(#autoChromeGrad)" strokeWidth="2.5" />
            <rect x="52" y="74" width="8" height="3" rx="1" fill="#1e293b" />
            <line x1="46" y1="78" x2="42" y2="70" stroke="url(#autoChromeGrad)" strokeWidth="1.2" />
            <circle cx="42" cy="69" r="3.5" fill="url(#autoRimGrad)" stroke="#64748b" strokeWidth="0.8" />
            <circle cx="42" cy="69" r="2.5" fill="#e0f2fe" />

            {/* 10. Driver Silhouette */}
            <g id="auto-driver">
              <circle cx="76" cy="62" r="7" fill="#0f172a" />
              <path d="M 70 61 L 64 63 L 70 65 Z" fill="#0f172a" />
              <path d="M 72 69 L 82 69 L 85 88 L 70 88 Z" fill="#3b82f6" opacity="0.85" />
              <path d="M 74 72 L 64 76 L 56 75" fill="none" stroke="#3b82f6" strokeWidth="2.8" strokeLinecap="round" />
            </g>

            {/* 11. FRONT HEADLIGHT (Classic round chrome halogen housing) */}
            <g id="auto-front-headlamp">
              <circle cx="31" cy="85" r="7.5" fill="url(#autoChromeGrad)" stroke="#475569" strokeWidth="0.8" />
              <circle
                cx="31"
                cy="85"
                r="5.8"
                fill={lightsOn ? "#fef08a" : "#fef9c3"}
                stroke="#ca8a04"
                strokeWidth="0.6"
              />
              <line x1="29" y1="81" x2="29" y2="89" stroke="rgba(202,138,4,0.4)" strokeWidth="0.6" />
              <line x1="31" y1="80" x2="31" y2="90" stroke="rgba(202,138,4,0.4)" strokeWidth="0.6" />
              <line x1="33" y1="81" x2="33" y2="89" stroke="rgba(202,138,4,0.4)" strokeWidth="0.6" />
              <circle
                cx="31"
                cy="85"
                r="2.2"
                fill={lightsOn ? "#ffffff" : "#fef08a"}
                className={lightsOn ? "animate-pulse" : ""}
              />
            </g>

            {/* 12. REAR TAILLIGHT & INDICATOR ASSEMBLY */}
            <g id="auto-rear-taillamp">
              <rect x="165" y="94" width="4" height="9" rx="1" fill="#0f172a" stroke="#475569" strokeWidth="0.5" />
              <rect
                x="166"
                y="95"
                width="2.5"
                height="4.5"
                rx="0.5"
                fill={lightsOn ? "#ef4444" : "#991b1b"}
              />
              <rect
                x="166"
                y="99.5"
                width="2.5"
                height="3"
                rx="0.5"
                fill={lightsOn ? "#f59e0b" : "#b45309"}
              />
            </g>

            {/* ================= BRAKE DUST ON TYRE & ROAD ================= */}
            {/* Shows in braking time when returning to exact starting place */}
            {showBrakeDust && (
              <g id="auto-brake-dust" className="animate-pulse">
                {/* Front Wheel Brake Dust */}
                <ellipse cx="40" cy="126" rx="11" ry="6" fill="rgba(148, 163, 184, 0.65)" className="animate-ping" />
                <ellipse cx="30" cy="128" rx="16" ry="8" fill="rgba(203, 213, 225, 0.45)" />
                <ellipse cx="20" cy="130" rx="10" ry="5" fill="rgba(226, 232, 240, 0.3)" />

                {/* Rear Wheel Brake Dust */}
                <ellipse cx="138" cy="126" rx="12" ry="6" fill="rgba(148, 163, 184, 0.65)" className="animate-ping" />
                <ellipse cx="126" cy="128" rx="18" ry="9" fill="rgba(203, 213, 225, 0.5)" />
                <ellipse cx="114" cy="130" rx="12" ry="6" fill="rgba(226, 232, 240, 0.35)" />

                {/* Tire Skid Marks on Ground */}
                <line
                  x1="18"
                  y1="132"
                  x2="50"
                  y2="132"
                  stroke="#334155"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  opacity="0.8"
                />
                <line
                  x1="116"
                  y1="132"
                  x2="148"
                  y2="132"
                  stroke="#334155"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  opacity="0.8"
                />
              </g>
            )}
          </svg>
        </motion.div>
      </ActiveMotionPortal>
    </motion.div>
  );
};
