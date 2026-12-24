import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { getSharedAudioContext } from "../utils/audio";
import { motion, AnimatePresence } from "motion/react";
import { ActiveMotionPortal } from "./ActiveMotionPortal";

interface SmallAirplaneAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const SmallAirplaneAnimatedEmoji: React.FC<SmallAirplaneAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Audio: Futuristic High-Tech Scramjet / Turbofan Spool-up, Smooth High-Speed Cruise Whoosh, Aerodynamic Airfoil Rush & Gentle Settling (NO BRAKING NOISE)
  const playHighTechJetAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. HIGH-TECH AVIONICS STARTUP CHIME (Futuristic high-frequency tone)
      const playJetChime = (freq1: number, freq2: number, startTime: number) => {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.type = "sine";
        osc2.type = "triangle";
        osc1.frequency.setValueAtTime(freq1, startTime);
        osc2.frequency.setValueAtTime(freq2, startTime + 0.12);

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(0.05, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.2);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(startTime);
        osc1.stop(startTime + 0.2);
        osc2.start(startTime + 0.12);
        osc2.stop(startTime + 1.25);
      };

      playJetChime(880, 1318.51, now + 0.05); // A5 -> E6

      // 2. HIGH-TECH VECTOR-TURBOFAN ENGINE WHINE & FAN SPOOL
      const fanOsc1 = ctx.createOscillator();
      const fanOsc2 = ctx.createOscillator();
      const fanGain = ctx.createGain();

      fanOsc1.type = "sawtooth";
      fanOsc2.type = "sine";

      // Fan spool up -> fast hypersonic cruise -> smooth rollout without braking
      fanOsc1.frequency.setValueAtTime(420, now);
      fanOsc1.frequency.linearRampToValueAtTime(1380, now + 1.8);
      fanOsc1.frequency.setValueAtTime(1450, now + 4.5);
      fanOsc1.frequency.linearRampToValueAtTime(360, now + 7.5);

      fanOsc2.frequency.setValueAtTime(840, now);
      fanOsc2.frequency.linearRampToValueAtTime(2760, now + 1.8);
      fanOsc2.frequency.setValueAtTime(2900, now + 4.5);
      fanOsc2.frequency.linearRampToValueAtTime(720, now + 7.5);

      fanGain.gain.setValueAtTime(0.001, now);
      fanGain.gain.linearRampToValueAtTime(0.038, now + 0.5);
      fanGain.gain.setValueAtTime(0.038, now + 6.5);
      fanGain.gain.linearRampToValueAtTime(0.0001, now + 7.8);

      const fanFilter = ctx.createBiquadFilter();
      fanFilter.type = "bandpass";
      fanFilter.frequency.setValueAtTime(1200, now);
      fanFilter.frequency.linearRampToValueAtTime(2200, now + 2.2);
      fanFilter.frequency.linearRampToValueAtTime(1000, now + 7.2);
      fanFilter.Q.setValueAtTime(3.0, now);

      fanOsc1.connect(fanFilter);
      fanOsc2.connect(fanFilter);
      fanFilter.connect(fanGain);
      fanGain.connect(ctx.destination);

      fanOsc1.start(now);
      fanOsc2.start(now);
      fanOsc1.stop(now + 8.0);
      fanOsc2.stop(now + 8.0);

      // 3. LOW-FREQUENCY JET CORE THRUST ROAR
      const coreOsc = ctx.createOscillator();
      const coreGain = ctx.createGain();
      coreOsc.type = "triangle";

      coreOsc.frequency.setValueAtTime(80, now);
      coreOsc.frequency.linearRampToValueAtTime(160, now + 1.5);
      coreOsc.frequency.setValueAtTime(155, now + 5.5);
      coreOsc.frequency.linearRampToValueAtTime(70, now + 7.5);

      coreGain.gain.setValueAtTime(0.001, now);
      coreGain.gain.linearRampToValueAtTime(0.05, now + 0.6);
      coreGain.gain.setValueAtTime(0.05, now + 6.6);
      coreGain.gain.linearRampToValueAtTime(0.0001, now + 7.8);

      coreOsc.connect(coreGain);
      coreGain.connect(ctx.destination);

      coreOsc.start(now);
      coreOsc.stop(now + 8.0);

      // 4. AERODYNAMIC AIR STREAM RUSH (Wind friction across airframe)
      const noiseBufferLength = Math.floor(ctx.sampleRate * 8.0);
      const noiseBuffer = ctx.createBuffer(1, noiseBufferLength, ctx.sampleRate);
      const nData = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBufferLength; i++) {
        nData[i] = Math.random() * 2 - 1;
      }

      const airNoise = ctx.createBufferSource();
      airNoise.buffer = noiseBuffer;

      const airFilter = ctx.createBiquadFilter();
      airFilter.type = "lowpass";
      airFilter.frequency.setValueAtTime(600, now);
      airFilter.frequency.linearRampToValueAtTime(1600, now + 1.8);
      airFilter.frequency.linearRampToValueAtTime(650, now + 7.2);

      const airGain = ctx.createGain();
      airGain.gain.setValueAtTime(0.001, now);
      airGain.gain.linearRampToValueAtTime(0.04, now + 0.5);
      airGain.gain.setValueAtTime(0.04, now + 6.8);
      airGain.gain.linearRampToValueAtTime(0.0001, now + 7.8);

      airNoise.connect(airFilter);
      airFilter.connect(airGain);
      airGain.connect(ctx.destination);

      airNoise.start(now);
      airNoise.stop(now + 8.0);

      activeAudioCleanupRef.current = () => {
        try {
          fanOsc1.stop();
          fanOsc2.stop();
          coreOsc.stop();
          airNoise.stop();
          fanGain.disconnect();
          coreGain.disconnect();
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
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    setIsActive(true);
    playHighTechJetAudio();

    // Complete smooth flight traversal in ~7.6s
    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
    }, 7600);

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
      onClick={(e) => {
        e.stopPropagation();
        onTap();
      }}
      className={`relative inline-flex items-center justify-center cursor-pointer select-none group my-2 ${className}`}
      title="🛩 High-Tech Jet: Next-gen stealth jet goes left to right across screen, crosses right screen, comes from left, and reaches original place smoothly (fan rotating, lights on, no breaking system)"
    >
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isActive && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 pointer-events-none z-40 overflow-hidden"
              >
                {[
                  { top: "45%", left: "15%", delay: 0.6 },
                  { top: "42%", left: "45%", delay: 1.4 },
                  { top: "40%", left: "80%", delay: 2.2 },
                  { top: "43%", left: "20%", delay: 4.2 },
                  { top: "45%", left: "55%", delay: 5.4 },
                ].map((puff, idx) => (
                  <motion.div
                    key={`hightech-jet-puff-${idx}`}
                    initial={{ scale: 0.3, opacity: 0 }}
                    animate={{ scale: [0.3, 1.8, 2.5], opacity: [0, 0.7, 0] }}
                    transition={{ duration: 1.8, delay: puff.delay, ease: "easeOut" }}
                    className="absolute w-16 h-4 rounded-full bg-gradient-to-r from-cyan-300/40 via-sky-100/30 to-white/10 blur-[3px] shadow-[0_0_16px_rgba(56,189,248,0.5)]"
                    style={{ top: puff.top, left: puff.left }}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      <ActiveMotionPortal active={isActive} className="relative w-28 h-28 sm:w-36 sm:h-36 flex items-center justify-center overflow-visible">

        {/* ===================================================================== */}
        {/* HIGH-TECH JET ANIMATED FLIGHT MOTION                                  */}
        {/* ===================================================================== */}
        <motion.div
          key={`hightech-jet-flight-${tapTrigger}`}
          animate={
            isActive
              ? {
                  // Motion Sequence:
                  // 0%: Origin
                  // 16%: Accelerates from origin, going left to right across screen
                  // 34%: Fast smooth cruise across center to right side screen
                  // 46%: Crosses right side screen completely off-screen
                  // 50%: Seamlessly wraps, coming from left side screen off-screen
                  // 68%: Cruising smoothly left to right across screen
                  // 86%: Approaching original position with smooth aerodynamic deceleration (no breaking system)
                  // 100%: Reaches exact same place where it started, smooth rest
                  x: [
                    "0vw",
                    "25vw",
                    "70vw",
                    "115vw",
                    "-115vw",
                    "-45vw",
                    "-10vw",
                    "0vw",
                  ],
                  y: [
                    "0vh",
                    "-2vh",
                    "-1vh",
                    "-2vh",
                    "-2vh",
                    "-1vh",
                    "-0.5vh",
                    "0vh",
                  ],
                  rotate: [
                    0,
                    -2,  // Slight climb angle
                    0,   // Level cruise
                    1,   // Slight bank exiting right
                    -1,  // Entering from left
                    0,   // Cruising smoothly
                    0,   // Decelerating gently
                    0,   // Rest at original spot
                  ],
                  scale: [1, 1.2, 1.25, 1.25, 1.25, 1.25, 1.1, 1],
                  opacity: [1, 1, 0, 0, 1, 1],
                }
              : { x: "0vw", y: "0vh", rotate: 0, scale: 1, opacity: 1 }
          }
          transition={
            isActive
              ? {
                  duration: 7.6,
                  times: [0, 0.16, 0.34, 0.46, 0.50, 0.68, 0.86, 1],
                  ease: "easeInOut",
                  opacity: { duration: 7.6, times: [0, 0.458, 0.46, 0.5, 0.502, 1], ease: "linear" },
                }
              : { duration: 0.3 }
          }
          className="relative w-full h-full flex items-center justify-center will-change-transform z-30"
        >
          <svg
            viewBox="0 0 200 135"
            className="w-full h-full filter drop-shadow-[0_10px_22px_rgba(0,0,0,0.65)] overflow-visible"
          >
            <defs>
              {/* High-Tech Stealth Matte Charcoal / Titanium Plating */}
              <linearGradient id="htJetFuselage" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#64748b" />
                <stop offset="30%" stopColor="#475569" />
                <stop offset="65%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              {/* Stealth Upper Facet Shine */}
              <linearGradient id="htJetFacetTop" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#94a3b8" />
                <stop offset="50%" stopColor="#64748b" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>

              {/* High-Tech Cyber Blue & Gold Energy Circuit Lines */}
              <linearGradient id="htJetCircuitCyan" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0284c7" />
                <stop offset="50%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#a5f3fc" />
              </linearGradient>
              <linearGradient id="htJetGoldAccent" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#d97706" />
                <stop offset="50%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#fde047" />
              </linearGradient>

              {/* Chined Forward-Swept / Blended Delta Wing */}
              <linearGradient id="htJetWing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#64748b" />
                <stop offset="45%" stopColor="#334155" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              {/* Vector Thrust Engine Nacelle with Carbon Finish */}
              <linearGradient id="htJetEngineNacelle" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#475569" />
                <stop offset="40%" stopColor="#1e293b" />
                <stop offset="85%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#020617" />
              </linearGradient>

              {/* High-Intensity Forward Photon / Landing Light Beam */}
              <linearGradient id="htJetLightBeam" x1="0%" y1="0%" x2="100%" y2="40%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.95)" />
                <stop offset="25%" stopColor="rgba(224, 242, 254, 0.7)" />
                <stop offset="65%" stopColor="rgba(56, 189, 248, 0.25)" />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
              </linearGradient>

              {/* Futuristic Holographic HUD Cockpit Canopy Glow */}
              <linearGradient id="htJetCanopyGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="25%" stopColor="#67e8f9" />
                <stop offset="75%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              {/* High-Tech Scramjet / Plasma Afterburner Exhaust Plume */}
              <linearGradient id="htJetExhaustGrad" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.95)" />
                <stop offset="35%" stopColor="rgba(56, 189, 248, 0.85)" />
                <stop offset="75%" stopColor="rgba(2, 132, 199, 0.4)" />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
              </linearGradient>
            </defs>

            {/* =============================================================== */}
            {/* LIGHTS ON: HIGH-INTENSITY FORWARD PHOTON SEARCHLIGHT BEAM       */}
            {/* =============================================================== */}
            <g id="ht-jet-forward-light-beam">
              <polygon
                points="174,68 295,54 295,108 174,74"
                fill="url(#htJetLightBeam)"
                filter="blur(2px)"
                opacity={isActive ? 1 : 0.85}
              />
            </g>

            {/* =============================================================== */}
            {/* ENGINE EXHAUST: HIGH-TECH PLASMA AFTERBURNER & HEAT SHIMMER     */}
            {/* =============================================================== */}
            <motion.ellipse
              cx="42"
              cy="63"
              rx="20"
              ry="5"
              fill="url(#htJetExhaustGrad)"
              animate={{ rx: [16, 26, 18, 28, 16], opacity: [0.75, 1, 0.8, 1, 0.75] }}
              transition={{ duration: 0.15, repeat: Infinity, ease: "easeInOut" }}
              filter="blur(1.5px)"
            />
            {/* Core Blue Plasma Jet Cone */}
            <motion.polygon
              points="48,60 16,63 48,66"
              fill="rgba(56,189,248,0.9)"
              animate={{ opacity: [0.8, 1, 0.8] }}
              transition={{ duration: 0.1, repeat: Infinity }}
              filter="blur(0.8px)"
            />

            {/* =============================================================== */}
            {/* AIRFRAME: BLENDED WINGS, CANTED V-TAILS & HIGH-TECH BODY        */}
            {/* =============================================================== */}
            {/* Far Side Swept Stealth Wing & Canted Winglet */}
            <path
              d="M 90 48 L 118 18 L 132 18 L 112 50 Z"
              fill="#475569"
              stroke="#1e293b"
              strokeWidth="0.8"
            />
            {/* Far Canted Winglet with Cyan Tip */}
            <polygon points="118,18 124,10 128,11 124,19" fill="#0284c7" />

            {/* Canted Stealth Twin V-Tail (Far Fin) */}
            <polygon points="42,22 12,14 10,18 36,32" fill="#334155" stroke="#1e293b" strokeWidth="0.8" />

            {/* Canted Stealth Vertical Stabilizer Fin (Near Fin) */}
            <path
              d="M 72 52 
                 L 44 20 
                 L 26 20 
                 L 42 54 Z"
              fill="#1e293b"
              stroke="#0f172a"
              strokeWidth="1.2"
            />
            {/* Tail Fin Stealth Gold & Cyan Circuit Accents */}
            <polygon points="32,22 38,22 52,50 46,50" fill="url(#htJetCircuitCyan)" />
            <polygon points="35,28 39,28 48,46 44,46" fill="url(#htJetGoldAccent)" />

            {/* Rear Fuselage-Mounted Engine Pod (Far Side) */}
            <rect
              x="50"
              y="54"
              width="30"
              height="15"
              rx="5"
              fill="url(#htJetEngineNacelle)"
              stroke="#0f172a"
              strokeWidth="0.9"
            />

            {/* Main Aerodynamic High-Tech Fuselage (Faceted Stealth Wave-Rider) */}
            <path
              d="M 186 66 
                 L 174 54 
                 L 142 42 
                 L 36 43 
                 C 22 44, 12 52, 8 62 
                 C 14 70, 28 72, 48 72 
                 L 146 72 
                 L 176 70 
                 L 186 66 Z"
              fill="url(#htJetFuselage)"
              stroke="#0f172a"
              strokeWidth="1.5"
            />

            {/* Stealth Upper Facet (Chined Angular Ridge) */}
            <polygon
              points="186,66 174,54 142,42 36,43 48,52 144,52 176,64"
              fill="url(#htJetFacetTop)"
              stroke="#334155"
              strokeWidth="0.8"
            />

            {/* Futuristic High-Tech Cyber Circuit Lines */}
            <path
              d="M 12 60 L 52 60 L 70 56 L 148 56 L 168 62 L 182 65"
              stroke="url(#htJetCircuitCyan)"
              strokeWidth="1.4"
              fill="none"
            />
            <path
              d="M 24 64 L 60 64 L 76 61 L 142 61"
              stroke="url(#htJetGoldAccent)"
              strokeWidth="1"
              fill="none"
            />

            {/* Sharp Stealth Needle Radome / Nose Pitot Probe */}
            <polygon points="186,66 178,63 172,62 178,67" fill="#020617" stroke="#0f172a" strokeWidth="0.8" />
            <line x1="184" y1="66" x2="194" y2="66" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round" />

            {/* Near Side Blended Stealth Delta Wing & Wingtip Missile Rails */}
            <path
              d="M 86 62 
                 L 122 92 
                 L 144 92 
                 L 132 58 Z"
              fill="url(#htJetWing)"
              stroke="#1e293b"
              strokeWidth="1.2"
            />
            {/* Wingtip High-Tech Laser/Strobe Emitter Winglet */}
            <polygon points="144,92 152,80 155,82 148,94" fill="#0284c7" stroke="#38bdf8" strokeWidth="0.6" />
            <line x1="130" y1="91" x2="152" y2="91" stroke="#facc15" strokeWidth="1.2" strokeLinecap="round" />

            {/* =============================================================== */}
            {/* TURBOFAN / SCRAMJET ENGINE NACELLE WITH ROTATING COMPRESSOR FAN */}
            {/* =============================================================== */}
            <g id="ht-jet-turbofan-engine">
              <rect
                x="56"
                y="55"
                width="36"
                height="18"
                rx="6"
                fill="url(#htJetEngineNacelle)"
                stroke="#0f172a"
                strokeWidth="1.2"
              />
              {/* Titanium Engine Air Intake Rim */}
              <ellipse
                cx="92"
                cy="64"
                rx="3.5"
                ry="8"
                fill="#cbd5e1"
                stroke="#475569"
                strokeWidth="0.8"
              />
              {/* Dark Compressor Duct */}
              <ellipse cx="91" cy="64" rx="2.8" ry="7" fill="#020617" />

              {/* ============================================================= */}
              {/* THE FAN ROTATING: RAPID HIGH-SPEED ROTATING TURBOFAN BLADES   */}
              {/* ============================================================= */}
              <g transform="translate(91, 64)">
                <motion.g
                  animate={{ rotate: 360 }}
                  transition={{
                    repeat: Infinity,
                    duration: 0.1, // Ultra rapid spinning fan
                    ease: "linear",
                  }}
                >
                  {/* High-speed blade disc blur */}
                  <ellipse cx="0" cy="0" rx="2" ry="6.5" fill="#38bdf8" opacity="0.75" />
                  <line x1="0" y1="-6.2" x2="0" y2="6.2" stroke="#f8fafc" strokeWidth="1.3" />
                  <line x1="-1.8" y1="-4.2" x2="1.8" y2="4.2" stroke="#e2e8f0" strokeWidth="1.2" />
                  <line x1="-1.8" y1="4.2" x2="1.8" y2="-4.2" stroke="#e2e8f0" strokeWidth="1.2" />
                  <line x1="-2" y1="0" x2="2" y2="0" stroke="#f8fafc" strokeWidth="1.2" />

                  {/* Titanium Spiral Center Hub Spinner */}
                  <circle cx="0" cy="0" r="1.6" fill="#0f172a" stroke="#facc15" strokeWidth="0.6" />
                  <path d="M -0.7 -0.7 Q 0 0.9 0.7 0.7" stroke="#38bdf8" strokeWidth="0.6" fill="none" />
                </motion.g>
              </g>

              {/* Engine Chrome Heat Shield Line */}
              <path d="M 58 59 L 88 59" stroke="rgba(56,189,248,0.7)" strokeWidth="0.9" strokeLinecap="round" />
            </g>

            {/* =============================================================== */}
            {/* LIGHTS ON: HIGH-TECH COCKPIT HOLOGRAPHIC CANOPY & AVIONICS     */}
            {/* =============================================================== */}
            {/* Panoramic Stealth Cockpit Canopy with Glowing Cyan HUD */}
            <polygon
              points="166,54 176,62 162,62 150,54"
              fill="url(#htJetCanopyGlow)"
              stroke="#0f172a"
              strokeWidth="1"
            />
            {/* Pilot Helmet Silhouette with Glowing Tactical Visor HUD */}
            <circle cx="160" cy="58" r="3.2" fill="#0f172a" />
            <circle cx="162" cy="57" r="1" fill="#38bdf8" />
            {/* Heads-up display reticle line */}
            <line x1="168" y1="56" x2="173" y2="60" stroke="#a5f3fc" strokeWidth="0.8" opacity="0.9" />

            {/* High-Tech Cabin / Sensor Array Ports with Warm Interior Glow */}
            {[52, 68, 84, 100, 116, 132, 146].map((wx) => (
              <polygon
                key={`ht-jet-window-${wx}`}
                points={`${wx},51 ${wx + 6},51 ${wx + 5},57 ${wx - 1},57`}
                fill="url(#htJetCanopyGlow)"
                stroke="#0f172a"
                strokeWidth="0.7"
              />
            ))}

            {/* =============================================================== */}
            {/* LIGHTS ON: HEADLIGHTS, NAVIGATION BEACONS & STROBES            */}
            {/* =============================================================== */}
            {/* Forward High-Intensity Landing Headlight (Lights On) */}
            <circle cx="172" cy="67" r="3" fill="#ffffff" />
            <circle cx="172" cy="67" r="7.5" fill="#ffffff" opacity="0.9" filter="blur(1.5px)" />
            <circle cx="172" cy="67" r="13" fill="#38bdf8" opacity="0.5" filter="blur(3px)" />

            {/* Starboard (Right Wingtip) Green Navigation Light */}
            <circle cx="150" cy="83" r="2.4" fill="#22c55e" />
            <circle cx="150" cy="83" r="5.5" fill="#22c55e" opacity="0.85" filter="blur(1.2px)" />

            {/* Port (Tail / Left) Red Navigation Light */}
            <circle cx="28" cy="21" r="2.4" fill="#ef4444" />
            <circle cx="28" cy="21" r="5.5" fill="#ef4444" opacity="0.9" filter="blur(1.2px)" />

            {/* Pulsing Anti-Collision Red Beacon on Fuselage Belly */}
            <motion.circle
              cx="100"
              cy="72.5"
              r="2.4"
              fill="#ef4444"
              animate={{ opacity: [0.4, 1, 0.4], scale: [0.9, 1.3, 0.9] }}
              transition={{ repeat: Infinity, duration: 0.8, ease: "easeInOut" }}
            />
            <motion.circle
              cx="100"
              cy="72.5"
              r="6"
              fill="#ef4444"
              filter="blur(1.5px)"
              animate={{ opacity: [0.2, 0.9, 0.2] }}
              transition={{ repeat: Infinity, duration: 0.8, ease: "easeInOut" }}
            />

            {/* Wingtip Flashing White Anti-Collision Strobe Light */}
            <motion.circle
              cx="126"
              cy="11"
              r="2.2"
              fill="#ffffff"
              animate={{ opacity: [0.1, 1, 0.1, 1, 0.1] }}
              transition={{ repeat: Infinity, duration: 1.1, times: [0, 0.1, 0.2, 0.3, 1] }}
            />
            <motion.circle
              cx="126"
              cy="11"
              r="5.5"
              fill="#ffffff"
              filter="blur(1.2px)"
              animate={{ opacity: [0, 0.9, 0, 0.9, 0] }}
              transition={{ repeat: Infinity, duration: 1.1, times: [0, 0.1, 0.2, 0.3, 1] }}
            />
          </svg>
        </motion.div>
      </ActiveMotionPortal>
    </div>
  );
};
