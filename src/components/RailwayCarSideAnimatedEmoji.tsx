import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";

interface RailwayCarSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const RailwayCarSideAnimatedEmoji: React.FC<RailwayCarSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [railY, setRailY] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Measure vertical position for ground railway track relative to viewport
  const updateGeometry = () => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      // Rail tracks run right under the heavy steel railway wheels
      setRailY(rect.top + rect.height * 0.88);
    }
  };

  useEffect(() => {
    updateGeometry();
    window.addEventListener("resize", updateGeometry);
    window.addEventListener("scroll", updateGeometry, true);
    return () => {
      window.removeEventListener("resize", updateGeometry);
      window.removeEventListener("scroll", updateGeometry, true);
    };
  }, []);

  // Audio: Authentic Indian Train Engine Sound, Heavy Rail Line Track Sound, and Indian Railways Dual-Tone Horns
  // No breaking system sounds as requested.
  const playIndianTrainAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. DIESEL / ELECTRIC LOCOMOTIVE ENGINE SOUND (Deep throttle rumble & turbo hum)
      const engineOsc1 = ctx.createOscillator();
      const engineOsc2 = ctx.createOscillator();
      const engineGain = ctx.createGain();

      engineOsc1.type = "sawtooth";
      engineOsc2.type = "triangle";

      // Locomotive engine revs up as train accelerates from left to right
      engineOsc1.frequency.setValueAtTime(42, now);
      engineOsc1.frequency.linearRampToValueAtTime(78, now + 1.2);
      engineOsc1.frequency.linearRampToValueAtTime(92, now + 2.8);
      engineOsc1.frequency.linearRampToValueAtTime(65, now + 4.5);
      engineOsc1.frequency.linearRampToValueAtTime(45, now + 5.5);

      engineOsc2.frequency.setValueAtTime(84, now);
      engineOsc2.frequency.linearRampToValueAtTime(156, now + 1.2);
      engineOsc2.frequency.linearRampToValueAtTime(184, now + 2.8);
      engineOsc2.frequency.linearRampToValueAtTime(130, now + 4.5);
      engineOsc2.frequency.linearRampToValueAtTime(90, now + 5.5);

      engineGain.gain.setValueAtTime(0.001, now);
      engineGain.gain.linearRampToValueAtTime(0.05, now + 0.2);
      engineGain.gain.setValueAtTime(0.05, now + 4.8);
      engineGain.gain.linearRampToValueAtTime(0.0001, now + 5.6);

      const engineFilter = ctx.createBiquadFilter();
      engineFilter.type = "lowpass";
      engineFilter.frequency.setValueAtTime(280, now);
      engineFilter.frequency.linearRampToValueAtTime(450, now + 2.0);
      engineFilter.frequency.linearRampToValueAtTime(280, now + 5.2);

      engineOsc1.connect(engineFilter);
      engineOsc2.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(ctx.destination);

      engineOsc1.start(now);
      engineOsc2.start(now);
      engineOsc1.stop(now + 5.7);
      engineOsc2.stop(now + 5.7);

      // 2. NORMAL TRAIN SOUND: RHYTHMIC HEAVY RAIL TRACK CLATTER ("dhuk-dhuk / click-clack" on steel rails)
      const playRailLineClatter = (startTime: number) => {
        const noiseBufferSize = Math.floor(ctx.sampleRate * 0.05);
        const noiseBuffer = ctx.createBuffer(1, noiseBufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < noiseBufferSize; i++) {
          output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (noiseBufferSize * 0.28));
        }
        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;

        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(680, startTime);
        filter.Q.setValueAtTime(3.2, startTime);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.045, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.048);

        whiteNoise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        whiteNoise.start(startTime);
        whiteNoise.stop(startTime + 0.055);
      };

      for (let t = 0.25; t < 5.1; t += 0.42) {
        playRailLineClatter(now + t);
        playRailLineClatter(now + t + 0.08);
      }

      // 3. ICONIC INDIAN RAILWAYS DUAL-TONE PNEUMATIC AIR HORN ("PEEE-POOO / PAWP-PAWP!")
      const playIndianTrainHorn = (hornStart: number, duration: number = 0.55) => {
        // High tone & Low tone of classic Indian locomotive air horns (WAP-7 / WDM-3D)
        const hornHigh = ctx.createOscillator();
        const hornLow = ctx.createOscillator();
        const hGain = ctx.createGain();

        hornHigh.type = "sawtooth";
        hornLow.type = "sawtooth";
        hornHigh.frequency.setValueAtTime(440, hornStart); // A4
        hornLow.frequency.setValueAtTime(330, hornStart); // E4

        hGain.gain.setValueAtTime(0.001, hornStart);
        hGain.gain.linearRampToValueAtTime(0.07, hornStart + 0.04);
        hGain.gain.setValueAtTime(0.07, hornStart + duration - 0.06);
        hGain.gain.linearRampToValueAtTime(0.0001, hornStart + duration);

        const hornFilter = ctx.createBiquadFilter();
        hornFilter.type = "lowpass";
        hornFilter.frequency.setValueAtTime(1400, hornStart);

        hornHigh.connect(hornFilter);
        hornLow.connect(hornFilter);
        hornFilter.connect(hGain);
        hGain.connect(ctx.destination);

        hornHigh.start(hornStart);
        hornLow.start(hornStart);
        hornHigh.stop(hornStart + duration + 0.05);
        hornLow.stop(hornStart + duration + 0.05);
      };

      // Indian locomotive horn blasts at departure, during travel, and upon return
      playIndianTrainHorn(now + 0.1, 0.45);
      playIndianTrainHorn(now + 0.65, 0.55);
      playIndianTrainHorn(now + 2.8, 0.6);
      playIndianTrainHorn(now + 4.3, 0.5);

      activeAudioCleanupRef.current = () => {
        try {
          engineOsc1.stop();
          engineOsc2.stop();
        } catch {
          // ignore
        }
      };
    } catch {
      // Web Audio API unavailable
    }
  };

  useEffect(() => {
    if (tapTrigger === 0) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    updateGeometry();
    setIsActive(true);
    playIndianTrainAudio();

    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
    }, 5700);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }
    };
  }, [tapTrigger]);

  return (
    <>
      {/* ========================================================================= */}
      {/* GROUND TRAIN LINE / RAILWAY TRACKS (RIGHT TO LEFT END TO END OF SCREEN)   */}
      {/* ========================================================================= */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isActive && railY !== null && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="fixed left-0 right-0 w-screen pointer-events-none z-40 overflow-hidden"
                style={{
                  top: `${railY - 8}px`,
                  height: "22px",
                }}
              >
            <motion.div
              initial={{ scaleX: 0, originX: 0 }}
              animate={{ scaleX: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="relative w-full h-full"
            >
              {/* Crushed Stone Gravel Ballast Track Bed */}
              <div className="absolute top-[4px] left-0 right-0 w-full h-[14px] bg-stone-800/80 border-t border-b border-stone-600/60" />

              {/* Concrete & Wooden Railway Sleepers (Cross-Ties) Spaced Evenly */}
              <div className="absolute inset-0 flex justify-around items-center pointer-events-none px-2">
                {Array.from({ length: 36 }).map((_, i) => (
                  <div
                    key={`train-sleeper-${i}`}
                    className="w-3 h-[12px] bg-stone-400/90 rounded-xs border-r border-stone-600 shadow-xs"
                  />
                ))}
              </div>

              {/* Heavy Duty Polished Steel Running Train Tracks */}
              <div className="absolute top-[5px] left-0 right-0 w-full h-[2.8px] bg-gradient-to-r from-slate-200 via-white to-slate-300 shadow-[0_0_6px_rgba(255,255,255,0.75)]" />
              <div className="absolute top-[13px] left-0 right-0 w-full h-[2.8px] bg-gradient-to-r from-slate-300 via-white to-slate-200 shadow-[0_0_6px_rgba(255,255,255,0.75)]" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body
        )}

      {/* ========================================================================= */}
      {/* 4-UNIT INDIAN TRAIN CONSIST:                                              */}
      {/* [REAR BOGIE 3] - [BOGIE 2] - [ORIGINAL BOGIE 1] - [INDIAN ENGINE (RIGHT)] */}
      {/* ========================================================================= */}
      <motion.div
        ref={containerRef}
        onClick={(e) => {
          e.stopPropagation();
          onTap();
        }}
        whileTap={{ scale: 0.94 }}
        whileHover={{ scale: 1.04 }}
        className={`relative inline-flex items-center justify-center cursor-pointer select-none group my-2 ${className}`}
        title="🚃 Indian Train Consist: Indian Locomotive Engine on right, 3 passenger bogies on left, full train line, natural head/middle/back lights, left-to-right journey"
      >
        <ActiveMotionPortal active={isActive} className="relative w-84 h-30 sm:w-[420px] sm:h-36 flex items-center justify-center overflow-visible">
          <motion.div
            key={`indian-train-run-${tapTrigger}`}
            animate={
              isActive
                ? {
                    x: ["0vw", "-0.5vw", "28vw", "130vw", "-130vw", "-28vw", "0vw"],
                    y: [0, 0.4, -0.4, 0, 0, -0.4, 0],
                    rotate: [0, -0.2, 0.3, 0.3, 0.3, 0.3, 0],
                    opacity: [1, 1, 0, 0, 1, 1],
                  }
                : { x: "0vw", y: 0, rotate: 0, opacity: 1 }
            }
            transition={
              isActive
                ? {
                    duration: 5.6,
                    times: [0, 0.06, 0.26, 0.46, 0.48, 0.74, 1],
                    ease: "easeInOut",
                    opacity: { duration: 5.6, times: [0, 0.458, 0.46, 0.48, 0.482, 1], ease: "linear" },
                  }
                : { duration: 0.3 }
            }
            className="relative w-full h-full flex items-center justify-center will-change-transform"
          >
            <svg
              viewBox="0 0 480 120"
              className="w-full h-full filter drop-shadow-[0_8px_24px_rgba(0,0,0,0.5)] overflow-visible"
            >
              {/* Ground Shadow under the entire train */}
              <ellipse cx="240" cy="112" rx="230" ry="6" fill="rgba(0,0,0,0.45)" />

              <defs>
                {/* 1. Indian Railways Locomotive (WAP-7 / WAP-4) Royal Red & Cream / Tricolor Livery */}
                <linearGradient id="irLocoBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#dc2626" />
                  <stop offset="25%" stopColor="#b91c1c" />
                  <stop offset="65%" stopColor="#991b1b" />
                  <stop offset="100%" stopColor="#7f1d1d" />
                </linearGradient>

                <linearGradient id="irLocoCreamGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#fffbeb" />
                  <stop offset="50%" stopColor="#fef3c7" />
                  <stop offset="100%" stopColor="#fde68a" />
                </linearGradient>

                {/* 2. Indian Railways Classic ICF Coach Blue & Yellow Livery */}
                <linearGradient id="irCoachBlueGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#0284c7" />
                  <stop offset="25%" stopColor="#0369a1" />
                  <stop offset="70%" stopColor="#075985" />
                  <stop offset="100%" stopColor="#0c4a6e" />
                </linearGradient>

                {/* 3. Coach Roof Fluted Metal */}
                <linearGradient id="irCoachRoofGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#f1f5f9" />
                  <stop offset="40%" stopColor="#cbd5e1" />
                  <stop offset="100%" stopColor="#94a3b8" />
                </linearGradient>

                {/* 4. Tinted Window Glass */}
                <linearGradient id="irWindowGlassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#0f172a" />
                  <stop offset="50%" stopColor="#1e293b" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>

                {/* 5. Natural Warm Passenger Cabin Interior Lighting */}
                <linearGradient id="irInteriorWarmGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="rgba(254, 240, 138, 0.96)" />
                  <stop offset="50%" stopColor="rgba(253, 224, 71, 0.85)" />
                  <stop offset="100%" stopColor="rgba(245, 158, 11, 0.55)" />
                </linearGradient>

                {/* 6. Natural Headlight Projector Beam Flare (Forward to the RIGHT) */}
                <linearGradient id="irHeadlightBeamRight" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.98)" />
                  <stop offset="25%" stopColor="rgba(254,240,138,0.85)" />
                  <stop offset="65%" stopColor="rgba(253,224,71,0.25)" />
                  <stop offset="100%" stopColor="rgba(234,179,8,0)" />
                </linearGradient>

                {/* 7. Heavy Cast Steel Railway Wheel Radial Gradient */}
                <radialGradient id="irRailwayWheelSteelGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f8fafc" />
                  <stop offset="25%" stopColor="#cbd5e1" />
                  <stop offset="60%" stopColor="#475569" />
                  <stop offset="85%" stopColor="#1e293b" />
                  <stop offset="100%" stopColor="#020617" />
                </radialGradient>

                {/* 8. Pantograph & Roof High-Voltage Equipment Gradient */}
                <linearGradient id="irPantographGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="40%" stopColor="#cbd5e1" />
                  <stop offset="80%" stopColor="#64748b" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>
              </defs>

              {/* ================================================================= */}
              {/* GANGWAY / VESTIBULE COUPLERS (Between the 4 train vehicles)        */}
              {/* ================================================================= */}
              {/* Coupler 1 (Between Rear Bogie 3 & Bogie 2: x=112..124) */}
              <g id="ir-coupler-1">
                <rect x="112" y="42" width="12" height="54" rx="1" fill="#1e293b" stroke="#0f172a" strokeWidth="1" />
                {[45, 51, 57, 63, 69, 75, 81, 87, 93].map((by) => (
                  <line key={`ir-bellow1-${by}`} x1="112" y1={by} x2="124" y2={by} stroke="#0f172a" strokeWidth="1.2" />
                ))}
                {/* Heavy CBC Coupler Buffer & Brake Air Pipes */}
                <rect x="110" y="90" width="16" height="4" fill="#0f172a" stroke="#475569" strokeWidth="0.6" />
                <path d="M 112 93 Q 118 97 124 93" stroke="#dc2626" strokeWidth="1.5" fill="none" />
              </g>

              {/* Coupler 2 (Between Bogie 2 & Original Bogie 1: x=226..238) */}
              <g id="ir-coupler-2">
                <rect x="226" y="42" width="12" height="54" rx="1" fill="#1e293b" stroke="#0f172a" strokeWidth="1" />
                {[45, 51, 57, 63, 69, 75, 81, 87, 93].map((by) => (
                  <line key={`ir-bellow2-${by}`} x1="226" y1={by} x2="238" y2={by} stroke="#0f172a" strokeWidth="1.2" />
                ))}
                <rect x="224" y="90" width="16" height="4" fill="#0f172a" stroke="#475569" strokeWidth="0.6" />
                <path d="M 226 93 Q 232 97 238 93" stroke="#dc2626" strokeWidth="1.5" fill="none" />
              </g>

              {/* Coupler 3 (Between Original Bogie 1 & Engine: x=340..352) */}
              <g id="ir-coupler-3">
                <rect x="340" y="42" width="12" height="54" rx="1" fill="#1e293b" stroke="#0f172a" strokeWidth="1" />
                {[45, 51, 57, 63, 69, 75, 81, 87, 93].map((by) => (
                  <line key={`ir-bellow3-${by}`} x1="340" y1={by} x2="352" y2={by} stroke="#0f172a" strokeWidth="1.2" />
                ))}
                <rect x="338" y="90" width="16" height="4" fill="#0f172a" stroke="#475569" strokeWidth="0.6" />
                <path d="M 340 93 Q 346 97 352 93" stroke="#0284c7" strokeWidth="1.5" fill="none" />
              </g>

              {/* ================================================================= */}
              {/* 1. VEHICLE 1: FAR LEFT REAR BOGIE 3 (x: 10..112)                   */}
              {/* Has Indian Railways 'X' Sign & Natural Red Tail Marker Lights     */}
              {/* ================================================================= */}
              <g id="ir-car-1-rear-bogie">
                {/* Blue Lower Coach Body */}
                <path
                  d="M 12 36 L 112 36 L 112 98 L 96 98 C 96 86, 72 86, 72 98 L 48 98 C 48 86, 24 86, 24 98 L 12 98 Z"
                  fill="url(#irCoachBlueGrad)"
                  stroke="#0369a1"
                  strokeWidth="1.2"
                />

                {/* Silver/Cream Fluted Roof */}
                <rect x="12" y="34" width="100" height="12" rx="2" fill="url(#irCoachRoofGrad)" stroke="#64748b" strokeWidth="0.6" />
                {/* Roof Flutes */}
                <line x1="12" y1="36" x2="112" y2="36" stroke="rgba(255,255,255,0.85)" strokeWidth="1.2" />
                <line x1="12" y1="40" x2="112" y2="40" stroke="rgba(255,255,255,0.85)" strokeWidth="1.2" />

                {/* Passenger Windows */}
                {[20, 44, 68, 92].map((wx, i) => (
                  <g key={`rear-win-${i}`}>
                    <rect
                      x={wx}
                      y="48"
                      width="18"
                      height="18"
                      rx="2"
                      fill={isActive ? "url(#irInteriorWarmGlow)" : "url(#irWindowGlassGrad)"}
                      stroke="#0f172a"
                      strokeWidth="1"
                    />
                    {/* Indian Railway Window Metal Safety Bars */}
                    <line x1={wx + 2} y1="58" x2={wx + 16} y2="58" stroke="#cbd5e1" strokeWidth="0.6" opacity="0.6" />
                    <line x1={wx + 2} y1="62" x2={wx + 16} y2="62" stroke="#cbd5e1" strokeWidth="0.6" opacity="0.6" />
                    {/* Passenger Silhouettes */}
                    <circle cx={wx + 9} cy="57" r="2.8" fill="#0f172a" opacity="0.8" />
                  </g>
                ))}

                {/* Yellow & White Livery Stripes */}
                <path d="M 12 72 L 112 72" stroke="#facc15" strokeWidth="2.2" />
                <path d="M 12 76 L 112 76" stroke="#ffffff" strokeWidth="1.2" />

                {/* Coach Identification Number */}
                <rect x="52" y="78" width="18" height="5" rx="1" fill="#075985" stroke="#facc15" strokeWidth="0.5" />
                <text x="61" y="81.8" fontSize="2.2" fontWeight="bold" textAnchor="middle" fill="#ffffff">IR SLR 3</text>

                {/* Iconic Indian Railways End-Of-Train (EOT) Yellow 'X' Symbol on Rear */}
                <line x1="13" y1="46" x2="17" y2="58" stroke="#facc15" strokeWidth="1.8" strokeLinecap="round" />
                <line x1="17" y1="46" x2="13" y2="58" stroke="#facc15" strokeWidth="1.8" strokeLinecap="round" />

                {/* Natural Red Rear Taillight / Flashing LV Lamp on the Left Side */}
                <circle cx="13" cy="74" r="4" fill={isActive ? "#ef4444" : "#991b1b"} stroke="#0f172a" strokeWidth="0.8" />
                <circle cx="13" cy="74" r="2.5" fill={isActive ? "#f87171" : "#7f1d1d"} />
                {isActive && (
                  <circle cx="13" cy="74" r="8" fill="#ef4444" opacity="0.8" filter="blur(2px)" />
                )}
              </g>

              {/* ================================================================= */}
              {/* 2. VEHICLE 2: MIDDLE-LEFT BOGIE 2 (x: 124..226)                    */}
              {/* Has Middle Natural Window Lights & Indian Railways Marking        */}
              {/* ================================================================= */}
              <g id="ir-car-2-middle-bogie">
                <path
                  d="M 124 36 L 226 36 L 226 98 L 210 98 C 210 86, 186 86, 186 98 L 162 98 C 162 86, 138 86, 138 98 L 124 98 Z"
                  fill="url(#irCoachBlueGrad)"
                  stroke="#0369a1"
                  strokeWidth="1.2"
                />

                {/* Silver/Cream Fluted Roof */}
                <rect x="124" y="34" width="102" height="12" rx="2" fill="url(#irCoachRoofGrad)" stroke="#64748b" strokeWidth="0.6" />
                <line x1="124" y1="36" x2="226" y2="36" stroke="rgba(255,255,255,0.85)" strokeWidth="1.2" />
                <line x1="124" y1="40" x2="226" y2="40" stroke="rgba(255,255,255,0.85)" strokeWidth="1.2" />

                {/* Passenger Windows */}
                {[132, 156, 180, 204].map((wx, i) => (
                  <g key={`mid2-win-${i}`}>
                    <rect
                      x={wx}
                      y="48"
                      width="18"
                      height="18"
                      rx="2"
                      fill={isActive ? "url(#irInteriorWarmGlow)" : "url(#irWindowGlassGrad)"}
                      stroke="#0f172a"
                      strokeWidth="1"
                    />
                    <line x1={wx + 2} y1="58" x2={wx + 16} y2="58" stroke="#cbd5e1" strokeWidth="0.6" opacity="0.6" />
                    <line x1={wx + 2} y1="62" x2={wx + 16} y2="62" stroke="#cbd5e1" strokeWidth="0.6" opacity="0.6" />
                    <circle cx={wx + 9} cy="57" r="2.8" fill="#0f172a" opacity="0.8" />
                  </g>
                ))}

                {/* Yellow & White Livery Stripes */}
                <path d="M 124 72 L 226 72" stroke="#facc15" strokeWidth="2.2" />
                <path d="M 124 76 L 226 76" stroke="#ffffff" strokeWidth="1.2" />

                {/* Coach Identification Number */}
                <rect x="166" y="78" width="18" height="5" rx="1" fill="#075985" stroke="#facc15" strokeWidth="0.5" />
                <text x="175" y="81.8" fontSize="2.2" fontWeight="bold" textAnchor="middle" fill="#ffffff">IR WGACCW</text>

                {/* Middle Carriage Natural Interior Glow Indicator */}
                {isActive && (
                  <circle cx="175" cy="74" r="2" fill="#fde047" opacity="0.9" filter="blur(1px)" />
                )}
              </g>

              {/* ================================================================= */}
              {/* 3. VEHICLE 3: ORIGINAL BOGIE 1 (x: 238..340)                       */}
              {/* The original emoji carriage with destination plate                */}
              {/* ================================================================= */}
              <g id="ir-car-3-original-bogie">
                <path
                  d="M 238 36 L 340 36 L 340 98 L 324 98 C 324 86, 300 86, 300 98 L 276 98 C 276 86, 252 86, 252 98 L 238 98 Z"
                  fill="url(#irCoachBlueGrad)"
                  stroke="#0369a1"
                  strokeWidth="1.2"
                />

                {/* Silver/Cream Fluted Roof */}
                <rect x="238" y="34" width="102" height="12" rx="2" fill="url(#irCoachRoofGrad)" stroke="#64748b" strokeWidth="0.6" />
                <line x1="238" y1="36" x2="340" y2="36" stroke="rgba(255,255,255,0.85)" strokeWidth="1.2" />
                <line x1="238" y1="40" x2="340" y2="40" stroke="rgba(255,255,255,0.85)" strokeWidth="1.2" />

                {/* Passenger Windows */}
                {[246, 270, 294, 318].map((wx, i) => (
                  <g key={`orig-win-${i}`}>
                    <rect
                      x={wx}
                      y="48"
                      width="18"
                      height="18"
                      rx="2"
                      fill={isActive ? "url(#irInteriorWarmGlow)" : "url(#irWindowGlassGrad)"}
                      stroke="#0f172a"
                      strokeWidth="1"
                    />
                    <line x1={wx + 2} y1="58" x2={wx + 16} y2="58" stroke="#cbd5e1" strokeWidth="0.6" opacity="0.6" />
                    <line x1={wx + 2} y1="62" x2={wx + 16} y2="62" stroke="#cbd5e1" strokeWidth="0.6" opacity="0.6" />
                    <circle cx={wx + 9} cy="57" r="2.8" fill="#0f172a" opacity="0.8" />
                  </g>
                ))}

                {/* Yellow & White Livery Stripes */}
                <path d="M 238 72 L 340 72" stroke="#facc15" strokeWidth="2.2" />
                <path d="M 238 76 L 340 76" stroke="#ffffff" strokeWidth="1.2" />

                {/* Iconic Indian Railways Destination Board */}
                <rect x="264" y="78" width="50" height="6.5" rx="1.2" fill="#0f172a" stroke="#facc15" strokeWidth="0.6" />
                <text x="289" y="82.4" fontSize="2.5" fontWeight="bold" textAnchor="middle" fill="#fef08a" fontFamily="sans-serif">HOWRAH - NEW DELHI EXP</text>
              </g>

              {/* ================================================================= */}
              {/* 4. VEHICLE 4: FAR RIGHT INDIAN TRAIN ENGINE (x: 352..474)          */}
              {/* Indian Railways High-Speed Locomotive (Facing RIGHT)               */}
              {/* ================================================================= */}
              <g id="ir-car-4-locomotive-engine">
                {/* Aerodynamic Locomotive Body facing RIGHT */}
                <path
                  d="M 352 36 
                     L 448 36 
                     C 462 36, 470 52, 472 74 
                     L 472 98 
                     L 456 98 
                     C 456 86, 432 86, 432 98 
                     L 386 98 
                     C 386 86, 362 86, 362 98 
                     L 352 98 Z"
                  fill="url(#irLocoBodyGrad)"
                  stroke="#7f1d1d"
                  strokeWidth="1.2"
                />

                {/* Cream & White Aerodynamic Upper Front Band */}
                <path
                  d="M 352 36 L 448 36 C 458 36, 466 45, 468 58 L 352 58 Z"
                  fill="url(#irLocoCreamGrad)"
                  stroke="#b45309"
                  strokeWidth="0.6"
                />
                <line x1="352" y1="38" x2="448" y2="38" stroke="url(#irCoachRoofGrad)" strokeWidth="3" />

                {/* Roof Pantographs & High-Voltage Equipment on Locomotive */}
                <g id="loco-pantograph">
                  <rect x="366" y="32" width="22" height="4" rx="1.5" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />
                  <line x1="370" y1="33" x2="382" y2="20" stroke="url(#irPantographGrad)" strokeWidth="2.2" strokeLinecap="round" />
                  <line x1="384" y1="33" x2="372" y2="20" stroke="url(#irPantographGrad)" strokeWidth="2.2" strokeLinecap="round" />
                  <line x1="382" y1="20" x2="376" y2="10" stroke="url(#irPantographGrad)" strokeWidth="2" strokeLinecap="round" />
                  <line x1="372" y1="20" x2="378" y2="10" stroke="url(#irPantographGrad)" strokeWidth="2" strokeLinecap="round" />
                  <path d="M 366 10 L 388 10" stroke="#f8fafc" strokeWidth="3" strokeLinecap="round" />
                  <rect x="368" y="8.5" width="18" height="2.5" rx="0.8" fill="#eab308" />

                  {/* Spark during departure */}
                  {isActive && (
                    <circle cx="377" cy="9" r="4" fill="#38bdf8" opacity="0.85" filter="blur(1.5px)" />
                  )}
                </g>

                {/* Locomotive Dynamic Brake Resistors & Air Vents */}
                <rect x="400" y="30" width="36" height="5" rx="1.5" fill="#475569" stroke="#1e293b" strokeWidth="0.8" />

                {/* Driver's Cab Windshield (Facing Right) */}
                <path
                  d="M 436 46 L 464 46 C 466 50, 467 56, 467 64 L 436 64 Z"
                  fill={isActive ? "url(#irInteriorWarmGlow)" : "url(#irWindowGlassGrad)"}
                  stroke="#0f172a"
                  strokeWidth="1"
                />
                <line x1="452" y1="46" x2="452" y2="64" stroke="#0f172a" strokeWidth="1.2" />
                {/* Loco Pilot (Driver) Silhouette */}
                <circle cx="448" cy="55" r="3" fill="#0f172a" opacity="0.9" />

                {/* Side Engine Louvers / Radiator Grilles */}
                {[362, 376, 390, 404, 418].map((lx, i) => (
                  <rect key={`loco-louver-${i}`} x={lx} y="62" width="10" height="8" rx="1" fill="#1e293b" stroke="#0f172a" strokeWidth="0.6" />
                ))}

                {/* Indian Railways Emblem & Locomotive Model ("WAP-7 #30201") */}
                <path d="M 352 74 L 468 74" stroke="#facc15" strokeWidth="2.4" />
                <path d="M 352 78 L 468 78" stroke="#ffffff" strokeWidth="1.2" />
                <rect x="382" y="80" width="38" height="6" rx="1" fill="#0f172a" stroke="#facc15" strokeWidth="0.6" />
                <text x="401" y="84.4" fontSize="2.6" fontWeight="bold" textAnchor="middle" fill="#facc15" fontFamily="sans-serif">IR WAP-7 • 30201</text>

                {/* Heavy Indian Track Cowcatcher / Cattle Guard Pilot (Facing Right at x=466..476) */}
                <path d="M 466 94 L 476 94 L 474 100 L 464 100 Z" fill="#334155" stroke="#0f172a" strokeWidth="0.6" />
                {/* Heavy Buffer Plungers */}
                <rect x="472" y="88" width="4" height="6" rx="1" fill="#0f172a" />

                {/* Natural Color High-Power Locomotive Headlights (Twin Projector Headlamp at x=468, y=72) */}
                <circle cx="468" cy="72" r="5" fill={isActive ? "#ffffff" : "#cbd5e1"} stroke="#0f172a" strokeWidth="1" />
                <circle cx="468" cy="72" r="3.5" fill={isActive ? "#fef08a" : "#94a3b8"} />
                {/* Ditch Marker Light */}
                <circle cx="470" cy="84" r="2.8" fill={isActive ? "#fef08a" : "#94a3b8"} stroke="#0f172a" strokeWidth="0.6" />

                {/* Forward Projector Headlight Beam Shining to the RIGHT in Natural Color */}
                {isActive && (
                  <g>
                    <polygon points="468,68 620,36 620,115 468,80" fill="url(#irHeadlightBeamRight)" opacity="0.88" />
                    <circle cx="468" cy="72" r="7" fill="#ffffff" opacity="0.95" filter="blur(2px)" />
                    <circle cx="468" cy="72" r="16" fill="#fef08a" opacity="0.5" filter="blur(4px)" />
                  </g>
                )}
              </g>

              {/* ================================================================= */}
              {/* REALISTIC SMALL TRAIN WHEELSETS (8 FLANGED STEEL RAILWAY WHEELS)  */}
              {/* Rotating clockwise as train moves from LEFT TO RIGHT              */}
              {/* ================================================================= */}
              {[36, 84, 150, 198, 264, 312, 374, 444].map((wx, idx) => (
                <g key={`train-wheel-${idx}`} transform={`translate(${wx}, 98)`}>
                  {/* Heavy Cast-Iron Railway Bogie Truck Frame & Suspension Springs */}
                  <rect x="-12" y="-6" width="24" height="4" rx="1" fill="#1e293b" stroke="#0f172a" strokeWidth="0.6" />
                  <rect x="-3" y="-9" width="6" height="3" fill="#334155" stroke="#0f172a" strokeWidth="0.5" />
                  {/* Axle Box Primary Coil Springs */}
                  <circle cx="-6" cy="-4" r="1.8" fill="#475569" stroke="#0f172a" strokeWidth="0.4" />
                  <circle cx="6" cy="-4" r="1.8" fill="#475569" stroke="#0f172a" strokeWidth="0.4" />

                  {/* Outer Steel Railway Wheel Flange */}
                  <circle cx="0" cy="0" r="8.5" fill="#0f172a" stroke="#334155" strokeWidth="0.6" />

                  {/* Heavy Cast-Steel Train Wheel Rim */}
                  <circle cx="0" cy="0" r="7.2" fill="url(#irRailwayWheelSteelGrad)" stroke="#1e293b" strokeWidth="0.8" />

                  {/* Rotating Small Train Wheel with Clockwise Spin for Left-to-Right Motion */}
                  <motion.g
                    animate={isActive ? { rotate: 360 * 7 } : { rotate: 0 }}
                    transition={isActive ? { duration: 5.6, ease: "linear" } : { duration: 0.3 }}
                  >
                    {/* Wheel Recess Disc */}
                    <circle cx="0" cy="0" r="5.5" fill="#1e293b" stroke="#475569" strokeWidth="0.5" />

                    {/* 8 Small Railway Curved Cast Spokes */}
                    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                      <line
                        key={`train-spoke-${deg}`}
                        x1="0"
                        y1="0"
                        x2={4.8 * Math.cos((deg * Math.PI) / 180)}
                        y2={4.8 * Math.sin((deg * Math.PI) / 180)}
                        stroke="#94a3b8"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                    ))}

                    {/* Solid Steel Rail Axle Hub with Center Retaining Nut */}
                    <circle cx="0" cy="0" r="2.4" fill="#020617" stroke="#cbd5e1" strokeWidth="0.6" />
                    <circle cx="0" cy="0" r="1.2" fill="#f8fafc" />
                    <circle cx="1" cy="0" r="0.5" fill="#dc2626" />
                  </motion.g>

                  {/* Small Railway Brake Shoe */}
                  <path d="M -8 -1 C -9 1.5, -9 4, -8 6" stroke="#475569" strokeWidth="1.6" strokeLinecap="round" fill="none" />
                </g>
              ))}
            </svg>
          </motion.div>
        </ActiveMotionPortal>
      </motion.div>
    </>
  );
};
