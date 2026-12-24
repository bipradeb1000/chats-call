import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";

interface LightRailSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const LightRailSideAnimatedEmoji: React.FC<LightRailSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [trackY, setTrackY] = useState<number | null>(null);
  const [wireY, setWireY] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Measure vertical positions for track bed and overhead catenary wire relative to viewport
  const updateGeometry = () => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      // Track line sits right under the train body
      setTrackY(rect.top + rect.height * 0.82);
      // Overhead catenary electric wire runs directly at the level of the raised pantographs
      setWireY(rect.top + rect.height * 0.16);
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

  // Audio: Chinese Super Train (Fuxing Hao) Chhuk-Chhuk Sound, Traction Inverter & High-Speed Horn (No Braking System)
  const playChineseSuperTrainAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. RHYTHMIC "CHHUK CHHUK" TRAIN RHYTHM SOUND
      const bufferSize = Math.floor(ctx.sampleRate * 0.11);
      const chugBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = chugBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.38));
      }

      const playSingleChhuk = (t: number, isAccent: boolean) => {
        const source = ctx.createBufferSource();
        source.buffer = chugBuffer;

        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(isAccent ? 920 : 720, t);
        filter.Q.setValueAtTime(3.0, t);

        const gain = ctx.createGain();
        const baseGain = isAccent ? 0.042 : 0.028;
        gain.gain.setValueAtTime(baseGain, t);
        gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.10);

        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        source.start(t);
        source.stop(t + 0.11);
      };

      // Play continuous "chhuk-chhuk, chhuk-chhuk" rhythmic patterns across the journey
      let chugTime = 0.25;
      while (chugTime < 5.3) {
        playSingleChhuk(now + chugTime, true);
        playSingleChhuk(now + chugTime + 0.13, false);
        playSingleChhuk(now + chugTime + 0.30, true);
        playSingleChhuk(now + chugTime + 0.43, false);
        chugTime += 0.62;
      }

      // 2. CHINESE SUPER TRAIN ELECTRIC VVVF TRACTION INVERTER MOTOR
      const motorOsc1 = ctx.createOscillator();
      const motorOsc2 = ctx.createOscillator();
      const motorGain = ctx.createGain();

      motorOsc1.type = "sawtooth";
      motorOsc2.type = "sine";

      motorOsc1.frequency.setValueAtTime(130, now);
      motorOsc1.frequency.linearRampToValueAtTime(250, now + 0.8);
      motorOsc1.frequency.exponentialRampToValueAtTime(500, now + 2.5);
      motorOsc1.frequency.exponentialRampToValueAtTime(300, now + 4.5);
      motorOsc1.frequency.linearRampToValueAtTime(150, now + 5.5);

      motorOsc2.frequency.setValueAtTime(260, now);
      motorOsc2.frequency.linearRampToValueAtTime(500, now + 0.8);
      motorOsc2.frequency.exponentialRampToValueAtTime(1000, now + 2.5);
      motorOsc2.frequency.exponentialRampToValueAtTime(600, now + 4.5);
      motorOsc2.frequency.linearRampToValueAtTime(300, now + 5.5);

      motorGain.gain.setValueAtTime(0.001, now);
      motorGain.gain.linearRampToValueAtTime(0.038, now + 0.2);
      motorGain.gain.setValueAtTime(0.038, now + 4.8);
      motorGain.gain.linearRampToValueAtTime(0.0001, now + 5.6);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(750, now);
      filter.frequency.linearRampToValueAtTime(1900, now + 2.5);
      filter.frequency.linearRampToValueAtTime(750, now + 5.4);

      motorOsc1.connect(filter);
      motorOsc2.connect(filter);
      filter.connect(motorGain);
      motorGain.connect(ctx.destination);

      motorOsc1.start(now);
      motorOsc2.start(now);
      motorOsc1.stop(now + 5.7);
      motorOsc2.stop(now + 5.7);

      // 3. CHINESE HIGH-SPEED RAILWAY (CRH/FUXING) CHIME & DUAL-TONE HORN
      const playSuperTrainHorn = (hornStart: number) => {
        const h1 = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const hGain = ctx.createGain();

        h1.type = "triangle";
        h2.type = "sine";
        h1.frequency.setValueAtTime(587.33, hornStart); // D5
        h2.frequency.setValueAtTime(880.00, hornStart); // A5

        hGain.gain.setValueAtTime(0.001, hornStart);
        hGain.gain.linearRampToValueAtTime(0.06, hornStart + 0.04);
        hGain.gain.setValueAtTime(0.06, hornStart + 0.38);
        hGain.gain.linearRampToValueAtTime(0.0001, hornStart + 0.48);

        h1.connect(hGain);
        h2.connect(hGain);
        hGain.connect(ctx.destination);

        h1.start(hornStart);
        h2.start(hornStart);
        h1.stop(hornStart + 0.5);
        h2.stop(hornStart + 0.5);
      };

      const playJingle = (noteStart: number, freq: number) => {
        const osc = ctx.createOscillator();
        const jGain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, noteStart);

        jGain.gain.setValueAtTime(0.001, noteStart);
        jGain.gain.linearRampToValueAtTime(0.045, noteStart + 0.015);
        jGain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.3);

        osc.connect(jGain);
        jGain.connect(ctx.destination);

        osc.start(noteStart);
        osc.stop(noteStart + 0.32);
      };

      // Chinese railway melody jingle + horn
      playJingle(now + 0.06, 523.25); // C5
      playJingle(now + 0.18, 659.25); // E5
      playJingle(now + 0.30, 783.99); // G5
      playSuperTrainHorn(now + 1.05);
      playSuperTrainHorn(now + 3.85);

      activeAudioCleanupRef.current = () => {
        try {
          motorOsc1.stop();
          motorOsc2.stop();
        } catch {
          // ignore
        }
      };
    } catch {
      // Audio not supported
    }
  };

  useEffect(() => {
    if (tapTrigger === 0) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    updateGeometry();
    setIsActive(true);
    playChineseSuperTrainAudio();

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
      {/* 1. OVERHEAD SUPER TRAIN ELECTRIC CATENARY WIRE (END TO END RIGHT TO LEFT)  */}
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
                  top: `${wireY - 18}px`,
                  height: "38px",
                }}
              >
            <motion.div
              initial={{ scaleX: 0, originX: 1 }}
              animate={{ scaleX: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="relative w-full h-full"
            >
              {/* Overhead Catenary Cantilever Pylons / Masts Spaced Across Screen */}
              <div className="absolute top-0 left-0 right-0 w-full h-full flex justify-around items-start pointer-events-none px-6">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={`chinese-mast-${i}`} className="flex flex-col items-center opacity-85">
                    {/* Mast Cantilever Arm */}
                    <div className="w-8 h-1 bg-slate-400 rounded-xs shadow-xs" />
                    {/* Ceramic Insulator */}
                    <div className="w-1.5 h-3 bg-amber-400 rounded-xs shadow-xs" />
                    {/* Steel Mast Pole */}
                    <div className="w-2.5 h-6 bg-gradient-to-b from-slate-400 to-slate-600 shadow-inner" />
                  </div>
                ))}
              </div>

              {/* Upper Messenger Support Cable */}
              <div className="absolute top-[8px] left-0 right-0 w-full h-[1.5px] bg-slate-400/90 shadow-[0_0_3px_rgba(255,255,255,0.4)]" />

              {/* Vertical Wire Droppers */}
              <div className="absolute top-[8px] left-0 right-0 w-full h-[12px] flex justify-between px-2">
                {Array.from({ length: 48 }).map((_, i) => (
                  <div key={`dropper-${i}`} className="w-[1px] h-full bg-slate-400/60" />
                ))}
              </div>

              {/* Main Overhead High-Voltage Contact Wire (Directly Touched by Pantographs) */}
              <div className="absolute top-[20px] left-0 right-0 w-full h-[2.5px] bg-gradient-to-r from-amber-200 via-amber-100 to-amber-200 shadow-[0_0_6px_rgba(251,191,36,0.9)]" />

              {/* Electric Wire Current Sparkle Shimmer */}
              <motion.div
                animate={{
                  opacity: [0.3, 0.7, 0.3],
                }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-[19px] left-0 right-0 w-full h-[4px] bg-amber-400/20 blur-[2px]"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body
        )}

      {/* ========================================================================= */}
      {/* 2. HIGH-SPEED SUPER TRAIN TRACK / TRUCK LINE (RIGHT TO LEFT END TO END)   */}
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
                  top: `${trackY - 6}px`,
                  height: "26px",
                }}
              >
            <motion.div
              initial={{ scaleX: 0, originX: 1 }}
              animate={{ scaleX: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="relative w-full h-full"
            >
              {/* Ballast / Concrete Slab Track Bed */}
              <div className="absolute top-[4px] left-0 right-0 w-full h-[18px] bg-gradient-to-b from-stone-700 via-stone-800 to-stone-900 border-t border-b border-stone-600 shadow-[0_4px_10px_rgba(0,0,0,0.4)]" />

              {/* Concrete Railway Sleepers / Ties Spaced Across Screen */}
              <div className="absolute top-[3px] left-0 right-0 w-full h-[16px] flex justify-between pointer-events-none px-1">
                {Array.from({ length: 65 }).map((_, i) => (
                  <div
                    key={`chinese-sleeper-${i}`}
                    className="w-2.5 h-full bg-gradient-to-b from-slate-300 via-slate-400 to-slate-500 shadow-xs border-r border-slate-600"
                  />
                ))}
              </div>

              {/* Top Steel Rail with Polished Metallic Shine */}
              <div className="absolute top-[6px] left-0 right-0 w-full h-[3.5px] bg-gradient-to-r from-slate-200 via-white to-slate-200 shadow-[0_0_6px_rgba(255,255,255,0.7)]" />

              {/* Bottom Steel Rail */}
              <div className="absolute top-[16px] left-0 right-0 w-full h-[3px] bg-gradient-to-r from-slate-300 via-slate-100 to-slate-300 shadow-[0_0_4px_rgba(255,255,255,0.5)]" />

              {/* High-Speed Track Balise / ATC Signaling System */}
              <div className="absolute top-[11px] left-0 right-0 w-full h-[1.5px] bg-amber-500/70" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body
        )}

      {/* ========================================================================= */}
      {/* CHINESE SUPER FAST TRAIN CONSIST ('🚈')                                    */}
      {/* BASED ON CHINESE SUPER TRAIN (FUXING HAO CR400 / CRH380)                  */}
      {/* [1 LEAD ENGINE] + [3 BOGIES / COACHES] + [1 REAR ENGINE IN BACK]          */}
      {/* COVERED WHEELS & TRUCK (AERODYNAMIC LOWER SKIRTS / BOGIE COVERS)         */}
      {/* NOT ATTACHED WHEELSET WITH TRUCK - NO BRAKING SYSTEM                      */}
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
        title="🚈 Chinese Super Fast Train (Fuxing Hao): Lead Engine, 3 Passenger Bogies & Rear Engine, Covered Wheels/Truck, Overhead Electric Wire, Natural Lights, Chhuk-Chhuk Sound"
      >
        <ActiveMotionPortal active={isActive} className="relative w-92 h-30 sm:w-[460px] sm:h-36 flex items-center justify-center overflow-visible">
          <motion.div
            key={`chinese-supertrain-run-${tapTrigger}`}
            animate={
              isActive
                ? {
                    x: ["0vw", "0.5vw", "-28vw", "-125vw", "125vw", "28vw", "0vw"],
                    y: [0, -0.4, 0.4, 0, 0, 0.4, 0],
                    rotate: [0, 0.2, -0.2, -0.2, -0.2, -0.2, 0],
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
              viewBox="0 0 540 120"
              className="w-full h-full filter drop-shadow-[0_10px_26px_rgba(0,0,0,0.45)] overflow-visible"
            >
              {/* Shadow cast on ground/track by train body */}
              <ellipse cx="270" cy="102" rx="255" ry="4.5" fill="rgba(0,0,0,0.4)" />

              <defs>
                {/* 1. Chinese Super Train Aerodynamic Silver-White Body Gradient */}
                <linearGradient id="cnTrainBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="25%" stopColor="#f8fafc" />
                  <stop offset="70%" stopColor="#e2e8f0" />
                  <stop offset="100%" stopColor="#cbd5e1" />
                </linearGradient>

                {/* 2. Signature Chinese Super Train "Fuxing" Crimson Red Ribbon / Phoenix Gradient */}
                <linearGradient id="cnTrainRedRibbonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#991b1b" />
                  <stop offset="25%" stopColor="#dc2626" />
                  <stop offset="60%" stopColor="#ef4444" />
                  <stop offset="100%" stopColor="#b91c1c" />
                </linearGradient>

                {/* 3. Chinese Super Train Imperial Gold / Amber Accent Stripe */}
                <linearGradient id="cnTrainGoldStripeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#b45309" />
                  <stop offset="35%" stopColor="#d97706" />
                  <stop offset="70%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#b45309" />
                </linearGradient>

                {/* 4. Roof Fairing Gradient */}
                <linearGradient id="cnTrainRoofGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#f1f5f9" />
                  <stop offset="50%" stopColor="#cbd5e1" />
                  <stop offset="100%" stopColor="#94a3b8" />
                </linearGradient>

                {/* 5. Aerodynamic Lower Bogie Skirt Cover Gradient (Completely Covers Wheels & Truck) */}
                <linearGradient id="cnTrainSkirtGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#334155" />
                  <stop offset="50%" stopColor="#1e293b" />
                  <stop offset="100%" stopColor="#0f172a" />
                </linearGradient>

                {/* 6. Aerodynamic Tinted Window Glass */}
                <linearGradient id="cnTrainWindowGlass" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#0f172a" />
                  <stop offset="50%" stopColor="#1e293b" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>

                {/* 7. Natural Warm Passenger Cabin Interior Lighting */}
                <linearGradient id="cnTrainInteriorWarmGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="rgba(254, 240, 138, 0.96)" />
                  <stop offset="50%" stopColor="rgba(253, 224, 71, 0.85)" />
                  <stop offset="100%" stopColor="rgba(245, 158, 11, 0.55)" />
                </linearGradient>

                {/* 8. Natural Headlight Projector Beam Flare (Forward to the LEFT) */}
                <linearGradient id="cnTrainHeadlightBeamLeft" x1="100%" y1="50%" x2="0%" y2="50%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.98)" />
                  <stop offset="25%" stopColor="rgba(254,240,138,0.85)" />
                  <stop offset="65%" stopColor="rgba(253,224,71,0.25)" />
                  <stop offset="100%" stopColor="rgba(234,179,8,0)" />
                </linearGradient>
              </defs>

              {/* ================================================================= */}
              {/* ARTICULATION GANGWAY BELLOWS (Between all 5 cars)                 */}
              {/* ================================================================= */}
              {[96, 192, 288, 384].map((bx, bi) => (
                <g key={`cn-super-bellow-${bi}`}>
                  <rect x={bx} y="26" width="8" height="66" rx="1" fill="#1e293b" stroke="#0f172a" strokeWidth="0.8" />
                  {[28, 34, 40, 46, 52, 58, 64, 70, 76, 82, 88].map((by) => (
                    <line key={`cn-sbl-${bi}-${by}`} x1={bx} y1={by} x2={bx + 8} y2={by} stroke="#334155" strokeWidth="1.2" />
                  ))}
                </g>
              ))}

              {/* ================================================================= */}
              {/* 1. FRONT STREAMLINED LEAD ENGINE (Left Side, x: 16..96)           */}
              {/* BASED ON CHINESE SUPER TRAIN (FUXING HAO PHOENIX / DRAGON NOSE)   */}
              {/* COVERED WHEELS & TRUCK (ENCLOSED AERODYNAMIC BOGIE SKIRTS)        */}
              {/* ================================================================= */}
              <g id="cn-front-engine">
                {/* Aerodynamic High-Speed Bullet Nose Cab Body */}
                <path
                  d="M 52 24 
                     C 32 24, 18 34, 14 48 
                     C 10 58, 10 68, 16 76 
                     C 22 84, 32 94, 48 94 
                     L 96 94 
                     L 96 24 Z"
                  fill="url(#cnTrainBodyGrad)"
                  stroke="#94a3b8"
                  strokeWidth="1.2"
                />

                {/* Roof Fairing */}
                <path
                  d="M 52 24 C 34 24, 22 32, 18 42 L 96 42 L 96 24 Z"
                  fill="url(#cnTrainRoofGrad)"
                  opacity="0.7"
                />

                {/* Chinese Super Train Imperial Gold Pinstripe */}
                <path d="M 20 42 L 96 42 L 96 45 L 24 45 Z" fill="url(#cnTrainGoldStripeGrad)" />

                {/* Signature Chinese Super Train Crimson Red Dynamic Phoenix Ribbon */}
                <path
                  d="M 14 52 
                     C 18 48, 26 45, 38 45 
                     L 96 45 
                     L 96 64 
                     L 30 64 
                     C 20 64, 16 59, 14 52 Z"
                  fill="url(#cnTrainRedRibbonGrad)"
                />

                {/* Lower Gold & Red Waistline */}
                <path d="M 18 76 L 96 76 L 96 80 L 28 80 C 22 80, 19 78, 18 76 Z" fill="url(#cnTrainRedRibbonGrad)" />
                <path d="M 20 80 L 96 80 L 96 82 L 30 82 Z" fill="url(#cnTrainGoldStripeGrad)" />

                {/* FULL AERODYNAMIC LOWER BOGIE SKIRT COVER (Completely Covers Wheels & Truck) */}
                <path
                  d="M 28 82 
                     L 96 82 
                     L 96 94 
                     L 46 94 
                     C 36 94, 30 90, 28 82 Z"
                  fill="url(#cnTrainSkirtGrad)"
                  stroke="#0f172a"
                  strokeWidth="0.8"
                />
                {/* Aerodynamic Skirt Access Inspection Hatches */}
                <rect x="38" y="84" width="22" height="7" rx="1.5" fill="#1e293b" stroke="#334155" strokeWidth="0.6" />
                <rect x="68" y="84" width="22" height="7" rx="1.5" fill="#1e293b" stroke="#334155" strokeWidth="0.6" />

                {/* Roof Pantograph Attached to Overhead Electric Wire */}
                <g id="cn-front-pantograph">
                  <rect x="66" y="22" width="18" height="2.5" fill="#475569" />
                  {/* Single-arm aerodynamic pantograph reaching wire at y=10 */}
                  <path d="M 68 22 L 75 10 L 82 22" fill="none" stroke="#dc2626" strokeWidth="1.6" />
                  {/* Pantograph Collector Shoe Touches Wire at y=10 */}
                  <line x1="70" y1="10" x2="80" y2="10" stroke="#0f172a" strokeWidth="2.2" />
                  {/* Pantograph Electric Contact Sparkle */}
                  {isActive && (
                    <circle cx="75" cy="10" r="3.5" fill="#38bdf8" opacity="0.8" filter="blur(1px)" />
                  )}
                </g>

                {/* Panoramic Cockpit Windshield with Driver Silhouette */}
                <path
                  d="M 18 44 C 22 38, 30 34, 42 34 L 54 34 L 54 50 L 22 50 Z"
                  fill={isActive ? "url(#cnTrainInteriorWarmGlow)" : "url(#cnTrainWindowGlass)"}
                  stroke="#0f172a"
                  strokeWidth="1.2"
                />
                <line x1="34" y1="34" x2="32" y2="50" stroke="#0f172a" strokeWidth="1" />
                <circle cx="42" cy="43" r="2.8" fill="#0f172a" opacity="0.85" />

                {/* Front Engine Crew/Auxiliary Window */}
                <rect
                  x="68"
                  y="46"
                  width="18"
                  height="14"
                  rx="2.5"
                  fill={isActive ? "url(#cnTrainInteriorWarmGlow)" : "url(#cnTrainWindowGlass)"}
                  stroke="#0f172a"
                  strokeWidth="1"
                />

                {/* High-Power Natural Color Projector Headlights (Forward facing LEFT at nose) */}
                <circle cx="14" cy="56" r="4.5" fill={isActive ? "#ffffff" : "#e2e8f0"} stroke="#0f172a" strokeWidth="0.8" />
                <circle cx="14" cy="56" r="3" fill={isActive ? "#fef08a" : "#cbd5e1"} />
                {/* Secondary Lower Ditch Headlight */}
                <circle cx="18" cy="68" r="2.8" fill={isActive ? "#ffffff" : "#94a3b8"} stroke="#0f172a" strokeWidth="0.6" />

                {/* Natural Headlight Beam Projecting Forward to the LEFT */}
                {isActive && (
                  <g>
                    <polygon points="14,52 -100,18 -100,105 14,70" fill="url(#cnTrainHeadlightBeamLeft)" opacity="0.94" />
                    <circle cx="14" cy="56" r="7" fill="#ffffff" opacity="0.95" filter="blur(2px)" />
                    <circle cx="14" cy="56" r="16" fill="#fef08a" opacity="0.55" filter="blur(4px)" />
                  </g>
                )}
              </g>

              {/* ================================================================= */}
              {/* 2. PASSENGER BOGIE 1 (First Class Coach, x: 104..192)             */}
              {/* COVERED WHEELS & TRUCK (AERODYNAMIC LOWER SKIRTS)                 */}
              {/* ================================================================= */}
              <g id="cn-bogie-coach-1">
                <rect x="104" y="24" width="88" height="70" rx="3" fill="url(#cnTrainBodyGrad)" stroke="#94a3b8" strokeWidth="1.2" />
                <rect x="104" y="24" width="88" height="8" fill="url(#cnTrainRoofGrad)" opacity="0.7" />
                <rect x="104" y="42" width="88" height="3" fill="url(#cnTrainGoldStripeGrad)" />
                <rect x="104" y="45" width="88" height="19" fill="url(#cnTrainRedRibbonGrad)" />
                <rect x="104" y="76" width="88" height="4" fill="url(#cnTrainRedRibbonGrad)" />
                <rect x="104" y="80" width="88" height="2" fill="url(#cnTrainGoldStripeGrad)" />

                {/* Full Aerodynamic Lower Bogie Skirt Cover (Enclosed Wheels & Truck) */}
                <rect x="104" y="82" width="88" height="12" fill="url(#cnTrainSkirtGrad)" stroke="#0f172a" strokeWidth="0.8" />
                <rect x="114" y="84" width="28" height="7" rx="1.5" fill="#1e293b" stroke="#334155" strokeWidth="0.6" />
                <rect x="154" y="84" width="28" height="7" rx="1.5" fill="#1e293b" stroke="#334155" strokeWidth="0.6" />

                {/* Passenger Panoramic Windows with Warm Natural Interior Glow */}
                {[110, 134, 158].map((wx, i) => (
                  <g key={`cn-bogie1-win-${i}`}>
                    <rect
                      x={wx}
                      y="47"
                      width="18"
                      height="14"
                      rx="2.5"
                      fill={isActive ? "url(#cnTrainInteriorWarmGlow)" : "url(#cnTrainWindowGlass)"}
                      stroke="#0f172a"
                      strokeWidth="1"
                    />
                    <circle cx={wx + 9} cy="54" r="2.5" fill="#0f172a" opacity="0.8" />
                  </g>
                ))}
                {/* Automated Sliding Plug Door */}
                <rect x="178" y="36" width="12" height="46" rx="1.5" fill="none" stroke="#64748b" strokeWidth="0.6" strokeDasharray="2,2" />
              </g>

              {/* ================================================================= */}
              {/* 3. PASSENGER BOGIE 2 (Middle Coach, x: 200..288)                  */}
              {/* COVERED WHEELS & TRUCK (AERODYNAMIC LOWER SKIRTS)                 */}
              {/* ================================================================= */}
              <g id="cn-bogie-coach-2">
                <rect x="200" y="24" width="88" height="70" rx="3" fill="url(#cnTrainBodyGrad)" stroke="#94a3b8" strokeWidth="1.2" />
                <rect x="200" y="24" width="88" height="8" fill="url(#cnTrainRoofGrad)" opacity="0.7" />
                <rect x="200" y="42" width="88" height="3" fill="url(#cnTrainGoldStripeGrad)" />
                <rect x="200" y="45" width="88" height="19" fill="url(#cnTrainRedRibbonGrad)" />
                <rect x="200" y="76" width="88" height="4" fill="url(#cnTrainRedRibbonGrad)" />
                <rect x="200" y="80" width="88" height="2" fill="url(#cnTrainGoldStripeGrad)" />

                {/* Full Lower Bogie Skirt Cover */}
                <rect x="200" y="82" width="88" height="12" fill="url(#cnTrainSkirtGrad)" stroke="#0f172a" strokeWidth="0.8" />
                <rect x="210" y="84" width="28" height="7" rx="1.5" fill="#1e293b" stroke="#334155" strokeWidth="0.6" />
                <rect x="250" y="84" width="28" height="7" rx="1.5" fill="#1e293b" stroke="#334155" strokeWidth="0.6" />

                {/* Middle Coach Passenger Windows with Natural Warm Glow */}
                {[206, 230, 254].map((wx, i) => (
                  <g key={`cn-bogie2-win-${i}`}>
                    <rect
                      x={wx}
                      y="47"
                      width="18"
                      height="14"
                      rx="2.5"
                      fill={isActive ? "url(#cnTrainInteriorWarmGlow)" : "url(#cnTrainWindowGlass)"}
                      stroke="#0f172a"
                      strokeWidth="1"
                    />
                    <circle cx={wx + 9} cy="54" r="2.5" fill="#0f172a" opacity="0.8" />
                  </g>
                ))}
                <rect x="274" y="36" width="12" height="46" rx="1.5" fill="none" stroke="#64748b" strokeWidth="0.6" strokeDasharray="2,2" />
                {/* Middle Coach Natural Ambient Indicator Light */}
                {isActive && (
                  <circle cx="244" cy="70" r="2.2" fill="#fde047" opacity="0.9" filter="blur(1px)" />
                )}
              </g>

              {/* ================================================================= */}
              {/* 4. PASSENGER BOGIE 3 (Coach 3, x: 296..384)                       */}
              {/* COVERED WHEELS & TRUCK (AERODYNAMIC LOWER SKIRTS)                 */}
              {/* ================================================================= */}
              <g id="cn-bogie-coach-3">
                <rect x="296" y="24" width="88" height="70" rx="3" fill="url(#cnTrainBodyGrad)" stroke="#94a3b8" strokeWidth="1.2" />
                <rect x="296" y="24" width="88" height="8" fill="url(#cnTrainRoofGrad)" opacity="0.7" />
                <rect x="296" y="42" width="88" height="3" fill="url(#cnTrainGoldStripeGrad)" />
                <rect x="296" y="45" width="88" height="19" fill="url(#cnTrainRedRibbonGrad)" />
                <rect x="296" y="76" width="88" height="4" fill="url(#cnTrainRedRibbonGrad)" />
                <rect x="296" y="80" width="88" height="2" fill="url(#cnTrainGoldStripeGrad)" />

                {/* Full Lower Bogie Skirt Cover */}
                <rect x="296" y="82" width="88" height="12" fill="url(#cnTrainSkirtGrad)" stroke="#0f172a" strokeWidth="0.8" />
                <rect x="306" y="84" width="28" height="7" rx="1.5" fill="#1e293b" stroke="#334155" strokeWidth="0.6" />
                <rect x="346" y="84" width="28" height="7" rx="1.5" fill="#1e293b" stroke="#334155" strokeWidth="0.6" />

                {/* Windows */}
                {[302, 326, 350].map((wx, i) => (
                  <g key={`cn-bogie3-win-${i}`}>
                    <rect
                      x={wx}
                      y="47"
                      width="18"
                      height="14"
                      rx="2.5"
                      fill={isActive ? "url(#cnTrainInteriorWarmGlow)" : "url(#cnTrainWindowGlass)"}
                      stroke="#0f172a"
                      strokeWidth="1"
                    />
                    <circle cx={wx + 9} cy="54" r="2.5" fill="#0f172a" opacity="0.8" />
                  </g>
                ))}
                <rect x="370" y="36" width="12" height="46" rx="1.5" fill="none" stroke="#64748b" strokeWidth="0.6" strokeDasharray="2,2" />
              </g>

              {/* ================================================================= */}
              {/* 5. 1 MORE ENGINE IN BACK (Trailing Aerodynamic Cab, x: 392..472) */}
              {/* COVERED WHEELS & TRUCK (AERODYNAMIC LOWER SKIRTS)                 */}
              {/* ================================================================= */}
              <g id="cn-rear-engine">
                {/* Streamlined Rear Engine Cab Body with Tapered Aerodynamic Nose */}
                <path
                  d="M 392 24 
                     L 436 24 
                     C 454 24, 466 34, 470 48 
                     C 474 58, 474 68, 468 76 
                     C 462 84, 452 94, 438 94 
                     L 392 94 Z"
                  fill="url(#cnTrainBodyGrad)"
                  stroke="#94a3b8"
                  strokeWidth="1.2"
                />

                {/* Roof Fairing */}
                <path
                  d="M 392 24 L 436 24 C 452 24, 462 32, 466 42 L 392 42 Z"
                  fill="url(#cnTrainRoofGrad)"
                  opacity="0.7"
                />

                {/* Gold & Red Phoenix Stripes Wrap on Rear Nose */}
                <path d="M 392 42 L 464 42 L 460 45 L 392 45 Z" fill="url(#cnTrainGoldStripeGrad)" />
                <path
                  d="M 392 45 
                     L 448 45 
                     C 460 45, 466 49, 468 53 
                     C 466 59, 460 64, 448 64 
                     L 392 64 Z"
                  fill="url(#cnTrainRedRibbonGrad)"
                />
                <path
                  d="M 392 76 
                     L 448 76 
                     C 456 76, 460 80, 464 82 
                     L 438 82 
                     L 392 82 Z"
                  fill="url(#cnTrainRedRibbonGrad)"
                />
                <path d="M 392 80 L 438 80 L 436 82 L 392 82 Z" fill="url(#cnTrainGoldStripeGrad)" />

                {/* FULL AERODYNAMIC LOWER BOGIE SKIRT COVER (Completely Covers Wheels & Truck) */}
                <path
                  d="M 392 82 
                     L 438 82 
                     C 446 82, 452 86, 456 94 
                     L 392 94 Z"
                  fill="url(#cnTrainSkirtGrad)"
                  stroke="#0f172a"
                  strokeWidth="0.8"
                />
                <rect x="402" y="84" width="24" height="7" rx="1.5" fill="#1e293b" stroke="#334155" strokeWidth="0.6" />

                {/* Rear Pantograph Attached to Overhead Wire */}
                <g id="cn-rear-pantograph">
                  <rect x="404" y="22" width="18" height="2.5" fill="#475569" />
                  <path d="M 406 22 L 413 10 L 420 22" fill="none" stroke="#dc2626" strokeWidth="1.6" />
                  <line x1="408" y1="10" x2="418" y2="10" stroke="#0f172a" strokeWidth="2.2" />
                  {isActive && (
                    <circle cx="413" cy="10" r="3.5" fill="#38bdf8" opacity="0.8" filter="blur(1px)" />
                  )}
                </g>

                {/* Rear Crew/Engine Window */}
                <rect
                  x="402"
                  y="47"
                  width="18"
                  height="14"
                  rx="2.5"
                  fill={isActive ? "url(#cnTrainInteriorWarmGlow)" : "url(#cnTrainWindowGlass)"}
                  stroke="#0f172a"
                  strokeWidth="1"
                />

                {/* Rear Cab Driver Windshield */}
                <path
                  d="M 430 34 
                     L 442 34 
                     C 454 34, 462 38, 466 44 
                     L 462 50 
                     L 430 50 Z"
                  fill={isActive ? "url(#cnTrainInteriorWarmGlow)" : "url(#cnTrainWindowGlass)"}
                  stroke="#0f172a"
                  strokeWidth="1.2"
                />

                {/* Natural Red Marker / Taillights on Rear Tail */}
                <circle cx="470" cy="56" r="4.5" fill={isActive ? "#ef4444" : "#991b1b"} stroke="#0f172a" strokeWidth="0.8" />
                <circle cx="470" cy="56" r="3" fill={isActive ? "#f87171" : "#7f1d1d"} />
                {isActive && (
                  <circle cx="470" cy="56" r="9" fill="#ef4444" opacity="0.88" filter="blur(2px)" />
                )}
              </g>
            </svg>
          </motion.div>
        </ActiveMotionPortal>
      </motion.div>
    </>
  );
};
