import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";

interface SuspensionRailwaySideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const SuspensionRailwaySideAnimatedEmoji: React.FC<SuspensionRailwaySideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [railY, setRailY] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Measure vertical position for the overhead suspension monorail railing relative to viewport
  const updateGeometry = () => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      // Rail girder line runs directly through the top bogie running gear of the suspension train
      setRailY(rect.top + rect.height * 0.15);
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

  // Audio: Suspension Monorail Inverter Electric Motor (VVVF), Running Gear Wheel Whirr, Departure Gong
  // NO breaking system as requested.
  const playSuspensionRailwayAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. SUSPENSION MONORAIL DEPARTURE CHIME (Modern 4-note ascending transit melody)
      const playChimeTone = (freq: number, startTime: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(0.07, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + duration + 0.05);
      };

      playChimeTone(440.0, now + 0.1, 0.9); // A4
      playChimeTone(554.37, now + 0.35, 1.0); // C#5
      playChimeTone(659.25, now + 0.6, 1.2); // E5
      playChimeTone(880.0, now + 0.85, 1.6); // A5

      // 2. VVVF INVERTER ELECTRIC TRACTION MOTOR (Smooth variable frequency hum)
      const motorOsc1 = ctx.createOscillator();
      const motorOsc2 = ctx.createOscillator();
      const motorGain = ctx.createGain();

      motorOsc1.type = "sine";
      motorOsc2.type = "triangle";

      // Motor ascends smoothly through switching frequencies, runs steadily across the rail, and glides back
      motorOsc1.frequency.setValueAtTime(120, now);
      motorOsc1.frequency.linearRampToValueAtTime(240, now + 1.2);
      motorOsc1.frequency.linearRampToValueAtTime(360, now + 2.4);
      motorOsc1.frequency.setValueAtTime(360, now + 5.5);
      motorOsc1.frequency.linearRampToValueAtTime(140, now + 7.2);

      motorOsc2.frequency.setValueAtTime(240, now);
      motorOsc2.frequency.linearRampToValueAtTime(480, now + 1.2);
      motorOsc2.frequency.linearRampToValueAtTime(720, now + 2.4);
      motorOsc2.frequency.setValueAtTime(720, now + 5.5);
      motorOsc2.frequency.linearRampToValueAtTime(280, now + 7.2);

      motorGain.gain.setValueAtTime(0.001, now);
      motorGain.gain.linearRampToValueAtTime(0.042, now + 0.5);
      motorGain.gain.setValueAtTime(0.042, now + 6.6);
      motorGain.gain.linearRampToValueAtTime(0.0001, now + 7.4);

      const motorFilter = ctx.createBiquadFilter();
      motorFilter.type = "lowpass";
      motorFilter.frequency.setValueAtTime(600, now);
      motorFilter.frequency.linearRampToValueAtTime(1100, now + 2.5);
      motorFilter.frequency.linearRampToValueAtTime(600, now + 7.0);

      motorOsc1.connect(motorFilter);
      motorOsc2.connect(motorFilter);
      motorFilter.connect(motorGain);
      motorGain.connect(ctx.destination);

      motorOsc1.start(now);
      motorOsc2.start(now);
      motorOsc1.stop(now + 7.5);
      motorOsc2.stop(now + 7.5);

      // 3. OVERHEAD STEEL RAIL RUNNING GEAR GLIDE & TRACK FLANGE SOUND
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
      noiseFilter.frequency.setValueAtTime(950, now);
      noiseFilter.frequency.linearRampToValueAtTime(1500, now + 2.0);
      noiseFilter.frequency.linearRampToValueAtTime(1000, now + 7.0);
      noiseFilter.Q.setValueAtTime(3.2, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.001, now);
      noiseGain.gain.linearRampToValueAtTime(0.028, now + 0.6);
      noiseGain.gain.setValueAtTime(0.028, now + 6.8);
      noiseGain.gain.linearRampToValueAtTime(0.0001, now + 7.5);

      noiseSource.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      noiseSource.start(now);
      noiseSource.stop(now + 7.5);

      // 4. SUSPENSION BOGIE RAIL JOINT CLICKS (Periodic clicks as wheels cross steel rail segments)
      const playRailJointClick = (time: number) => {
        const clickOsc = ctx.createOscillator();
        const clickGain = ctx.createGain();
        clickOsc.type = "triangle";
        clickOsc.frequency.setValueAtTime(1600, time);
        clickOsc.frequency.exponentialRampToValueAtTime(350, time + 0.04);

        clickGain.gain.setValueAtTime(0.018, time);
        clickGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.04);

        clickOsc.connect(clickGain);
        clickGain.connect(ctx.destination);
        clickOsc.start(time);
        clickOsc.stop(time + 0.045);
      };

      for (let t = 0.9; t < 7.0; t += 0.32) {
        playRailJointClick(now + t);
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
    playSuspensionRailwayAudio();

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
      {/* OVERHEAD SUSPENSION MONORAIL RAILING (END-TO-END SCREEN SPAN)             */}
      {/* ========================================================================= */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isActive && railY !== null && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="fixed left-0 right-0 w-screen pointer-events-none z-40 overflow-hidden"
                style={{
                  top: `${railY - 14}px`,
                  height: "36px",
                }}
              >
            <motion.div
              initial={{ scaleX: 0, originX: 0 }}
              animate={{ scaleX: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="relative w-full h-full"
            >
              {/* Overhead Monorail Truss Support Portal Pillars across the entire screen */}
              <div className="absolute top-0 left-0 right-0 w-full h-[34px] flex justify-between items-center pointer-events-none px-2 sm:px-6">
                {[0.06, 0.28, 0.50, 0.72, 0.94].map((pos, idx) => (
                  <div
                    key={`portal-pylon-${idx}`}
                    className="flex flex-col items-center opacity-90"
                    style={{ position: "absolute", left: `${pos * 100}%`, transform: "translateX(-50%)" }}
                  >
                    {/* Upper Truss Beam Bracket */}
                    <div className="w-10 h-2 bg-slate-700 rounded-xs border-t border-slate-400 shadow-md flex justify-between px-1">
                      <div className="w-1 h-1 bg-amber-400 rounded-full" />
                      <div className="w-1 h-1 bg-amber-400 rounded-full" />
                    </div>
                    {/* Inverted Y-Gantry Hanger Arm */}
                    <div className="w-1.5 h-3.5 bg-gradient-to-b from-slate-600 to-slate-800 border-x border-slate-500" />
                    {/* Steel Cushion Bearing Clamp */}
                    <div className="w-5 h-1.5 bg-slate-900 rounded-xs" />
                  </div>
                ))}
              </div>

              {/* Heavy Overhead Steel Box Girder Railing Beam (Main Solid Rail Track) */}
              <div className="absolute top-[8px] left-0 right-0 w-full h-[7px] bg-gradient-to-b from-slate-300 via-slate-500 to-slate-800 border-y border-slate-400 shadow-[0_3px_10px_rgba(0,0,0,0.65)]" />

              {/* Steel Rail Polished Crown Running Edge (Smooth contact surface) */}
              <div className="absolute top-[9px] left-0 right-0 w-full h-[1.5px] bg-gradient-to-r from-slate-100 via-sky-100 to-slate-100 opacity-95" />

              {/* Lower Guide Rail Flange (Inner wheel guide & anti-derailment lip) */}
              <div className="absolute top-[14.5px] left-0 right-0 w-full h-[2.5px] bg-gradient-to-b from-slate-600 via-slate-800 to-slate-950 border-t border-slate-500 shadow-xs" />

              {/* Electrical Power Conductor / Third Rail Contact Strip (Amber/Copper Bar) */}
              <div className="absolute top-[17px] left-0 right-0 w-full h-[1.5px] bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-500 opacity-90 shadow-[0_0_6px_rgba(251,191,36,0.5)]" />

              {/* Modular Steel Railing Joint Rivets across the track */}
              <div className="absolute top-[10px] left-0 right-0 w-full h-[3px] flex justify-between px-3">
                {Array.from({ length: 45 }).map((_, i) => (
                  <div key={`rail-bolt-${i}`} className="w-0.5 h-full bg-slate-900/60" />
                ))}
              </div>

              {/* Subdued Railing Structural Glow */}
              <motion.div
                animate={{ opacity: [0.25, 0.6, 0.25] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-[7px] left-0 right-0 w-full h-[9px] bg-sky-400/20 blur-[2px]"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body
        )}

      {/* ========================================================================= */}
      {/* ROPE/RAIL VEHICLE ('🚟' SUSPENSION RAILWAY MONORAIL - FACING RIGHT)        */}
      {/* Attached to overhead railing, natural lights, engine on, left-to-right    */}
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
        title="🚟 Suspension Railway / Hanging Monorail: Attached to overhead railing, natural headlights & cabin illumination, smooth electric traction engine, continuous left-to-right journey"
      >
        <ActiveMotionPortal active={isActive} className="relative w-56 h-36 sm:w-64 sm:h-40 flex items-center justify-center overflow-visible">
          <motion.div
            key={`suspension-rail-vehicle-run-${tapTrigger}`}
            animate={
              isActive
                ? {
                    // Smooth, slow left-to-right journey:
                    // Origin -> Glides right -> Exits right screen (125vw) -> Enters left screen (-125vw) -> Settles back to origin (0vw)
                    x: ["0vw", "-0.5vw", "28vw", "125vw", "-125vw", "-28vw", "0vw"],
                    // Natural subtle suspension dampening & rail-expansion joints
                    y: [0, -1, 1.5, 0, 0, 1.5, 0],
                    // Characteristic gentle pendular body banking of suspension monorails
                    rotate: [0, -1.8, 2.4, 1.2, 1.2, -2.2, 0],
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
              {/* Ground Shadow underneath the suspended coach */}
              <ellipse cx="100" cy="123" rx="65" ry="4.5" fill="rgba(0,0,0,0.3)" />

              <defs>
                {/* 1. Suspension Monorail Aerodynamic Body (Emerald Teal / Alpine Green Livery) */}
                <linearGradient id="suspMonorailGreenGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#34d399" />
                  <stop offset="25%" stopColor="#059669" />
                  <stop offset="65%" stopColor="#047857" />
                  <stop offset="100%" stopColor="#064e3b" />
                </linearGradient>

                {/* 2. Sleek Roof Cowling & Stainless Steel Roof Trim */}
                <linearGradient id="suspRoofSilverGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="35%" stopColor="#f1f5f9" />
                  <stop offset="75%" stopColor="#cbd5e1" />
                  <stop offset="100%" stopColor="#94a3b8" />
                </linearGradient>

                {/* 3. Overhead Running Gear Bogie & Hanger Arm Steel Gradient */}
                <linearGradient id="suspBogieSteelGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#334155" />
                  <stop offset="50%" stopColor="#64748b" />
                  <stop offset="100%" stopColor="#1e293b" />
                </linearGradient>

                {/* 4. Heavy Steel Wheelset Flange & Bearing Gradient */}
                <linearGradient id="suspWheelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#e2e8f0" />
                  <stop offset="45%" stopColor="#94a3b8" />
                  <stop offset="80%" stopColor="#64748b" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>

                {/* 5. Natural Warm Interior Passenger Cabin Illumination */}
                <linearGradient id="suspNaturalWindowGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="rgba(254, 240, 138, 0.95)" />
                  <stop offset="50%" stopColor="rgba(253, 224, 71, 0.78)" />
                  <stop offset="100%" stopColor="rgba(202, 138, 4, 0.58)" />
                </linearGradient>

                {/* 6. Daytime Tinted Panoramic Window (Inactive State) */}
                <linearGradient id="suspTintedWindowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#6ee7b7" />
                  <stop offset="35%" stopColor="#10b981" />
                  <stop offset="80%" stopColor="#047857" />
                  <stop offset="100%" stopColor="#064e3b" />
                </linearGradient>

                {/* 7. Natural Headlight Projector Conical Beam (Facing Right) */}
                <linearGradient id="suspNaturalHeadlightBeam" x1="0%" y1="0%" x2="100%" y2="70%">
                  <stop offset="0%" stopColor="rgba(255, 255, 255, 0.95)" />
                  <stop offset="25%" stopColor="rgba(254, 243, 199, 0.78)" />
                  <stop offset="65%" stopColor="rgba(253, 230, 138, 0.22)" />
                  <stop offset="100%" stopColor="rgba(251, 191, 36, 0)" />
                </linearGradient>

                {/* 8. Downward Spot Ground Illumination Beam */}
                <radialGradient id="suspDownwardGroundLight" cx="50%" cy="0%" r="90%">
                  <stop offset="0%" stopColor="rgba(255, 255, 240, 0.85)" />
                  <stop offset="40%" stopColor="rgba(254, 240, 138, 0.35)" />
                  <stop offset="100%" stopColor="rgba(254, 240, 138, 0)" />
                </radialGradient>
              </defs>

              {/* ================================================================= */}
              {/* NATURAL HEADLIGHTS & GROUND ILLUMINATION BEAM (FACING RIGHT)      */}
              {/* ================================================================= */}
              {isActive && (
                <g id="suspension-railway-natural-lights-projection">
                  {/* Forward-Facing Natural Headlight Projector Cones (Facing Right) */}
                  <polygon
                    points="152,98 265,60 265,135 152,104"
                    fill="url(#suspNaturalHeadlightBeam)"
                    opacity="0.88"
                  />
                  {/* High-Intensity Natural Light Flares */}
                  <circle cx="152" cy="101" r="7.5" fill="#ffffff" opacity="0.95" filter="blur(1.5px)" />
                  <circle cx="152" cy="101" r="17" fill="#fef08a" opacity="0.45" filter="blur(3.5px)" />

                  {/* Downward Undercarriage Ground Lighting */}
                  <polygon
                    points="65,114 15,132 155,132 135,114"
                    fill="url(#suspDownwardGroundLight)"
                    opacity="0.65"
                  />
                </g>
              )}

              {/* ================================================================= */}
              {/* LOCAL OVERHEAD RAILING TRACK (Embedded within the component)      */}
              {/* ================================================================= */}
              <g id="suspension-local-railing-track">
                {/* Main Box Girder Rail Beam */}
                <rect x="0" y="15" width="200" height="7" fill="#334155" stroke="#1e293b" strokeWidth="0.8" />
                <line x1="0" y1="16" x2="200" y2="16" stroke="#f1f5f9" strokeWidth="1.2" />
                {/* Lower Running Rail Flange */}
                <rect x="0" y="21" width="200" height="2.5" fill="#0f172a" />
                {/* Power Third Rail / Conductor Bar */}
                <line x1="0" y1="24.5" x2="200" y2="24.5" stroke="#f59e0b" strokeWidth="1.2" />
              </g>

              {/* ================================================================= */}
              {/* OVERHEAD RUNNING GEAR BOGIES & HANGER ARMS (Attached to Railing)  */}
              {/* ================================================================= */}
              <g id="suspension-bogies-and-hangers">
                {/* DUAL SUSPENSION BOGIES: FRONT BOGIE (RIGHT) & REAR BOGIE (LEFT) */}
                {[
                  { x: 74, key: "rear-bogie" },
                  { x: 126, key: "front-bogie" },
                ].map((bogie) => (
                  <g key={bogie.key}>
                    {/* Steel Wheelset Riding on the Rail Flange (y: 19.5) */}
                    <g id={`wheels-${bogie.key}`}>
                      {/* Left Wheel */}
                      <circle cx={bogie.x - 8} cy="19.5" r="4.5" fill="url(#suspWheelGrad)" stroke="#1e293b" strokeWidth="0.8" />
                      <circle cx={bogie.x - 8} cy="19.5" r="1.5" fill="#0f172a" />
                      {/* Right Wheel */}
                      <circle cx={bogie.x + 8} cy="19.5" r="4.5" fill="url(#suspWheelGrad)" stroke="#1e293b" strokeWidth="0.8" />
                      <circle cx={bogie.x + 8} cy="19.5" r="1.5" fill="#0f172a" />
                    </g>

                    {/* Bogie Frame Housing & Electric Drive Gearbox */}
                    <rect
                      x={bogie.x - 14}
                      y="17"
                      width="28"
                      height="8"
                      rx="2"
                      fill="url(#suspBogieSteelGrad)"
                      stroke="#0f172a"
                      strokeWidth="0.8"
                    />

                    {/* Third Rail Current Collector Shoe (Attached to Power Bar) */}
                    <rect x={bogie.x - 3} y="24" width="6" height="2.5" rx="0.5" fill="#fbbf24" stroke="#78350f" strokeWidth="0.5" />

                    {/* Articulated Suspension Pivot & Air Spring Damper */}
                    <circle cx={bogie.x} cy="26" r="3.5" fill="#1e293b" stroke="#cbd5e1" strokeWidth="0.8" />
                    <circle cx={bogie.x} cy="26" r="1.5" fill="#facc15" />

                    {/* Heavy Steel Suspension Hanger Arm (Connecting Bogie to Coach Roof) */}
                    <path
                      d={`M ${bogie.x - 3} 27 
                          L ${bogie.x - 4} 63 
                          L ${bogie.x + 4} 63 
                          L ${bogie.x + 3} 27 Z`}
                      fill="url(#suspBogieSteelGrad)"
                      stroke="#0f172a"
                      strokeWidth="0.8"
                    />

                    {/* Hanger Arm Fasteners & Reinforcement Ribs */}
                    <line x1={bogie.x - 3} y1="36" x2={bogie.x + 3} y2="36" stroke="#cbd5e1" strokeWidth="1" />
                    <line x1={bogie.x - 3} y1="46" x2={bogie.x + 3} y2="46" stroke="#cbd5e1" strokeWidth="1" />
                    <line x1={bogie.x - 4} y1="56" x2={bogie.x + 4} y2="56" stroke="#cbd5e1" strokeWidth="1" />

                    {/* Roof Swivel Mounting Flange */}
                    <rect x={bogie.x - 8} y="61" width="16" height="4.5" rx="1.5" fill="#0f172a" stroke="#475569" strokeWidth="0.8" />
                    <circle cx={bogie.x - 4} cy="63" r="1" fill="#f1f5f9" />
                    <circle cx={bogie.x + 4} cy="63" r="1" fill="#f1f5f9" />
                  </g>
                ))}
              </g>

              {/* ================================================================= */}
              {/* SUSPENSION MONORAIL COACH BODY ('🚟' HANGING RAIL VEHICLE)        */}
              {/* ================================================================= */}
              <g id="suspension-monorail-coach-body">
                {/* 1. Aerodynamic Roof Fairing with Silver / Cream Metallic Cowling */}
                <path
                  d="M 46 66 
                     C 54 62, 146 62, 154 66 
                     L 152 70 
                     L 48 70 Z"
                  fill="url(#suspRoofSilverGrad)"
                  stroke="#334155"
                  strokeWidth="0.8"
                />

                {/* Roof Navigation & Clearance Marker Lights in Natural Color */}
                <circle cx="50" cy="65" r="2.2" fill={isActive ? "#ef4444" : "#991b1b"} stroke="#450a0a" strokeWidth="0.5" />
                <circle cx="150" cy="65" r="2.2" fill={isActive ? "#fbbf24" : "#d97706"} stroke="#78350f" strokeWidth="0.5" />
                {isActive && (
                  <>
                    <circle cx="50" cy="65" r="4.5" fill="#ef4444" opacity="0.75" filter="blur(1px)" />
                    <circle cx="150" cy="65" r="4.5" fill="#fef08a" opacity="0.75" filter="blur(1px)" />
                  </>
                )}

                {/* 2. Main Hanging Coach Body Outer Shell (Emerald Green Gloss Livery) */}
                <rect
                  x="42"
                  y="69"
                  width="112"
                  height="45"
                  rx="9"
                  fill="url(#suspMonorailGreenGrad)"
                  stroke="#064e3b"
                  strokeWidth="1.2"
                />

                {/* Sleek White & Gold Rapid Transit Speed Stripe */}
                <path
                  d="M 42 98 L 154 98"
                  stroke="#ffffff"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M 44 102 L 152 102"
                  stroke="#fef08a"
                  strokeWidth="0.8"
                />

                {/* Suspension Railway Emblem / Route Badge */}
                <rect x="86" y="103" width="28" height="7" rx="1.5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.6" />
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
                  EXP-01
                </text>

                {/* =============================================================== */}
                {/* PANORAMIC PASSENGER WINDOWS & NATURAL CABIN INTERIOR GLOW        */}
                {/* =============================================================== */}
                {/* Curved Rear Window (Left) */}
                <path
                  d="M 46 74 
                     C 46 71, 52 70, 62 70 
                     L 62 95 
                     L 46 95 Z"
                  fill={isActive ? "url(#suspNaturalWindowGlow)" : "url(#suspTintedWindowGrad)"}
                  stroke="#0f172a"
                  strokeWidth="1"
                />

                {/* Passenger Center Windows 1, 2, 3 */}
                <rect
                  x="65"
                  y="70"
                  width="20"
                  height="25"
                  rx="2"
                  fill={isActive ? "url(#suspNaturalWindowGlow)" : "url(#suspTintedWindowGrad)"}
                  stroke="#0f172a"
                  strokeWidth="1"
                />

                <rect
                  x="88"
                  y="70"
                  width="24"
                  height="25"
                  rx="2"
                  fill={isActive ? "url(#suspNaturalWindowGlow)" : "url(#suspTintedWindowGrad)"}
                  stroke="#0f172a"
                  strokeWidth="1"
                />

                <rect
                  x="115"
                  y="70"
                  width="20"
                  height="25"
                  rx="2"
                  fill={isActive ? "url(#suspNaturalWindowGlow)" : "url(#suspTintedWindowGrad)"}
                  stroke="#0f172a"
                  strokeWidth="1"
                />

                {/* Curved Driver Cab Window (Right) */}
                <path
                  d="M 138 70 
                     C 146 70, 150 71, 150 74 
                     L 150 95 
                     L 138 95 Z"
                  fill={isActive ? "url(#suspNaturalWindowGlow)" : "url(#suspTintedWindowGrad)"}
                  stroke="#0f172a"
                  strokeWidth="1"
                />

                {/* =============================================================== */}
                {/* PASSENGERS & INTERIOR ELEMENTS (Visible inside glowing cabin)    */}
                {/* =============================================================== */}
                <g id="suspension-passengers" opacity={isActive ? "0.95" : "0.55"}>
                  {/* Commuter 1 (Window 1) */}
                  <circle cx="54" cy="78" r="3.2" fill="#0f172a" />
                  <path d="M 49 92 C 49 84, 59 84, 59 92 Z" fill="#1e293b" />

                  {/* Commuter 2 (Window 2) */}
                  <circle cx="75" cy="78" r="3.2" fill="#0f172a" />
                  <path d="M 70 92 C 70 84, 80 84, 80 92 Z" fill="#334155" />

                  {/* Commuter 3 & 4 (Center Window) */}
                  <circle cx="95" cy="78" r="3.2" fill="#0f172a" />
                  <path d="M 90 92 C 90 84, 100 84, 100 92 Z" fill="#1e293b" />
                  <circle cx="105" cy="80" r="2.8" fill="#0f172a" />
                  <path d="M 101 92 C 101 85, 109 85, 109 92 Z" fill="#475569" />

                  {/* Commuter 5 (Window 4) */}
                  <circle cx="125" cy="78" r="3.2" fill="#0f172a" />
                  <path d="M 120 92 C 120 84, 130 84, 130 92 Z" fill="#334155" />

                  {/* Train Driver (Front Right Cab) */}
                  <circle cx="144" cy="78" r="3.2" fill="#0f172a" />
                  <path d="M 139 92 C 139 84, 149 84, 149 92 Z" fill="#0f172a" />

                  {/* Overhead Handrails */}
                  <line x1="50" y1="73" x2="146" y2="73" stroke="#e2e8f0" strokeWidth="0.9" />
                  <line x1="72" y1="73" x2="72" y2="78" stroke="#cbd5e1" strokeWidth="0.8" />
                  <line x1="100" y1="73" x2="100" y2="78" stroke="#cbd5e1" strokeWidth="0.8" />
                  <line x1="128" y1="73" x2="128" y2="78" stroke="#cbd5e1" strokeWidth="0.8" />
                </g>

                {/* Natural Light Window Glare Streaks */}
                <line x1="48" y1="72" x2="60" y2="93" stroke="rgba(255,255,255,0.65)" strokeWidth="1.2" strokeLinecap="round" />
                <line x1="67" y1="72" x2="80" y2="93" stroke="rgba(255,255,255,0.65)" strokeWidth="1.2" strokeLinecap="round" />
                <line x1="91" y1="72" x2="104" y2="93" stroke="rgba(255,255,255,0.65)" strokeWidth="1.2" strokeLinecap="round" />
                <line x1="117" y1="72" x2="130" y2="93" stroke="rgba(255,255,255,0.65)" strokeWidth="1.2" strokeLinecap="round" />
                <line x1="140" y1="72" x2="148" y2="93" stroke="rgba(255,255,255,0.65)" strokeWidth="1.2" strokeLinecap="round" />

                {/* =============================================================== */}
                {/* NATURAL COLOR HEADLIGHTS & TAIL LIGHTS                          */}
                {/* =============================================================== */}
                {/* Rear Tail Lamps (Left Tail) */}
                <rect x="40" y="97" width="4" height="9" rx="1.5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="42" cy="99.5" r="1.8" fill={isActive ? "#ef4444" : "#991b1b"} />
                <circle cx="42" cy="103.5" r="1.8" fill={isActive ? "#ef4444" : "#991b1b"} />
                {isActive && (
                  <circle cx="42" cy="101.5" r="4.5" fill="#ef4444" opacity="0.6" filter="blur(1.5px)" />
                )}

                {/* Front Dual Natural Headlights (Right Nose) */}
                <rect x="149" y="97" width="5" height="9" rx="1.5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="151.5" cy="99.5" r="2" fill={isActive ? "#ffffff" : "#fef08a"} />
                <circle cx="151.5" cy="103.5" r="2" fill={isActive ? "#ffffff" : "#fef08a"} />

                {/* 3. Coach Heavy Underbody Chassis & Skirt */}
                <rect
                  x="40"
                  y="112"
                  width="116"
                  height="4.5"
                  rx="1.5"
                  fill="#0f172a"
                  stroke="#334155"
                  strokeWidth="0.8"
                />

                {/* Undercarriage Safety Reflectors */}
                {[48, 72, 98, 122, 146].map((bx) => (
                  <rect key={`susp-reflector-${bx}`} x={bx} y="113.2" width="5" height="2" rx="0.5" fill="#facc15" />
                ))}
              </g>
            </svg>
          </motion.div>
        </ActiveMotionPortal>
      </motion.div>
    </>
  );
};
