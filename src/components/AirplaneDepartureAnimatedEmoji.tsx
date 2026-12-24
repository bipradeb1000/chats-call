import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";

interface AirplaneDepartureAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const AirplaneDepartureAnimatedEmoji: React.FC<AirplaneDepartureAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [runwayY, setRunwayY] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Measure vertical position for the airport runway so wheels solidly touch the tarmac surface
  const updateGeometry = () => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      // In SVG (viewBox 0 0 180 140), wheels bottom is at y=107.5.
      // SVG center is at y=70. Offset = (107.5 - 70) / 140 = 37.5 / 140 ≈ 0.2678.
      // Center of container is rect.top + rect.height * 0.5.
      // Wheel bottom = rect.top + rect.height * (0.5 + 0.2678) = rect.top + rect.height * 0.7678.
      setRunwayY(rect.top + rect.height * 0.7678);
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

  // Audio: Takeoff Clearance Chime, Jet Turbofan Spool-Up to Full TOGA Thrust, High-Speed Runway Acceleration Roll, Rotate & Liftoff Whoosh
  // NO breaking system as requested.
  const playDepartureAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. CABIN "TAKEOFF PREPARATION" CHIME (E5 -> G#5 -> B5 sequence)
      const playChime = (freq: number, startTime: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(0.05, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.4);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.45);
      };

      playChime(659.25, now + 0.05); // E5
      playChime(830.61, now + 0.22); // G#5
      playChime(987.77, now + 0.40); // B5

      // 2. JET ENGINE SPOOL-UP TO FULL TAKEOFF THRUST (TOGA)
      const jetOsc1 = ctx.createOscillator();
      const jetOsc2 = ctx.createOscillator();
      const jetGain = ctx.createGain();

      jetOsc1.type = "sawtooth";
      jetOsc2.type = "sine";

      // Powerful acceleration spool from idle -> 100% N1 takeoff thrust -> climb pitch -> cruise settling
      jetOsc1.frequency.setValueAtTime(180, now);
      jetOsc1.frequency.linearRampToValueAtTime(480, now + 2.0);
      jetOsc1.frequency.linearRampToValueAtTime(620, now + 4.5);
      jetOsc1.frequency.setValueAtTime(600, now + 6.0);
      jetOsc1.frequency.linearRampToValueAtTime(200, now + 8.2);

      jetOsc2.frequency.setValueAtTime(360, now);
      jetOsc2.frequency.linearRampToValueAtTime(960, now + 2.0);
      jetOsc2.frequency.linearRampToValueAtTime(1240, now + 4.5);
      jetOsc2.frequency.setValueAtTime(1200, now + 6.0);
      jetOsc2.frequency.linearRampToValueAtTime(400, now + 8.2);

      jetGain.gain.setValueAtTime(0.001, now);
      jetGain.gain.linearRampToValueAtTime(0.045, now + 0.6);
      jetGain.gain.setValueAtTime(0.045, now + 7.0);
      jetGain.gain.linearRampToValueAtTime(0.0001, now + 8.4);

      const jetFilter = ctx.createBiquadFilter();
      jetFilter.type = "bandpass";
      jetFilter.frequency.setValueAtTime(800, now);
      jetFilter.frequency.linearRampToValueAtTime(1800, now + 3.0);
      jetFilter.frequency.linearRampToValueAtTime(900, now + 7.8);
      jetFilter.Q.setValueAtTime(2.4, now);

      jetOsc1.connect(jetFilter);
      jetOsc2.connect(jetFilter);
      jetFilter.connect(jetGain);
      jetGain.connect(ctx.destination);

      jetOsc1.start(now);
      jetOsc2.start(now);
      jetOsc1.stop(now + 8.5);
      jetOsc2.stop(now + 8.5);

      // 3. RUNWAY GROUND ROLL VIBRATION & PAVEMENT RUSH (Active while on ground)
      const rollBufferLength = Math.floor(ctx.sampleRate * 6.0);
      const rollBuffer = ctx.createBuffer(1, rollBufferLength, ctx.sampleRate);
      const rData = rollBuffer.getChannelData(0);
      for (let i = 0; i < rollBufferLength; i++) {
        rData[i] = Math.random() * 2 - 1;
      }

      const rollNoise = ctx.createBufferSource();
      rollNoise.buffer = rollBuffer;

      const rollFilter = ctx.createBiquadFilter();
      rollFilter.type = "bandpass";
      rollFilter.frequency.setValueAtTime(320, now);
      rollFilter.frequency.linearRampToValueAtTime(650, now + 3.5);
      rollFilter.frequency.linearRampToValueAtTime(250, now + 5.5);
      rollFilter.Q.setValueAtTime(1.8, now);

      const rollGain = ctx.createGain();
      rollGain.gain.setValueAtTime(0.001, now);
      rollGain.gain.linearRampToValueAtTime(0.035, now + 0.8);
      rollGain.gain.setValueAtTime(0.035, now + 4.8);
      rollGain.gain.linearRampToValueAtTime(0.0001, now + 6.0); // Liftoff: wheels leave ground!

      rollNoise.connect(rollFilter);
      rollFilter.connect(rollGain);
      rollGain.connect(ctx.destination);

      rollNoise.start(now);
      rollNoise.stop(now + 6.2);

      // 4. AERODYNAMIC AIR STREAM & LIFTOFF WHOOSH (Increases as plane lifts off and climbs)
      const noiseBufferLength = Math.floor(ctx.sampleRate * 8.5);
      const noiseBuffer = ctx.createBuffer(1, noiseBufferLength, ctx.sampleRate);
      const nData = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBufferLength; i++) {
        nData[i] = Math.random() * 2 - 1;
      }

      const airNoise = ctx.createBufferSource();
      airNoise.buffer = noiseBuffer;

      const airFilter = ctx.createBiquadFilter();
      airFilter.type = "lowpass";
      airFilter.frequency.setValueAtTime(500, now);
      airFilter.frequency.linearRampToValueAtTime(1600, now + 4.5);
      airFilter.frequency.linearRampToValueAtTime(600, now + 8.0);

      const airGain = ctx.createGain();
      airGain.gain.setValueAtTime(0.001, now);
      airGain.gain.linearRampToValueAtTime(0.04, now + 1.2);
      airGain.gain.setValueAtTime(0.04, now + 7.2);
      airGain.gain.linearRampToValueAtTime(0.0001, now + 8.4);

      airNoise.connect(airFilter);
      airFilter.connect(airGain);
      airGain.connect(ctx.destination);

      airNoise.start(now);
      airNoise.stop(now + 8.5);

      activeAudioCleanupRef.current = () => {
        try {
          jetOsc1.stop();
          jetOsc2.stop();
          rollNoise.stop();
          airNoise.stop();
          jetGain.disconnect();
          rollGain.disconnect();
          airGain.disconnect();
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
    updateGeometry();
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    setIsActive(true);
    playDepartureAudio();

    // Flight & takeoff cycle completes in ~8.2s
    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
    }, 8200);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }
    };
  }, [tapTrigger]);

  return (
    <div
      ref={containerRef}
      onClick={(e) => {
        e.stopPropagation();
        onTap();
      }}
      className={`relative inline-flex items-center justify-center cursor-pointer select-none group my-2 ${className}`}
      title="🛫 Airplane Departure: Russian passenger plane comes from left running on runway with wheels touching tarmac, crosses right screen, comes from left, takes off into the sky, and returns smoothly to same place"
    >
      {/* ===================================================================== */}
      {/* AIRPORT RUNWAY SPANNING LEFT TO RIGHT SIDE SCREEN END-TO-END           */}
      {/* ===================================================================== */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isActive && runwayY !== null && (
              <motion.div
                initial={{ opacity: 0, scaleY: 0 }}
                animate={{ opacity: 1, scaleY: 1 }}
                exit={{ opacity: 0, scaleY: 0 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                style={{
                  top: `${runwayY}px`,
                  transform: "translateY(0%)", // Top edge of runway is at runwayY where wheels touch
                }}
                className="fixed left-0 right-0 w-screen h-12 pointer-events-none z-40 flex items-center overflow-hidden"
              >
            {/* Airport Asphalt / Tarmac Pavement Bed */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#1e293b] via-[#0f172a] to-[#020617] border-t-2 border-b border-[#64748b] shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
              {/* Runway Surface Grooving / Heavy Pavement Texture */}
              <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:14px_14px] opacity-50" />

              {/* Runway Centerline White Dashed Markings */}
              <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-1.5 flex justify-around">
                {Array.from({ length: 48 }).map((_, i) => (
                  <div
                    key={`runway-departure-dash-${i}`}
                    className="w-12 h-1.5 bg-white rounded-[1px] shadow-[0_0_6px_rgba(255,255,255,0.7)]"
                  />
                ))}
              </div>

              {/* Runway Edge Solid White Stripes */}
              <div className="absolute top-0.5 left-0 right-0 h-[2px] bg-white/95" />
              <div className="absolute bottom-1 left-0 right-0 h-[2px] bg-white/90" />

              {/* Takeoff Threshold Markings & Designation (06R Departure) */}
              <div className="absolute top-2 bottom-2 left-6 flex gap-1.5 opacity-85">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={`thresh-dep-key-${i}`} className="w-2.5 h-full bg-white rounded-sm shadow-[0_0_4px_white]" />
                ))}
                <span className="self-center ml-2 text-white font-mono font-bold text-xs tracking-wider opacity-90">
                  06R
                </span>
              </div>

              {/* Acceleration Zone Distance Markers */}
              <div className="absolute top-2 bottom-2 left-[30vw] flex gap-2 opacity-85">
                <div className="w-16 h-full bg-white rounded-sm shadow-[0_0_4px_white]" />
                <div className="w-16 h-full bg-white rounded-sm shadow-[0_0_4px_white]" />
              </div>

              {/* Runway Elevated Edge Indicator Lights */}
              <div className="absolute top-0 left-0 right-0 flex justify-between px-3">
                {Array.from({ length: 32 }).map((_, i) => (
                  <div
                    key={`edge-light-dep-top-${i}`}
                    className="w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_8px_#fde047] animate-pulse"
                    style={{ animationDelay: `${(i % 5) * 0.15}s` }}
                  />
                ))}
              </div>
              <div className="absolute bottom-0 left-0 right-0 flex justify-between px-3">
                {Array.from({ length: 32 }).map((_, i) => (
                  <div
                    key={`edge-light-dep-bot-${i}`}
                    className="w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_8px_#fde047] animate-pulse"
                    style={{ animationDelay: `${(i % 5) * 0.15}s` }}
                  />
                ))}
              </div>

              {/* Runway Departure Green Centerline Taxiway Lead-On Lights */}
              <div className="absolute top-1/2 -translate-y-1/2 left-2 flex gap-1 bg-black/70 p-0.5 rounded border border-neutral-700">
                <div className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_6px_#4ade80]" />
                <div className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_6px_#4ade80]" />
                <div className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_6px_#4ade80]" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body
        )}

      {/* ===================================================================== */}
      {/* RUSSIAN PASSENGER AIRLINER ON RUNWAY RUN, CROSS SCREEN & TAKEOFF      */}
      {/* ===================================================================== */}
      <ActiveMotionPortal active={isActive} className="relative w-28 h-28 sm:w-36 sm:h-36 flex items-center justify-center overflow-visible">
        <motion.div
          key={`airplane-departure-flight-${tapTrigger}`}
          animate={
            isActive
              ? {
                  // Motion Sequence:
                  // 0%: Origin
                  // 6%: Starts running on runway from LEFT SIDE SCREEN (wheels touching tarmac)
                  // 26%: Accelerating high-speed ground roll across runway (wheels touching tarmac)
                  // 44%: Crosses RIGHT SIDE SCREEN on runway (wheels touching tarmac)
                  // 48%: Re-enters from LEFT SIDE SCREEN running on runway (wheels touching tarmac)
                  // 62%: Reaches VR (Rotation Speed), pitches nose up
                  // 72%: LIFTOFF & CLIMBOUT: takes off into the sky
                  // 86%: Levels off smoothly into steady cruise flight
                  // 100%: Reaches exact same place where it started, then stops
                  x: [
                    "0vw",
                    "-110vw",
                    "-20vw",
                    "110vw",
                    "-110vw",
                    "-35vw",
                    "12vw",
                    "-8vw",
                    "0vw",
                  ],
                  y: [
                    "0vh",
                    "0vh",
                    "0vh",
                    "0vh",
                    "0vh",
                    "0vh",
                    "-26vh", // Takes off & climbs into the sky!
                    "-6vh",
                    "0vh",   // Stops smoothly at same place
                  ],
                  rotate: [
                    0,
                    0,    // Level ground run from left (wheels on tarmac)
                    0,    // High-speed acceleration roll
                    0,    // Crossing right side screen
                    0,    // Coming from left side screen on runway
                    8,    // Rotate (VR pitch up)
                    20,   // Positive rate of climb (V2 climb angle)
                    6,    // Leveling off
                    0,    // Rest at same place
                  ],
                  scale: [1, 1.25, 1.25, 1.25, 1.25, 1.25, 1.3, 1.1, 1],
                  opacity: [1, 1, 0, 0, 1, 1],
                }
              : { x: "0vw", y: "0vh", rotate: 0, scale: 1, opacity: 1 }
          }
          transition={
            isActive
              ? {
                  duration: 8.0,
                  times: [0, 0.06, 0.26, 0.44, 0.48, 0.62, 0.74, 0.88, 1],
                  ease: "easeInOut",
                  opacity: { duration: 8.0, times: [0, 0.438, 0.44, 0.48, 0.482, 1], ease: "linear" },
                }
              : { duration: 0.3 }
          }
          className="relative w-full h-full flex items-center justify-center will-change-transform z-30"
        >
          <svg
            viewBox="0 0 180 140"
            className="w-full h-full filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.6)] overflow-visible"
          >
            <defs>
              {/* Russian Passenger Airliner Pure White Titanium Fuselage */}
              <linearGradient id="ruDepartureFuselage" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="40%" stopColor="#f8fafc" />
                <stop offset="75%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#94a3b8" />
              </linearGradient>

              {/* Metallic Polished Belly Titanium */}
              <linearGradient id="ruDepartureBelly" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#cbd5e1" />
                <stop offset="50%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#64748b" />
              </linearGradient>

              {/* Russian Classic Aerodynamic Blue Window Cheatline (No flag) */}
              <linearGradient id="ruDepartureCheatline" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e3a8a" />
                <stop offset="40%" stopColor="#0369a1" />
                <stop offset="70%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              {/* Aerodynamic Swept Wing Gradient */}
              <linearGradient id="ruDepartureWing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="50%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#475569" />
              </linearGradient>

              {/* Russian Aviadvigatel PS-90A High-Bypass Jet Engine Nacelle */}
              <linearGradient id="ruDepartureEngine" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#64748b" />
                <stop offset="40%" stopColor="#334155" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              {/* Natural Warm Passenger Cabin Interior Light */}
              <linearGradient id="ruDepartureCabinGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="40%" stopColor="#fef08a" />
                <stop offset="85%" stopColor="#facc15" />
                <stop offset="100%" stopColor="#ca8a04" />
              </linearGradient>

              {/* High-Intensity Forward Takeoff Light Beam */}
              <linearGradient id="ruTakeoffLightBeam" x1="0%" y1="0%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.95)" />
                <stop offset="35%" stopColor="rgba(254, 240, 138, 0.6)" />
                <stop offset="75%" stopColor="rgba(250, 204, 21, 0.2)" />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
              </linearGradient>

              {/* Jet Exhaust Heat Haze / Vapor Gradient */}
              <linearGradient id="ruTakeoffExhaustGrad" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.85)" />
                <stop offset="50%" stopColor="rgba(224, 242, 254, 0.4)" />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
              </linearGradient>
            </defs>

            {/* =============================================================== */}
            {/* HIGH-INTENSITY TAKEOFF LIGHT BEAM & TURBOFAN JET EXHAUST        */}
            {/* =============================================================== */}
            {isActive && (
              <g id="ru-airplane-takeoff-fx">
                {/* Forward Takeoff Light Beam */}
                <polygon
                  points="152,78 270,68 270,120 152,82"
                  fill="url(#ruTakeoffLightBeam)"
                  filter="blur(2px)"
                />

                {/* Jet Engine High-Thrust Exhaust Vapor */}
                <motion.ellipse
                  cx="70"
                  cy="77.5"
                  rx="26"
                  ry="5.5"
                  fill="url(#ruTakeoffExhaustGrad)"
                  animate={{ rx: [22, 32, 24, 34, 22], opacity: [0.7, 1, 0.75, 1, 0.7] }}
                  transition={{ duration: 0.22, repeat: Infinity, ease: "easeInOut" }}
                  filter="blur(1.5px)"
                />
              </g>
            )}

            {/* =============================================================== */}
            {/* RUSSIAN PASSENGER AIRCRAFT AIRFRAME & AERO SHAPING              */}
            {/* =============================================================== */}
            <g id="ru-aircraft-departure-fuselage">
              {/* Far Side High-Swept Wing & Winglet */}
              <path
                d="M 70 46 L 90 22 L 104 23 L 90 49 Z"
                fill="#94a3b8"
                stroke="#64748b"
                strokeWidth="0.8"
              />
              <path d="M 90 22 L 94 15 L 98 16 L 95 23 Z" fill="#0369a1" />

              {/* Horizontal Stabilizer Tailplane with Bullet Fairing */}
              <path
                d="M 24 44 L 4 34 L 2 38 L 22 51 Z"
                fill="#cbd5e1"
                stroke="#64748b"
                strokeWidth="0.8"
              />
              <ellipse cx="23" cy="44" rx="4" ry="2.2" fill="#475569" />

              {/* Russian High-Swept Vertical Fin with Leading Dorsal Fillet */}
              <path
                d="M 60 52 
                   C 50 51, 38 42, 34 32 
                   L 12 12 
                   L 28 12 
                   L 54 52 Z"
                fill="#0369a1"
                stroke="#0f172a"
                strokeWidth="1"
              />
              {/* Tail fin aero cheatline stripes (No flag) */}
              <path d="M 18 16 L 26 16 L 46 50 L 38 50 Z" fill="rgba(255,255,255,0.4)" />
              <path d="M 22 22 L 27 22 L 40 48 L 35 48 Z" fill="#38bdf8" />

              {/* Main Russian Fuselage Body Tube (Pointed Aerodynamic Nose) */}
              <path
                d="M 166 73 
                   C 160 63, 140 50, 105 48 
                   L 26 48 
                   C 16 50, 10 56, 6 65 
                   C 12 73, 22 76, 40 76 
                   L 136 76 
                   C 154 76, 163 76, 166 73 Z"
                fill="url(#ruDepartureFuselage)"
                stroke="#334155"
                strokeWidth="1.2"
              />

              {/* Metallic Polished Titanium Belly */}
              <path
                d="M 6 65 
                   C 12 73, 22 76, 40 76 
                   L 136 76 
                   C 154 76, 163 76, 166 73 
                   C 155 72, 134 71, 105 71 
                   L 26 71 
                   C 16 71, 10 68, 6 65 Z"
                fill="url(#ruDepartureBelly)"
              />

              {/* Russian Classic Aerodynamic Blue Cheatline across Passenger Window Belt */}
              <path
                d="M 8 63 
                   C 16 63, 26 62, 40 62 
                   L 142 62 
                   C 154 62, 160 66, 164 70 
                   C 160 70, 150 67, 138 67 
                   L 26 67 
                   C 16 67, 10 65, 8 63 Z"
                fill="url(#ruDepartureCheatline)"
              />
              <path d="M 12 61 L 140 61" stroke="#38bdf8" strokeWidth="0.8" />

              {/* Iconic Russian Dark Radome Nose Cone & Anti-Glare Cockpit Deck */}
              <path
                d="M 166 73 
                   C 164 71, 158 68, 153 66 
                   L 145 66 
                   L 155 74 
                   C 162 74, 165 74, 166 73 Z"
                fill="#334155"
                stroke="#0f172a"
                strokeWidth="0.8"
              />
              <ellipse cx="165" cy="73" rx="2.5" ry="3" fill="#1e293b" />

              {/* Fuselage Gloss Highlight Streak */}
              <path
                d="M 30 52 L 146 52"
                stroke="rgba(255,255,255,0.9)"
                strokeWidth="1.6"
                strokeLinecap="round"
              />

              {/* Near Side Main Swept Wing with Russian Flap Takeoff Setting */}
              <path
                d="M 70 66 
                   L 98 88 
                   L 122 88 
                   L 110 64 Z"
                fill="url(#ruDepartureWing)"
                stroke="#475569"
                strokeWidth="1"
              />
              {/* Takeoff Flap Track Fairings */}
              <path d="M 90 84 L 94 90 L 98 88 L 94 84 Z" fill="#1e293b" />
              <path d="M 104 84 L 108 90 L 112 88 L 108 84 Z" fill="#1e293b" />

              {/* Winglet Aerodynamic Tip */}
              <path d="M 122 88 L 128 80 L 131 82 L 125 90 Z" fill="#0284c7" />

              {/* Underwing Russian High-Bypass Jet Engine Nacelle */}
              <rect
                x="88"
                y="70"
                width="30"
                height="15"
                rx="5"
                fill="url(#ruDepartureEngine)"
                stroke="#0f172a"
                strokeWidth="1"
              />
              {/* Titanium Engine Lip Cowling Ring */}
              <ellipse cx="118" cy="77.5" rx="2.8" ry="6.5" fill="#cbd5e1" stroke="#475569" strokeWidth="0.8" />
              <ellipse cx="117" cy="77.5" rx="2.0" ry="5.2" fill="#0f172a" />
              {/* Titanium Spinning Hub Cone */}
              <polygon points="118,77.5 113,75 113,80" fill="#facc15" />

              {/* ============================================================= */}
              {/* RUSSIAN MULTI-PANE COCKPIT FLIGHT DECK & PASSENGER WINDOWS    */}
              {/* ============================================================= */}
              {/* Cockpit Windshield (Multi-Pane Glass) */}
              <path
                d="M 148 59 
                   C 154 62, 158 65, 159 67 
                   L 149 67 
                   L 144 61 Z"
                fill={isActive ? "url(#ruDepartureCabinGlow)" : "#38bdf8"}
                stroke="#0f172a"
                strokeWidth="0.8"
              />
              {/* Windshield Center Post Frame */}
              <line x1="152" y1="60" x2="153" y2="67" stroke="#334155" strokeWidth="0.8" />

              {/* Row of Russian Passenger Cabin Windows with Warm Light */}
              {[36, 46, 56, 66, 76, 86, 96, 106, 116, 126, 136, 144].map((wx) => (
                <rect
                  key={`passenger-ru-dep-window-${wx}`}
                  x={wx}
                  y="57.5"
                  width="4.5"
                  height="6"
                  rx="1.5"
                  fill={isActive ? "url(#ruDepartureCabinGlow)" : "#ffffff"}
                  stroke="#0f172a"
                  strokeWidth="0.6"
                />
              ))}

              {/* Passenger Boarding Entry Doors */}
              <rect x="28" y="53" width="6" height="19" rx="1" fill="none" stroke="#64748b" strokeWidth="0.8" />
              <rect x="138" y="53" width="6" height="19" rx="1" fill="none" stroke="#64748b" strokeWidth="0.8" />

              {/* ============================================================= */}
              {/* RUGGED RUSSIAN LANDING GEAR ASSEMBLY (WHEELS TOUCH RUNWAY)    */}
              {/* ============================================================= */}
              {/* Nose Landing Gear (Heavy Dual Wheels with Mudguard/Spray Deflector) */}
              <line x1="148" y1="76" x2="148" y2="101" stroke="#334155" strokeWidth="2.8" strokeLinecap="round" />
              <line x1="145" y1="82" x2="148" y2="95" stroke="#64748b" strokeWidth="1.5" />
              {/* Spray Deflector */}
              <path d="M 144 94 C 144 91, 152 91, 152 94" fill="none" stroke="#475569" strokeWidth="1" />
              {/* Dual Nose Tires - Solidly touching runway at y = 107.5 */}
              <circle cx="145" cy="102" r="5.5" fill="#1e293b" stroke="#0f172a" strokeWidth="1" />
              <circle cx="145" cy="102" r="2.2" fill="#94a3b8" />
              <circle cx="151" cy="102" r="5.5" fill="#0f172a" stroke="#020617" strokeWidth="1" />
              <circle cx="151" cy="102" r="2.2" fill="#cbd5e1" />

              {/* Main Landing Gear (Rugged Multi-Wheel Russian Heavy Bogie) */}
              <line x1="80" y1="76" x2="80" y2="100" stroke="#1e293b" strokeWidth="3.2" strokeLinecap="round" />
              <line x1="75" y1="82" x2="80" y2="94" stroke="#475569" strokeWidth="1.8" />
              {/* Heavy Bogie Beam */}
              <rect x="68" y="99" width="26" height="3" rx="1.5" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />
              {/* 4 Heavy-Duty Bogie Tires - Solidly touching runway at y = 107.5 */}
              <circle cx="72" cy="102" r="5.5" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
              <circle cx="72" cy="102" r="2.5" fill="#94a3b8" />
              <circle cx="80" cy="102" r="5.5" fill="#0f172a" stroke="#020617" strokeWidth="1.2" />
              <circle cx="80" cy="102" r="2.5" fill="#cbd5e1" />
              <circle cx="88" cy="102" r="5.5" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
              <circle cx="88" cy="102" r="2.5" fill="#94a3b8" />

              {/* Forward Nose Takeoff Light Headlamps */}
              <circle cx="148" cy="88" r="2.2" fill={isActive ? "#ffffff" : "#fef08a"} />
              {isActive && (
                <circle cx="148" cy="88" r="5.5" fill="#ffffff" opacity="0.95" filter="blur(1.5px)" />
              )}

              {/* Wingtip & Tail Navigation Beacons */}
              <circle cx="129" cy="81" r="2" fill={isActive ? "#22c55e" : "#15803d"} />
              <circle cx="18" cy="12" r="2" fill={isActive ? "#ef4444" : "#991b1b"} />
              <circle cx="82" cy="76" r="1.8" fill={isActive ? "#ef4444" : "#991b1b"} />

              {isActive && (
                <>
                  <circle cx="129" cy="81" r="5" fill="#22c55e" opacity="0.85" filter="blur(1.2px)" />
                  <circle cx="18" cy="12" r="5" fill="#ef4444" opacity="0.9" filter="blur(1.2px)" />
                  <circle cx="82" cy="76" r="4" fill="#ef4444" opacity="0.8" filter="blur(1px)" />
                </>
              )}
            </g>
          </svg>
        </motion.div>
      </ActiveMotionPortal>
    </div>
  );
};
