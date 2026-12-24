import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";

interface TramCarSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const TramCarSideAnimatedEmoji: React.FC<TramCarSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [wireY, setWireY] = useState<number | null>(null);
  const [railY, setRailY] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Measure vertical positions for overhead wire and ground track relative to viewport
  const updateGeometry = () => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      // Overhead wire contacts pantograph/trolley pole at top of consist
      setWireY(rect.top + rect.height * 0.12);
      // Rail tracks run right under the train/rail wheels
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

  // Audio: ONLY rail track vehicle sound (rail rhythmic click-clack) and authentic Kolkata tram gong / horn sounds
  // Engine sound and braking sounds are REMOVED as requested.
  const playIndianTramAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. RHYTHMIC HEAVY RAIL LINE TRACK SOUND ("khata-khat / click-clack" on steel rails)
      const playRailLineClatter = (startTime: number) => {
        const noiseBufferSize = Math.floor(ctx.sampleRate * 0.045);
        const noiseBuffer = ctx.createBuffer(1, noiseBufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < noiseBufferSize; i++) {
          output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (noiseBufferSize * 0.3));
        }
        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;

        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(750, startTime);
        filter.Q.setValueAtTime(3.5, startTime);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.04, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.045);

        whiteNoise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        whiteNoise.start(startTime);
        whiteNoise.stop(startTime + 0.055);
      };

      for (let t = 0.3; t < 5.0; t += 0.44) {
        playRailLineClatter(now + t);
        playRailLineClatter(now + t + 0.08);
      }

      // 2. ICONIC INDIAN (KOLKATA CTC) FOOT-OPERATED BRASS GONG BELL ("Tring Tring!") & AIR HORN
      const playKolkataTramBell = (bellStart: number) => {
        const fundamental = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const bGain = ctx.createGain();

        fundamental.type = "sine";
        overtone.type = "sine";
        fundamental.frequency.setValueAtTime(1480, bellStart);
        overtone.frequency.setValueAtTime(2960, bellStart);

        bGain.gain.setValueAtTime(0.001, bellStart);
        bGain.gain.linearRampToValueAtTime(0.09, bellStart + 0.004);
        bGain.gain.exponentialRampToValueAtTime(0.0001, bellStart + 0.36);

        fundamental.connect(bGain);
        overtone.connect(bGain);
        bGain.connect(ctx.destination);

        fundamental.start(bellStart);
        overtone.start(bellStart);
        fundamental.stop(bellStart + 0.38);
        overtone.stop(bellStart + 0.38);
      };

      const playTramHorn = (hornStart: number) => {
        const h1 = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const hGain = ctx.createGain();

        h1.type = "sawtooth";
        h2.type = "triangle";
        h1.frequency.setValueAtTime(340, hornStart);
        h2.frequency.setValueAtTime(450, hornStart);

        hGain.gain.setValueAtTime(0.001, hornStart);
        hGain.gain.linearRampToValueAtTime(0.05, hornStart + 0.03);
        hGain.gain.setValueAtTime(0.05, hornStart + 0.26);
        hGain.gain.linearRampToValueAtTime(0.0001, hornStart + 0.34);

        h1.connect(hGain);
        h2.connect(hGain);
        hGain.connect(ctx.destination);

        h1.start(hornStart);
        h2.start(hornStart);
        h1.stop(hornStart + 0.36);
        h2.stop(hornStart + 0.36);
      };

      // Bell chimes & Horn signals during journey
      playKolkataTramBell(now + 0.2);
      playKolkataTramBell(now + 0.42);
      playTramHorn(now + 1.3);
      playKolkataTramBell(now + 3.1);
      playKolkataTramBell(now + 3.32);
      playTramHorn(now + 4.2);

      activeAudioCleanupRef.current = () => {
        try {
          // shared AudioContext stays open for reuse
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
    playIndianTramAudio();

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
      {/* OVERHEAD ELECTRIC CATENARY WIRE ROPE (RIGHT TO LEFT END TO END)          */}
      {/* ========================================================================= */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isActive && wireY !== null && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="fixed left-0 right-0 w-screen pointer-events-none z-40 overflow-hidden"
                style={{
                  top: `${wireY - 14}px`,
                  height: "36px",
                }}
              >
            <motion.div
              initial={{ scaleX: 0, originX: 1 }}
              animate={{ scaleX: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="relative w-full h-full"
            >
              {/* Electric Contact Overhead Wire Ropes */}
              <div className="absolute top-[14px] left-0 right-0 w-full h-[2.5px] bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500 shadow-[0_0_8px_rgba(251,191,36,0.85)]" />
              <div className="absolute top-[19px] left-0 right-0 w-full h-[2px] bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500 shadow-[0_0_8px_rgba(251,191,36,0.85)]" />
              {/* Messenger High-Tension Support Cable */}
              <div className="absolute top-[4px] left-0 right-0 w-full h-[1.5px] bg-slate-500/80" />

              {/* Utility Droppers & Ceramic Insulators */}
              <div className="absolute inset-0 flex justify-around items-start pointer-events-none px-4">
                {Array.from({ length: 16 }).map((_, i) => (
                  <div key={`tram-dropper-${i}`} className="flex flex-col items-center opacity-85">
                    <div className="w-1.5 h-2 bg-emerald-300 rounded-sm shadow-sm" />
                    <div className="w-[1.2px] h-3.5 bg-slate-400" />
                    <div className="w-2.5 h-[1.5px] bg-amber-400" />
                  </div>
                ))}
              </div>

              {/* Electric Pantograph Sparks */}
              <motion.div
                animate={{
                  opacity: [0, 0.85, 0, 0.9, 0],
                  x: ["100vw", "70vw", "40vw", "10vw", "-10vw"],
                }}
                transition={{ duration: 5.4, repeat: Infinity, ease: "linear" }}
                className="absolute top-[12px] w-4 h-4 rounded-full bg-cyan-300 blur-[2px] shadow-[0_0_14px_#38bdf8]"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body
        )}

      {/* ========================================================================= */}
      {/* GROUND RAILWAY / TRAM TRACK RAILS (RIGHT TO LEFT END TO END)             */}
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
              initial={{ scaleX: 0, originX: 1 }}
              animate={{ scaleX: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="relative w-full h-full"
            >
              {/* Ballast / Roadbed Track Bed */}
              <div className="absolute top-[4px] left-0 right-0 w-full h-[14px] bg-slate-700/60 border-t border-b border-slate-600/50" />

              {/* Heavy Railway Sleepers (Cross-Ties) Spaced Evenly */}
              <div className="absolute inset-0 flex justify-around items-center pointer-events-none px-2">
                {Array.from({ length: 32 }).map((_, i) => (
                  <div
                    key={`tram-sleeper-${i}`}
                    className="w-2.5 h-[12px] bg-amber-950/80 rounded-xs border-r border-amber-900 shadow-xs"
                  />
                ))}
              </div>

              {/* Dual Heavy Rail Line Steel Tracks */}
              <div className="absolute top-[5px] left-0 right-0 w-full h-[2.5px] bg-gradient-to-r from-slate-200 via-white to-slate-300 shadow-[0_0_6px_rgba(255,255,255,0.7)]" />
              <div className="absolute top-[13px] left-0 right-0 w-full h-[2.5px] bg-gradient-to-r from-slate-300 via-white to-slate-200 shadow-[0_0_6px_rgba(255,255,255,0.7)]" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body
        )}

      {/* ========================================================================= */}
      {/* 3-CAR INDIAN (KOLKATA CTC) TRAM CONSIST:                                  */}
      {/* [LEFT FRONT MOTOR ENGINE] - [MIDDLE BOGIE] - [REAR BOGIE]                 */}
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
        title="🚋 Indian (Kolkata CTC) Tram Consist with Railway Wheels: Overhead catenary wire, rail line, head/middle/back lights, right-to-left loop"
      >
        <ActiveMotionPortal active={isActive} className="relative w-80 h-30 sm:w-96 sm:h-36 flex items-center justify-center overflow-visible">
          <motion.div
            key={`tram-consist-run-${tapTrigger}`}
            animate={
              isActive
                ? {
                    x: ["0vw", "0.5vw", "-28vw", "-125vw", "125vw", "28vw", "0vw"],
                    y: [0, -0.5, 0.5, 0, 0, 0.5, 0],
                    rotate: [0, 0.2, -0.4, -0.4, -0.4, -0.4, 0],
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
              viewBox="0 0 380 120"
              className="w-full h-full filter drop-shadow-[0_8px_24px_rgba(0,0,0,0.5)] overflow-visible"
            >
              {/* Ground Shadow under the rail line vehicle */}
              <ellipse cx="190" cy="112" rx="180" ry="6" fill="rgba(0,0,0,0.45)" />

              <defs>
                {/* Authentic Indian (Kolkata CTC) Tram Colors */}
                {/* 1. Kolkata Tram Blue / Cyan-Turquoise Lower Livery */}
                <linearGradient id="indianTramBlueGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#0284c7" />
                  <stop offset="25%" stopColor="#0369a1" />
                  <stop offset="70%" stopColor="#075985" />
                  <stop offset="100%" stopColor="#0c4a6e" />
                </linearGradient>

                {/* 2. Classic Indian Railways/Tram Cream & Off-White Upper Half */}
                <linearGradient id="indianTramCreamGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#fef3c7" />
                  <stop offset="45%" stopColor="#fde68a" />
                  <stop offset="100%" stopColor="#fcd34d" />
                </linearGradient>

                {/* 3. Indian Tram Roof Metal Curved Top */}
                <linearGradient id="indianTramRoofGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#e2e8f0" />
                  <stop offset="40%" stopColor="#cbd5e1" />
                  <stop offset="100%" stopColor="#94a3b8" />
                </linearGradient>

                {/* 4. Passenger Windows with Wooden Slats / Indian Grilles */}
                <linearGradient id="indianTramWindowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#0f172a" />
                  <stop offset="50%" stopColor="#1e293b" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>

                {/* 5. Warm Glowing Interior Bulb Light in Coach */}
                <linearGradient id="indianTramInteriorWarmGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="rgba(254, 240, 138, 0.96)" />
                  <stop offset="50%" stopColor="rgba(253, 224, 71, 0.85)" />
                  <stop offset="100%" stopColor="rgba(245, 158, 11, 0.55)" />
                </linearGradient>

                {/* 6. Natural Headlight Beam Flare (Forward to the left) */}
                <linearGradient id="indianTramHeadlightBeam" x1="100%" y1="50%" x2="0%" y2="50%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.98)" />
                  <stop offset="25%" stopColor="rgba(254,240,138,0.85)" />
                  <stop offset="65%" stopColor="rgba(253,224,71,0.25)" />
                  <stop offset="100%" stopColor="rgba(234,179,8,0)" />
                </linearGradient>

                {/* 7. Heavy Cast Steel Railway / Train Wheel Radial Gradient */}
                <radialGradient id="railwayWheelSteelGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f8fafc" />
                  <stop offset="25%" stopColor="#cbd5e1" />
                  <stop offset="60%" stopColor="#475569" />
                  <stop offset="85%" stopColor="#1e293b" />
                  <stop offset="100%" stopColor="#020617" />
                </radialGradient>

                {/* 8. Pantograph & Trolley Pole Chrome/Metal */}
                <linearGradient id="tramPantographGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="40%" stopColor="#cbd5e1" />
                  <stop offset="80%" stopColor="#64748b" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>
              </defs>

              {/* ================================================================= */}
              {/* ROOF TROLLEY POLES / PANTOGRAPHS HOOKED TO OVERHEAD WIRES         */}
              {/* ================================================================= */}
              {/* Front Engine Indian Diamond Pantograph (x: 52..80) */}
              <g id="front-pantograph">
                <rect x="52" y="32" width="22" height="4" rx="1.5" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />
                {/* Lower Crossed Arms */}
                <line x1="56" y1="33" x2="68" y2="20" stroke="url(#tramPantographGrad)" strokeWidth="2.2" strokeLinecap="round" />
                <line x1="70" y1="33" x2="58" y2="20" stroke="url(#tramPantographGrad)" strokeWidth="2.2" strokeLinecap="round" />
                {/* Upper Arms to Overhead Wire at y=10 */}
                <line x1="68" y1="20" x2="62" y2="10" stroke="url(#tramPantographGrad)" strokeWidth="2" strokeLinecap="round" />
                <line x1="58" y1="20" x2="64" y2="10" stroke="url(#tramPantographGrad)" strokeWidth="2" strokeLinecap="round" />
                {/* Contact Collector Bow Shoe */}
                <path d="M 52 10 L 74 10" stroke="#f8fafc" strokeWidth="3" strokeLinecap="round" />
                <rect x="54" y="8.5" width="18" height="2.5" rx="0.8" fill="#eab308" />

                {/* Electric Arc Spark when active */}
                {isActive && (
                  <g>
                    <circle cx="63" cy="9" r="4.5" fill="#38bdf8" opacity="0.9" filter="blur(1.5px)" />
                    <polygon points="63,9 68,6 65,11 71,10 64,13" fill="#ffffff" />
                  </g>
                )}
              </g>

              {/* Rear Bogie Trolley Pole / Pantograph (x: 304..330) */}
              <g id="rear-pantograph">
                <rect x="304" y="32" width="22" height="4" rx="1.5" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />
                <line x1="308" y1="33" x2="320" y2="20" stroke="url(#tramPantographGrad)" strokeWidth="2.2" strokeLinecap="round" />
                <line x1="322" y1="33" x2="310" y2="20" stroke="url(#tramPantographGrad)" strokeWidth="2.2" strokeLinecap="round" />
                <line x1="320" y1="20" x2="314" y2="10" stroke="url(#tramPantographGrad)" strokeWidth="2" strokeLinecap="round" />
                <line x1="310" y1="20" x2="316" y2="10" stroke="url(#tramPantographGrad)" strokeWidth="2" strokeLinecap="round" />
                <path d="M 304 10 L 326 10" stroke="#f8fafc" strokeWidth="3" strokeLinecap="round" />
                <rect x="306" y="8.5" width="18" height="2.5" rx="0.8" fill="#eab308" />

                {isActive && (
                  <g>
                    <circle cx="315" cy="9" r="4.5" fill="#38bdf8" opacity="0.9" filter="blur(1.5px)" />
                    <polygon points="315,9 320,6 317,11 323,10 316,13" fill="#ffffff" />
                  </g>
                )}
              </g>

              {/* Roof Ventilation Hoods & Resistance Grid (Classic Kolkata Tram style) */}
              <rect x="84" y="30" width="26" height="5" rx="2" fill="#64748b" stroke="#1e293b" strokeWidth="0.8" />
              <rect x="150" y="30" width="80" height="5" rx="2" fill="#64748b" stroke="#1e293b" strokeWidth="0.8" />
              <rect x="250" y="30" width="45" height="5" rx="2" fill="#64748b" stroke="#1e293b" strokeWidth="0.8" />

              {/* ================================================================= */}
              {/* INTER-CAR COUPLING & BELLOWS (Between Engine - Middle - Rear)     */}
              {/* ================================================================= */}
              {/* Coupling Bellow 1 (Between Left Front Engine & Middle Bogie: x=122..134) */}
              <g id="indian-coupling-1">
                <rect x="122" y="42" width="12" height="54" rx="1" fill="#1e293b" stroke="#0f172a" strokeWidth="1" />
                {[44, 50, 56, 62, 68, 74, 80, 86, 92].map((by) => (
                  <line key={`indian-bellow1-${by}`} x1="122" y1={by} x2="134" y2={by} stroke="#0f172a" strokeWidth="1.2" />
                ))}
                {/* Heavy Rail Coupler Bar & Air Hoses */}
                <rect x="120" y="90" width="16" height="4" fill="#0f172a" stroke="#475569" strokeWidth="0.6" />
                <path d="M 122 93 Q 128 97 134 93" stroke="#0284c7" strokeWidth="1.5" fill="none" />
              </g>

              {/* Coupling Bellow 2 (Between Middle Bogie & Rear Bogie: x=246..258) */}
              <g id="indian-coupling-2">
                <rect x="246" y="42" width="12" height="54" rx="1" fill="#1e293b" stroke="#0f172a" strokeWidth="1" />
                {[44, 50, 56, 62, 68, 74, 80, 86, 92].map((by) => (
                  <line key={`indian-bellow2-${by}`} x1="246" y1={by} x2="258" y2={by} stroke="#0f172a" strokeWidth="1.2" />
                ))}
                <rect x="244" y="90" width="16" height="4" fill="#0f172a" stroke="#475569" strokeWidth="0.6" />
                <path d="M 246 93 Q 252 97 258 93" stroke="#0284c7" strokeWidth="1.5" fill="none" />
              </g>

              {/* ================================================================= */}
              {/* 1. LEFT FRONT ENGINE CAR (Indian Kolkata CTC Tram Cab, x: 10..122)*/}
              {/* ================================================================= */}
              <g id="indian-car-1-front-engine">
                {/* Blue Lower Coach Body with Indian Tram Cutouts for Rail Wheels */}
                <path
                  d="M 14 86 
                     C 14 55, 18 36, 32 36 
                     L 122 36 
                     L 122 98 
                     L 108 98 
                     C 108 86, 80 86, 80 98 
                     L 54 98 
                     C 54 86, 26 86, 26 98 
                     L 14 98 Z"
                  fill="url(#indianTramBlueGrad)"
                  stroke="#0369a1"
                  strokeWidth="1.2"
                />

                {/* Classic Indian Tram Cream Upper Half & Rounded Window Surrounds */}
                <path
                  d="M 16 58 L 32 36 L 122 36 L 122 58 Z"
                  fill="url(#indianTramCreamGrad)"
                  stroke="#ca8a04"
                  strokeWidth="0.6"
                />
                <line x1="32" y1="38" x2="122" y2="38" stroke="url(#indianTramRoofGrad)" strokeWidth="3" />

                {/* Iconic Kolkata Tram Bilingual Destination Board (English / Bengali "ESPLANADE / শ্যামবাজার") */}
                <rect x="20" y="39.5" width="26" height="7.5" rx="1.5" fill="#0f172a" stroke="#facc15" strokeWidth="0.8" />
                <text x="33" y="44.2" fontSize="2.8" fontWeight="bold" textAnchor="middle" fill="#fef08a" fontFamily="sans-serif">🚋 ESPLANADE</text>
                <text x="33" y="46.5" fontSize="1.8" textAnchor="middle" fill="#38bdf8" fontFamily="sans-serif">CTC • 1st CLASS</text>

                {/* Front Windshield (Driver's Cab with Metal Rail Guards) */}
                <path
                  d="M 17 68 L 20 48 L 44 48 L 44 68 Z"
                  fill={isActive ? "url(#indianTramInteriorWarmGlow)" : "url(#indianTramWindowGrad)"}
                  stroke="#0f172a"
                  strokeWidth="1"
                />
                <line x1="22" y1="66" x2="33" y2="52" stroke="#0f172a" strokeWidth="1.4" strokeLinecap="round" />
                {/* Indian Tram Motorman (Driver with Uniform Cap) */}
                <circle cx="31" cy="57" r="3.2" fill="#0f172a" opacity="0.9" />
                <path d="M 28 55 L 34 55" stroke="#e0f2fe" strokeWidth="1.2" />

                {/* Classic Indian Wooden-Shuttered Passenger Windows */}
                {[48, 72, 96].map((wx, i) => (
                  <g key={`front-win-${i}`}>
                    <rect
                      x={wx}
                      y="48"
                      width="20"
                      height="18"
                      rx="2"
                      fill={isActive ? "url(#indianTramInteriorWarmGlow)" : "url(#indianTramWindowGrad)"}
                      stroke="#0f172a"
                      strokeWidth="1"
                    />
                    {/* Window Safety Metal Iron Rods (Indian Railways / Tram standard) */}
                    <line x1={wx + 2} y1="58" x2={wx + 18} y2="58" stroke="#cbd5e1" strokeWidth="0.6" opacity="0.6" />
                    <line x1={wx + 2} y1="62" x2={wx + 18} y2="62" stroke="#cbd5e1" strokeWidth="0.6" opacity="0.6" />
                    {/* Passenger Silhouettes */}
                    <circle cx={wx + 10} cy="57" r="2.8" fill="#0f172a" opacity="0.8" />
                  </g>
                ))}

                {/* Kolkata Tram Classic Yellow & White Livery Stripes & Ashoka Emblem / CTC Decal */}
                <path d="M 14 72 L 122 72" stroke="#facc15" strokeWidth="2.2" />
                <path d="M 14 76 L 122 76" stroke="#ffffff" strokeWidth="1.2" />
                <rect x="58" y="78" width="16" height="5" rx="1" fill="#075985" stroke="#facc15" strokeWidth="0.5" />
                <text x="66" y="81.8" fontSize="2.2" fontWeight="bold" textAnchor="middle" fill="#ffffff">CTC 205</text>

                {/* Indian Cowcatcher / Front Rail Pilot Lifeguard Mesh */}
                <path d="M 10 94 L 20 94 L 16 99 L 8 99 Z" fill="#334155" stroke="#0f172a" strokeWidth="0.6" />

                {/* Big Round Indian Tram Headlight (Golden / Natural Color) */}
                <circle cx="16" cy="76" r="4.5" fill={isActive ? "#ffffff" : "#cbd5e1"} stroke="#0f172a" strokeWidth="1" />
                <circle cx="16" cy="76" r="3.2" fill={isActive ? "#fef08a" : "#94a3b8"} />

                {/* Natural Headlight Forward Projector Light Beam */}
                {isActive && (
                  <g>
                    <polygon points="16,71 -70,42 -70,110 16,81" fill="url(#indianTramHeadlightBeam)" opacity="0.85" />
                    <circle cx="16" cy="76" r="6" fill="#ffffff" opacity="0.95" filter="blur(2px)" />
                    <circle cx="16" cy="76" r="15" fill="#fef08a" opacity="0.5" filter="blur(4px)" />
                  </g>
                )}
              </g>

              {/* ================================================================= */}
              {/* 2. MIDDLE BOGIE CAR (Indian Carriage Coach, x: 134..246)          */}
              {/* ================================================================= */}
              <g id="indian-car-2-middle-bogie">
                {/* Blue Lower Carriage Coach */}
                <path
                  d="M 134 36 L 246 36 L 246 98 L 230 98 C 230 86, 202 86, 202 98 L 178 98 C 178 86, 150 86, 150 98 L 134 98 Z"
                  fill="url(#indianTramBlueGrad)"
                  stroke="#0369a1"
                  strokeWidth="1.2"
                />

                {/* Cream Upper Window Band */}
                <rect x="134" y="36" width="112" height="22" fill="url(#indianTramCreamGrad)" stroke="#ca8a04" strokeWidth="0.6" />
                <line x1="134" y1="38" x2="246" y2="38" stroke="url(#indianTramRoofGrad)" strokeWidth="3" />

                {/* Indian Tram Middle Passenger Windows */}
                {[138, 162, 186, 210].map((wx, i) => (
                  <g key={`mid-win-${i}`}>
                    <rect
                      x={wx}
                      y="48"
                      width="20"
                      height="18"
                      rx="2"
                      fill={isActive ? "url(#indianTramInteriorWarmGlow)" : "url(#indianTramWindowGrad)"}
                      stroke="#0f172a"
                      strokeWidth="1"
                    />
                    <line x1={wx + 2} y1="58" x2={wx + 18} y2="58" stroke="#cbd5e1" strokeWidth="0.6" opacity="0.6" />
                    <line x1={wx + 2} y1="62" x2={wx + 18} y2="62" stroke="#cbd5e1" strokeWidth="0.6" opacity="0.6" />
                    <circle cx={wx + 10} cy="57" r="2.8" fill="#0f172a" opacity="0.8" />
                  </g>
                ))}
                {/* Narrow Window by end */}
                <rect
                  x="234"
                  y="48"
                  width="8"
                  height="18"
                  rx="1.5"
                  fill={isActive ? "url(#indianTramInteriorWarmGlow)" : "url(#indianTramWindowGrad)"}
                  stroke="#0f172a"
                  strokeWidth="1"
                />

                {/* Center Tram Passenger Boarding Gate */}
                <rect x="180" y="48" width="8" height="47" fill="#0f172a" stroke="#0284c7" strokeWidth="0.8" opacity="0.3" />
                <line x1="184" y1="48" x2="184" y2="95" stroke="#facc15" strokeWidth="1" />

                {/* Kolkata Yellow/White Livery Stripe */}
                <path d="M 134 72 L 246 72" stroke="#facc15" strokeWidth="2.2" />
                <path d="M 134 76 L 246 76" stroke="#ffffff" strokeWidth="1.2" />

                {/* Middle Car Identification Plate */}
                <rect x="178" y="78" width="16" height="5" rx="1" fill="#075985" stroke="#facc15" strokeWidth="0.5" />
                <text x="186" y="81.8" fontSize="2.2" fontWeight="bold" textAnchor="middle" fill="#ffffff">CTC 2nd</text>

                {/* Middle Carriage Natural Interior/Status Light */}
                {isActive && (
                  <g>
                    <circle cx="190" cy="74" r="2.5" fill="#fde047" opacity="0.95" filter="blur(1px)" />
                    <circle cx="190" cy="74" r="5" fill="#fde047" opacity="0.4" filter="blur(2px)" />
                  </g>
                )}
              </g>

              {/* ================================================================= */}
              {/* 3. RIGHT REAR TRAILING BOGIE CAR (Indian Tram Bogie, x: 258..370)  */}
              {/* ================================================================= */}
              <g id="indian-car-3-rear-bogie">
                {/* Blue Lower Rear Coach */}
                <path
                  d="M 258 36 
                     L 348 36 
                     C 362 36, 368 42, 368 55 
                     L 368 86 
                     L 368 98 
                     L 354 98 
                     C 354 86, 326 86, 326 98 
                     L 300 98 
                     C 300 86, 272 86, 272 98 
                     L 258 98 Z"
                  fill="url(#indianTramBlueGrad)"
                  stroke="#0369a1"
                  strokeWidth="1.2"
                />

                {/* Cream Upper Roof Band & Curved Tail */}
                <path
                  d="M 258 36 L 348 36 C 358 36, 364 40, 366 50 L 366 58 L 258 58 Z"
                  fill="url(#indianTramCreamGrad)"
                  stroke="#ca8a04"
                  strokeWidth="0.6"
                />
                <line x1="258" y1="38" x2="350" y2="38" stroke="url(#indianTramRoofGrad)" strokeWidth="3" />

                {/* Rear Passenger Windows */}
                {[262, 286, 310].map((wx, i) => (
                  <g key={`rear-win-${i}`}>
                    <rect
                      x={wx}
                      y="48"
                      width="20"
                      height="18"
                      rx="2"
                      fill={isActive ? "url(#indianTramInteriorWarmGlow)" : "url(#indianTramWindowGrad)"}
                      stroke="#0f172a"
                      strokeWidth="1"
                    />
                    <line x1={wx + 2} y1="58" x2={wx + 18} y2="58" stroke="#cbd5e1" strokeWidth="0.6" opacity="0.6" />
                    <line x1={wx + 2} y1="62" x2={wx + 18} y2="62" stroke="#cbd5e1" strokeWidth="0.6" opacity="0.6" />
                    <circle cx={wx + 10} cy="57" r="2.8" fill="#0f172a" opacity="0.8" />
                  </g>
                ))}
                {/* Curved Rear End Window */}
                <path
                  d="M 334 48 L 358 48 C 362 48, 364 52, 364 58 L 364 68 L 334 68 Z"
                  fill={isActive ? "url(#indianTramInteriorWarmGlow)" : "url(#indianTramWindowGrad)"}
                  stroke="#0f172a"
                  strokeWidth="1"
                />

                {/* Livery Stripes */}
                <path d="M 258 72 L 368 72" stroke="#facc15" strokeWidth="2.2" />
                <path d="M 258 76 L 368 76" stroke="#ffffff" strokeWidth="1.2" />

                {/* Rear CTC Coach Number */}
                <rect x="300" y="78" width="16" height="5" rx="1" fill="#075985" stroke="#facc15" strokeWidth="0.5" />
                <text x="308" y="81.8" fontSize="2.2" fontWeight="bold" textAnchor="middle" fill="#ffffff">CTC 206</text>

                {/* Natural Red Rear Taillights (Indian Railways/Tram End of Train Light) */}
                <circle cx="364" cy="76" r="4" fill={isActive ? "#ef4444" : "#991b1b"} stroke="#0f172a" strokeWidth="0.8" />
                <circle cx="364" cy="76" r="2.5" fill={isActive ? "#f87171" : "#7f1d1d"} />
                {isActive && (
                  <circle cx="364" cy="76" r="7" fill="#ef4444" opacity="0.75" filter="blur(2px)" />
                )}
              </g>

              {/* ================================================================= */}
              {/* REALISTIC SMALL TRAM/TRAIN WHEELSETS (6 FLANGED STEEL WHEELS)     */}
              {/* ================================================================= */}
              {[40, 94, 164, 216, 286, 340].map((wx, idx) => (
                <g key={`rail-wheel-${idx}`} transform={`translate(${wx}, 98)`}>
                  {/* Heavy Cast-Iron Railway Bogie Truck Frame & Suspension Springs */}
                  <rect x="-12" y="-6" width="24" height="4" rx="1" fill="#1e293b" stroke="#0f172a" strokeWidth="0.6" />
                  <rect x="-3" y="-9" width="6" height="3" fill="#334155" stroke="#0f172a" strokeWidth="0.5" />
                  {/* Axle Box Primary Coil Springs */}
                  <circle cx="-6" cy="-4" r="1.8" fill="#475569" stroke="#0f172a" strokeWidth="0.4" />
                  <circle cx="6" cy="-4" r="1.8" fill="#475569" stroke="#0f172a" strokeWidth="0.4" />

                  {/* Outer Steel Railway Flange (Runs on inside of track rail) */}
                  <circle cx="0" cy="0" r="8.5" fill="#0f172a" stroke="#334155" strokeWidth="0.6" />

                  {/* Heavy Cast-Steel Train Wheel Tire Rim (Conical Tread) */}
                  <circle cx="0" cy="0" r="7.2" fill="url(#railwayWheelSteelGrad)" stroke="#1e293b" strokeWidth="0.8" />

                  {/* Rotating Rail Line Vehicle Spoked Wheel Assembly */}
                  <motion.g
                    animate={isActive ? { rotate: -360 * 7 } : { rotate: 0 }}
                    transition={isActive ? { duration: 5.6, ease: "linear" } : { duration: 0.3 }}
                  >
                    {/* Wheel Recess Disc */}
                    <circle cx="0" cy="0" r="5.5" fill="#1e293b" stroke="#475569" strokeWidth="0.5" />

                    {/* 8 Small Railway Curved Cast Spokes */}
                    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                      <line
                        key={`rail-spoke-${deg}`}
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
                    {/* Axle Rotation Marker */}
                    <circle cx="1" cy="0" r="0.5" fill="#ef4444" />
                  </motion.g>

                  {/* Heavy Railway Brake Shoe Pad Clamped to Wheel */}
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
