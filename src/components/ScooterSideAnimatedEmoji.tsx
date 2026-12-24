import React, { useEffect, useState, useRef } from "react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";
import { motion } from "motion/react";

interface ScooterSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const ScooterSideAnimatedEmoji: React.FC<ScooterSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [engineStarted, setEngineStarted] = useState(false);
  const [lightsOn, setLightsOn] = useState(false);
  const [showBrakeDust, setShowBrakeDust] = useState(false);
  const [exhaustPuffs, setExhaustPuffs] = useState<number[]>([]);

  const activeAudioCleanupRef = useRef<(() => void) | null>(null);
  const timeoutsRef = useRef<NodeJS.Timeout[]>([]);

  const clearAllTimeouts = () => {
    timeoutsRef.current.forEach((t) => clearTimeout(t));
    timeoutsRef.current = [];
  };

  const play90sAutoSound = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. STARTER KICK LEVER ENGAGEMENT (0.2s - 0.7s)
      const kickOsc = ctx.createOscillator();
      const kickGain = ctx.createGain();
      kickOsc.type = "sawtooth";
      kickOsc.frequency.setValueAtTime(150, now + 0.2);
      kickOsc.frequency.exponentialRampToValueAtTime(320, now + 0.38);
      kickOsc.frequency.exponentialRampToValueAtTime(65, now + 0.65);

      kickGain.gain.setValueAtTime(0.001, now + 0.2);
      kickGain.gain.linearRampToValueAtTime(0.065, now + 0.35);
      kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);

      kickOsc.connect(kickGain);
      kickGain.connect(ctx.destination);
      kickOsc.start(now + 0.2);
      kickOsc.stop(now + 0.7);

      // 2. 90'S VINTAGE 2-STROKE ENGINE SOUND ("ring-ting-ting / braaap-braaap") (0.65s - 9.2s)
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

      // 2-stroke firing frequency curve:
      // 0.65s: Start idle (38Hz)
      // 1.8s: Rev up throttle (60Hz)
      // 2.8s: Accelerate into slow cruising (74Hz)
      // 5.5s: Cruising screen left (78Hz)
      // 6.5s: Re-entering from right (70Hz)
      // 8.2s: Throttle off, decelerating (44Hz)
      // 8.8s: Idle brake stop (36Hz)
      carrier.frequency.setValueAtTime(38, engineStart);
      carrier.frequency.linearRampToValueAtTime(46, engineStart + 0.6);
      carrier.frequency.linearRampToValueAtTime(40, engineStart + 1.2);
      carrier.frequency.linearRampToValueAtTime(70, engineStart + 2.2);
      carrier.frequency.linearRampToValueAtTime(78, engineStart + 4.5);
      carrier.frequency.linearRampToValueAtTime(72, engineStart + 6.0);
      carrier.frequency.linearRampToValueAtTime(46, engineStart + 7.5);
      carrier.frequency.linearRampToValueAtTime(36, engineStart + 8.2);

      // Modulator 1: Sputtering 2-stroke exhaust pop
      mod1.frequency.setValueAtTime(76, engineStart);
      mod1.frequency.linearRampToValueAtTime(156, engineStart + 3.5);
      mod1.frequency.linearRampToValueAtTime(72, engineStart + 8.0);

      mod1Gain.gain.setValueAtTime(48, engineStart);
      mod1Gain.gain.linearRampToValueAtTime(115, engineStart + 3.5);
      mod1Gain.gain.linearRampToValueAtTime(32, engineStart + 8.0);

      // Modulator 2: Metallic tinny scooter body resonance
      mod2.frequency.setValueAtTime(152, engineStart);
      mod2.frequency.linearRampToValueAtTime(312, engineStart + 3.5);
      mod2.frequency.linearRampToValueAtTime(144, engineStart + 8.0);

      mod2Gain.gain.setValueAtTime(28, engineStart);
      mod2Gain.gain.linearRampToValueAtTime(65, engineStart + 3.5);
      mod2Gain.gain.linearRampToValueAtTime(22, engineStart + 8.0);

      mod1.connect(carrier.frequency);
      mod2.connect(carrier.frequency);

      engineFilter.type = "lowpass";
      engineFilter.frequency.setValueAtTime(490, engineStart);
      engineFilter.frequency.linearRampToValueAtTime(840, engineStart + 3.5);
      engineFilter.frequency.linearRampToValueAtTime(400, engineStart + 8.0);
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

      // 3. TWO-TIME HORN ("Peep! Peep!" / 90s dual-tone horn)
      // Horn 1 at 3.8s (crossing screen left)
      // Horn 2 at 6.8s (returning from right)
      const playScooterHorn = (hornTime: number) => {
        const h1 = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const hGain = ctx.createGain();
        const hFilter = ctx.createBiquadFilter();

        h1.type = "sawtooth";
        h2.type = "square";

        h1.frequency.setValueAtTime(480, hornTime);
        h2.frequency.setValueAtTime(580, hornTime);

        hFilter.type = "bandpass";
        hFilter.frequency.setValueAtTime(540, hornTime);
        hFilter.Q.setValueAtTime(3.2, hornTime);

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

      playScooterHorn(now + 3.8); // 1st Horn
      playScooterHorn(now + 6.8); // 2nd Horn

      // 4. DRUM BRAKE FRICTION & TIRE SCREECH (at 8.3s when returning to exact starting position)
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
      brakeFilter.frequency.setValueAtTime(3000, brakeTime);
      brakeFilter.frequency.linearRampToValueAtTime(1350, brakeTime + brakeDuration * 0.85);
      brakeFilter.Q.setValueAtTime(5.8, brakeTime);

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
          kickOsc.stop();
          carrier.stop();
          mod1.stop();
          mod2.stop();
          brakeNoise.stop();
          kickGain.disconnect();
          engineGain.disconnect();
          brakeGain.disconnect();
        } catch {
          // ignore
        }
      };
    } catch {}
  };

  useEffect(() => {
    if (tapTrigger === 0) return;
    clearAllTimeouts();

    setIsActive(true);
    setEngineStarted(true);
    setLightsOn(false);
    setShowBrakeDust(false);
    setExhaustPuffs([1, 2]);

    play90sAutoSound();

    // 1. Turn on head-back lights in natural color (1.2s)
    const t1 = setTimeout(() => {
      setLightsOn(true);
    }, 1200);

    // 2. Continuous exhaust puffs during ride (2.0s)
    const t2 = setTimeout(() => {
      setExhaustPuffs([1, 2, 3, 4]);
    }, 2000);

    // 3. Return to start position and brake with tyre dust (8.3s)
    const t3 = setTimeout(() => {
      setShowBrakeDust(true);
    }, 8300);

    // 4. Complete sequence settle (9.4s)
    const t4 = setTimeout(() => {
      setIsActive(false);
      setShowBrakeDust(false);
      setEngineStarted(false);
      setLightsOn(false);
    }, 9400);

    timeoutsRef.current = [t1, t2, t3, t4];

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
      title="🛵 Tap to start engine, turn on natural head-back lights, ride across screen with 90's sound & 2 horns, and brake with tyre dust at origin"
    >
      <ActiveMotionPortal active={isActive} className="relative w-44 h-32 sm:w-52 sm:h-36 flex items-center justify-center overflow-visible">
        {/* Whole Scooter Moving Entity */}
        <motion.div
          key={`scooter-motion-${tapTrigger}`}
          animate={
            isActive
              ? {
                  // Sequence:
                  // 0s - 2.0s: At start (0vw), shaking/vibrating with engine start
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
            viewBox="0 0 200 140"
            className="w-full h-full filter drop-shadow-[0_8px_22px_rgba(0,0,0,0.55)] overflow-visible"
          >
            {/* Ground Contact Shadow */}
            <ellipse
              cx="96"
              cy="128"
              rx={lightsOn ? "72" : "64"}
              ry="6.5"
              fill="rgba(0,0,0,0.45)"
            />

            <defs>
              {/* 1. Classic Vintage Mint Teal Metallic Scooter Body Gradient */}
              <linearGradient id="scooterBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#5eead4" />
                <stop offset="25%" stopColor="#14b8a6" />
                <stop offset="65%" stopColor="#0d9488" />
                <stop offset="100%" stopColor="#0f766e" />
              </linearGradient>

              {/* 2. Chrome Trim & Handlebars */}
              <linearGradient id="scooterChromeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="45%" stopColor="#e2e8f0" />
                <stop offset="70%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#475569" />
              </linearGradient>

              {/* 3. Vintage Tan Leather Bench Seat */}
              <linearGradient id="leatherSeatGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#d97706" />
                <stop offset="40%" stopColor="#b45309" />
                <stop offset="85%" stopColor="#78350f" />
                <stop offset="100%" stopColor="#451a03" />
              </linearGradient>

              {/* 4. Natural Halogen Warm Headlight Beam (Facing Forward Left, 3200K warm natural tone) */}
              <linearGradient id="scooterNaturalHeadlightBeam" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255, 253, 231, 0.95)" />
                <stop offset="25%" stopColor="rgba(254, 240, 138, 0.65)" />
                <stop offset="60%" stopColor="rgba(253, 224, 71, 0.22)" />
                <stop offset="100%" stopColor="rgba(250, 204, 21, 0)" />
              </linearGradient>

              {/* 5. Natural Ruby Red Tail Light Glow (Facing Backward Right) */}
              <radialGradient id="scooterNaturalTailLightGlow" cx="40%" cy="50%" r="60%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 1)" />
                <stop offset="35%" stopColor="rgba(239, 68, 68, 0.95)" />
                <stop offset="75%" stopColor="rgba(185, 28, 28, 0.45)" />
                <stop offset="100%" stopColor="rgba(127, 29, 29, 0)" />
              </radialGradient>

              {/* 6. Wheel Steel Rim Gradient */}
              <radialGradient id="scooterRimGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#e2e8f0" />
                <stop offset="50%" stopColor="#94a3b8" />
                <stop offset="85%" stopColor="#475569" />
                <stop offset="100%" stopColor="#1e293b" />
              </radialGradient>

              {/* 7. 2-Stroke Exhaust Smoke Gradient */}
              <radialGradient id="scooterSmokeGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(224, 242, 254, 0.75)" />
                <stop offset="50%" stopColor="rgba(186, 230, 253, 0.45)" />
                <stop offset="100%" stopColor="rgba(147, 197, 253, 0)" />
              </radialGradient>
            </defs>

            {/* ================= NATURAL HEAD-BACK LIGHTS ================= */}
            {lightsOn && (
              <g id="scooter-natural-lights">
                {/* 1. FRONT NATURAL WARM HALOGEN HEADLIGHT BEAM (Left-projecting cone) */}
                <polygon
                  points="28,45 -95,20 -110,95 28,52"
                  fill="url(#scooterNaturalHeadlightBeam)"
                  className="filter blur-[1px]"
                />
                {/* Core Intense Hotspot */}
                <polygon
                  points="28,46 -65,34 -75,75 28,51"
                  fill="rgba(255, 255, 240, 0.45)"
                  className="filter blur-[0.5px]"
                />
                {/* Ground Illumination Oval on the road */}
                <ellipse
                  cx="-38"
                  cy="128"
                  rx="52"
                  ry="9"
                  fill="rgba(254, 240, 138, 0.32)"
                  className="filter blur-[2px]"
                />

                {/* 2. REAR NATURAL RUBY RED BACK LIGHT (Right-projecting glow) */}
                <ellipse
                  cx="166"
                  cy="75"
                  rx="24"
                  ry="15"
                  fill="url(#scooterNaturalTailLightGlow)"
                  className={showBrakeDust ? "animate-pulse" : ""}
                />
                {/* Rear Ground Red Reflection */}
                <ellipse
                  cx="170"
                  cy="128"
                  rx="26"
                  ry="5.5"
                  fill="rgba(239, 68, 68, 0.3)"
                  className="filter blur-[1.5px]"
                />
              </g>
            )}

            {/* ================= SCOOTER CHASSIS & DETAILS ================= */}

            {/* Exhaust Muffler & 2-Stroke Tail Pipe */}
            <path
              d="M 115 116 L 160 117 Q 165 117 167 114 Q 169 111 165 109 L 120 108 Z"
              fill="url(#scooterChromeGrad)"
              stroke="#334155"
              strokeWidth="0.8"
            />
            <ellipse cx="163" cy="113" rx="2.5" ry="3.5" fill="#0f172a" />

            {/* 2-Stroke Smoke Puffs */}
            {isActive && (
              <g id="scooter-smoke-puffs">
                <circle
                  cx="174"
                  cy="112"
                  r="6.5"
                  fill="url(#scooterSmokeGrad)"
                  className="animate-ping opacity-60"
                />
                <circle
                  cx="188"
                  cy="107"
                  r="10"
                  fill="url(#scooterSmokeGrad)"
                  className="animate-pulse opacity-40"
                />
                <circle
                  cx="202"
                  cy="103"
                  r="14"
                  fill="url(#scooterSmokeGrad)"
                  className="opacity-25"
                />
              </g>
            )}

            {/* REAR WHEEL */}
            <g id="scooter-rear-wheel">
              {/* Rubber Tyre */}
              <circle cx="136" cy="112" r="16" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
              {/* Tread Pattern */}
              <circle
                cx="136"
                cy="112"
                r="13.5"
                fill="none"
                stroke="#334155"
                strokeWidth="1.2"
                strokeDasharray="3 2"
              />
              {/* Steel Rim with 4 Lug Nuts */}
              <circle cx="136" cy="112" r="8.5" fill="url(#scooterRimGrad)" stroke="#475569" strokeWidth="0.8" />
              <circle cx="136" cy="112" r="2.8" fill="#0f172a" />
              <circle cx="133" cy="109" r="1" fill="#f8fafc" />
              <circle cx="139" cy="109" r="1" fill="#f8fafc" />
              <circle cx="133" cy="115" r="1" fill="#f8fafc" />
              <circle cx="139" cy="115" r="1" fill="#f8fafc" />
            </g>

            {/* FRONT WHEEL */}
            <g id="scooter-front-wheel">
              {/* Rubber Tyre */}
              <circle cx="44" cy="112" r="16" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
              {/* Tread Pattern */}
              <circle
                cx="44"
                cy="112"
                r="13.5"
                fill="none"
                stroke="#334155"
                strokeWidth="1.2"
                strokeDasharray="3 2"
              />
              {/* Steel Rim */}
              <circle cx="44" cy="112" r="8.5" fill="url(#scooterRimGrad)" stroke="#475569" strokeWidth="0.8" />
              <circle cx="44" cy="112" r="2.8" fill="#0f172a" />
              <circle cx="41" cy="109" r="1" fill="#f8fafc" />
              <circle cx="47" cy="109" r="1" fill="#f8fafc" />
              <circle cx="41" cy="115" r="1" fill="#f8fafc" />
              <circle cx="47" cy="115" r="1" fill="#f8fafc" />

              {/* Single-Sided Trailing Link Front Fork Suspension */}
              <path
                d="M 44 112 L 40 100 L 46 72"
                fill="none"
                stroke="url(#scooterChromeGrad)"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              {/* Suspension Damper Spring */}
              <path
                d="M 41 106 L 45 94"
                fill="none"
                stroke="#ef4444"
                strokeWidth="2"
                strokeDasharray="2 1.5"
              />
            </g>

            {/* VINTAGE SCOOTER BODY */}
            {/* 1. Bulbous Rear Engine Cowling */}
            <path
              d="M 104 68 
                 C 114 62 134 60 152 66 
                 C 164 70 166 82 164 92 
                 C 162 104 150 110 134 110 
                 C 116 110 102 104 98 94 
                 C 96 86 98 74 104 68 Z"
              fill="url(#scooterBodyGrad)"
              stroke="#0f766e"
              strokeWidth="1.2"
            />
            {/* Louvered Air Intake Slits on Engine Cowl */}
            <line x1="124" y1="76" x2="148" y2="76" stroke="#042f2e" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="122" y1="82" x2="150" y2="82" stroke="#042f2e" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="120" y1="88" x2="148" y2="88" stroke="#042f2e" strokeWidth="1.6" strokeLinecap="round" />

            {/* 2. Central Floorboard & Step-Through Frame */}
            <path
              d="M 52 104 L 102 104 C 104 104 106 94 102 88 L 94 72 L 78 72 L 62 90 L 52 104 Z"
              fill="url(#scooterBodyGrad)"
              stroke="#0f766e"
              strokeWidth="1"
            />
            {/* Rubber Grip Runners on Footboard */}
            <line x1="64" y1="102" x2="98" y2="102" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="68" y1="99" x2="96" y2="99" stroke="#0f172a" strokeWidth="1.5" strokeLinecap="round" />

            {/* 3. Front Swept Legshield (Curved apron protecting rider's legs) */}
            <path
              d="M 38 48 
                 C 32 60 30 76 34 94 
                 C 36 100 42 104 52 104 
                 L 58 104 
                 C 50 88 48 68 54 48 
                 Z"
              fill="url(#scooterBodyGrad)"
              stroke="#0f766e"
              strokeWidth="1.2"
            />
            {/* Chrome Beading along Legshield Edge */}
            <path
              d="M 38 48 C 32 60 30 76 34 94 C 36 100 42 104 52 104"
              fill="none"
              stroke="url(#scooterChromeGrad)"
              strokeWidth="1.5"
            />

            {/* 4. Front Mudguard Fender */}
            <path
              d="M 30 102 C 26 94 34 90 44 92 C 48 94 50 99 48 106 C 40 103 33 103 30 102 Z"
              fill="url(#scooterBodyGrad)"
              stroke="#0f766e"
              strokeWidth="1"
            />

            {/* 5. Vintage Tan Leather Bench Seat */}
            <path
              d="M 94 66 
                 C 96 60 104 56 120 56 
                 C 142 56 156 58 160 64 
                 C 162 67 158 72 152 72 
                 L 98 72 
                 C 93 72 92 68 94 66 Z"
              fill="url(#leatherSeatGrad)"
              stroke="#451a03"
              strokeWidth="1"
            />
            {/* Seat Seam Stitching & Piping */}
            <path d="M 98 64 C 114 62 140 62 154 66" fill="none" stroke="#fde68a" strokeWidth="0.8" strokeDasharray="2 1" />
            <path d="M 124 56 L 124 72" fill="none" stroke="#78350f" strokeWidth="1" />

            {/* Spare Wheel mounted on rear rack */}
            <g id="scooter-spare-wheel">
              <ellipse cx="158" cy="62" rx="4" ry="11" fill="#1e293b" stroke="#0f172a" strokeWidth="0.8" />
              <ellipse cx="158" cy="62" rx="2" ry="6" fill="url(#scooterRimGrad)" />
              {/* Chrome Luggage Carrier Rack */}
              <path
                d="M 152 68 L 168 68 L 168 76"
                fill="none"
                stroke="url(#scooterChromeGrad)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </g>

            {/* 6. Handlebar Column & Classic Round Headlamp Cowl */}
            <path
              d="M 44 48 L 50 48 L 48 68 L 42 68 Z"
              fill="url(#scooterBodyGrad)"
              stroke="#0f766e"
              strokeWidth="1"
            />
            {/* Chrome Handlebar Stem */}
            <path
              d="M 34 44 L 54 44 L 56 48 L 32 48 Z"
              fill="url(#scooterChromeGrad)"
              stroke="#334155"
              strokeWidth="0.8"
            />
            {/* Rubber Grips */}
            <rect x="30" y="43" width="5" height="3" rx="1" fill="#0f172a" />
            <rect x="53" y="43" width="5" height="3" rx="1" fill="#0f172a" />

            {/* Round Chrome Rearview Mirror */}
            <line x1="38" y1="44" x2="34" y2="34" stroke="url(#scooterChromeGrad)" strokeWidth="1.2" />
            <circle cx="34" cy="33" r="3.2" fill="url(#scooterRimGrad)" stroke="#64748b" strokeWidth="0.8" />
            <circle cx="34" cy="33" r="2.2" fill="#e0f2fe" />

            {/* 7. FRONT ROUND HEADLIGHT (Natural color halogen) */}
            <g id="scooter-front-headlamp">
              {/* Chrome Housing */}
              <circle cx="30" cy="46" r="6.8" fill="url(#scooterChromeGrad)" stroke="#475569" strokeWidth="0.8" />
              {/* Glass Lens */}
              <circle
                cx="30"
                cy="46"
                r="5.2"
                fill={lightsOn ? "#fef08a" : "#fef9c3"}
                stroke="#ca8a04"
                strokeWidth="0.6"
              />
              {/* Fluted ribbed glass lines */}
              <line x1="28" y1="42" x2="28" y2="50" stroke="rgba(202,138,4,0.4)" strokeWidth="0.5" />
              <line x1="30" y1="41" x2="30" y2="51" stroke="rgba(202,138,4,0.4)" strokeWidth="0.5" />
              <line x1="32" y1="42" x2="32" y2="50" stroke="rgba(202,138,4,0.4)" strokeWidth="0.5" />
              {/* Center Halogen Bulb */}
              <circle
                cx="30"
                cy="46"
                r="2"
                fill={lightsOn ? "#ffffff" : "#fef08a"}
                className={lightsOn ? "animate-pulse" : ""}
              />
            </g>

            {/* 8. REAR TAILLIGHT (Natural ruby-red color) */}
            <g id="scooter-rear-taillamp">
              <rect x="162" y="72" width="3.5" height="7.5" rx="1" fill="#0f172a" stroke="#475569" strokeWidth="0.5" />
              {/* Ruby red lens */}
              <rect
                x="163"
                y="73"
                width="2.2"
                height="3.8"
                rx="0.5"
                fill={lightsOn ? "#ef4444" : "#991b1b"}
              />
              {/* Amber indicator */}
              <rect
                x="163"
                y="77"
                width="2.2"
                height="2"
                rx="0.5"
                fill={lightsOn ? "#f59e0b" : "#b45309"}
              />
            </g>

            {/* ================= BRAKE DUST ON TYRE & ROAD ================= */}
            {/* Shows in braking time when returning to exact starting place */}
            {showBrakeDust && (
              <g id="scooter-brake-dust" className="animate-pulse">
                {/* Front Tyre Brake Dust Billowing */}
                <ellipse cx="40" cy="120" rx="10" ry="5.5" fill="rgba(148, 163, 184, 0.65)" className="animate-ping" />
                <ellipse cx="30" cy="122" rx="15" ry="7.5" fill="rgba(203, 213, 225, 0.45)" />
                <ellipse cx="20" cy="124" rx="9" ry="4.5" fill="rgba(226, 232, 240, 0.3)" />

                {/* Rear Tyre Brake Dust Billowing */}
                <ellipse cx="132" cy="120" rx="11" ry="5.5" fill="rgba(148, 163, 184, 0.65)" className="animate-ping" />
                <ellipse cx="120" cy="122" rx="17" ry="8" fill="rgba(203, 213, 225, 0.5)" />
                <ellipse cx="108" cy="124" rx="11" ry="5" fill="rgba(226, 232, 240, 0.35)" />

                {/* Tire Skid Marks on Ground */}
                <line
                  x1="18"
                  y1="126"
                  x2="50"
                  y2="126"
                  stroke="#334155"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  opacity="0.8"
                />
                <line
                  x1="110"
                  y1="126"
                  x2="142"
                  y2="126"
                  stroke="#334155"
                  strokeWidth="2.6"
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
