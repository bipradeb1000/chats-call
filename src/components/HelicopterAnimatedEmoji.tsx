import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";

interface HelicopterAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const HelicopterAnimatedEmoji: React.FC<HelicopterAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [dustOrigin, setDustOrigin] = useState<{ x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  const updatePosition = () => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setDustOrigin({
        x: rect.left + rect.width / 2,
        y: rect.bottom - 4, // ground level right under the chopper skids
      });
    }
  };

  useEffect(() => {
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, []);

  // Audio: Heavy Twin-Turboshaft Engine Spool-up, Deep "Chop-Chop" Main Rotor Blade Slap, Downwash Air Rush, Flight Whine & Gentle Settling (NO BRAKING NOISE)
  const playHelicopterAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. TWIN-TURBOSHAFT ENGINE STARTER IGNITION WHINE
      const starterOsc = ctx.createOscillator();
      const starterGain = ctx.createGain();
      starterOsc.type = "sawtooth";

      starterOsc.frequency.setValueAtTime(140, now);
      starterOsc.frequency.exponentialRampToValueAtTime(850, now + 1.5);
      starterOsc.frequency.linearRampToValueAtTime(1100, now + 3.5);
      starterOsc.frequency.setValueAtTime(1100, now + 6.0);
      starterOsc.frequency.linearRampToValueAtTime(350, now + 8.0);

      starterGain.gain.setValueAtTime(0.001, now);
      starterGain.gain.linearRampToValueAtTime(0.03, now + 0.5);
      starterGain.gain.setValueAtTime(0.03, now + 6.8);
      starterGain.gain.linearRampToValueAtTime(0.0001, now + 8.2);

      const starterFilter = ctx.createBiquadFilter();
      starterFilter.type = "bandpass";
      starterFilter.frequency.setValueAtTime(900, now);
      starterFilter.frequency.linearRampToValueAtTime(1600, now + 2.0);
      starterFilter.frequency.linearRampToValueAtTime(800, now + 7.5);
      starterFilter.Q.setValueAtTime(2.5, now);

      starterOsc.connect(starterFilter);
      starterFilter.connect(starterGain);
      starterGain.connect(ctx.destination);

      starterOsc.start(now);
      starterOsc.stop(now + 8.3);

      // 2. ICONIC ADVANCED CHOPPER ROTOR BLADE SLAP ("CHOP-CHOP-CHOP" HEAVY PULSES)
      const chopperOsc = ctx.createOscillator();
      const chopperGain = ctx.createGain();
      chopperOsc.type = "triangle";
      chopperOsc.frequency.setValueAtTime(60, now);
      chopperOsc.frequency.linearRampToValueAtTime(82, now + 2.0);
      chopperOsc.frequency.setValueAtTime(82, now + 6.0);
      chopperOsc.frequency.linearRampToValueAtTime(52, now + 8.0);

      // Pulse LFO for rotor chop (approx 16-20 Hz blade passes)
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(8, now); // Spooling up
      lfo.frequency.linearRampToValueAtTime(19, now + 1.5); // High RPM cruise
      lfo.frequency.setValueAtTime(19, now + 6.2);
      lfo.frequency.linearRampToValueAtTime(7, now + 8.0); // Spooling down

      lfoGain.gain.setValueAtTime(0.04, now);

      lfo.connect(chopperGain.gain);

      chopperGain.gain.setValueAtTime(0.001, now);
      chopperGain.gain.linearRampToValueAtTime(0.05, now + 0.6);
      chopperGain.gain.setValueAtTime(0.05, now + 6.8);
      chopperGain.gain.linearRampToValueAtTime(0.0001, now + 8.2);

      chopperOsc.connect(chopperGain);
      chopperGain.connect(ctx.destination);

      chopperOsc.start(now);
      lfo.start(now);
      chopperOsc.stop(now + 8.3);
      lfo.stop(now + 8.3);

      // 3. HEAVY ROTOR DOWNWASH WIND TURBULENCE (Kicks up dust on ground & air friction)
      const noiseBufferLength = Math.floor(ctx.sampleRate * 8.2);
      const noiseBuffer = ctx.createBuffer(1, noiseBufferLength, ctx.sampleRate);
      const nData = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBufferLength; i++) {
        nData[i] = Math.random() * 2 - 1;
      }

      const washNoise = ctx.createBufferSource();
      washNoise.buffer = noiseBuffer;

      const washFilter = ctx.createBiquadFilter();
      washFilter.type = "lowpass";
      washFilter.frequency.setValueAtTime(400, now);
      washFilter.frequency.linearRampToValueAtTime(1100, now + 1.8);
      washFilter.frequency.linearRampToValueAtTime(450, now + 7.5);

      const washGain = ctx.createGain();
      washGain.gain.setValueAtTime(0.001, now);
      washGain.gain.linearRampToValueAtTime(0.045, now + 0.6);
      washGain.gain.setValueAtTime(0.045, now + 7.0);
      washGain.gain.linearRampToValueAtTime(0.0001, now + 8.2);

      washNoise.connect(washFilter);
      washFilter.connect(washGain);
      washGain.connect(ctx.destination);

      washNoise.start(now);
      washNoise.stop(now + 8.3);

      activeAudioCleanupRef.current = () => {
        try {
          starterOsc.stop();
          chopperOsc.stop();
          lfo.stop();
          washNoise.stop();
          starterGain.disconnect();
          chopperGain.disconnect();
          washGain.disconnect();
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
    updatePosition();
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    setIsActive(true);
    playHelicopterAudio();

    // Flight routine: engine on, dust kickoff, horizontal takeoff, climb to top of screen, horizontal landing with dust, returns to original place in ~8.0s
    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
    }, 8000);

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
      title="🚁 Advanced Armed Chopper: Engine on, natural color lights on, fans on, flying dust, horizontal takeoff, climbs to top of screen, horizontal landing, showing flying dusts, returns to same place (no breaking system)"
    >
      {/* ===================================================================== */}
      {/* FLYING DUST PARTICLES & GROUND DOWNWASH CLOUDS (TAKEOFF & LANDING)    */}
      {/* ===================================================================== */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isActive && dustOrigin && (
              <div className="fixed inset-0 pointer-events-none z-40 overflow-visible">
            {/* 1. TAKEOFF FLYING DUST (0.2s - 2.5s) - Swirling left & right from rotor downwash */}
            {Array.from({ length: 20 }).map((_, i) => {
              const isLeft = i % 2 === 0;
              const angle = isLeft ? -135 + (i * 5) : -45 - (i * 5);
              const distance = 35 + (i * 8);
              const xOffset = Math.cos((angle * Math.PI) / 180) * distance * 1.45;
              const yOffset = Math.sin((angle * Math.PI) / 180) * (distance * 0.45) - 4;
              const size = 11 + (i % 4) * 6;
              const delay = 0.2 + (i % 6) * 0.18;

              return (
                <motion.div
                  key={`takeoff-dust-${i}`}
                  initial={{
                    left: `${dustOrigin.x}px`,
                    top: `${dustOrigin.y}px`,
                    scale: 0.2,
                    opacity: 0,
                    x: "-50%",
                    y: "-50%",
                  }}
                  animate={{
                    left: `${dustOrigin.x + xOffset}px`,
                    top: `${dustOrigin.y + yOffset}px`,
                    scale: [0.2, 1.4, 2.3],
                    opacity: [0, 0.75, 0.4, 0],
                    rotate: isLeft ? -120 : 120,
                  }}
                  transition={{
                    duration: 1.6,
                    delay: delay,
                    ease: "easeOut",
                  }}
                  style={{ width: `${size}px`, height: `${size * 0.7}px` }}
                  className="absolute rounded-full bg-gradient-to-r from-amber-200/55 via-stone-300/45 to-amber-100/20 blur-[2.5px] shadow-[0_0_12px_rgba(217,119,6,0.25)]"
                />
              );
            })}

            {/* 2. LANDING FLYING DUST (5.4s - 7.6s) - Downwash kicks up ground dust clouds as helicopter horizontally lands */}
            {Array.from({ length: 20 }).map((_, i) => {
              const isLeft = i % 2 === 0;
              const angle = isLeft ? -140 + (i * 5) : -40 - (i * 5);
              const distance = 40 + (i * 7);
              const xOffset = Math.cos((angle * Math.PI) / 180) * distance * 1.5;
              const yOffset = Math.sin((angle * Math.PI) / 180) * (distance * 0.4) - 2;
              const size = 13 + (i % 4) * 6;
              const delay = 5.6 + (i % 6) * 0.18;

              return (
                <motion.div
                  key={`landing-dust-${i}`}
                  initial={{
                    left: `${dustOrigin.x}px`,
                    top: `${dustOrigin.y}px`,
                    scale: 0.2,
                    opacity: 0,
                    x: "-50%",
                    y: "-50%",
                  }}
                  animate={{
                    left: `${dustOrigin.x + xOffset}px`,
                    top: `${dustOrigin.y + yOffset}px`,
                    scale: [0.2, 1.5, 2.5],
                    opacity: [0, 0.8, 0.45, 0],
                    rotate: isLeft ? -90 : 90,
                  }}
                  transition={{
                    duration: 1.8,
                    delay: delay,
                    ease: "easeOut",
                  }}
                  style={{ width: `${size}px`, height: `${size * 0.75}px` }}
                  className="absolute rounded-full bg-gradient-to-r from-amber-200/60 via-stone-300/45 to-amber-100/25 blur-[2.5px] shadow-[0_0_14px_rgba(217,119,6,0.3)]"
                />
              );
            })}
          </div>
        )}
      </AnimatePresence>,
          document.body
        )}

      {/* ===================================================================== */}
      {/* ADVANCED ARMED CHOPPER FLIGHT MOTION: TAKEOFF, TOP OF SCREEN, LANDING */}
      {/* ===================================================================== */}
      <ActiveMotionPortal active={isActive} className="relative w-32 h-32 sm:w-40 sm:h-40 flex items-center justify-center overflow-visible">
        <motion.div
          key={`chopper-flight-${tapTrigger}`}
          animate={
            isActive
              ? {
                  // Motion Sequence:
                  // 0% (0.0s): Origin - Engine starts, blades spool up on ground, flying dust starts
                  // 8% (0.64s): Engine high RPM on ground, gentle pre-liftoff hover vibration
                  // 20% (1.6s): Horizontally takes off! Lifts up, pitches forward aggressively, moves right
                  // 36% (2.88s): Climbing fast horizontally across screen towards upper right
                  // 50% (4.0s): At the very TOP OF SCREEN cruising across horizontally
                  // 64% (5.12s): Descending horizontally back from upper left/top of screen
                  // 80% (6.4s): Horizontally approaching ground pad, flares gently, kicks up flying dusts
                  // 92% (7.36s): Touching down smoothly on tactical skids (no breaking system)
                  // 100% (8.0s): Reaches exact same place where it started, stable idle
                  x: [
                    "0vw",
                    "0vw",
                    "18vw",
                    "42vw",
                    "0vw",
                    "-32vw",
                    "-10vw",
                    "0vw",
                    "0vw",
                  ],
                  y: [
                    "0vh",
                    "-0.5vh",
                    "-8vh",
                    "-32vh",
                    "-46vh", // Top of screen!
                    "-30vh",
                    "-8vh",
                    "0vh",   // Reached same place where it started
                    "0vh",
                  ],
                  rotate: [
                    0,
                    0.5,
                    7,    // Aggressive forward pitch on horizontal takeoff
                    11,   // Forward climb attitude
                    2,    // Level flight at top of screen
                    -4,   // Banking turn descending
                    -7,   // Flare on horizontal landing approach
                    0,    // Level touchdown
                    0,    // Stable at rest
                  ],
                  scale: [1, 1.05, 1.15, 1.25, 1.2, 1.2, 1.15, 1, 1],
                }
              : { x: "0vw", y: "0vh", rotate: 0, scale: 1 }
          }
          transition={
            isActive
              ? {
                  duration: 8.0,
                  times: [0, 0.08, 0.20, 0.36, 0.50, 0.64, 0.80, 0.92, 1],
                  ease: "easeInOut",
                }
              : { duration: 0.3 }
          }
          className="relative w-full h-full flex items-center justify-center will-change-transform z-30"
        >
          <svg
            viewBox="0 0 210 150"
            className="w-full h-full filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.65)] overflow-visible"
          >
            <defs>
              {/* Stealth Matte Carbon / Titanium Armor Plating */}
              <linearGradient id="gunshipArmorBody" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#475569" />
                <stop offset="35%" stopColor="#334155" />
                <stop offset="70%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              {/* Stealth Upper Facet Highlights */}
              <linearGradient id="gunshipArmorFacetTop" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#64748b" />
                <stop offset="50%" stopColor="#475569" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>

              {/* Chined Ballistic Glass Tandem Cockpit Canopy */}
              <linearGradient id="gunshipCanopyGlass" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" stopOpacity="0.9" />
                <stop offset="40%" stopColor="#f59e0b" stopOpacity="0.75" />
                <stop offset="80%" stopColor="#0284c7" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0.95" />
              </linearGradient>

              {/* Natural Warm Cockpit Avionics & HUD Glow */}
              <linearGradient id="gunshipNaturalCabinGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="30%" stopColor="#fef08a" />
                <stop offset="75%" stopColor="#facc15" />
                <stop offset="100%" stopColor="#ca8a04" />
              </linearGradient>

              {/* Heavy Duty Turboshaft Turbine Engine Shielding */}
              <linearGradient id="gunshipEnginePlating" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#64748b" />
                <stop offset="50%" stopColor="#334155" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              {/* Weapon Stub Wings & Missile Launch Pylons */}
              <linearGradient id="gunshipWeaponWing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#475569" />
                <stop offset="50%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              {/* AGM Hellfire Missile & Rocket Pod Gradient */}
              <linearGradient id="gunshipRocketPod" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="50%" stopColor="#475569" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              {/* Longbow Mast-Mounted Radar Dome Radome */}
              <radialGradient id="gunshipMastRadar" cx="40%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#94a3b8" />
                <stop offset="45%" stopColor="#475569" />
                <stop offset="90%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#020617" />
              </radialGradient>

              {/* Heavy Tubular Skids */}
              <linearGradient id="gunshipSkidMetal" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#64748b" />
                <stop offset="50%" stopColor="#334155" />
                <stop offset="100%" stopColor="#020617" />
              </linearGradient>

              {/* Natural Color Forward Tactical Searchlight & Target Illuminator */}
              <linearGradient id="gunshipNaturalSpotlightBeam" x1="0%" y1="0%" x2="100%" y2="45%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.95)" />
                <stop offset="30%" stopColor="rgba(254, 240, 138, 0.7)" />
                <stop offset="70%" stopColor="rgba(250, 204, 21, 0.22)" />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
              </linearGradient>

              {/* Twin Turboshaft Exhaust Heat Shimmer Plume */}
              <linearGradient id="gunshipExhaustGrad" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.85)" />
                <stop offset="50%" stopColor="rgba(254, 215, 170, 0.45)" />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
              </linearGradient>

              {/* Spinning Main Rotor Blur Disc */}
              <radialGradient id="gunshipRotorBlurDisc" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(203, 213, 225, 0.8)" />
                <stop offset="65%" stopColor="rgba(100, 116, 139, 0.45)" />
                <stop offset="85%" stopColor="rgba(250, 204, 21, 0.4)" />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
              </radialGradient>
            </defs>

            {/* =============================================================== */}
            {/* NATURAL COLOR FORWARD SEARCHLIGHT / TACTICAL TARGET ILLUMINATOR */}
            {/* =============================================================== */}
            <g id="armed-chopper-light-beam">
              <polygon
                points="178,92 300,72 300,136 178,102"
                fill="url(#gunshipNaturalSpotlightBeam)"
                filter="blur(2px)"
                opacity={isActive ? 1 : 0.85}
              />
            </g>

            {/* =============================================================== */}
            {/* ENGINE ON: TWIN TURBOSHAFT EXHAUST HEAT SHIMMER PLUMES          */}
            {/* =============================================================== */}
            <motion.ellipse
              cx="80"
              cy="52"
              rx="18"
              ry="5"
              fill="url(#gunshipExhaustGrad)"
              animate={{ rx: [14, 24, 16, 26, 14], opacity: [0.65, 0.95, 0.7, 1, 0.65] }}
              transition={{ duration: 0.16, repeat: Infinity, ease: "easeInOut" }}
              filter="blur(1.2px)"
            />

            {/* =============================================================== */}
            {/* AIRFRAME: TAIL BOOM, VERTICAL STABILIZER & TACTICAL SKIDS       */}
            {/* =============================================================== */}
            {/* Heavy-Duty Tactical Skids & Shock-Absorbing Landing Gear */}
            <g id="armed-chopper-skids">
              {/* Heavy Struts */}
              <line x1="140" y1="94" x2="140" y2="116" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="96" y1="94" x2="96" y2="116" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="96" y1="98" x2="140" y2="116" stroke="#475569" strokeWidth="1.5" />

              {/* Skid Rails with Stepped Toe and Ground Cutters */}
              <path
                d="M 72 116 L 160 116 C 170 116, 176 113, 179 107"
                fill="none"
                stroke="url(#gunshipSkidMetal)"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              {/* Far Side Skid Rail */}
              <path
                d="M 80 112 L 156 112 C 162 112, 168 109, 171 105"
                fill="none"
                stroke="#0f172a"
                strokeWidth="3.2"
                strokeLinecap="round"
                opacity="0.8"
              />
            </g>

            {/* Stealth Armored Tail Boom */}
            <g id="armed-chopper-tail-boom">
              <polygon points="98,72 26,54 24,60 98,82" fill="url(#gunshipArmorBody)" stroke="#0f172a" strokeWidth="1" />
              {/* Tail boom upper chine facet */}
              <polygon points="98,72 26,54 26,57 98,76" fill="url(#gunshipArmorFacetTop)" />
              {/* Horizontal Stabilizer Tail Wing with Endplate Fins */}
              <path d="M 48 62 L 32 50 L 30 54 L 46 66 Z" fill="#475569" stroke="#1e293b" strokeWidth="0.8" />
              <line x1="30" y1="46" x2="30" y2="58" stroke="#facc15" strokeWidth="1.8" strokeLinecap="round" />

              {/* Swept Vertical Stabilizer Fin */}
              <path
                d="M 26,60 L 12,32 L 22,32 L 34,56 Z"
                fill="#1e293b"
                stroke="#0f172a"
                strokeWidth="1.2"
              />
              <path d="M 15,36 L 20,36 L 28,52 L 24,52 Z" fill="#ef4444" opacity="0.9" />
            </g>

            {/* =============================================================== */}
            {/* FANS ON: TAIL ROTOR FAN RAPIDLY SPINNING (BLADES & BLUR DISC)  */}
            {/* =============================================================== */}
            <g id="armed-chopper-tail-rotor" transform="translate(18, 35)">
              <motion.g
                animate={{ rotate: -360 }}
                transition={{ repeat: Infinity, duration: 0.07, ease: "linear" }}
              >
                {/* High-speed tail rotor blur ring */}
                <circle cx="0" cy="0" r="16" fill="rgba(203, 213, 225, 0.35)" stroke="rgba(254, 240, 138, 0.5)" strokeWidth="0.8" />
                {/* 4 Carbon Stealth Tail Blades with High-Vis Hazard Tips */}
                <line x1="0" y1="-15" x2="0" y2="15" stroke="#020617" strokeWidth="2.8" strokeLinecap="round" />
                <line x1="-15" y1="0" x2="15" y2="0" stroke="#020617" strokeWidth="2.8" strokeLinecap="round" />
                <circle cx="0" cy="-14" r="1.6" fill="#facc15" />
                <circle cx="0" cy="14" r="1.6" fill="#facc15" />
                <circle cx="-14" cy="0" r="1.6" fill="#facc15" />
                <circle cx="14" cy="0" r="1.6" fill="#facc15" />
              </motion.g>
              {/* Armor Center Gearbox Hub */}
              <circle cx="0" cy="0" r="3.5" fill="#475569" stroke="#0f172a" strokeWidth="1" />
              <circle cx="0" cy="0" r="1.5" fill="#f8fafc" />
            </g>

            {/* =============================================================== */}
            {/* WEAPONS SUITE: FAR SIDE WEAPON WING, ROCKET POD & MISSILES      */}
            {/* =============================================================== */}
            <g id="armed-chopper-far-weapons">
              {/* Far stub wing */}
              <polygon points="106,66 128,52 140,52 120,68" fill="#1e293b" stroke="#0f172a" strokeWidth="0.8" />
              {/* Far Rocket Pod */}
              <rect x="122" y="48" width="18" height="7" rx="2" fill="url(#gunshipRocketPod)" stroke="#0f172a" strokeWidth="0.7" />
              <ellipse cx="140" cy="51.5" rx="1.5" ry="3.5" fill="#020617" />
            </g>

            {/* =============================================================== */}
            {/* MAIN FUSELAGE: STEALTH FACETED CHINES & TANDEM COCKPIT          */}
            {/* =============================================================== */}
            <g id="armed-chopper-main-fuselage">
              {/* Primary Angular Stealth Armor Shell */}
              <path
                d="M 182 82 
                   L 174 68 
                   L 142 50 
                   L 94 48 
                   L 68 56 
                   C 58 66, 62 82, 78 88 
                   L 112 94 
                   L 156 94 
                   L 178 88 Z"
                fill="url(#gunshipArmorBody)"
                stroke="#0f172a"
                strokeWidth="1.6"
              />

              {/* Upper Stealth Chine Panel Facet (Reflective Edge) */}
              <polygon
                points="174,68 142,50 94,48 68,56 82,64 136,62 170,72"
                fill="url(#gunshipArmorFacetTop)"
                stroke="#1e293b"
                strokeWidth="0.8"
              />

              {/* Twin Heavy Turboshaft Engine Nacelles (Roof-Mounted) */}
              <path
                d="M 88 42 L 132 42 L 136 50 L 84 50 Z"
                fill="url(#gunshipEnginePlating)"
                stroke="#0f172a"
                strokeWidth="1"
              />
              {/* Engine Particle Separator Air Intake Grills */}
              <ellipse cx="132" cy="46" rx="2.5" ry="4" fill="#020617" stroke="#475569" strokeWidth="0.6" />
              <ellipse cx="90" cy="46" rx="2" ry="3.5" fill="#1e293b" />

              {/* ============================================================= */}
              {/* TANDEM STEALTH COCKPIT: PILOT (REAR) & GUNNER (FRONT)         */}
              {/* ============================================================= */}
              {/* Angular Stepped Cockpit Canopy with Natural Warm Avionics Glow */}
              {/* Front Gunner Canopy */}
              <polygon
                points="172,70 156,58 144,58 142,72 168,76"
                fill="url(#gunshipNaturalCabinGlow)"
                stroke="#0f172a"
                strokeWidth="1"
              />
              <polygon
                points="170,69 156,59 146,59 144,71 166,75"
                fill="url(#gunshipCanopyGlass)"
              />
              {/* Front Gunner Silhouetted Helmet with HUD Monocle Glow */}
              <circle cx="152" cy="65" r="3.2" fill="#0f172a" />
              <circle cx="154" cy="64" r="1" fill="#22c55e" />

              {/* Rear Pilot Canopy (Raised for Visibility) */}
              <polygon
                points="142,57 128,50 114,50 116,68 140,71"
                fill="url(#gunshipNaturalCabinGlow)"
                stroke="#0f172a"
                strokeWidth="1"
              />
              <polygon
                points="140,56 128,51 116,51 118,67 138,70"
                fill="url(#gunshipCanopyGlass)"
              />
              {/* Rear Pilot Silhouetted Helmet */}
              <circle cx="126" cy="58" r="3.5" fill="#0f172a" />
              <circle cx="128" cy="57" r="1" fill="#22c55e" />

              {/* Heavy Ballistic Frame Canopy Arches */}
              <line x1="143" y1="56" x2="141" y2="72" stroke="#0f172a" strokeWidth="1.5" />
              <line x1="115" y1="50" x2="117" y2="68" stroke="#0f172a" strokeWidth="1.5" />

              {/* Armor Seam Panel Rivets & Chaff / Flare Dispenser Ports */}
              <line x1="74" y1="74" x2="108" y2="74" stroke="#475569" strokeWidth="0.8" />
              <line x1="80" y1="80" x2="114" y2="80" stroke="#475569" strokeWidth="0.8" />
              {[84, 90, 96, 102].map((fx) => (
                <rect key={`flare-${fx}`} x={fx} y="82" width="3.5" height="2" rx="0.5" fill="#020617" />
              ))}
            </g>

            {/* =============================================================== */}
            {/* ADVANCED TARGETING SENSOR: NOSE ELECTRO-OPTICAL FLIR TURRET     */}
            {/* =============================================================== */}
            <g id="armed-chopper-nose-sensors">
              {/* Rotatable Sensor Ball Gimbal Housing */}
              <ellipse cx="180" cy="80" rx="6" ry="6.5" fill="#1e293b" stroke="#0f172a" strokeWidth="1" />
              {/* Multi-Spectral Sensor Lenses (Amber FLIR & Cyan Laser Rangefinder) */}
              <circle cx="182" cy="78" r="2.2" fill="#0284c7" stroke="#38bdf8" strokeWidth="0.5" />
              <circle cx="182" cy="83" r="1.8" fill="#f59e0b" stroke="#fde047" strokeWidth="0.5" />
              {/* Air Data Sensor Probe Pitot Tube */}
              <line x1="184" y1="75" x2="196" y2="75" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round" />
            </g>

            {/* =============================================================== */}
            {/* ADVANCED ARMAMENT: CHIN-MOUNTED 30MM CHAIN GUN TURRET           */}
            {/* =============================================================== */}
            <g id="armed-chopper-chain-gun">
              {/* Motorized Turret Mount Base */}
              <path d="M 166 90 L 174 90 L 172 96 L 164 96 Z" fill="#0f172a" stroke="#334155" strokeWidth="0.8" />
              {/* Gun Receiver & Flash Suppressor Muzzle Barrel */}
              <rect x="170" y="93" width="7" height="4" rx="1" fill="#1e293b" stroke="#0f172a" strokeWidth="0.8" />
              <line x1="177" y1="95" x2="200" y2="95" stroke="#020617" strokeWidth="2.5" strokeLinecap="round" />
              {/* Slotted Flash Suppressor Muzzle Brake */}
              <rect x="196" y="93.5" width="4" height="3" fill="#334155" />
              {/* Ammunition Link Feed Chute */}
              <path d="M 158 92 Q 164 97 170 94" stroke="#eab308" strokeWidth="1.5" fill="none" />
            </g>

            {/* =============================================================== */}
            {/* NEAR SIDE WEAPON WING: HYDRA 70MM ROCKET POD & AGM HELLFIRES    */}
            {/* =============================================================== */}
            <g id="armed-chopper-near-weapons">
              {/* Cantilever Weapon Stub Wing */}
              <polygon
                points="100,76 134,88 152,88 126,74"
                fill="url(#gunshipWeaponWing)"
                stroke="#0f172a"
                strokeWidth="1"
              />

              {/* 1. M261 19-Tube 70mm Rocket Launcher Pod */}
              <g transform="translate(112, 84)">
                <rect x="0" y="0" width="24" height="10" rx="3" fill="url(#gunshipRocketPod)" stroke="#0f172a" strokeWidth="1" />
                {/* Honeycomb Rocket Tube Openings */}
                <ellipse cx="24" cy="5" rx="2.5" ry="4.8" fill="#020617" stroke="#475569" strokeWidth="0.8" />
                <circle cx="23.5" cy="3" r="1" fill="#f59e0b" />
                <circle cx="23.5" cy="7" r="1" fill="#f59e0b" />
                <circle cx="24" cy="5" r="1" fill="#f59e0b" />
              </g>

              {/* 2. Quad AGM-114 Hellfire Anti-Tank Laser-Guided Missiles */}
              <g transform="translate(132, 92)">
                {/* Missile 1 (Top) */}
                <rect x="0" y="0" width="22" height="3.5" rx="1" fill="#1e293b" stroke="#0f172a" strokeWidth="0.6" />
                <polygon points="22,0 26,1.75 22,3.5" fill="#facc15" />
                <rect x="5" y="0" width="2" height="3.5" fill="#ef4444" />
                <polygon points="2,0 0,-1.5 0,0" fill="#475569" />
                <polygon points="2,3.5 0,5 0,3.5" fill="#475569" />

                {/* Missile 2 (Bottom) */}
                <rect x="2" y="5" width="22" height="3.5" rx="1" fill="#1e293b" stroke="#0f172a" strokeWidth="0.6" />
                <polygon points="24,5 28,6.75 24,8.5" fill="#facc15" />
                <rect x="7" y="5" width="2" height="3.5" fill="#ef4444" />
                <polygon points="4,5 2,3.5 2,5" fill="#475569" />
                <polygon points="4,8.5 2,10 2,8.5" fill="#475569" />
              </g>

              {/* Wingtip Air-to-Air Stinger Missile Rail */}
              <line x1="146" y1="87" x2="162" y2="87" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />
            </g>

            {/* =============================================================== */}
            {/* NATURAL COLOR LIGHTS ON: HEADLIGHT, BEACONS & FORMATION STRIPS */}
            {/* =============================================================== */}
            {/* High-Intensity Forward Searchlight (Natural Color Lights On) */}
            <circle cx="178" cy="94" r="3.5" fill="#ffffff" />
            <circle cx="178" cy="94" r="8" fill="#ffffff" opacity="0.9" filter="blur(1.5px)" />
            <circle cx="178" cy="94" r="14" fill="#fef08a" opacity="0.45" filter="blur(3.5px)" />

            {/* Starboard (Right) Green Formation Navigation Light */}
            <circle cx="150" cy="87" r="2.4" fill="#22c55e" />
            <circle cx="150" cy="87" r="6" fill="#22c55e" opacity="0.85" filter="blur(1.5px)" />

            {/* Port (Left) Red Navigation Light */}
            <circle cx="70" cy="68" r="2.4" fill="#ef4444" />
            <circle cx="70" cy="68" r="6" fill="#ef4444" opacity="0.9" filter="blur(1.5px)" />

            {/* Natural Pulsing Anti-Collision Red Beacon */}
            <motion.circle
              cx="108"
              cy="40"
              r="2.5"
              fill="#ef4444"
              animate={{ opacity: [0.4, 1, 0.4], scale: [0.9, 1.3, 0.9] }}
              transition={{ repeat: Infinity, duration: 0.7, ease: "easeInOut" }}
            />
            <motion.circle
              cx="108"
              cy="40"
              r="6"
              fill="#ef4444"
              filter="blur(1.8px)"
              animate={{ opacity: [0.2, 0.9, 0.2] }}
              transition={{ repeat: Infinity, duration: 0.7, ease: "easeInOut" }}
            />

            {/* =============================================================== */}
            {/* FANS ON: LONGBOW RADAR DOME, MAST & SPINNING 4-BLADE ROTOR      */}
            {/* =============================================================== */}
            {/* Heavy Main Rotor Mast Column */}
            <rect x="106" y="24" width="6" height="18" rx="1.5" fill="#0f172a" stroke="#334155" strokeWidth="0.8" />
            {/* Swashplate & Pitch Links */}
            <polygon points="103,32 115,32 117,36 101,36" fill="#475569" stroke="#1e293b" strokeWidth="0.6" />
            <line x1="104" y1="26" x2="104" y2="32" stroke="#94a3b8" strokeWidth="1.2" />
            <line x1="114" y1="26" x2="114" y2="32" stroke="#94a3b8" strokeWidth="1.2" />

            {/* Rotor Hub Assembly */}
            <g id="armed-chopper-main-rotor" transform="translate(109, 24)">
              {/* Spinning Main Rotor Blur Disc */}
              <ellipse
                cx="0"
                cy="0"
                rx="96"
                ry="10"
                fill="url(#gunshipRotorBlurDisc)"
                stroke="rgba(255,255,255,0.7)"
                strokeWidth="0.7"
              />

              {/* High-Speed Rotating 4 Composite Stealth Rotor Blades */}
              <motion.g
                animate={{ scaleX: [1, 0.15, -1, -0.15, 1], scaleY: [1, 1.25, 1, 1.25, 1] }}
                transition={{ repeat: Infinity, duration: 0.09, ease: "linear" }}
              >
                {/* Left Rotor Blade with Swept Anhedral Tip */}
                <path
                  d="M 0 -3 L -90 -2 C -94 -2, -94 2, -90 2 L 0 3 Z"
                  fill="#020617"
                  stroke="#334155"
                  strokeWidth="0.7"
                />
                <rect x="-92" y="-2" width="10" height="4" rx="1" fill="#facc15" />

                {/* Right Rotor Blade with Swept Anhedral Tip */}
                <path
                  d="M 0 -3 L 90 -2 C 94 -2, 94 2, 90 2 L 0 3 Z"
                  fill="#020617"
                  stroke="#334155"
                  strokeWidth="0.7"
                />
                <rect x="82" y="-2" width="10" height="4" rx="1" fill="#facc15" />
              </motion.g>

              {/* ============================================================= */}
              {/* ADVANCED MAST-MOUNTED FIRE CONTROL RADOME (LONGBOW RADAR DOME)*/}
              {/* ============================================================= */}
              <ellipse
                cx="0"
                cy="-4"
                rx="14"
                ry="7.5"
                fill="url(#gunshipMastRadar)"
                stroke="#0f172a"
                strokeWidth="1.2"
              />
              <ellipse cx="0" cy="-5" rx="8" ry="3" fill="#64748b" opacity="0.6" />
              <circle cx="0" cy="-4" r="1.8" fill="#facc15" />
            </g>
          </svg>
        </motion.div>
      </ActiveMotionPortal>
    </div>
  );
};
