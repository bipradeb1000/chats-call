import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { getSharedAudioContext } from "../utils/audio";
import { motion, AnimatePresence } from "motion/react";
import { ActiveMotionPortal } from "./ActiveMotionPortal";

interface AirplaneAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const AirplaneAnimatedEmoji: React.FC<AirplaneAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Audio: Jet Airliner Turbofan Engine Spool Up, Powerful Thrust Roar, Cabin Chime & High-Altitude Whoosh
  // NO breaking system as requested.
  const playAirplaneAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. CABIN SEATBELT / FLIGHT ATTENDANT "DING-DONG" CHIME
      const playChime = (freq1: number, freq2: number, startTime: number) => {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.type = "sine";
        osc2.type = "sine";
        osc1.frequency.setValueAtTime(freq1, startTime);
        osc2.frequency.setValueAtTime(freq2, startTime + 0.2);

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(0.065, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.2);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(startTime);
        osc1.stop(startTime + 0.25);
        osc2.start(startTime + 0.2);
        osc2.stop(startTime + 1.2);
      };

      playChime(659.25, 523.25, now + 0.1); // E5 -> C5 chime

      // 2. JET ENGINE TURBINE SPOOL & COMPRESSOR WHINE (High-frequency turbine scream)
      const turbineOsc1 = ctx.createOscillator();
      const turbineOsc2 = ctx.createOscillator();
      const turbineGain = ctx.createGain();

      turbineOsc1.type = "sawtooth";
      turbineOsc2.type = "sine";

      turbineOsc1.frequency.setValueAtTime(420, now);
      turbineOsc1.frequency.linearRampToValueAtTime(1450, now + 2.0);
      turbineOsc1.frequency.setValueAtTime(1400, now + 6.0);
      turbineOsc1.frequency.linearRampToValueAtTime(500, now + 8.5);

      turbineOsc2.frequency.setValueAtTime(840, now);
      turbineOsc2.frequency.linearRampToValueAtTime(2900, now + 2.0);
      turbineOsc2.frequency.setValueAtTime(2800, now + 6.0);
      turbineOsc2.frequency.linearRampToValueAtTime(1000, now + 8.5);

      turbineGain.gain.setValueAtTime(0.001, now);
      turbineGain.gain.linearRampToValueAtTime(0.032, now + 0.6);
      turbineGain.gain.setValueAtTime(0.032, now + 7.5);
      turbineGain.gain.linearRampToValueAtTime(0.0001, now + 8.8);

      const turbineFilter = ctx.createBiquadFilter();
      turbineFilter.type = "bandpass";
      turbineFilter.frequency.setValueAtTime(1200, now);
      turbineFilter.frequency.linearRampToValueAtTime(2200, now + 2.5);
      turbineFilter.frequency.linearRampToValueAtTime(1200, now + 8.0);
      turbineFilter.Q.setValueAtTime(3.5, now);

      turbineOsc1.connect(turbineFilter);
      turbineOsc2.connect(turbineFilter);
      turbineFilter.connect(turbineGain);
      turbineGain.connect(ctx.destination);

      turbineOsc1.start(now);
      turbineOsc2.start(now);
      turbineOsc1.stop(now + 9.0);
      turbineOsc2.stop(now + 9.0);

      // 3. LOW-FREQUENCY JET EXHAUST ROAR & AIR DISPLACEMENT (Turbofan thrust)
      const rumbleOsc = ctx.createOscillator();
      const rumbleGain = ctx.createGain();
      rumbleOsc.type = "triangle";

      rumbleOsc.frequency.setValueAtTime(65, now);
      rumbleOsc.frequency.linearRampToValueAtTime(130, now + 1.8);
      rumbleOsc.frequency.setValueAtTime(125, now + 6.5);
      rumbleOsc.frequency.linearRampToValueAtTime(60, now + 8.5);

      rumbleGain.gain.setValueAtTime(0.001, now);
      rumbleGain.gain.linearRampToValueAtTime(0.055, now + 0.8);
      rumbleGain.gain.setValueAtTime(0.055, now + 7.6);
      rumbleGain.gain.linearRampToValueAtTime(0.0001, now + 8.8);

      rumbleOsc.connect(rumbleGain);
      rumbleGain.connect(ctx.destination);
      rumbleOsc.start(now);
      rumbleOsc.stop(now + 9.0);

      // 4. JET AIR STREAM RUSHING NOISE (Continuous aerodynamic whoosh)
      const noiseBufferLength = Math.floor(ctx.sampleRate * 9.0);
      const noiseBuffer = ctx.createBuffer(1, noiseBufferLength, ctx.sampleRate);
      const nData = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBufferLength; i++) {
        nData[i] = Math.random() * 2 - 1;
      }

      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = "lowpass";
      noiseFilter.frequency.setValueAtTime(600, now);
      noiseFilter.frequency.linearRampToValueAtTime(1600, now + 2.0);
      noiseFilter.frequency.linearRampToValueAtTime(700, now + 8.0);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.001, now);
      noiseGain.gain.linearRampToValueAtTime(0.042, now + 0.6);
      noiseGain.gain.setValueAtTime(0.042, now + 7.8);
      noiseGain.gain.linearRampToValueAtTime(0.0001, now + 8.9);

      noiseSource.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      noiseSource.start(now);
      noiseSource.stop(now + 9.0);

      activeAudioCleanupRef.current = () => {
        try {
          turbineOsc1.stop();
          turbineOsc2.stop();
          rumbleOsc.stop();
          noiseSource.stop();
          turbineGain.disconnect();
          rumbleGain.disconnect();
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

    setIsActive(true);
    playAirplaneAudio();

    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
    }, 8800);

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
      title="✈️ Airplane: Jet engines spool up, flies across whole screen randomly, exits top of screen, enters from bottom, and returns smoothly to origin"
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
                  { top: "30%", left: "20%", delay: 0.9 },
                  { top: "65%", left: "70%", delay: 2.0 },
                  { top: "22%", left: "80%", delay: 3.2 },
                  { top: "75%", left: "30%", delay: 4.8 },
                  { top: "45%", left: "15%", delay: 5.8 },
                ].map((cloud, idx) => (
                  <motion.div
                    key={`airplane-contrail-cloud-${idx}`}
                    initial={{ scale: 0.2, opacity: 0 }}
                    animate={{ scale: [0.2, 1.6, 2.2], opacity: [0, 0.7, 0] }}
                    transition={{ duration: 1.6, delay: cloud.delay, ease: "easeOut" }}
                    className="absolute w-12 h-6 rounded-full bg-white/40 blur-[3px] shadow-[0_0_16px_rgba(255,255,255,0.6)]"
                    style={{ top: cloud.top, left: cloud.left }}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      <ActiveMotionPortal active={isActive} className="relative w-28 h-28 sm:w-36 sm:h-36 flex items-center justify-center overflow-visible">

        {/* The Animated Airplane */}
        <motion.div
          key={`airplane-flight-${tapTrigger}`}
          animate={
            isActive
              ? {
                  // Flight path visiting whole screen randomly:
                  // 1. Taxi & initial climb
                  // 2. Banks and swoops to top-left screen quadrant
                  // 3. Sweeps across to bottom-right screen quadrant
                  // 4. Banks into mid-left screen loop
                  // 5. Crosses UPSIDE screen (climbs up off the top: y: -125vh)
                  // 6. Enters from DOWN SIDE screen (bottom: y: 125vh)
                  // 7. Decelerates and smoothly settles at starting place (0, 0)
                  x: [
                    "0vw",
                    "-6vw",
                    "-34vw",
                    "32vw",
                    "-22vw",
                    "0vw",
                    "0vw",
                    "0vw",
                    "0vw",
                  ],
                  y: [
                    "0vh",
                    "-8vh",
                    "-35vh",
                    "28vh",
                    "-12vh",
                    "-125vh", // Exits upside screen!
                    "125vh",  // Enters from down side screen!
                    "20vh",
                    "0vh",    // Reaches same place where it started
                  ],
                  rotate: [
                    45,    // Default 45 deg angle
                    30,
                    15,
                    75,
                    10,
                    -10,   // Pointing straight up as it exits top screen
                    -10,   // Entering from bottom pointing upwards
                    25,
                    45,    // Settle back to natural 45 deg angle
                  ],
                  scale: [1, 1.15, 1.25, 1.1, 1.3, 1.35, 1.25, 1.05, 1],
                  opacity: [1, 1, 0, 0, 1, 1],
                }
              : { x: "0vw", y: "0vh", rotate: 45, scale: 1, opacity: 1 }
          }
          transition={
            isActive
              ? {
                  duration: 8.6,
                  times: [0, 0.08, 0.24, 0.44, 0.60, 0.72, 0.76, 0.90, 1],
                  ease: "easeInOut",
                  opacity: { duration: 8.6, times: [0, 0.718, 0.72, 0.76, 0.762, 1], ease: "linear" },
                }
              : { duration: 0.3 }
          }
          className="relative w-full h-full flex items-center justify-center will-change-transform z-30"
        >
          <svg
            viewBox="0 0 160 160"
            className="w-full h-full filter drop-shadow-[0_12px_28px_rgba(0,0,0,0.6)] overflow-visible"
          >
            <defs>
              {/* Aircraft Fuselage Metallic Pure White / Pearl Gradient */}
              <linearGradient id="planeFuselageGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor="#f8fafc" />
                <stop offset="70%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#cbd5e1" />
              </linearGradient>

              {/* Swept Wings Aluminum & Aero Gray Gradient */}
              <linearGradient id="planeWingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="30%" stopColor="#e2e8f0" />
                <stop offset="70%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#94a3b8" />
              </linearGradient>

              {/* Airline Royal Blue Livery Accent Gradient */}
              <linearGradient id="planeBlueLiveryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="40%" stopColor="#0284c7" />
                <stop offset="80%" stopColor="#0369a1" />
                <stop offset="100%" stopColor="#075985" />
              </linearGradient>

              {/* Turbofan Jet Engine Cowling Gradient */}
              <linearGradient id="planeEngineGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#64748b" />
                <stop offset="40%" stopColor="#475569" />
                <stop offset="80%" stopColor="#334155" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>

              {/* Cockpit & Cabin Windows Natural Warm Illumination Glow */}
              <linearGradient id="planeNaturalCabinGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="45%" stopColor="#fef08a" />
                <stop offset="85%" stopColor="#facc15" />
                <stop offset="100%" stopColor="#ca8a04" />
              </linearGradient>

              {/* Daytime Cockpit Glass Tint (Inactive) */}
              <linearGradient id="planeTintedGlassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7dd3fc" />
                <stop offset="50%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#0c4a6e" />
              </linearGradient>

              {/* Jet Engine High-Speed Contrail Vapor Stream */}
              <linearGradient id="planeContrailGrad" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.95)" />
                <stop offset="35%" stopColor="rgba(224, 242, 254, 0.7)" />
                <stop offset="70%" stopColor="rgba(186, 230, 253, 0.3)" />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
              </linearGradient>
            </defs>

            {/* ================================================================= */}
            {/* JET TURBOFAN ENGINE CONTRAILS & EXHAUST VAPOR                     */}
            {/* ================================================================= */}
            {isActive && (
              <g id="airplane-jet-contrails">
                {/* Left Engine Contrail */}
                <motion.path
                  d="M 52 98 L 46 150 L 58 150 Z"
                  fill="url(#planeContrailGrad)"
                  animate={{ scaleY: [1, 1.4, 1.1, 1.5, 1], opacity: [0.75, 1, 0.8, 1, 0.75] }}
                  transition={{ duration: 0.28, repeat: Infinity, ease: "easeInOut" }}
                  style={{ originX: "52px", originY: "98px" }}
                  filter="blur(1px)"
                />

                {/* Right Engine Contrail */}
                <motion.path
                  d="M 108 98 L 102 150 L 114 150 Z"
                  fill="url(#planeContrailGrad)"
                  animate={{ scaleY: [1, 1.4, 1.1, 1.5, 1], opacity: [0.75, 1, 0.8, 1, 0.75] }}
                  transition={{ duration: 0.28, repeat: Infinity, ease: "easeInOut", delay: 0.05 }}
                  style={{ originX: "108px", originY: "98px" }}
                  filter="blur(1px)"
                />
              </g>
            )}

            {/* ================================================================= */}
            {/* AIRPLANE BODY, SWEPT WINGS & EMPENNAGE                            */}
            {/* ================================================================= */}
            <g id="airplane-structure">
              {/* Main Swept Back Wings (Left Wing & Right Wing Span) */}
              <path
                d="M 80 56 
                   L 10 92 
                   L 10 102 
                   L 72 82 
                   L 72 120 
                   L 88 120 
                   L 88 82 
                   L 150 102 
                   L 150 92 Z"
                fill="url(#planeWingGrad)"
                stroke="#64748b"
                strokeWidth="1"
              />

              {/* Wing Leading Edge Polished Chrome De-Icing Slats */}
              <line x1="80" y1="56" x2="10" y2="92" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="80" y1="56" x2="150" y2="92" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />

              {/* Horizontal Tail Stabilizers (Elevators) */}
              <path
                d="M 80 126 
                   L 46 142 
                   L 46 148 
                   L 78 138 
                   L 82 138 
                   L 114 148 
                   L 114 142 Z"
                fill="url(#planeWingGrad)"
                stroke="#64748b"
                strokeWidth="0.8"
              />

              {/* UNDERWING TWIN TURBOFAN JET ENGINES */}
              {/* Left Jet Engine Nacelle */}
              <rect x="47" y="80" width="10" height="20" rx="3.5" fill="url(#planeEngineGrad)" stroke="#1e293b" strokeWidth="0.8" />
              <ellipse cx="52" cy="80" rx="5" ry="2.2" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.6" />
              {/* Spinning Fan Hub */}
              <circle cx="52" cy="80" r="1.5" fill="#facc15" />

              {/* Right Jet Engine Nacelle */}
              <rect x="103" y="80" width="10" height="20" rx="3.5" fill="url(#planeEngineGrad)" stroke="#1e293b" strokeWidth="0.8" />
              <ellipse cx="108" cy="80" rx="5" ry="2.2" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.6" />
              {/* Spinning Fan Hub */}
              <circle cx="108" cy="80" r="1.5" fill="#facc15" />

              {/* Main Sleek Aerodynamic Fuselage Tube */}
              <path
                d="M 80 16 
                   C 89 26, 92 48, 92 118 
                   L 80 144 
                   L 68 118 
                   C 68 48, 71 26, 80 16 Z"
                fill="url(#planeFuselageGrad)"
                stroke="#475569"
                strokeWidth="1.2"
              />

              {/* Airline Dorsal Fin & Tail Livery (Vertical Stabilizer) */}
              <path
                d="M 78 112 
                   L 82 112 
                   L 83 146 
                   L 77 146 Z"
                fill="url(#planeBlueLiveryGrad)"
                stroke="#0369a1"
                strokeWidth="0.8"
              />

              {/* Fuselage Gloss Specular Highlight Stripe */}
              <path
                d="M 76 24 C 74 42, 74 88, 75 118"
                stroke="rgba(255,255,255,0.75)"
                strokeWidth="1.8"
                strokeLinecap="round"
              />

              {/* Blue Royal Airline Speed Pinstripe */}
              <path
                d="M 80 34 
                   C 86 48, 88 78, 88 116"
                stroke="#0284c7"
                strokeWidth="1.5"
                fill="none"
              />

              {/* =============================================================== */}
              {/* COCKPIT WINDSHIELD & NATURAL ILLUMINATED PASSENGER WINDOWS       */}
              {/* =============================================================== */}
              {/* Cockpit Windshield Visor (Facing Forward) */}
              <path
                d="M 75 26 
                   C 78 24, 82 24, 85 26 
                   L 87 32 
                   L 73 32 Z"
                fill={isActive ? "url(#planeNaturalCabinGlow)" : "url(#planeTintedGlassGrad)"}
                stroke="#0f172a"
                strokeWidth="0.8"
              />
              <line x1="80" y1="25" x2="80" y2="32" stroke="#1e293b" strokeWidth="0.8" />

              {/* Row of Passenger Windows with Natural Warm Light Glow */}
              {[38, 46, 54, 62, 70, 78, 86, 94, 102].map((wy) => (
                <g key={`cabin-window-pair-${wy}`}>
                  {/* Left Side Cabin Window */}
                  <circle
                    cx="74"
                    cy={wy}
                    r="1.6"
                    fill={isActive ? "url(#planeNaturalCabinGlow)" : "#0284c7"}
                    stroke="#1e293b"
                    strokeWidth="0.4"
                  />
                  {/* Right Side Cabin Window */}
                  <circle
                    cx="86"
                    cy={wy}
                    r="1.6"
                    fill={isActive ? "url(#planeNaturalCabinGlow)" : "#0284c7"}
                    stroke="#1e293b"
                    strokeWidth="0.4"
                  />
                </g>
              ))}

              {/* =============================================================== */}
              {/* WINGTIP NAVIGATION BEACONS & STROBE LIGHTS                      */}
              {/* (Port = Red, Starboard = Green, Anti-Collision = Flashing White) */}
              {/* =============================================================== */}
              {/* Port (Left) Wingtip Red Navigation Light */}
              <circle cx="10" cy="97" r="2.2" fill={isActive ? "#ef4444" : "#991b1b"} />
              {/* Starboard (Right) Wingtip Green Navigation Light */}
              <circle cx="150" cy="97" r="2.2" fill={isActive ? "#22c55e" : "#15803d"} />

              {/* Tail White Anti-Collision Strobe Beacon */}
              <circle cx="80" cy="144" r="1.8" fill={isActive ? "#ffffff" : "#cbd5e1"} />

              {isActive && (
                <>
                  <circle cx="10" cy="97" r="5.5" fill="#ef4444" opacity="0.85" filter="blur(1.5px)" />
                  <circle cx="150" cy="97" r="5.5" fill="#22c55e" opacity="0.85" filter="blur(1.5px)" />
                  <circle cx="80" cy="144" r="4.5" fill="#ffffff" opacity="0.9" filter="blur(1.2px)" />
                </>
              )}
            </g>
          </svg>
        </motion.div>
      </ActiveMotionPortal>
    </div>
  );
};
