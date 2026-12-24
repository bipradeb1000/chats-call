import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";

interface MountainCablewaySideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const MountainCablewaySideAnimatedEmoji: React.FC<MountainCablewaySideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [cableY, setCableY] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Measure vertical position for the overhead ropeway cable relative to viewport
  const updateGeometry = () => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      // Cable line runs right through the top roller sheaves of the mountain cableway carriage
      setCableY(rect.top + rect.height * 0.16);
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

  // Audio: Smooth Electric Cable Drive Motor, Sheave Rollers Whirring, Cable Harmonics & Departure Chime
  // NO breaking system as requested.
  const playRopeVehicleAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. MOUNTAIN CABLEWAY DEPARTURE GONG / CHIME (Ascending three-tone resonant alpine chime)
      const playChimeTone = (freq: number, startTime: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(0.065, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + duration + 0.05);
      };

      playChimeTone(523.25, now + 0.1, 1.2); // C5
      playChimeTone(659.25, now + 0.45, 1.6); // E5
      playChimeTone(783.99, now + 0.8, 1.8); // G5

      // 2. SMOOTH ELECTRIC TRACTION DRIVE MOTOR HUM (Deep, smooth variable-frequency drive)
      const motorOsc1 = ctx.createOscillator();
      const motorOsc2 = ctx.createOscillator();
      const motorGain = ctx.createGain();

      motorOsc1.type = "sine";
      motorOsc2.type = "triangle";

      // Motor accelerates gently, hums steadily across the span, and coasts smoothly back to origin
      motorOsc1.frequency.setValueAtTime(95, now);
      motorOsc1.frequency.linearRampToValueAtTime(160, now + 1.8);
      motorOsc1.frequency.setValueAtTime(165, now + 5.5);
      motorOsc1.frequency.linearRampToValueAtTime(95, now + 7.2);

      motorOsc2.frequency.setValueAtTime(190, now);
      motorOsc2.frequency.linearRampToValueAtTime(320, now + 1.8);
      motorOsc2.frequency.setValueAtTime(330, now + 5.5);
      motorOsc2.frequency.linearRampToValueAtTime(190, now + 7.2);

      motorGain.gain.setValueAtTime(0.001, now);
      motorGain.gain.linearRampToValueAtTime(0.038, now + 0.5);
      motorGain.gain.setValueAtTime(0.038, now + 6.6);
      motorGain.gain.linearRampToValueAtTime(0.0001, now + 7.4);

      const motorFilter = ctx.createBiquadFilter();
      motorFilter.type = "lowpass";
      motorFilter.frequency.setValueAtTime(450, now);
      motorFilter.frequency.linearRampToValueAtTime(750, now + 2.0);
      motorFilter.frequency.linearRampToValueAtTime(450, now + 7.0);

      motorOsc1.connect(motorFilter);
      motorOsc2.connect(motorFilter);
      motorFilter.connect(motorGain);
      motorGain.connect(ctx.destination);

      motorOsc1.start(now);
      motorOsc2.start(now);
      motorOsc1.stop(now + 7.5);
      motorOsc2.stop(now + 7.5);

      // 3. MECHANICAL CABLE SHEAVE ROLLERS & HAUL ROPE WHISPER (Continuous gentle metallic cable glide)
      const noiseBufferLength = Math.floor(ctx.sampleRate * 7.5);
      const noiseBuffer = ctx.createBuffer(1, noiseBufferLength, ctx.sampleRate);
      const nData = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBufferLength; i++) {
        nData[i] = Math.random() * 2 - 1;
      }

      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = "bandpass";
      noiseFilter.frequency.setValueAtTime(850, now);
      noiseFilter.frequency.linearRampToValueAtTime(1350, now + 2.0);
      noiseFilter.frequency.linearRampToValueAtTime(900, now + 7.0);
      noiseFilter.Q.setValueAtTime(2.8, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.001, now);
      noiseGain.gain.linearRampToValueAtTime(0.024, now + 0.6);
      noiseGain.gain.setValueAtTime(0.024, now + 6.8);
      noiseGain.gain.linearRampToValueAtTime(0.0001, now + 7.5);

      noiseSource.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      noiseSource.start(now);
      noiseSource.stop(now + 7.5);

      // 4. RHYTHMIC CABLE GUIDE PULLEY TICKS (Subtle periodic ticking as carriage rollers pass rope twists)
      const playRopeClick = (time: number) => {
        const clickOsc = ctx.createOscillator();
        const clickGain = ctx.createGain();
        clickOsc.type = "triangle";
        clickOsc.frequency.setValueAtTime(1400, time);
        clickOsc.frequency.exponentialRampToValueAtTime(300, time + 0.035);

        clickGain.gain.setValueAtTime(0.015, time);
        clickGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.035);

        clickOsc.connect(clickGain);
        clickGain.connect(ctx.destination);
        clickOsc.start(time);
        clickOsc.stop(time + 0.04);
      };

      for (let t = 0.8; t < 7.0; t += 0.28) {
        playRopeClick(now + t);
      }

      activeAudioCleanupRef.current = () => {
        try {
          motorOsc1.stop();
          motorOsc2.stop();
          noiseSource.stop();
          motorGain.disconnect();
          noiseGain.disconnect();
        } catch {
          // ignore
        }
      };
    } catch {
      // AudioContext unavailable
    }
  };

  useEffect(() => {
    if (tapTrigger === 0) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    updateGeometry();

    setIsActive(true);
    playRopeVehicleAudio();

    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
    }, 7500);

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
      {/* OVERHEAD ROPEWAY WIRE (LEFT TO RIGHT SCREEN END-TO-END)                   */}
      {/* ========================================================================= */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isActive && cableY !== null && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="fixed left-0 right-0 w-screen pointer-events-none z-40 overflow-hidden"
                style={{
                  top: `${cableY - 12}px`,
                  height: "32px",
                }}
              >
            <motion.div
              initial={{ scaleX: 0, originX: 0 }}
              animate={{ scaleX: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="relative w-full h-full"
            >
              {/* Overhead Cable Pylon Support Sheave Wheels across the screen */}
              <div className="absolute top-[2px] left-0 right-0 w-full h-[28px] flex justify-between items-center pointer-events-none px-2 sm:px-6">
                {[0.08, 0.32, 0.68, 0.92].map((pos, idx) => (
                  <div
                    key={`pylon-support-${idx}`}
                    className="flex flex-col items-center opacity-85"
                    style={{ position: "absolute", left: `${pos * 100}%`, transform: "translateX(-50%)" }}
                  >
                    {/* Tower Crossarm Mount */}
                    <div className="w-8 h-1.5 bg-slate-600 rounded-xs border-t border-slate-400 shadow-sm" />
                    {/* Dual Roller Guide Sheaves */}
                    <div className="flex space-x-1 mt-0.5">
                      <div className="w-3.5 h-3.5 rounded-full bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-200 border border-amber-800 shadow-inner flex items-center justify-center">
                        <div className="w-1 h-1 rounded-full bg-slate-900" />
                      </div>
                      <div className="w-3.5 h-3.5 rounded-full bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-200 border border-amber-800 shadow-inner flex items-center justify-center">
                        <div className="w-1 h-1 rounded-full bg-slate-900" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Main Heavy Steel Track / Carrier Cable (High-tension thick steel wire) */}
              <div className="absolute top-[10px] left-0 right-0 w-full h-[3px] bg-gradient-to-b from-slate-200 via-slate-400 to-slate-700 shadow-[0_2px_8px_rgba(0,0,0,0.6)]" />

              {/* Steel Cable Strand Twist Shimmer Line */}
              <div className="absolute top-[10.5px] left-0 right-0 w-full h-[1px] bg-gradient-to-r from-slate-100 via-sky-200 to-slate-100 opacity-90" />

              {/* Lower Haul Rope / Traction Cable (Circulating rope) */}
              <div className="absolute top-[15px] left-0 right-0 w-full h-[2px] bg-gradient-to-b from-amber-300 via-amber-600 to-stone-900 shadow-xs" />

              {/* Moving Traction Rope Texture Loop (Left to Right Travel) */}
              <motion.div
                animate={{ x: ["-100%", "0%"] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
                className="absolute top-[15px] left-0 w-[200%] h-[2px] opacity-60 flex"
              >
                {Array.from({ length: 80 }).map((_, i) => (
                  <div key={`haul-strand-${i}`} className="w-4 h-full border-r border-amber-200/50" />
                ))}
              </motion.div>

              {/* Cable Vibration & Tension Glimmer */}
              <motion.div
                animate={{ opacity: [0.3, 0.7, 0.3] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-[9px] left-0 right-0 w-full h-[5px] bg-sky-300/20 blur-[2px]"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body
        )}

      {/* ========================================================================= */}
      {/* ROPE VEHICLE ('🚠' MOUNTAIN CABLEWAY / GONDOLA CABIN - FACING RIGHT)      */}
      {/* Attached to wire, lights in natural color, engine on, slow smooth glide   */}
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
        title="🚠 Mountain Cableway / Ropeway: Attached to overhead wire, natural headlights & cabin glow, smooth electric cable motor, left-to-right continuous journey"
      >
        <ActiveMotionPortal active={isActive} className="relative w-56 h-36 sm:w-64 sm:h-40 flex items-center justify-center overflow-visible">
          <motion.div
            key={`mountain-rope-vehicle-run-${tapTrigger}`}
            animate={
              isActive
                ? {
                    // Smooth, slow left-to-right journey:
                    // Origin -> Glides right -> Exits right screen (125vw) -> Enters left screen (-125vw) -> Settles back to origin (0vw)
                    x: ["0vw", "-0.6vw", "28vw", "125vw", "-125vw", "-28vw", "0vw"],
                    // Natural subtle cable flexing sag & gravity rise
                    y: [0, -1.2, 1.8, 0, 0, 1.8, 0],
                    // Natural pendular swing / sway of the suspended gondola cabin (facing right)
                    rotate: [0, -2.2, 2.8, 1.5, 1.5, -2.5, 0],
                    opacity: [1, 1, 0, 0, 1, 1],
                  }
                : { x: "0vw", y: 0, rotate: 0, opacity: 1 }
            }
            transition={
              isActive
                ? {
                    duration: 7.4,
                    times: [0, 0.05, 0.28, 0.48, 0.50, 0.76, 1],
                    ease: "easeInOut",
                    opacity: { duration: 7.4, times: [0, 0.478, 0.48, 0.5, 0.502, 1], ease: "linear" },
                  }
                : { duration: 0.3 }
            }
            className="relative w-full h-full flex items-center justify-center will-change-transform"
          >
            <svg
              viewBox="0 0 200 130"
              className="w-full h-full filter drop-shadow-[0_12px_28px_rgba(0,0,0,0.55)] overflow-visible"
            >
              {/* Ground / Atmospheric Shadow */}
              <ellipse cx="100" cy="122" rx="60" ry="4" fill="rgba(0,0,0,0.3)" />

              <defs>
                {/* 1. Alpine Mountain Cableway Sky Blue / Teal Glossy Gradient */}
                <linearGradient id="mtCablewayBlueGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="25%" stopColor="#0284c7" />
                  <stop offset="65%" stopColor="#0369a1" />
                  <stop offset="100%" stopColor="#075985" />
                </linearGradient>

                {/* 2. Roof & Frame Cream / Silver Metallic Gradient */}
                <linearGradient id="mtTramwaySilverGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="40%" stopColor="#f1f5f9" />
                  <stop offset="80%" stopColor="#cbd5e1" />
                  <stop offset="100%" stopColor="#94a3b8" />
                </linearGradient>

                {/* 3. High-Tension Steel Cable & Carriage Arm Gradient */}
                <linearGradient id="mtCarriageArmGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#475569" />
                  <stop offset="50%" stopColor="#64748b" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>

                {/* 4. Brass / Gold Roller Sheave Wheels Gradient */}
                <linearGradient id="mtSheaveBrassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="45%" stopColor="#eab308" />
                  <stop offset="80%" stopColor="#ca8a04" />
                  <stop offset="100%" stopColor="#854d0e" />
                </linearGradient>

                {/* 5. Natural Warm Panoramic Window Interior Glow */}
                <linearGradient id="mtNaturalWindowGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="rgba(254, 240, 138, 0.95)" />
                  <stop offset="50%" stopColor="rgba(253, 224, 71, 0.75)" />
                  <stop offset="100%" stopColor="rgba(202, 138, 4, 0.55)" />
                </linearGradient>

                {/* 6. Daytime Tinted Panoramic Window (Inactive State) */}
                <linearGradient id="mtTintedWindowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#67e8f9" />
                  <stop offset="35%" stopColor="#06b6d4" />
                  <stop offset="80%" stopColor="#0891b2" />
                  <stop offset="100%" stopColor="#0e7490" />
                </linearGradient>

                {/* 7. Natural Headlight Conical Illumination Beam (Natural Warm White - Facing Right) */}
                <linearGradient id="mtNaturalHeadlightBeam" x1="0%" y1="0%" x2="100%" y2="70%">
                  <stop offset="0%" stopColor="rgba(255, 255, 255, 0.95)" />
                  <stop offset="25%" stopColor="rgba(254, 243, 199, 0.75)" />
                  <stop offset="65%" stopColor="rgba(253, 230, 138, 0.22)" />
                  <stop offset="100%" stopColor="rgba(251, 191, 36, 0)" />
                </linearGradient>

                {/* 8. Downward Spot Ground Illumination Beam */}
                <radialGradient id="mtDownwardGroundLight" cx="50%" cy="0%" r="90%">
                  <stop offset="0%" stopColor="rgba(255, 255, 240, 0.85)" />
                  <stop offset="40%" stopColor="rgba(254, 240, 138, 0.35)" />
                  <stop offset="100%" stopColor="rgba(254, 240, 138, 0)" />
                </radialGradient>
              </defs>

              {/* ================================================================= */}
              {/* NATURAL HEADLIGHTS & DOWNWARD SEARCHLIGHT ILLUMINATION BEAM       */}
              {/* (Facing Right towards travel direction)                           */}
              {/* ================================================================= */}
              {isActive && (
                <g id="mountain-ropeway-natural-lights-projection">
                  {/* Forward-Facing Natural Headlight Projector Cones (Facing Right) */}
                  <polygon
                    points="148,98 260,60 260,135 148,104"
                    fill="url(#mtNaturalHeadlightBeam)"
                    opacity="0.88"
                  />
                  {/* High-Intensity Natural Light Flares */}
                  <circle cx="148" cy="101" r="7" fill="#ffffff" opacity="0.95" filter="blur(1.5px)" />
                  <circle cx="148" cy="101" r="16" fill="#fef08a" opacity="0.45" filter="blur(3.5px)" />

                  {/* Downward Cabin Searchlight Ground Glow */}
                  <polygon
                    points="70,114 20,132 150,132 130,114"
                    fill="url(#mtDownwardGroundLight)"
                    opacity="0.65"
                  />
                </g>
              )}

              {/* ================================================================= */}
              {/* LOCAL WIRE ATTACHMENT SEGMENT (Embedded in the icon)              */}
              {/* ================================================================= */}
              <g id="mountain-local-wire-track">
                {/* Main Carrier Cable */}
                <line x1="0" y1="21" x2="200" y2="21" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
                <line x1="0" y1="20.5" x2="200" y2="20.5" stroke="#cbd5e1" strokeWidth="1.2" />
                {/* Haul Rope Traction Line */}
                <line x1="0" y1="26" x2="200" y2="26" stroke="#b45309" strokeWidth="1.8" strokeLinecap="round" />
                <line x1="0" y1="25.5" x2="200" y2="25.5" stroke="#fde047" strokeWidth="0.6" />
              </g>

              {/* ================================================================= */}
              {/* OVERHEAD CARRIAGE TROLLEY & WHEELSET ASSEMBLY (Attached to Wire)  */}
              {/* ================================================================= */}
              <g id="mountain-carriage-grip-trolley">
                {/* Carriage Roller Wheelset (4 Sheave Wheels riding on the top cable) */}
                {[76, 92, 108, 124].map((wx, idx) => (
                  <g key={`mt-roller-sheave-${wx}`}>
                    {/* Roller Rim Flange */}
                    <circle cx={wx} cy="21" r="5.5" fill="#1e293b" stroke="#0f172a" strokeWidth="0.8" />
                    {/* Rotating Brass Wheel Body */}
                    <motion.circle
                      cx={wx}
                      cy="21"
                      r="4.5"
                      fill="url(#mtSheaveBrassGrad)"
                      stroke="#854d0e"
                      strokeWidth="0.5"
                      animate={isActive ? { rotate: 360 * 10 } : { rotate: 0 }}
                      transition={isActive ? { duration: 7.4, ease: "linear" } : { duration: 0.3 }}
                      style={{ originX: `${wx}px`, originY: "21px" }}
                    />
                    {/* Roller Hub & Center Axle Bolt */}
                    <circle cx={wx} cy="21" r="1.8" fill="#0f172a" />
                    <circle cx={wx} cy="21" r="0.8" fill="#ffffff" />
                  </g>
                ))}

                {/* Horizontal Carriage Bridge Frame connecting all sheaves */}
                <rect x="70" y="22" width="60" height="6" rx="2" fill="url(#mtCarriageArmGrad)" stroke="#1e293b" strokeWidth="0.8" />

                {/* Haul Rope Grip Clamps (Connecting to lower haul rope at y: 26) */}
                <rect x="82" y="25" width="8" height="5" rx="1" fill="#ca8a04" stroke="#78350f" strokeWidth="0.6" />
                <rect x="110" y="25" width="8" height="5" rx="1" fill="#ca8a04" stroke="#78350f" strokeWidth="0.6" />

                {/* Central Articulated Pivot Joint with Vibration Damper */}
                <circle cx="100" cy="28" r="4.5" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />
                <circle cx="100" cy="28" r="2.2" fill="url(#mtSheaveBrassGrad)" />

                {/* =============================================================== */}
                {/* REINFORCED SUSPENSION HANGER ARM (Extending from Cable to Cabin) */}
                {/* =============================================================== */}
                {/* Gracefully curved aerodynamic suspension bow arm */}
                <path
                  d="M 100 28 
                     C 100 36, 78 42, 76 54 
                     L 76 64 
                     L 84 64 
                     L 84 54 
                     C 86 44, 106 38, 106 28 Z"
                  fill="url(#mtCarriageArmGrad)"
                  stroke="#1e293b"
                  strokeWidth="0.8"
                />

                {/* Hanger Arm Structural Stiffener Ribs & Fasteners */}
                <line x1="97" y1="33" x2="103" y2="33" stroke="#cbd5e1" strokeWidth="1" />
                <line x1="86" y1="42" x2="94" y2="42" stroke="#cbd5e1" strokeWidth="1" />
                <line x1="76" y1="52" x2="84" y2="52" stroke="#cbd5e1" strokeWidth="1" />

                {/* Roof Attachment Flange & Swivel Bracket */}
                <rect x="72" y="61" width="32" height="5" rx="1.5" fill="#1e293b" stroke="#475569" strokeWidth="0.8" />
                <circle cx="80" cy="63.5" r="1.5" fill="#cbd5e1" />
                <circle cx="96" cy="63.5" r="1.5" fill="#cbd5e1" />
              </g>

              {/* ================================================================= */}
              {/* MOUNTAIN ROPE VEHICLE CABIN BODY ('🚠' GONDOLA CABIN)              */}
              {/* ================================================================= */}
              <g id="mountain-tramway-cabin-body">
                {/* 1. Curved Aerodynamic Roof Fairing with Silver/Cream Cowling */}
                <path
                  d="M 58 66 
                     C 64 62, 136 62, 142 66 
                     L 140 70 
                     L 60 70 Z"
                  fill="url(#mtTramwaySilverGrad)"
                  stroke="#334155"
                  strokeWidth="0.8"
                />

                {/* Roof Corner Navigation Marker Lights in Natural Color */}
                <circle cx="62" cy="65" r="2.2" fill={isActive ? "#ef4444" : "#991b1b"} stroke="#450a0a" strokeWidth="0.5" />
                <circle cx="138" cy="65" r="2.2" fill={isActive ? "#fbbf24" : "#d97706"} stroke="#78350f" strokeWidth="0.5" />
                {isActive && (
                  <>
                    <circle cx="62" cy="65" r="4.5" fill="#ef4444" opacity="0.75" filter="blur(1px)" />
                    <circle cx="138" cy="65" r="4.5" fill="#fef08a" opacity="0.75" filter="blur(1px)" />
                  </>
                )}

                {/* 2. Main Gondola Cabin Outer Shell (Mountain Teal/Blue Gloss Livery) */}
                <rect
                  x="52"
                  y="69"
                  width="96"
                  height="45"
                  rx="10"
                  fill="url(#mtCablewayBlueGrad)"
                  stroke="#075985"
                  strokeWidth="1.2"
                />

                {/* Classic European / Alpine Double White/Cream Speed Pinstripe */}
                <path
                  d="M 52 98 L 148 98"
                  stroke="#ffffff"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M 54 102 L 146 102"
                  stroke="#fef08a"
                  strokeWidth="0.8"
                />

                {/* Mountain Cableway Official Nameplate & ID Badge */}
                <rect x="85" y="103" width="30" height="7" rx="1.5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.6" />
                <text
                  x="100"
                  y="108"
                  fontSize="4.2"
                  fontWeight="900"
                  fontFamily="sans-serif"
                  fill="#fef08a"
                  textAnchor="middle"
                  letterSpacing="0.8"
                >
                  ALPINE 02
                </text>

                {/* =============================================================== */}
                {/* PANORAMIC CABIN WINDOWS & NATURAL INTERIOR ILLUMINATION          */}
                {/* =============================================================== */}
                {/* Large Curved Rear Window (Left) */}
                <path
                  d="M 56 74 
                     C 56 71, 62 70, 72 70 
                     L 72 95 
                     L 56 95 Z"
                  fill={isActive ? "url(#mtNaturalWindowGlow)" : "url(#mtTintedWindowGrad)"}
                  stroke="#1e293b"
                  strokeWidth="1"
                />

                {/* Center Passenger Windows / Panoramic Sliding Doors */}
                <rect
                  x="75"
                  y="70"
                  width="23"
                  height="25"
                  rx="2"
                  fill={isActive ? "url(#mtNaturalWindowGlow)" : "url(#mtTintedWindowGrad)"}
                  stroke="#1e293b"
                  strokeWidth="1"
                />

                <rect
                  x="101"
                  y="70"
                  width="23"
                  height="25"
                  rx="2"
                  fill={isActive ? "url(#mtNaturalWindowGlow)" : "url(#mtTintedWindowGrad)"}
                  stroke="#1e293b"
                  strokeWidth="1"
                />

                {/* Large Curved Front Window (Right) */}
                <path
                  d="M 127 70 
                     C 137 70, 144 71, 144 74 
                     L 144 95 
                     L 127 95 Z"
                  fill={isActive ? "url(#mtNaturalWindowGlow)" : "url(#mtTintedWindowGrad)"}
                  stroke="#1e293b"
                  strokeWidth="1"
                />

                {/* =============================================================== */}
                {/* INTERIOR PASSENGERS & CABIN ELEMENTS (Visible through windows)   */}
                {/* =============================================================== */}
                {/* Passenger Silhouettes inside glowing cabin */}
                <g id="mountain-cabin-passengers" opacity={isActive ? "0.95" : "0.55"}>
                  {/* Passenger 1 (Sightseer near rear left) */}
                  <circle cx="64" cy="78" r="3.2" fill="#0f172a" />
                  <path d="M 59 92 C 59 84, 69 84, 69 92 Z" fill="#1e293b" />

                  {/* Passenger 2 (Family in center window 1) */}
                  <circle cx="84" cy="78" r="3.2" fill="#0f172a" />
                  <path d="M 79 92 C 79 84, 89 84, 89 92 Z" fill="#334155" />

                  {/* Passenger 3 (Child / waving passenger) */}
                  <circle cx="91" cy="81" r="2.5" fill="#0f172a" />
                  <path d="M 87 92 C 87 86, 95 86, 95 92 Z" fill="#475569" />

                  {/* Passenger 4 (Sightseer in center window 2) */}
                  <circle cx="112" cy="78" r="3.2" fill="#0f172a" />
                  <path d="M 107 92 C 107 84, 117 84, 117 92 Z" fill="#1e293b" />

                  {/* Passenger 5 (Driver / Sightseer looking out front right) */}
                  <circle cx="135" cy="78" r="3.2" fill="#0f172a" />
                  <path d="M 130 92 C 130 84, 140 84, 140 92 Z" fill="#334155" />

                  {/* Interior Handrail & Grab Straps */}
                  <line x1="60" y1="73" x2="140" y2="73" stroke="#e2e8f0" strokeWidth="0.9" />
                  <line x1="78" y1="73" x2="78" y2="78" stroke="#cbd5e1" strokeWidth="0.8" />
                  <line x1="96" y1="73" x2="96" y2="78" stroke="#cbd5e1" strokeWidth="0.8" />
                  <line x1="122" y1="73" x2="122" y2="78" stroke="#cbd5e1" strokeWidth="0.8" />
                </g>

                {/* Natural Light Glass Sheen & Reflection Streaks */}
                <line x1="58" y1="72" x2="70" y2="93" stroke="rgba(255,255,255,0.6)" strokeWidth="1.2" strokeLinecap="round" />
                <line x1="77" y1="72" x2="90" y2="93" stroke="rgba(255,255,255,0.6)" strokeWidth="1.2" strokeLinecap="round" />
                <line x1="103" y1="72" x2="116" y2="93" stroke="rgba(255,255,255,0.6)" strokeWidth="1.2" strokeLinecap="round" />
                <line x1="129" y1="72" x2="141" y2="93" stroke="rgba(255,255,255,0.6)" strokeWidth="1.2" strokeLinecap="round" />

                {/* =============================================================== */}
                {/* NATURAL COLOR HEADLIGHTS & TAIL LIGHTS                          */}
                {/* =============================================================== */}
                {/* Rear Tail Lamps (Left Tail of Gondola) */}
                <rect x="50" y="97" width="4" height="9" rx="1.5" fill="#1e293b" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="52" cy="99.5" r="1.8" fill={isActive ? "#ef4444" : "#991b1b"} />
                <circle cx="52" cy="103.5" r="1.8" fill={isActive ? "#ef4444" : "#991b1b"} />
                {isActive && (
                  <circle cx="52" cy="101.5" r="4.5" fill="#ef4444" opacity="0.6" filter="blur(1.5px)" />
                )}

                {/* Front Dual Headlights (Right Nose of Gondola) */}
                <rect x="145" y="97" width="5" height="9" rx="1.5" fill="#1e293b" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="147.5" cy="99.5" r="2" fill={isActive ? "#ffffff" : "#fef08a"} />
                <circle cx="147.5" cy="103.5" r="2" fill={isActive ? "#ffffff" : "#fef08a"} />

                {/* 3. Gondola Heavy-Duty Reinforced Floor Base & Rubber Bumper Skirt */}
                <rect
                  x="50"
                  y="112"
                  width="100"
                  height="4.5"
                  rx="1.5"
                  fill="#0f172a"
                  stroke="#334155"
                  strokeWidth="0.8"
                />

                {/* Floor Safety Reflectors */}
                {[58, 80, 100, 120, 142].map((bx) => (
                  <rect key={`mt-bumper-reflector-${bx}`} x={bx} y="113.2" width="5" height="2" rx="0.5" fill="#facc15" />
                ))}
              </g>
            </svg>
          </motion.div>
        </ActiveMotionPortal>
      </motion.div>
    </>
  );
};
