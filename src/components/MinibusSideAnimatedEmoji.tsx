import React, { useEffect, useState, useRef } from "react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";
import { motion, AnimatePresence } from "motion/react";

interface MinibusSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const MinibusSideAnimatedEmoji: React.FC<MinibusSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [showBrakeDust, setShowBrakeDust] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dustTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  const playLuxuryBusAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. SMOOTH LUXURY MOTORCOACH V8 TURBO ENGINE HUM
      const coachOsc = ctx.createOscillator();
      const subOsc = ctx.createOscillator();
      const coachGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      coachOsc.type = "sawtooth";
      subOsc.type = "triangle";

      coachOsc.frequency.setValueAtTime(36, now);
      coachOsc.frequency.linearRampToValueAtTime(125, now + 0.4);
      coachOsc.frequency.linearRampToValueAtTime(75, now + 1.2);
      coachOsc.frequency.linearRampToValueAtTime(88, now + 3.8);

      subOsc.frequency.setValueAtTime(72, now);
      subOsc.frequency.linearRampToValueAtTime(250, now + 0.4);
      subOsc.frequency.linearRampToValueAtTime(150, now + 1.2);
      subOsc.frequency.linearRampToValueAtTime(176, now + 3.8);

      coachGain.gain.setValueAtTime(0.001, now);
      coachGain.gain.linearRampToValueAtTime(0.05, now + 0.1);
      coachGain.gain.setValueAtTime(0.05, now + 4.5);
      coachGain.gain.linearRampToValueAtTime(0.0001, now + 5.2);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(280, now);
      filter.frequency.linearRampToValueAtTime(600, now + 0.8);

      coachOsc.connect(filter);
      subOsc.connect(filter);
      filter.connect(coachGain);
      coachGain.connect(ctx.destination);

      coachOsc.start(now);
      subOsc.start(now);
      coachOsc.stop(now + 5.3);
      subOsc.stop(now + 5.3);

      // 2. LUXURY COACH HARMONIC DUAL AIR HORN
      const playLuxuryHorn = (hornStart: number) => {
        const h1 = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const hGain = ctx.createGain();

        h1.type = "sawtooth";
        h2.type = "triangle";
        h1.frequency.setValueAtTime(349.23, hornStart); // F4
        h2.frequency.setValueAtTime(440.0, hornStart); // A4

        hGain.gain.setValueAtTime(0.001, hornStart);
        hGain.gain.linearRampToValueAtTime(0.055, hornStart + 0.02);
        hGain.gain.setValueAtTime(0.055, hornStart + 0.24);
        hGain.gain.linearRampToValueAtTime(0.0001, hornStart + 0.3);

        h1.connect(hGain);
        h2.connect(hGain);
        hGain.connect(ctx.destination);

        h1.start(hornStart);
        h2.start(hornStart);
        h1.stop(hornStart + 0.32);
        h2.stop(hornStart + 0.32);
      };

      playLuxuryHorn(now + 0.4);
      playLuxuryHorn(now + 0.75);
      playLuxuryHorn(now + 2.0);

      // 3. AIR BRAKE HISS & DISC BRAKE FRICTION at 4.3s
      const screechStartTime = now + 4.3;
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
      screechFilter.frequency.setValueAtTime(2600, screechStartTime);
      screechFilter.frequency.linearRampToValueAtTime(1200, screechStartTime + screechDuration * 0.8);
      screechFilter.Q.setValueAtTime(5.5, screechStartTime);

      const screechGain = ctx.createGain();
      screechGain.gain.setValueAtTime(0.001, screechStartTime);
      screechGain.gain.linearRampToValueAtTime(0.07, screechStartTime + 0.04);
      screechGain.gain.linearRampToValueAtTime(0.0001, screechStartTime + screechDuration);

      whiteNoise.connect(screechFilter);
      screechFilter.connect(screechGain);
      screechGain.connect(ctx.destination);

      whiteNoise.start(screechStartTime);
      whiteNoise.stop(screechStartTime + screechDuration + 0.05);

      activeAudioCleanupRef.current = () => {
        try {
          coachOsc.stop();
          subOsc.stop();
          whiteNoise.stop();
          coachGain.disconnect();
          screechGain.disconnect();
        } catch {}
      };
    } catch {}
  };

  useEffect(() => {
    if (tapTrigger === 0) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (dustTimeoutRef.current) clearTimeout(dustTimeoutRef.current);

    setIsActive(true);
    setShowBrakeDust(false);
    playLuxuryBusAudio();

    dustTimeoutRef.current = setTimeout(() => {
      setShowBrakeDust(true);
    }, 4300);

    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
      setShowBrakeDust(false);
    }, 5500);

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
    <motion.div
      onClick={(e) => {
        e.stopPropagation();
        onTap();
      }}
      whileTap={{ scale: 0.94 }}
      whileHover={{ scale: 1.04 }}
      className={`relative inline-flex items-center justify-center cursor-pointer select-none group my-2 ${className}`}
      title="🚐 Tap to start luxury touring motorcoach with panoramic tinted glass, chrome luggage bays, drive right to left, and brake with tyre dust"
    >
      <ActiveMotionPortal active={isActive} className="relative w-48 h-26 sm:w-56 sm:h-30 flex items-center justify-center overflow-visible">
        <motion.div
          key={`luxury-bus-run-${tapTrigger}`}
          animate={
            isActive
              ? {
                  x: ["0vw", "1vw", "-30vw", "-120vw", "120vw", "30vw", "0vw", "-1.5vw", "0vw"],
                  y: [0, -0.8, 1, 0, 0, 1, -2, 1, 0],
                  rotate: [0, 0.8, -1.2, -1.2, -1.2, -1.2, 2.2, -0.8, 0],
                  opacity: [1, 1, 0, 0, 1, 1],
                }
              : { x: "0vw", y: 0, rotate: 0, opacity: 1 }
          }
          transition={
            isActive
              ? {
                  duration: 5.4,
                  times: [0, 0.05, 0.25, 0.44, 0.46, 0.68, 0.81, 0.89, 1],
                  ease: "easeInOut",
                  opacity: { duration: 5.4, times: [0, 0.438, 0.44, 0.46, 0.462, 1], ease: "linear" },
                }
              : { duration: 0.3 }
          }
          className="relative w-full h-full flex items-center justify-center will-change-transform"
        >
          <svg
            viewBox="0 0 210 95"
            className="w-full h-full filter drop-shadow-[0_10px_24px_rgba(0,0,0,0.55)] overflow-visible"
          >
            {/* Ground shadow */}
            <ellipse cx="105" cy="89" rx="98" ry="5.5" fill="rgba(0,0,0,0.45)" />

            <defs>
              {/* Luxury Coach Metallic Obsidian & Champagne Gold Body Gradient */}
              <linearGradient id="luxuryBusBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="25%" stopColor="#1e293b" />
                <stop offset="60%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#020617" />
              </linearGradient>

              {/* Luxury Champagne Gold Metallic Swirl Accent */}
              <linearGradient id="luxuryGoldAccentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="50%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#ca8a04" />
              </linearGradient>

              {/* Tinted Panoramic Continuous Flush Privacy Glass */}
              <linearGradient id="luxuryBusGlassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#020617" />
                <stop offset="40%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>

              {/* Polished Chrome Lower Bay Gradient */}
              <linearGradient id="luxuryChromeBayGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor="#e2e8f0" />
                <stop offset="70%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#475569" />
              </linearGradient>

              {/* Laser Matrix LED Headlight Beam */}
              <linearGradient id="luxuryBusHeadlightBeam" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.98)" />
                <stop offset="25%" stopColor="rgba(254,240,138,0.75)" />
                <stop offset="70%" stopColor="rgba(250,204,21,0.25)" />
                <stop offset="100%" stopColor="rgba(234,179,8,0)" />
              </linearGradient>

              {/* Mirror-Polished Chrome 10-Hole Luxury Wheel Rim */}
              <radialGradient id="luxuryBusRimGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="40%" stopColor="#f1f5f9" />
                <stop offset="75%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#1e293b" />
              </radialGradient>
            </defs>

            {/* ================= ROOF SATELLITE & AERODYNAMIC AC UNITS ================= */}
            <g id="luxury-bus-roof-pods">
              {/* Front Aerodynamic Wind Fairing */}
              <path d="M 46 16 C 56 12, 185 12, 195 16 L 194 19 L 44 19 Z" fill="#1e293b" stroke="#334155" strokeWidth="0.8" />
              {/* Satellite Dome */}
              <ellipse cx="65" cy="14" rx="7" ry="2.5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.6" />
              {/* Climate Control AC Unit Pods */}
              <rect x="95" y="13" width="36" height="4.5" rx="2" fill="#334155" stroke="#475569" strokeWidth="0.6" />
              <line x1="98" y1="15" x2="128" y2="15" stroke="#0f172a" strokeWidth="1" />
              <rect x="145" y="13" width="36" height="4.5" rx="2" fill="#334155" stroke="#475569" strokeWidth="0.6" />
              <line x1="148" y1="15" x2="178" y2="15" stroke="#0f172a" strokeWidth="1" />

              {/* Teardrop Amber Roof Clearance LEDs */}
              <circle cx="28" cy="18" r="1.2" fill="#eab308" />
              <circle cx="70" cy="16" r="1.2" fill="#eab308" />
              <circle cx="120" cy="16" r="1.2" fill="#eab308" />
              <circle cx="170" cy="16" r="1.2" fill="#eab308" />
              <circle cx="200" cy="18" r="1.2" fill="#ef4444" />
            </g>

            {/* ================= MAIN HIGH-DECK LUXURY COACH BODY ================= */}
            {/* Aerodynamic High-Deck Body Shell (Facing Left) */}
            <path
              d="M 20 66 
                 C 18 46, 22 22, 34 18 
                 L 198 18 
                 C 202 18, 204 22, 204 28 
                 L 204 78 
                 L 182 78 
                 C 182 65, 156 65, 156 78 
                 L 74 78 
                 C 74 65, 48 65, 48 78 
                 L 20 78 Z"
              fill="url(#luxuryBusBodyGrad)"
              stroke="#0f172a"
              strokeWidth="1.2"
            />

            {/* Panoramic Continuous Flush Dark-Tinted Privacy Window Canopy */}
            {/* Grand Slanted Front Driver Windshield */}
            <path
              d="M 22 28 L 48 26 L 48 52 L 20 52 C 19 42, 20 34, 22 28 Z"
              fill="url(#luxuryBusGlassGrad)"
              stroke="#0f172a"
              strokeWidth="0.8"
            />
            {/* Glass High-Gloss Curved Reflection Beam */}
            <path d="M 24 30 L 44 48" stroke="rgba(255,255,255,0.4)" strokeWidth="1.8" strokeLinecap="round" />

            {/* Continuous Passenger Observation Windows (Flush High-Gloss Glass) */}
            <path
              d="M 50 26 L 200 26 C 202 26, 203 28, 203 32 L 203 52 L 50 52 Z"
              fill="url(#luxuryBusGlassGrad)"
              stroke="#0f172a"
              strokeWidth="0.8"
            />

            {/* Subtle Interior Warm Mood Lighting Glow & Luxury Headrest Silhouettes */}
            <g opacity="0.6">
              {[58, 76, 94, 112, 130, 148, 166, 184].map((x) => (
                <g key={`luxury-seat-${x}`}>
                  <circle cx={x} cy="36" r="3.2" fill="#fef08a" opacity="0.4" />
                  <rect x={x - 3} y="39" width="6" height="5" rx="1.5" fill="#fef08a" opacity="0.3" />
                  {/* Executive Headrest Silhouette */}
                  <rect x={x - 2} y="35" width="4" height="4" rx="1" fill="#0f172a" />
                </g>
              ))}
            </g>

            {/* Flush Chrome Window Separator Pillars */}
            {[68, 86, 104, 122, 140, 158, 176, 194].map((x) => (
              <line key={`pillar-${x}`} x1={x} y1="26" x2={x} y2="52" stroke="#334155" strokeWidth="0.8" />
            ))}

            {/* Luxury Passenger Entrance Door (Right behind front wheel/driver) */}
            <rect x="26" y="28" width="16" height="46" fill="none" stroke="#0f172a" strokeWidth="1" />
            <rect x="40" y="56" width="1.5" height="4" rx="0.5" fill="#eab308" />

            {/* Champagne Gold Sweeping Luxury Coach Accent Swirl (NO logos or flags) */}
            <path
              d="M 20 62 
                 C 55 62, 85 54, 135 54 
                 C 165 54, 185 56, 204 56 
                 L 204 60 
                 C 185 60, 165 58, 135 58 
                 C 85 58, 55 66, 20 66 Z"
              fill="url(#luxuryGoldAccentGrad)"
            />
            <path
              d="M 30 67 C 65 67, 95 60, 145 60 C 175 60, 195 62, 204 62 L 204 63.5 C 195 63.5, 175 61.5, 145 61.5 C 95 61.5, 65 68.5, 30 68.5 Z"
              fill="#ffffff"
              opacity="0.8"
            />

            {/* ================= LOWER UNDER-FLOOR LUGGAGE BAYS ================= */}
            <g id="luxury-luggage-bays">
              {/* Chrome Bay Paneling */}
              <rect x="74" y="58" width="78" height="16" fill="url(#luxuryChromeBayGrad)" stroke="#1e293b" strokeWidth="0.8" />
              {/* 3 Pantograph Luggage Bay Doors with Flush Latches */}
              <line x1="100" y1="58" x2="100" y2="74" stroke="#0f172a" strokeWidth="1.2" />
              <line x1="126" y1="58" x2="126" y2="74" stroke="#0f172a" strokeWidth="1.2" />
              {/* Flush Handles */}
              <rect x="85" y="65" width="6" height="2" rx="0.5" fill="#0f172a" />
              <rect x="111" y="65" width="6" height="2" rx="0.5" fill="#0f172a" />
              <rect x="137" y="65" width="6" height="2" rx="0.5" fill="#0f172a" />
            </g>

            {/* Aerodynamic Lower Skirts & Side LED Amber Marker Lights */}
            <circle cx="34" cy="72" r="1.2" fill="#f59e0b" />
            <circle cx="87" cy="72" r="1.2" fill="#f59e0b" />
            <circle cx="113" cy="72" r="1.2" fill="#f59e0b" />
            <circle cx="139" cy="72" r="1.2" fill="#f59e0b" />
            <circle cx="196" cy="72" r="1.2" fill="#ef4444" />

            {/* Modern Multibeam Laser LED Headlamps */}
            <g id="luxury-bus-headlamp">
              <rect x="18" y="56" width="6" height="12" rx="2" fill="#0f172a" stroke="#eab308" strokeWidth="0.8" />
              <circle cx="21" cy="59" r="2" fill={isActive ? "#ffffff" : "#fef08a"} />
              <circle cx="21" cy="65" r="1.8" fill={isActive ? "#fef08a" : "#ca8a04"} />
              {/* Curved Daytime Running Light Wing */}
              <path d="M 23 57 Q 26 62 23 67" fill="none" stroke={isActive ? "#ffffff" : "#fef08a"} strokeWidth="1" />
            </g>

            {/* Sleek Vertical LED Taillights */}
            <g id="luxury-bus-taillight">
              <rect x="201" y="56" width="3" height="16" rx="1" fill="#0f172a" />
              <rect x="201.5" y="58" width="2" height="6" rx="0.6" fill={isActive ? "#ef4444" : "#991b1b"} />
              <rect x="201.5" y="66" width="2" height="4" rx="0.6" fill="#f59e0b" />
            </g>

            {/* Aerodynamic Luxury Side Mirror with Heated Glass */}
            <g id="luxury-bus-side-mirror">
              <path d="M 21 26 C 16 24, 10 26, 12 34 L 13 34" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
              <rect x="10" y="30" width="3.5" height="9" rx="1.2" fill="#1e293b" stroke="#eab308" strokeWidth="0.6" />
            </g>

            {/* Active Multibeam Headlight Forward Beam Flare */}
            {isActive && (
              <g>
                <polygon points="18,56 -80,24 -80,95 18,70" fill="url(#luxuryBusHeadlightBeam)" opacity="0.8" />
                <circle cx="20" cy="62" r="8" fill="#ffffff" opacity="0.95" filter="blur(2px)" />
                <circle cx="20" cy="62" r="18" fill="#fef08a" opacity="0.45" filter="blur(4px)" />
              </g>
            )}

            {/* ================= FRONT CHROME LUXURY WHEEL (x: 60, y: 78, r: 16) ================= */}
            <g transform="translate(60, 78)">
              {/* Low-Profile Luxury Coach Tyre */}
              <circle cx="0" cy="0" r="16" fill="#090d16" />
              <circle cx="0" cy="0" r="13" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
              {/* Rotating Mirror-Polished Chrome 10-Hole Coach Rim */}
              <motion.g
                animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="10" fill="url(#luxuryBusRimGrad)" stroke="#64748b" strokeWidth="0.8" />
                {/* 10 Polished Luxury Coach Ventilation Holes */}
                {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
                  <circle
                    key={`lux-front-${deg}`}
                    cx={6.5 * Math.cos((deg * Math.PI) / 180)}
                    cy={6.5 * Math.sin((deg * Math.PI) / 180)}
                    r="1.1"
                    fill="#0f172a"
                  />
                ))}
                {/* Polished Chrome Center Hub Dome with Gold Accent */}
                <circle cx="0" cy="0" r="3.5" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="0" cy="0" r="1.5" fill="#eab308" />
              </motion.g>
            </g>

            {/* ================= REAR CHROME LUXURY TANDEM WHEELS (x: 168, y: 78, r: 16) ================= */}
            <g transform="translate(168, 78)">
              <circle cx="0" cy="0" r="16" fill="#090d16" />
              <circle cx="0" cy="0" r="13" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
              <motion.g
                animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="10" fill="url(#luxuryBusRimGrad)" stroke="#64748b" strokeWidth="0.8" />
                {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
                  <circle
                    key={`lux-rear-${deg}`}
                    cx={6.5 * Math.cos((deg * Math.PI) / 180)}
                    cy={6.5 * Math.sin((deg * Math.PI) / 180)}
                    r="1.1"
                    fill="#0f172a"
                  />
                ))}
                <circle cx="0" cy="0" r="3.5" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="0" cy="0" r="1.5" fill="#eab308" />
              </motion.g>
            </g>
          </svg>
        </motion.div>

        {/* Dynamic Brake Dust Smoke when stopping */}
        <AnimatePresence>
          {showBrakeDust && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible">
              {[
                { cx: 40, cy: 75, r: 8, delay: 0 },
                { cx: 60, cy: 70, r: 13, delay: 0.05 },
                { cx: 78, cy: 78, r: 10, delay: 0.1 },
                { cx: 148, cy: 76, r: 9, delay: 0.02 },
                { cx: 168, cy: 72, r: 14, delay: 0.08 },
                { cx: 186, cy: 80, r: 11, delay: 0.12 },
              ].map((p, idx) => (
                <motion.div
                  key={`dust-${idx}`}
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
                    left: `calc(50% - 105px + ${p.cx}px)`,
                    top: `calc(50% - 47px + ${p.cy}px)`,
                  }}
                />
              ))}
            </div>
          )}
        </AnimatePresence>
      </ActiveMotionPortal>
    </motion.div>
  );
};
