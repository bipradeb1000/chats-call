import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";

interface TrolleybusSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const TrolleybusSideAnimatedEmoji: React.FC<TrolleybusSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [showBrakeDust, setShowBrakeDust] = useState(false);
  const [wireY, setWireY] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dustTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Measure vertical wire position relative to viewport
  const updateWirePosition = () => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      // Contact shoes touch top of the trolley poles near top of SVG
      setWireY(rect.top + rect.height * 0.12);
    }
  };

  useEffect(() => {
    updateWirePosition();
    window.addEventListener("resize", updateWirePosition);
    window.addEventListener("scroll", updateWirePosition, true);
    return () => {
      window.removeEventListener("resize", updateWirePosition);
      window.removeEventListener("scroll", updateWirePosition, true);
    };
  }, []);

  const playTrolleybusAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. ELECTRIC TRACTION MOTOR & AIR COMPRESSOR STARTUP HUM
      const motorOsc = ctx.createOscillator();
      const motorGain = ctx.createGain();
      motorOsc.type = "sawtooth";
      motorOsc.frequency.setValueAtTime(60, now);
      motorOsc.frequency.linearRampToValueAtTime(160, now + 0.6);
      motorOsc.frequency.linearRampToValueAtTime(110, now + 1.4);
      motorOsc.frequency.linearRampToValueAtTime(130, now + 3.8);
      motorOsc.frequency.linearRampToValueAtTime(70, now + 5.0);

      motorGain.gain.setValueAtTime(0.001, now);
      motorGain.gain.linearRampToValueAtTime(0.045, now + 0.15);
      motorGain.gain.setValueAtTime(0.045, now + 4.5);
      motorGain.gain.linearRampToValueAtTime(0.0001, now + 5.3);

      const motorFilter = ctx.createBiquadFilter();
      motorFilter.type = "lowpass";
      motorFilter.frequency.setValueAtTime(320, now);

      motorOsc.connect(motorFilter);
      motorFilter.connect(motorGain);
      motorGain.connect(ctx.destination);

      motorOsc.start(now);
      motorOsc.stop(now + 5.4);

      // Electric Inverter High-Pitch Whine
      const inverterOsc = ctx.createOscillator();
      const inverterGain = ctx.createGain();
      inverterOsc.type = "sine";
      inverterOsc.frequency.setValueAtTime(1200, now);
      inverterOsc.frequency.linearRampToValueAtTime(2200, now + 0.8);
      inverterOsc.frequency.linearRampToValueAtTime(1600, now + 3.5);
      inverterOsc.frequency.linearRampToValueAtTime(900, now + 5.0);

      inverterGain.gain.setValueAtTime(0.0005, now);
      inverterGain.gain.linearRampToValueAtTime(0.015, now + 0.2);
      inverterGain.gain.setValueAtTime(0.015, now + 4.4);
      inverterGain.gain.linearRampToValueAtTime(0.0001, now + 5.2);

      inverterOsc.connect(inverterGain);
      inverterGain.connect(ctx.destination);

      inverterOsc.start(now);
      inverterOsc.stop(now + 5.3);

      // 2. DUAL TRANSIT AIR / ELECTRIC HORN ("HONK HONK!")
      const playTrolleybusHorn = (hornStart: number) => {
        const h1 = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const hGain = ctx.createGain();

        h1.type = "triangle";
        h2.type = "sawtooth";
        h1.frequency.setValueAtTime(370, hornStart);
        h2.frequency.setValueAtTime(466, hornStart);

        hGain.gain.setValueAtTime(0.001, hornStart);
        hGain.gain.linearRampToValueAtTime(0.045, hornStart + 0.03);
        hGain.gain.setValueAtTime(0.045, hornStart + 0.22);
        hGain.gain.linearRampToValueAtTime(0.0001, hornStart + 0.28);

        h1.connect(hGain);
        h2.connect(hGain);
        hGain.connect(ctx.destination);

        h1.start(hornStart);
        h2.start(hornStart);
        h1.stop(hornStart + 0.32);
        h2.stop(hornStart + 0.32);
      };

      playTrolleybusHorn(now + 0.4);
      playTrolleybusHorn(now + 1.8);

      // 3. PNEUMATIC AIR BRAKE HISS & SKID at 4.4s
      const screechStartTime = now + 4.4;
      const screechDuration = 0.75;

      const noiseBufferSize = Math.floor(ctx.sampleRate * screechDuration);
      const noiseBuffer = ctx.createBuffer(1, noiseBufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

      const screechFilter = ctx.createBiquadFilter();
      screechFilter.type = "bandpass";
      screechFilter.frequency.setValueAtTime(2100, screechStartTime);
      screechFilter.frequency.linearRampToValueAtTime(1050, screechStartTime + screechDuration * 0.85);
      screechFilter.Q.setValueAtTime(5.5, screechStartTime);

      const screechGain = ctx.createGain();
      screechGain.gain.setValueAtTime(0.001, screechStartTime);
      screechGain.gain.linearRampToValueAtTime(0.07, screechStartTime + 0.05);
      screechGain.gain.linearRampToValueAtTime(0.0001, screechStartTime + screechDuration);

      whiteNoise.connect(screechFilter);
      screechFilter.connect(screechGain);
      screechGain.connect(ctx.destination);

      whiteNoise.start(screechStartTime);
      whiteNoise.stop(screechStartTime + screechDuration + 0.05);

      activeAudioCleanupRef.current = () => {
        try {
          motorOsc.stop();
          inverterOsc.stop();
          whiteNoise.stop();
          motorGain.disconnect();
          inverterGain.disconnect();
          screechGain.disconnect();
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
    if (dustTimeoutRef.current) clearTimeout(dustTimeoutRef.current);

    updateWirePosition();
    setIsActive(true);
    setShowBrakeDust(false);
    playTrolleybusAudio();

    dustTimeoutRef.current = setTimeout(() => {
      setShowBrakeDust(true);
    }, 4400);

    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
      setShowBrakeDust(false);
    }, 5600);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (dustTimeoutRef.current) clearTimeout(dustTimeoutRef.current);
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }
    };
  }, [tapTrigger]);

  return (
    <>
      {/* ========================================================================= */}
      {/* OVERHEAD ELECTRIC WIRE ROPE SPANNING RIGHT TO LEFT ACROSS FULL SCREEN     */}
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
            {/* Right-to-left wire drawing motion */}
            <motion.div
              initial={{ scaleX: 0, originX: 1 }}
              animate={{ scaleX: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="relative w-full h-full"
            >
              {/* Dual Electric Contact Overhead Wire Ropes */}
              <div className="absolute top-[14px] left-0 right-0 w-full h-[2.5px] bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
              <div className="absolute top-[19px] left-0 right-0 w-full h-[2.5px] bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />

              {/* High-Tension Suspension Messenger Cable above */}
              <div className="absolute top-[4px] left-0 right-0 w-full h-[1.5px] bg-slate-600/80" />

              {/* Utility Suspender Droppers & Ceramic Insulators spaced across screen */}
              <div className="absolute inset-0 flex justify-around items-start pointer-events-none px-4">
                {Array.from({ length: 14 }).map((_, i) => (
                  <div key={`dropper-${i}`} className="flex flex-col items-center opacity-85">
                    {/* Insulator Bead */}
                    <div className="w-1.5 h-2 bg-emerald-300 rounded-sm shadow-sm" />
                    {/* Vertical Dropper Wire */}
                    <div className="w-[1.2px] h-3.5 bg-slate-400" />
                    <div className="w-2.5 h-[1.5px] bg-amber-400" />
                  </div>
                ))}
              </div>

              {/* Electric Power Spark Glimmers */}
              <motion.div
                animate={{
                  opacity: [0, 0.8, 0, 0.9, 0],
                  x: ["100vw", "70vw", "40vw", "10vw", "-10vw"],
                }}
                transition={{ duration: 5.4, repeat: Infinity, ease: "linear" }}
                className="absolute top-[12px] w-4 h-4 rounded-full bg-cyan-300 blur-[2px] shadow-[0_0_12px_#38bdf8]"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body
        )}

      {/* ========================================================================= */}
      {/* TROLLEYBUS VEHICLE (SIDE VIEW FACING LEFT, WITH DUAL ROOF TROLLEY POLES)  */}
      {/* ========================================================================= */}
      <motion.div
        ref={containerRef}
        onClick={(e) => {
          e.stopPropagation();
          onTap();
        }}
        whileTap={{ scale: 0.92 }}
        whileHover={{ scale: 1.04 }}
        className={`relative inline-flex items-center justify-center cursor-pointer select-none group my-2 ${className}`}
        title="🚎 Tap to deploy electric overhead wire, power up trolleybus, drive right to left, and brake with tire dust"
      >
        <ActiveMotionPortal active={isActive} className="relative w-48 h-30 sm:w-56 sm:h-34 flex items-center justify-center overflow-visible">
          <motion.div
            key={`trolleybus-run-${tapTrigger}`}
            animate={
              isActive
                ? {
                    x: ["0vw", "1vw", "-28vw", "-120vw", "120vw", "28vw", "0vw", "-1.5vw", "0vw"],
                    y: [0, -1, 1, 0, 0, 1, -2, 1, 0],
                    rotate: [0, 0.4, -1.2, -1.2, -1.2, -1.2, 1.8, -0.8, 0],
                    opacity: [1, 1, 0, 0, 1, 1],
                  }
                : { x: "0vw", y: 0, rotate: 0, opacity: 1 }
            }
            transition={
              isActive
                ? {
                    duration: 5.5,
                    times: [0, 0.05, 0.25, 0.44, 0.46, 0.68, 0.81, 0.89, 1],
                    ease: "easeInOut",
                    opacity: { duration: 5.5, times: [0, 0.438, 0.44, 0.46, 0.462, 1], ease: "linear" },
                  }
                : { duration: 0.3 }
            }
            className="relative w-full h-full flex items-center justify-center will-change-transform"
          >
            <svg
              viewBox="0 0 190 120"
              className="w-full h-full filter drop-shadow-[0_8px_22px_rgba(0,0,0,0.45)] overflow-visible"
            >
              {/* Ground shadow */}
              <ellipse cx="95" cy="112" rx="80" ry="6" fill="rgba(0,0,0,0.42)" />

              <defs>
                {/* Modern Trolleybus Emerald/Cyan Livery Gradient */}
                <linearGradient id="trolleyBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#34d399" />
                  <stop offset="25%" stopColor="#10b981" />
                  <stop offset="65%" stopColor="#059669" />
                  <stop offset="100%" stopColor="#065f46" />
                </linearGradient>

                {/* Clean White Top Roof Stripe */}
                <linearGradient id="trolleyWhiteStripe" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="50%" stopColor="#f1f5f9" />
                  <stop offset="100%" stopColor="#cbd5e1" />
                </linearGradient>

                {/* Tinted Panoramic Transit Glass */}
                <linearGradient id="trolleyGlassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#020617" />
                  <stop offset="50%" stopColor="#0f172a" />
                  <stop offset="100%" stopColor="#38bdf8" />
                </linearGradient>

                {/* Matrix LED Destination Board */}
                <linearGradient id="trolleySignGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#0f172a" />
                  <stop offset="100%" stopColor="#020617" />
                </linearGradient>

                {/* Natural Headlight Projector Light Beam */}
                <linearGradient id="trolleyHeadlightBeam" x1="100%" y1="50%" x2="0%" y2="50%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.98)" />
                  <stop offset="20%" stopColor="rgba(254,240,138,0.85)" />
                  <stop offset="65%" stopColor="rgba(253,224,71,0.25)" />
                  <stop offset="100%" stopColor="rgba(234,179,8,0)" />
                </linearGradient>

                {/* Heavy-Duty Transit Rim Radial */}
                <radialGradient id="trolleyRimGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="35%" stopColor="#cbd5e1" />
                  <stop offset="75%" stopColor="#475569" />
                  <stop offset="100%" stopColor="#0f172a" />
                </radialGradient>

                {/* Trolley Pole Metal Chrome Gradient */}
                <linearGradient id="trolleyPoleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f8fafc" />
                  <stop offset="40%" stopColor="#cbd5e1" />
                  <stop offset="80%" stopColor="#64748b" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>
              </defs>

              {/* ================================================================= */}
              {/* DUAL ROOF TROLLEY POLES / BOOMS (HOOKED UP TO OVERHEAD WIRES)     */}
              {/* ================================================================= */}
              {/* Pole Base Mounting Spring Housing on Roof (x: 130..155) */}
              <g id="trolley-pole-assembly">
                {/* Roof Base Plate & Springs */}
                <rect x="132" y="34" width="22" height="5" rx="1.5" fill="#1e293b" stroke="#0f172a" strokeWidth="0.8" />
                <rect x="135" y="32" width="5" height="3" rx="0.5" fill="#eab308" />
                <rect x="145" y="32" width="5" height="3" rx="0.5" fill="#eab308" />

                {/* Rear Long Trolley Pole 1 (reaching up-left towards wire at y=10) */}
                <line
                  x1="148"
                  y1="34"
                  x2="88"
                  y2="10"
                  stroke="url(#trolleyPoleGrad)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                {/* Contact Collector Shoe 1 */}
                <rect x="83" y="8" width="10" height="3" rx="1" fill="#0f172a" stroke="#eab308" strokeWidth="0.8" />
                {/* Tension Springs & Retrieval Rope */}
                <line x1="148" y1="36" x2="168" y2="46" stroke="#475569" strokeWidth="0.8" strokeDasharray="1.5,1" />

                {/* Front Long Trolley Pole 2 */}
                <line
                  x1="138"
                  y1="34"
                  x2="78"
                  y2="10"
                  stroke="url(#trolleyPoleGrad)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                {/* Contact Collector Shoe 2 */}
                <rect x="73" y="8" width="10" height="3" rx="1" fill="#0f172a" stroke="#eab308" strokeWidth="0.8" />
                <line x1="138" y1="36" x2="162" y2="46" stroke="#475569" strokeWidth="0.8" strokeDasharray="1.5,1" />

                {/* Electric Contact Sparks at the Wire hook while active */}
                {isActive && (
                  <g>
                    <circle cx="88" cy="9" r="4.5" fill="#38bdf8" opacity="0.85" filter="blur(1.5px)" />
                    <circle cx="78" cy="9" r="4.5" fill="#38bdf8" opacity="0.85" filter="blur(1.5px)" />
                    <polygon points="88,9 93,6 90,11 96,10 89,13" fill="#ffffff" />
                    <polygon points="78,9 83,6 80,11 86,10 79,13" fill="#ffffff" />
                  </g>
                )}
              </g>

              {/* Roof Electric Gear Boxes (Inverters & Resistors) */}
              <rect x="65" y="32" width="58" height="7" rx="2" fill="#334155" stroke="#1e293b" strokeWidth="0.8" />
              <line x1="72" y1="34" x2="72" y2="37" stroke="#94a3b8" strokeWidth="1" />
              <line x1="80" y1="34" x2="80" y2="37" stroke="#94a3b8" strokeWidth="1" />
              <line x1="88" y1="34" x2="88" y2="37" stroke="#94a3b8" strokeWidth="1" />
              <line x1="96" y1="34" x2="96" y2="37" stroke="#94a3b8" strokeWidth="1" />
              <line x1="104" y1="34" x2="104" y2="37" stroke="#94a3b8" strokeWidth="1" />
              <line x1="112" y1="34" x2="112" y2="37" stroke="#94a3b8" strokeWidth="1" />

              {/* Air Conditioning Pod on Roof */}
              <rect x="35" y="33" width="24" height="6" rx="2" fill="#cbd5e1" stroke="#64748b" strokeWidth="0.8" />
              <line x1="39" y1="36" x2="55" y2="36" stroke="#475569" strokeWidth="1" strokeDasharray="2,1" />

              {/* ================================================================= */}
              {/* TROLLEYBUS COACH BODY                                             */}
              {/* ================================================================= */}
              {/* Main Emerald Body (Facing Left) */}
              <path
                d="M 12 90 
                   C 12 56, 18 39, 32 39 
                   L 174 39 
                   C 182 39, 186 45, 186 55 
                   L 186 102 
                   L 164 102 
                   C 164 88, 140 88, 140 102 
                   L 68 102 
                   C 68 88, 44 88, 44 102 
                   L 12 102 Z"
                fill="url(#trolleyBodyGrad)"
                stroke="#065f46"
                strokeWidth="1.2"
              />

              {/* White Upper Coach Stripe */}
              <path
                d="M 14 62 L 32 39 L 174 39 C 180 39, 184 43, 184 50 L 184 62 Z"
                fill="url(#trolleyWhiteStripe)"
                opacity="0.95"
              />

              {/* Roof Specular Highlight */}
              <line x1="32" y1="41" x2="174" y2="41" stroke="rgba(255,255,255,0.85)" strokeWidth="1.6" strokeLinecap="round" />

              {/* Lower Dark Protective Rubbing Skirt */}
              <path d="M 12 97 L 44 97 L 44 102 L 12 102 Z" fill="#0f172a" />
              <path d="M 68 97 L 140 97 L 140 102 L 68 102 Z" fill="#0f172a" />
              <path d="M 164 97 L 186 97 L 186 102 L 164 102 Z" fill="#0f172a" />

              {/* Front Destination LED Display Box */}
              <rect x="22" y="43" width="26" height="7.5" rx="1.5" fill="url(#trolleySignGrad)" stroke="#065f46" strokeWidth="0.8" />
              <text x="35" y="48.5" fontSize="3.6" fontWeight="bold" textAnchor="middle" fill="#fde047" fontFamily="monospace">🚎 01 METRO</text>

              {/* ================================================================= */}
              {/* PANORAMIC TRANSIT WINDOWS & DOORS                                 */}
              {/* ================================================================= */}
              {/* Front Windshield (Facing Left) */}
              <path
                d="M 15 72 L 20 52 L 48 52 L 48 72 Z"
                fill="url(#trolleyGlassGrad)"
                stroke="#0f172a"
                strokeWidth="1"
              />
              {/* Front Windshield Wiper */}
              <line x1="22" y1="70" x2="34" y2="56" stroke="#0f172a" strokeWidth="1.2" strokeLinecap="round" />

              {/* Passenger Windows (Gloss Panoramic) */}
              <rect x="52" y="52" width="22" height="20" rx="2" fill="url(#trolleyGlassGrad)" stroke="#0f172a" strokeWidth="1" />
              <rect x="78" y="52" width="22" height="20" rx="2" fill="url(#trolleyGlassGrad)" stroke="#0f172a" strokeWidth="1" />
              <rect x="104" y="52" width="22" height="20" rx="2" fill="url(#trolleyGlassGrad)" stroke="#0f172a" strokeWidth="1" />
              <rect x="130" y="52" width="22" height="20" rx="2" fill="url(#trolleyGlassGrad)" stroke="#0f172a" strokeWidth="1" />

              {/* Rear Window */}
              <path
                d="M 156 52 L 180 52 C 182 52, 183 55, 183 60 L 183 72 L 156 72 Z"
                fill="url(#trolleyGlassGrad)"
                stroke="#0f172a"
                strokeWidth="1"
              />

              {/* Glass Glare Dynamic Reflection Slants */}
              <path d="M 32 54 L 22 70" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M 66 54 L 56 70" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M 92 54 L 82 70" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M 118 54 L 108 70" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M 144 54 L 134 70" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" />

              {/* Interior Passengers & Driver Silhouettes */}
              <circle cx="34" cy="62" r="3.5" fill="#0f172a" opacity="0.8" />
              <circle cx="63" cy="62" r="3" fill="#0f172a" opacity="0.7" />
              <circle cx="89" cy="62" r="3" fill="#0f172a" opacity="0.7" />
              <circle cx="115" cy="62" r="3" fill="#0f172a" opacity="0.7" />
              <circle cx="141" cy="62" r="3" fill="#0f172a" opacity="0.7" />
              <circle cx="167" cy="62" r="3" fill="#0f172a" opacity="0.7" />

              {/* Passenger Transit Doors (Double Glazed Ingress/Egress) */}
              <line x1="75" y1="52" x2="75" y2="96" stroke="#047857" strokeWidth="1" />
              <line x1="127" y1="52" x2="127" y2="96" stroke="#047857" strokeWidth="1" />

              {/* Exterior Livery Wave & Character Line */}
              <path d="M 12 78 L 186 78" stroke="#fde047" strokeWidth="2.5" />
              <path d="M 12 84 L 186 84" stroke="#064e3b" strokeWidth="1" />

              {/* Side Mirror */}
              <path
                d="M 14 66 C 11 64, 11 60, 16 60 L 19 62 C 20 65, 18 68, 14 68 Z"
                fill="#047857"
                stroke="#064e3b"
                strokeWidth="0.8"
              />

              {/* ================================================================= */}
              {/* NATURAL HEADLIGHTS & TAILLIGHTS (ILLUMINATE ON SEND/TAP)          */}
              {/* ================================================================= */}
              {/* Dual Front Headlight Assembly */}
              <path
                d="M 12 80 C 12 76, 16 74, 22 74 L 22 86 L 14 86 C 12 86, 12 83, 12 80 Z"
                fill={isActive ? "#ffffff" : "#cbd5e1"}
                stroke="#047857"
                strokeWidth="0.8"
              />
              <circle cx="17" cy="80" r="3" fill={isActive ? "#fef08a" : "#94a3b8"} />
              {/* Amber Indicator */}
              <rect x="20" y="75" width="2.5" height="10" rx="0.5" fill="#f59e0b" />

              {/* Rear Taillight Assembly */}
              <path
                d="M 180 74 L 186 74 C 186 78, 186 83, 184 86 L 178 86 Z"
                fill={isActive ? "#ef4444" : "#991b1b"}
                stroke="#7f1d1d"
                strokeWidth="0.8"
              />
              {isActive && (
                <circle cx="183" cy="80" r="5" fill="#ef4444" opacity="0.6" filter="blur(2px)" />
              )}

              {/* ACTIVE NATURAL HEADLIGHT BEAM FLARE (Illuminates to the left) */}
              {isActive && (
                <g>
                  <polygon points="12,74 -80,44 -80,115 12,88" fill="url(#trolleyHeadlightBeam)" opacity="0.8" />
                  <circle cx="14" cy="80" r="7" fill="#ffffff" opacity="0.95" filter="blur(2px)" />
                  <circle cx="14" cy="80" r="15" fill="#fef08a" opacity="0.45" filter="blur(4px)" />
                </g>
              )}

              {/* ================================================================= */}
              {/* ROTATING TRANSIT WHEELS (FRONT: x=56, REAR: x=152)                */}
              {/* ================================================================= */}
              {/* FRONT WHEEL ASSEMBLY (x: 56, y: 102, r: 16) */}
              <g transform="translate(56, 102)">
                <circle cx="0" cy="0" r="18" fill="#020617" />
                <circle cx="0" cy="0" r="15" fill="#0f172a" stroke="#020617" strokeWidth="1.5" />
                <circle cx="0" cy="0" r="10" fill="#475569" />
                {/* Rotating Multi-Spoke Transit Rim */}
                <motion.g
                  animate={isActive ? { rotate: -360 * 7 } : { rotate: 0 }}
                  transition={isActive ? { duration: 5.5, ease: "linear" } : { duration: 0.3 }}
                >
                  <circle cx="0" cy="0" r="9.5" fill="url(#trolleyRimGrad)" stroke="#334155" strokeWidth="0.8" />
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                    <line
                      key={`front-spoke-${angle}`}
                      x1="0"
                      y1="0"
                      x2={8.5 * Math.cos((angle * Math.PI) / 180)}
                      y2={8.5 * Math.sin((angle * Math.PI) / 180)}
                      stroke="#f8fafc"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  ))}
                  <circle cx="0" cy="0" r="3.2" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.6" />
                  <circle cx="0" cy="0" r="1.2" fill="#10b981" />
                </motion.g>
              </g>

              {/* REAR WHEEL ASSEMBLY (x: 152, y: 102, r: 16) */}
              <g transform="translate(152, 102)">
                <circle cx="0" cy="0" r="18" fill="#020617" />
                <circle cx="0" cy="0" r="15" fill="#0f172a" stroke="#020617" strokeWidth="1.5" />
                <circle cx="0" cy="0" r="10" fill="#475569" />
                {/* Rotating Multi-Spoke Transit Rim */}
                <motion.g
                  animate={isActive ? { rotate: -360 * 7 } : { rotate: 0 }}
                  transition={isActive ? { duration: 5.5, ease: "linear" } : { duration: 0.3 }}
                >
                  <circle cx="0" cy="0" r="9.5" fill="url(#trolleyRimGrad)" stroke="#334155" strokeWidth="0.8" />
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                    <line
                      key={`rear-spoke-${angle}`}
                      x1="0"
                      y1="0"
                      x2={8.5 * Math.cos((angle * Math.PI) / 180)}
                      y2={8.5 * Math.sin((angle * Math.PI) / 180)}
                      stroke="#f8fafc"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  ))}
                  <circle cx="0" cy="0" r="3.2" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.6" />
                  <circle cx="0" cy="0" r="1.2" fill="#10b981" />
                </motion.g>
              </g>
            </svg>
          </motion.div>

          {/* Dynamic Brake Dust / Skid Smoke when stopping */}
          <AnimatePresence>
            {showBrakeDust && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible">
                {[
                  { cx: 35, cy: 90, r: 9, delay: 0 },
                  { cx: 50, cy: 85, r: 13, delay: 0.05 },
                  { cx: 65, cy: 92, r: 11, delay: 0.1 },
                  { cx: 130, cy: 88, r: 10, delay: 0.02 },
                  { cx: 145, cy: 84, r: 15, delay: 0.08 },
                  { cx: 160, cy: 94, r: 12, delay: 0.12 },
                ].map((p, idx) => (
                  <motion.div
                    key={`trolley-dust-${idx}`}
                    initial={{ opacity: 0, scale: 0.2, x: 0, y: 0 }}
                    animate={{
                      opacity: [0, 0.75, 0],
                      scale: [0.3, 1.8, 2.5],
                      x: (Math.random() - 0.5) * 25,
                      y: -15 - Math.random() * 15,
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.0, delay: p.delay, ease: "easeOut" }}
                    className="absolute rounded-full bg-slate-300/60 blur-sm"
                    style={{
                      width: `${p.r * 2}px`,
                      height: `${p.r * 2}px`,
                      left: `calc(50% - 95px + ${p.cx}px)`,
                      top: `calc(50% - 60px + ${p.cy}px)`,
                    }}
                  />
                ))}
              </div>
            )}
          </AnimatePresence>
        </ActiveMotionPortal>
      </motion.div>
    </>
  );
};
