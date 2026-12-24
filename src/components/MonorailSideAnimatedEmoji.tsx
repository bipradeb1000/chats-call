import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";

interface MonorailSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const MonorailSideAnimatedEmoji: React.FC<MonorailSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [trackY, setTrackY] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Measure vertical position for the elevated magnetic track beam relative to viewport
  const updateGeometry = () => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      // Track beam runs right through the lower straddle skirt of the monorail vehicle
      setTrackY(rect.top + rect.height * 0.74);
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

  // Audio: Futuristic Maglev / Monorail Linear Induction Engine Sound & Modern Monorail Chime / Horn
  // No breaking system sounds as requested.
  const playMonorailAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. SLEEK LINEAR INDUCTION / MAGNETIC LEVITATION ENGINE HUM (Smooth futuristic electromagnetic sound)
      const engineOsc1 = ctx.createOscillator();
      const engineOsc2 = ctx.createOscillator();
      const engineGain = ctx.createGain();

      engineOsc1.type = "sine";
      engineOsc2.type = "triangle";

      // Monorail acceleration curve: smoothly ramps as train speeds across screen
      engineOsc1.frequency.setValueAtTime(110, now);
      engineOsc1.frequency.exponentialRampToValueAtTime(320, now + 1.6);
      engineOsc1.frequency.exponentialRampToValueAtTime(380, now + 2.8);
      engineOsc1.frequency.exponentialRampToValueAtTime(220, now + 4.6);
      engineOsc1.frequency.exponentialRampToValueAtTime(110, now + 5.5);

      engineOsc2.frequency.setValueAtTime(220, now);
      engineOsc2.frequency.exponentialRampToValueAtTime(640, now + 1.6);
      engineOsc2.frequency.exponentialRampToValueAtTime(760, now + 2.8);
      engineOsc2.frequency.exponentialRampToValueAtTime(440, now + 4.6);
      engineOsc2.frequency.exponentialRampToValueAtTime(220, now + 5.5);

      engineGain.gain.setValueAtTime(0.001, now);
      engineGain.gain.linearRampToValueAtTime(0.045, now + 0.3);
      engineGain.gain.setValueAtTime(0.045, now + 4.8);
      engineGain.gain.linearRampToValueAtTime(0.0001, now + 5.6);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(600, now);
      filter.frequency.linearRampToValueAtTime(1200, now + 2.5);
      filter.frequency.linearRampToValueAtTime(600, now + 5.3);

      engineOsc1.connect(filter);
      engineOsc2.connect(filter);
      filter.connect(engineGain);
      engineGain.connect(ctx.destination);

      engineOsc1.start(now);
      engineOsc2.start(now);
      engineOsc1.stop(now + 5.7);
      engineOsc2.stop(now + 5.7);

      // 2. SMOOTH MAGNETIC GLIDE & AIR WHISPER
      const noiseBufferSize = Math.floor(ctx.sampleRate * 0.08);
      const noiseBuffer = ctx.createBuffer(1, noiseBufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (noiseBufferSize * 0.4));
      }

      const playGlideAir = (t: number) => {
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        const bFilter = ctx.createBiquadFilter();
        bFilter.type = "bandpass";
        bFilter.frequency.setValueAtTime(1100, t);
        bFilter.Q.setValueAtTime(1.5, t);

        const bGain = ctx.createGain();
        bGain.gain.setValueAtTime(0.02, t);
        bGain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);

        noise.connect(bFilter);
        bFilter.connect(bGain);
        bGain.connect(ctx.destination);

        noise.start(t);
        noise.stop(t + 0.08);
      };

      for (let t = 0.3; t < 5.2; t += 0.38) {
        playGlideAir(now + t);
      }

      // 3. MODERN MONORAIL / MAGLEV TWO-TONE HORN & ELECTRONIC DEPARTURE CHIME
      const playMonorailHorn = (hornStart: number) => {
        const h1 = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const hGain = ctx.createGain();

        h1.type = "sine";
        h2.type = "triangle";
        h1.frequency.setValueAtTime(587.33, hornStart); // D5
        h2.frequency.setValueAtTime(880, hornStart); // A5

        hGain.gain.setValueAtTime(0.001, hornStart);
        hGain.gain.linearRampToValueAtTime(0.06, hornStart + 0.03);
        hGain.gain.setValueAtTime(0.06, hornStart + 0.32);
        hGain.gain.linearRampToValueAtTime(0.0001, hornStart + 0.42);

        h1.connect(hGain);
        h2.connect(hGain);
        hGain.connect(ctx.destination);

        h1.start(hornStart);
        h2.start(hornStart);
        h1.stop(hornStart + 0.44);
        h2.stop(hornStart + 0.44);
      };

      const playDepartureChime = (chimeStart: number, freq: number) => {
        const osc = ctx.createOscillator();
        const cGain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, chimeStart);

        cGain.gain.setValueAtTime(0.001, chimeStart);
        cGain.gain.linearRampToValueAtTime(0.05, chimeStart + 0.01);
        cGain.gain.exponentialRampToValueAtTime(0.0001, chimeStart + 0.38);

        osc.connect(cGain);
        cGain.connect(ctx.destination);

        osc.start(chimeStart);
        osc.stop(chimeStart + 0.4);
      };

      // Chimes & horn signals during monorail trip
      playDepartureChime(now + 0.08, 523.25); // C5
      playDepartureChime(now + 0.22, 659.25); // E5
      playDepartureChime(now + 0.36, 783.99); // G5
      playMonorailHorn(now + 1.2);
      playMonorailHorn(now + 3.8);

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
    playMonorailAudio();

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
      {/* ELEVATED MAGNETIC MONORAIL TRACK BEAM (RIGHT TO LEFT END TO END)          */}
      {/* ========================================================================= */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isActive && trackY !== null && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="fixed left-0 right-0 w-screen pointer-events-none z-40 overflow-hidden"
                style={{
                  top: `${trackY - 14}px`,
                  height: "44px",
                }}
              >
            <motion.div
              initial={{ scaleX: 0, originX: 1 }}
              animate={{ scaleX: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="relative w-full h-full"
            >
              {/* Monorail Elevated Support Pylons / Columns Spaced Across Screen */}
              <div className="absolute top-[20px] left-0 right-0 w-full h-[24px] flex justify-around items-start pointer-events-none px-4">
                {Array.from({ length: 14 }).map((_, i) => (
                  <div key={`monorail-pylon-${i}`} className="flex flex-col items-center">
                    {/* Concrete Pillar Cap */}
                    <div className="w-7 h-2 bg-slate-400/90 rounded-xs shadow-xs" />
                    {/* Tapered Pillar Column */}
                    <div className="w-4 h-5 bg-gradient-to-b from-slate-400 to-slate-500/80 shadow-inner" />
                  </div>
                ))}
              </div>

              {/* Elevated Concrete Guideway Beam (Straddle Monorail Beam) */}
              <div className="absolute top-[6px] left-0 right-0 w-full h-[18px] bg-gradient-to-b from-slate-200 via-slate-300 to-slate-400 border-t border-b border-slate-400 shadow-[0_4px_12px_rgba(0,0,0,0.35)]" />

              {/* Magnetic Levitation Linear Stator Guidance Strips (Upper & Lower Stators) */}
              <div className="absolute top-[7.5px] left-0 right-0 w-full h-[2.5px] bg-gradient-to-r from-sky-400 via-cyan-200 to-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.85)]" />
              <div className="absolute top-[20px] left-0 right-0 w-full h-[2px] bg-gradient-to-r from-sky-500 via-cyan-300 to-sky-500 shadow-[0_0_8px_rgba(56,189,248,0.7)]" />

              {/* Center Magnetic Guidance Groove / Power Rail */}
              <div className="absolute top-[13px] left-0 right-0 w-full h-[3px] bg-slate-700/80 border-t border-b border-slate-600 flex justify-around">
                {Array.from({ length: 28 }).map((_, i) => (
                  <div key={`monorail-slot-${i}`} className="w-1.5 h-full bg-cyan-400/60" />
                ))}
              </div>

              {/* Magnetic Field Glow Pulsing Shimmer */}
              <motion.div
                animate={{
                  opacity: [0.3, 0.7, 0.3],
                }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-[8px] left-0 right-0 w-full h-[14px] bg-cyan-400/15 blur-[3px]"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body
        )}

      {/* ========================================================================= */}
      {/* MONORAIL TRAIN CONSIST ('🚝' EMOJI STYLE STREAMLINED STRADDLE TRAIN)       */}
      {/* [FRONT CAB NOSE (LEFT)] - [CENTER CAR] - [REAR CAB CAR (RIGHT)]          */}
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
        title="🚝 Monorail: 5-Car Articulated Super Monorail (Front Cab + 3 Passenger Bogies + Rear Cab), Elevated Magnetic Beam, Natural Lights, Smooth Electromagnetic Sound"
      >
        <ActiveMotionPortal active={isActive} className="relative w-96 h-30 sm:w-[500px] sm:h-36 flex items-center justify-center overflow-visible">
          <motion.div
            key={`monorail-train-run-${tapTrigger}`}
            animate={
              isActive
                ? {
                    x: ["0vw", "0.5vw", "-28vw", "-125vw", "125vw", "28vw", "0vw"],
                    y: [0, -0.4, 0.4, 0, 0, 0.4, 0],
                    rotate: [0, 0.2, -0.3, -0.3, -0.3, -0.3, 0],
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
              viewBox="0 0 560 120"
              className="w-full h-full filter drop-shadow-[0_10px_26px_rgba(0,0,0,0.5)] overflow-visible"
            >
              {/* Elevated Track Shadow cast by monorail body */}
              <ellipse cx="280" cy="110" rx="265" ry="5" fill="rgba(0,0,0,0.4)" />

              <defs>
                {/* 1. Monorail Sleek Aerodynamic Body Gradient (White / Silver with soft metallic sheen) */}
                <linearGradient id="monorailBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="35%" stopColor="#f8fafc" />
                  <stop offset="70%" stopColor="#e2e8f0" />
                  <stop offset="100%" stopColor="#cbd5e1" />
                </linearGradient>

                {/* 2. Monorail Icon Accent Speed Stripe (Cyan-Blue & Deep Cobalt) */}
                <linearGradient id="monorailStripeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0284c7" />
                  <stop offset="40%" stopColor="#0ea5e9" />
                  <stop offset="70%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#0369a1" />
                </linearGradient>

                {/* 3. Roof Aerodynamic Cap */}
                <linearGradient id="monorailRoofGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#f1f5f9" />
                  <stop offset="50%" stopColor="#e2e8f0" />
                  <stop offset="100%" stopColor="#94a3b8" />
                </linearGradient>

                {/* 4. Streamlined Continuous Tinted Panoramic Windows */}
                <linearGradient id="monorailWindowGlassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#0f172a" />
                  <stop offset="45%" stopColor="#1e293b" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>

                {/* 5. Natural Warm Passenger Cabin Interior Lighting */}
                <linearGradient id="monorailInteriorWarmGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="rgba(254, 240, 138, 0.96)" />
                  <stop offset="50%" stopColor="rgba(253, 224, 71, 0.85)" />
                  <stop offset="100%" stopColor="rgba(245, 158, 11, 0.55)" />
                </linearGradient>

                {/* 6. Natural Headlight Projector Beam Flare (Forward to the LEFT) */}
                <linearGradient id="monorailHeadlightBeamLeft" x1="100%" y1="50%" x2="0%" y2="50%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.98)" />
                  <stop offset="25%" stopColor="rgba(254,240,138,0.85)" />
                  <stop offset="65%" stopColor="rgba(253,224,71,0.25)" />
                  <stop offset="100%" stopColor="rgba(234,179,8,0)" />
                </linearGradient>

                {/* 7. Underbody Straddle Skirt / Magnetic Levitation Track Hugger */}
                <linearGradient id="monorailSkirtGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#475569" />
                  <stop offset="50%" stopColor="#334155" />
                  <stop offset="100%" stopColor="#1e293b" />
                </linearGradient>

                {/* 8. Concrete Guideway Track Beam Section (Embedded in svg for static state) */}
                <linearGradient id="monorailTrackEmbeddedGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#cbd5e1" />
                  <stop offset="50%" stopColor="#94a3b8" />
                  <stop offset="100%" stopColor="#64748b" />
                </linearGradient>
              </defs>

              {/* ================================================================= */}
              {/* STATIC GUIDEWAY BEAM SEGMENT & PYLONS (Embedded for rest state)    */}
              {/* ================================================================= */}
              {/* Support Pylons */}
              {[60, 170, 280, 390, 500].map((px) => (
                <rect key={`mono-pylon-${px}`} x={px} y="86" width="22" height="24" rx="2" fill="#64748b" stroke="#475569" strokeWidth="0.8" />
              ))}

              {/* Monorail Single Concrete Beam running right through */}
              <rect x="0" y="74" width="560" height="16" fill="url(#monorailTrackEmbeddedGrad)" stroke="#475569" strokeWidth="1" />
              <line x1="0" y1="75.5" x2="560" y2="75.5" stroke="#38bdf8" strokeWidth="1.5" />
              <line x1="0" y1="88.5" x2="560" y2="88.5" stroke="#38bdf8" strokeWidth="1.5" />

              {/* ================================================================= */}
              {/* 5-CAR ARTICULATED MONORAIL CONSIST (Facing LEFT as in emoji 🚝)   */}
              {/* [FRONT CAB] + [BOGIE 1] + [BOGIE 2] + [BOGIE 3] + [REAR CAB]      */}
              {/* ================================================================= */}

              {/* GANGWAY ARTICULATION BELLOWS (Between all 5 vehicles) */}
              {[116, 220, 324, 428].map((bx, bi) => (
                <g key={`mono-bellow-${bi}`}>
                  <rect x={bx} y="34" width="8" height="52" rx="1" fill="#1e293b" stroke="#0f172a" strokeWidth="0.8" />
                  {[36, 42, 48, 54, 60, 66, 72, 78, 84].map((by) => (
                    <line key={`mono-b-${bi}-${by}`} x1={bx} y1={by} x2={bx + 8} y2={by} stroke="#334155" strokeWidth="1.2" />
                  ))}
                </g>
              ))}

              {/* ================================================================= */}
              {/* 1. FRONT CAB NOSE (Facing Left, Bullet-Nose Monorail, x: 18..116)  */}
              {/* ================================================================= */}
              <g id="monorail-car-1-front">
                {/* Aerodynamic Straddle Lower Skirt */}
                <path
                  d="M 28 88 
                     L 116 88 
                     L 116 94 
                     L 104 94 
                     L 104 78 
                     L 44 78 
                     L 44 94 
                     L 28 94 Z"
                  fill="url(#monorailSkirtGrad)"
                  stroke="#1e293b"
                  strokeWidth="0.8"
                />

                {/* Sleek Bullet Aerodynamic Front Car Body */}
                <path
                  d="M 48 28 
                     C 30 28, 18 42, 18 64 
                     C 18 78, 24 88, 36 88 
                     L 116 88 
                     L 116 28 Z"
                  fill="url(#monorailBodyGrad)"
                  stroke="#94a3b8"
                  strokeWidth="1.2"
                />

                {/* Aerodynamic Roof Cap */}
                <path
                  d="M 48 28 C 32 28, 22 38, 20 50 L 116 50 L 116 28 Z"
                  fill="url(#monorailRoofGrad)"
                  opacity="0.6"
                />

                {/* Dynamic Speed Stripe across lower body (Cyan/Blue) */}
                <path
                  d="M 20 68 
                     C 22 72, 28 76, 36 76 
                     L 116 76 
                     L 116 82 
                     L 32 82 
                     C 24 82, 20 76, 18 72 Z"
                  fill="url(#monorailStripeGrad)"
                />
                <path d="M 22 78 L 116 78" stroke="#ffffff" strokeWidth="1" />

                {/* Driver's Panoramic Cockpit Windshield (Curved Left Nose) */}
                <path
                  d="M 20 54 
                     C 22 42, 32 36, 44 36 
                     L 52 36 
                     L 52 58 
                     L 24 58 Z"
                  fill={isActive ? "url(#monorailInteriorWarmGlow)" : "url(#monorailWindowGlassGrad)"}
                  stroke="#0f172a"
                  strokeWidth="1.2"
                />
                <line x1="38" y1="36" x2="36" y2="58" stroke="#0f172a" strokeWidth="1" />
                <circle cx="44" cy="48" r="2.8" fill="#0f172a" opacity="0.85" />

                {/* Passenger Panoramic Windows */}
                {[58, 86].map((wx, i) => (
                  <g key={`front-mono-win-${i}`}>
                    <rect
                      x={wx}
                      y="38"
                      width="20"
                      height="20"
                      rx="3"
                      fill={isActive ? "url(#monorailInteriorWarmGlow)" : "url(#monorailWindowGlassGrad)"}
                      stroke="#0f172a"
                      strokeWidth="1"
                    />
                    <circle cx={wx + 10} cy="48" r="2.6" fill="#0f172a" opacity="0.8" />
                  </g>
                ))}

                {/* Automatic Monorail Boarding Plug Door Outline */}
                <rect x="78" y="36" width="24" height="48" rx="2" fill="none" stroke="#64748b" strokeWidth="0.6" strokeDasharray="2,2" />

                {/* Guide Wheels inside the Straddle Skirt */}
                <circle cx="48" cy="86" r="4" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />
                <circle cx="98" cy="86" r="4" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />

                {/* High-Power Natural Color Projector Headlights */}
                <path
                  d="M 18 64 C 18 61, 20 59, 23 59 L 26 59 L 26 69 L 23 69 C 20 69, 18 67, 18 64 Z"
                  fill={isActive ? "#ffffff" : "#cbd5e1"}
                  stroke="#0f172a"
                  strokeWidth="0.8"
                />
                <circle cx="22" cy="64" r="3" fill={isActive ? "#fef08a" : "#94a3b8"} />
                <circle cx="26" cy="74" r="2.5" fill={isActive ? "#ffffff" : "#94a3b8"} stroke="#0f172a" strokeWidth="0.6" />

                {/* Natural Headlight Beam Projecting Forward to the LEFT */}
                {isActive && (
                  <g>
                    <polygon points="20,60 -90,30 -90,105 20,72" fill="url(#monorailHeadlightBeamLeft)" opacity="0.9" />
                    <circle cx="21" cy="64" r="6" fill="#ffffff" opacity="0.95" filter="blur(2px)" />
                    <circle cx="21" cy="64" r="14" fill="#fef08a" opacity="0.5" filter="blur(4px)" />
                  </g>
                )}
              </g>

              {/* ================================================================= */}
              {/* 2. PASSENGER BOGIE 1 (x: 124..220)                                */}
              {/* ================================================================= */}
              <g id="monorail-bogie-1">
                <path
                  d="M 124 88 L 220 88 L 220 94 L 208 94 L 208 78 L 136 78 L 136 94 L 124 94 Z"
                  fill="url(#monorailSkirtGrad)"
                  stroke="#1e293b"
                  strokeWidth="0.8"
                />
                <rect x="124" y="28" width="96" height="60" rx="3" fill="url(#monorailBodyGrad)" stroke="#94a3b8" strokeWidth="1.2" />
                <rect x="124" y="28" width="96" height="8" fill="url(#monorailRoofGrad)" opacity="0.6" />
                <line x1="124" y1="32" x2="220" y2="32" stroke="#ffffff" strokeWidth="1" />
                <rect x="124" y="76" width="96" height="6" fill="url(#monorailStripeGrad)" />
                <line x1="124" y1="78" x2="220" y2="78" stroke="#ffffff" strokeWidth="1" />

                {/* Windows */}
                {[130, 158, 186].map((wx, i) => (
                  <g key={`bogie1-mono-win-${i}`}>
                    <rect
                      x={wx}
                      y="38"
                      width="20"
                      height="20"
                      rx="3"
                      fill={isActive ? "url(#monorailInteriorWarmGlow)" : "url(#monorailWindowGlassGrad)"}
                      stroke="#0f172a"
                      strokeWidth="1"
                    />
                    <circle cx={wx + 10} cy="48" r="2.6" fill="#0f172a" opacity="0.8" />
                  </g>
                ))}
                <circle cx="146" cy="86" r="4" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />
                <circle cx="198" cy="86" r="4" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />
              </g>

              {/* ================================================================= */}
              {/* 3. PASSENGER BOGIE 2 (Middle Coach, x: 228..324)                  */}
              {/* ================================================================= */}
              <g id="monorail-bogie-2">
                <path
                  d="M 228 88 L 324 88 L 324 94 L 312 94 L 312 78 L 240 78 L 240 94 L 228 94 Z"
                  fill="url(#monorailSkirtGrad)"
                  stroke="#1e293b"
                  strokeWidth="0.8"
                />
                <rect x="228" y="28" width="96" height="60" rx="3" fill="url(#monorailBodyGrad)" stroke="#94a3b8" strokeWidth="1.2" />
                <rect x="228" y="28" width="96" height="8" fill="url(#monorailRoofGrad)" opacity="0.6" />
                <line x1="228" y1="32" x2="324" y2="32" stroke="#ffffff" strokeWidth="1" />
                <rect x="228" y="76" width="96" height="6" fill="url(#monorailStripeGrad)" />
                <line x1="228" y1="78" x2="324" y2="78" stroke="#ffffff" strokeWidth="1" />

                {/* Windows */}
                {[234, 262, 290].map((wx, i) => (
                  <g key={`bogie2-mono-win-${i}`}>
                    <rect
                      x={wx}
                      y="38"
                      width="20"
                      height="20"
                      rx="3"
                      fill={isActive ? "url(#monorailInteriorWarmGlow)" : "url(#monorailWindowGlassGrad)"}
                      stroke="#0f172a"
                      strokeWidth="1"
                    />
                    <circle cx={wx + 10} cy="48" r="2.6" fill="#0f172a" opacity="0.8" />
                  </g>
                ))}
                <circle cx="250" cy="86" r="4" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />
                <circle cx="302" cy="86" r="4" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />

                {/* Middle Carriage Natural Ambient Glow Indicator */}
                {isActive && (
                  <circle cx="276" cy="74" r="2.2" fill="#fde047" opacity="0.9" filter="blur(1px)" />
                )}
              </g>

              {/* ================================================================= */}
              {/* 4. PASSENGER BOGIE 3 (x: 332..428)                                */}
              {/* ================================================================= */}
              <g id="monorail-bogie-3">
                <path
                  d="M 332 88 L 428 88 L 428 94 L 416 94 L 416 78 L 344 78 L 344 94 L 332 94 Z"
                  fill="url(#monorailSkirtGrad)"
                  stroke="#1e293b"
                  strokeWidth="0.8"
                />
                <rect x="332" y="28" width="96" height="60" rx="3" fill="url(#monorailBodyGrad)" stroke="#94a3b8" strokeWidth="1.2" />
                <rect x="332" y="28" width="96" height="8" fill="url(#monorailRoofGrad)" opacity="0.6" />
                <line x1="332" y1="32" x2="428" y2="32" stroke="#ffffff" strokeWidth="1" />
                <rect x="332" y="76" width="96" height="6" fill="url(#monorailStripeGrad)" />
                <line x1="332" y1="78" x2="428" y2="78" stroke="#ffffff" strokeWidth="1" />

                {/* Windows */}
                {[338, 366, 394].map((wx, i) => (
                  <g key={`bogie3-mono-win-${i}`}>
                    <rect
                      x={wx}
                      y="38"
                      width="20"
                      height="20"
                      rx="3"
                      fill={isActive ? "url(#monorailInteriorWarmGlow)" : "url(#monorailWindowGlassGrad)"}
                      stroke="#0f172a"
                      strokeWidth="1"
                    />
                    <circle cx={wx + 10} cy="48" r="2.6" fill="#0f172a" opacity="0.8" />
                  </g>
                ))}
                <circle cx="354" cy="86" r="4" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />
                <circle cx="406" cy="86" r="4" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />
              </g>

              {/* ================================================================= */}
              {/* 5. REAR CAB CAR (Facing Right Tail, x: 436..542)                   */}
              {/* ================================================================= */}
              <g id="monorail-car-5-rear">
                {/* Straddle Skirt */}
                <path
                  d="M 436 88 L 532 88 L 518 94 L 450 94 L 450 78 L 436 78 Z"
                  fill="url(#monorailSkirtGrad)"
                  stroke="#1e293b"
                  strokeWidth="0.8"
                />

                {/* Rear Car Body with Aerodynamic Tapered Tail */}
                <path
                  d="M 436 28 
                     L 512 28 
                     C 530 28, 542 42, 542 64 
                     C 542 78, 536 88, 524 88 
                     L 436 88 Z"
                  fill="url(#monorailBodyGrad)"
                  stroke="#94a3b8"
                  strokeWidth="1.2"
                />

                {/* Roof Cap */}
                <path
                  d="M 436 28 L 512 28 C 526 28, 536 38, 540 50 L 436 50 Z"
                  fill="url(#monorailRoofGrad)"
                  opacity="0.6"
                />

                {/* Speed Stripe */}
                <path
                  d="M 436 76 
                     L 524 76 
                     C 532 76, 538 72, 540 68 
                     L 542 72 
                     C 540 76, 536 82, 528 82 
                     L 436 82 Z"
                  fill="url(#monorailStripeGrad)"
                />
                <path d="M 436 78 L 538 78" stroke="#ffffff" strokeWidth="1" />

                {/* Passenger Windows */}
                {[442, 470].map((wx, i) => (
                  <g key={`rear-mono-win-${i}`}>
                    <rect
                      x={wx}
                      y="38"
                      width="20"
                      height="20"
                      rx="3"
                      fill={isActive ? "url(#monorailInteriorWarmGlow)" : "url(#monorailWindowGlassGrad)"}
                      stroke="#0f172a"
                      strokeWidth="1"
                    />
                    <circle cx={wx + 10} cy="48" r="2.6" fill="#0f172a" opacity="0.8" />
                  </g>
                ))}

                {/* Rear Observation Window */}
                <path
                  d="M 498 36 
                     L 508 36 
                     C 520 36, 530 42, 532 54 
                     L 504 58 
                     L 498 58 Z"
                  fill={isActive ? "url(#monorailInteriorWarmGlow)" : "url(#monorailWindowGlassGrad)"}
                  stroke="#0f172a"
                  strokeWidth="1.2"
                />

                {/* Guide Wheels */}
                <circle cx="458" cy="86" r="4" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />
                <circle cx="510" cy="86" r="4" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />

                {/* Natural Red Rear Taillights */}
                <path
                  d="M 542 64 C 542 61, 540 59, 537 59 L 534 59 L 534 69 L 537 69 C 540 69, 542 67, 542 64 Z"
                  fill={isActive ? "#ef4444" : "#991b1b"}
                  stroke="#0f172a"
                  strokeWidth="0.8"
                />
                <circle cx="538" cy="64" r="3" fill={isActive ? "#f87171" : "#7f1d1d"} />
                {isActive && (
                  <circle cx="538" cy="64" r="8" fill="#ef4444" opacity="0.85" filter="blur(2px)" />
                )}
              </g>
            </svg>
          </motion.div>
        </ActiveMotionPortal>
      </motion.div>
    </>
  );
};
