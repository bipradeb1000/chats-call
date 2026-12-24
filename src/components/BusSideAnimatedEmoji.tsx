import React, { useEffect, useState, useRef } from "react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";
import { motion, AnimatePresence } from "motion/react";

interface BusSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const BusSideAnimatedEmoji: React.FC<BusSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [showBrakeDust, setShowBrakeDust] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dustTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  const playBusAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. MODERN US TRANSIT BUS TURBO-DIESEL / HYBRID HUM
      const busOsc = ctx.createOscillator();
      const busGain = ctx.createGain();
      busOsc.type = "sawtooth";
      busOsc.frequency.setValueAtTime(32, now);
      busOsc.frequency.linearRampToValueAtTime(115, now + 0.5);
      busOsc.frequency.linearRampToValueAtTime(68, now + 1.2);
      busOsc.frequency.linearRampToValueAtTime(78, now + 3.8);

      busGain.gain.setValueAtTime(0.001, now);
      busGain.gain.linearRampToValueAtTime(0.055, now + 0.1);
      busGain.gain.setValueAtTime(0.055, now + 4.5);
      busGain.gain.linearRampToValueAtTime(0.0001, now + 5.2);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(240, now);
      filter.frequency.linearRampToValueAtTime(500, now + 0.8);

      busOsc.connect(filter);
      filter.connect(busGain);
      busGain.connect(ctx.destination);

      busOsc.start(now);
      busOsc.stop(now + 5.3);

      // 2. US TRANSIT AIR HORN ("HONK HONK!")
      const playBusHorn = (hornStart: number) => {
        const h1 = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const hGain = ctx.createGain();

        h1.type = "sawtooth";
        h2.type = "sawtooth";
        h1.frequency.setValueAtTime(311.13, hornStart); // Eb4
        h2.frequency.setValueAtTime(369.99, hornStart); // F#4

        hGain.gain.setValueAtTime(0.001, hornStart);
        hGain.gain.linearRampToValueAtTime(0.05, hornStart + 0.03);
        hGain.gain.setValueAtTime(0.05, hornStart + 0.22);
        hGain.gain.linearRampToValueAtTime(0.0001, hornStart + 0.28);

        h1.connect(hGain);
        h2.connect(hGain);
        hGain.connect(ctx.destination);

        h1.start(hornStart);
        h2.start(hornStart);
        h1.stop(hornStart + 0.32);
        h2.stop(hornStart + 0.32);
      };

      playBusHorn(now + 0.4);
      playBusHorn(now + 0.75);
      playBusHorn(now + 2.1);

      // 3. PNEUMATIC AIR BRAKE HISS & DISC SKID at 4.3s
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
      screechFilter.frequency.setValueAtTime(2400, screechStartTime);
      screechFilter.frequency.linearRampToValueAtTime(1100, screechStartTime + screechDuration * 0.8);
      screechFilter.Q.setValueAtTime(5.0, screechStartTime);

      const screechGain = ctx.createGain();
      screechGain.gain.setValueAtTime(0.001, screechStartTime);
      screechGain.gain.linearRampToValueAtTime(0.075, screechStartTime + 0.05);
      screechGain.gain.linearRampToValueAtTime(0.0001, screechStartTime + screechDuration);

      whiteNoise.connect(screechFilter);
      screechFilter.connect(screechGain);
      screechGain.connect(ctx.destination);

      whiteNoise.start(screechStartTime);
      whiteNoise.stop(screechStartTime + screechDuration + 0.05);

      activeAudioCleanupRef.current = () => {
        try {
          busOsc.stop();
          whiteNoise.stop();
          busGain.disconnect();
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
    playBusAudio();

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
      title="🚌 Tap to start modern U.S. public transit bus with front bike rack, roof CNG dome, LED destination matrix, drive right to left, and brake with air hiss"
    >
      <ActiveMotionPortal active={isActive} className="relative w-48 h-26 sm:w-56 sm:h-30 flex items-center justify-center overflow-visible">
        <motion.div
          key={`us-public-bus-run-${tapTrigger}`}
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
            className="w-full h-full filter drop-shadow-[0_10px_24px_rgba(0,0,0,0.5)] overflow-visible"
          >
            {/* Ground shadow */}
            <ellipse cx="105" cy="89" rx="96" ry="5.5" fill="rgba(0,0,0,0.42)" />

            <defs>
              {/* U.S. Transit Bus Modern Silver-Metallic & Deep Cyan Body Gradient */}
              <linearGradient id="usBusBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f1f5f9" />
                <stop offset="35%" stopColor="#cbd5e1" />
                <stop offset="42%" stopColor="#0284c7" />
                <stop offset="75%" stopColor="#0369a1" />
                <stop offset="100%" stopColor="#0c4a6e" />
              </linearGradient>

              {/* Aerodynamic Rooftop CNG / Battery Enclosure Dome Gradient */}
              <linearGradient id="usBusCngDomeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#94a3b8" />
                <stop offset="20%" stopColor="#e2e8f0" />
                <stop offset="60%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#64748b" />
              </linearGradient>

              {/* Tinted Panoramic Transit Window Glass */}
              <linearGradient id="usBusWindowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="60%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0369a1" />
              </linearGradient>

              {/* LED Headlight Beam Flare */}
              <linearGradient id="usBusHeadlightBeam" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.98)" />
                <stop offset="25%" stopColor="rgba(224,242,254,0.75)" />
                <stop offset="70%" stopColor="rgba(186,230,253,0.25)" />
                <stop offset="100%" stopColor="rgba(3,105,161,0)" />
              </linearGradient>

              {/* Heavy-Duty Polished Alcoa Transit Wheel Rim */}
              <radialGradient id="usBusRimGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="40%" stopColor="#cbd5e1" />
                <stop offset="80%" stopColor="#475569" />
                <stop offset="100%" stopColor="#0f172a" />
              </radialGradient>
            </defs>

            {/* ================= AERODYNAMIC ROOFTOP CNG / HYBRID POD ================= */}
            <g id="us-bus-roof-dome">
              {/* Streamlined Roofline Fairing Enclosure */}
              <path
                d="M 40 18 C 50 12, 160 12, 185 18 L 186 21 L 38 21 Z"
                fill="url(#usBusCngDomeGrad)"
                stroke="#64748b"
                strokeWidth="0.8"
              />
              {/* Roof AC Ventilation Louver Slits */}
              <line x1="85" y1="15" x2="115" y2="15" stroke="#334155" strokeWidth="1" />
              <line x1="85" y1="17" x2="115" y2="17" stroke="#334155" strokeWidth="1" />
              <line x1="130" y1="15" x2="160" y2="15" stroke="#334155" strokeWidth="1" />
              <line x1="130" y1="17" x2="160" y2="17" stroke="#334155" strokeWidth="1" />

              {/* Roof Amber & Red Clearance Marker LEDs */}
              <circle cx="28" cy="20" r="1.2" fill="#f59e0b" />
              <circle cx="65" cy="18" r="1.2" fill="#f59e0b" />
              <circle cx="110" cy="18" r="1.2" fill="#f59e0b" />
              <circle cx="155" cy="18" r="1.2" fill="#f59e0b" />
              <circle cx="198" cy="20" r="1.2" fill="#ef4444" />
            </g>

            {/* ================= MAIN LOW-FLOOR U.S. PUBLIC BUS BODY ================= */}
            {/* Low-Floor Aerodynamic Transit Shell (Facing Left) */}
            <path
              d="M 22 68 
                 C 20 48, 24 24, 34 20 
                 L 196 20 
                 C 200 20, 202 24, 202 30 
                 L 202 78 
                 L 182 78 
                 C 182 65, 158 65, 158 78 
                 L 74 78 
                 C 74 65, 50 65, 50 78 
                 L 22 78 Z"
              fill="url(#usBusBodyGrad)"
              stroke="#0369a1"
              strokeWidth="1.2"
            />

            {/* Modern Aerodynamic Front Windshield & Electronic Destination Sign */}
            {/* Destination Sign Box Housing */}
            <rect x="25" y="22" width="22" height="6.5" rx="1.5" fill="#090d16" stroke="#334155" strokeWidth="0.6" />
            {/* Amber Digital LED Matrix Destination Text */}
            <g transform="translate(26, 26.5)">
              <text
                x="10"
                y="0"
                fontSize="3.4"
                fontWeight="900"
                fontFamily="monospace"
                fill="#fbbf24"
                textAnchor="middle"
                className={isActive ? "animate-pulse" : ""}
              >
                42 METRO
              </text>
            </g>

            {/* Curved Front Driver Windshield */}
            <path
              d="M 24 30 L 46 30 L 46 54 L 22 54 C 21 44, 22 36, 24 30 Z"
              fill="url(#usBusWindowGrad)"
              stroke="#0f172a"
              strokeWidth="0.8"
            />
            {/* Windshield Glare Reflection */}
            <path d="M 26 33 L 42 51" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" />

            {/* Passenger Panoramic Side Windows (Low-Floor Large Glass) */}
            {/* Window 1 */}
            <rect x="49" y="30" width="22" height="24" rx="1" fill="url(#usBusWindowGrad)" stroke="#0f172a" strokeWidth="0.8" />
            <line x1="49" y1="36" x2="71" y2="36" stroke="#334155" strokeWidth="0.6" />
            {/* Window 2 (Center Section) */}
            <rect x="74" y="30" width="22" height="24" rx="1" fill="url(#usBusWindowGrad)" stroke="#0f172a" strokeWidth="0.8" />
            <line x1="74" y1="36" x2="96" y2="36" stroke="#334155" strokeWidth="0.6" />
            {/* Window 3 */}
            <rect x="99" y="30" width="22" height="24" rx="1" fill="url(#usBusWindowGrad)" stroke="#0f172a" strokeWidth="0.8" />
            <line x1="99" y1="36" x2="121" y2="36" stroke="#334155" strokeWidth="0.6" />
            {/* Window 4 */}
            <rect x="124" y="30" width="22" height="24" rx="1" fill="url(#usBusWindowGrad)" stroke="#0f172a" strokeWidth="0.8" />
            <line x1="124" y1="36" x2="146" y2="36" stroke="#334155" strokeWidth="0.6" />
            {/* Window 5 (Rear Window) */}
            <path
              d="M 149 30 L 198 30 C 199 30, 200 32, 200 36 L 200 54 L 149 54 Z"
              fill="url(#usBusWindowGrad)"
              stroke="#0f172a"
              strokeWidth="0.8"
            />
            <line x1="149" y1="36" x2="199" y2="36" stroke="#334155" strokeWidth="0.6" />

            {/* Interior Yellow Grab Handrails & Passenger Seat Silhouettes */}
            <line x1="52" y1="41" x2="194" y2="41" stroke="#eab308" strokeWidth="0.9" opacity="0.8" />
            <line x1="60" y1="36" x2="60" y2="52" stroke="#eab308" strokeWidth="0.8" opacity="0.7" />
            <line x1="85" y1="36" x2="85" y2="52" stroke="#eab308" strokeWidth="0.8" opacity="0.7" />
            <line x1="110" y1="36" x2="110" y2="52" stroke="#eab308" strokeWidth="0.8" opacity="0.7" />
            <line x1="135" y1="36" x2="135" y2="52" stroke="#eab308" strokeWidth="0.8" opacity="0.7" />

            {/* Automatic Passenger Bi-Fold Doors (Front & Center) */}
            <g id="us-bus-doors">
              {/* Front Boarding Door */}
              <rect x="49" y="30" width="11" height="42" fill="none" stroke="#0f172a" strokeWidth="1" />
              <line x1="54.5" y1="30" x2="54.5" y2="72" stroke="#0f172a" strokeWidth="1" />
              <line x1="54" y1="52" x2="54" y2="66" stroke="#eab308" strokeWidth="1.2" />

              {/* Center Exit Door */}
              <rect x="124" y="30" width="12" height="42" fill="none" stroke="#0f172a" strokeWidth="1" />
              <line x1="130" y1="30" x2="130" y2="72" stroke="#0f172a" strokeWidth="1" />
              <line x1="129.5" y1="52" x2="129.5" y2="66" stroke="#eab308" strokeWidth="1.2" />
            </g>

            {/* Modern Dynamic Transit Graphic Swirl Stripe (No logo/flags) */}
            <path
              d="M 22 62 C 60 62, 90 56, 140 56 C 170 56, 190 58, 202 58 L 202 62 C 180 62, 150 60, 120 60 C 70 60, 40 66, 22 66 Z"
              fill="#38bdf8"
              opacity="0.9"
            />
            <path
              d="M 22 67 C 60 67, 90 61, 140 61 C 170 61, 190 63, 202 63 L 202 65 C 180 65, 150 63, 120 63 C 70 63, 40 70, 22 70 Z"
              fill="#ffffff"
              opacity="0.7"
            />

            {/* Rear Diesel Engine Louver Cooling Vents */}
            <g transform="translate(186, 60)">
              <line x1="0" y1="0" x2="12" y2="0" stroke="#0f172a" strokeWidth="1.2" strokeLinecap="round" />
              <line x1="0" y1="3" x2="12" y2="3" stroke="#0f172a" strokeWidth="1.2" strokeLinecap="round" />
              <line x1="0" y1="6" x2="12" y2="6" stroke="#0f172a" strokeWidth="1.2" strokeLinecap="round" />
              <line x1="0" y1="9" x2="12" y2="9" stroke="#0f172a" strokeWidth="1.2" strokeLinecap="round" />
              <line x1="0" y1="12" x2="12" y2="12" stroke="#0f172a" strokeWidth="1.2" strokeLinecap="round" />
            </g>

            {/* Modern Projector LED Headlamps */}
            <g id="us-bus-headlamp">
              <rect x="20" y="58" width="5" height="12" rx="1.5" fill="#0f172a" stroke="#38bdf8" strokeWidth="0.6" />
              <circle cx="22.5" cy="61" r="2" fill={isActive ? "#ffffff" : "#e0f2fe"} />
              <circle cx="22.5" cy="67" r="1.8" fill={isActive ? "#38bdf8" : "#94a3b8"} />
              {/* Amber Side Turn Marker */}
              <circle cx="27" cy="64" r="1.5" fill="#f59e0b" className={isActive ? "animate-pulse" : ""} />
            </g>

            {/* Vertical LED Tail Lights */}
            <g id="us-bus-taillight">
              <rect x="199" y="58" width="3" height="14" rx="1" fill="#0f172a" />
              <rect x="199.5" y="60" width="2" height="4" rx="0.5" fill={isActive ? "#ef4444" : "#991b1b"} />
              <rect x="199.5" y="65" width="2" height="3" rx="0.5" fill="#f59e0b" />
              <rect x="199.5" y="69" width="2" height="2" rx="0.5" fill="#f8fafc" />
            </g>

            {/* Driver High-Mount "Bunny Ear" Side View Mirror */}
            <g id="us-bus-side-mirror">
              <path d="M 23 28 C 18 26, 12 28, 14 36 L 15 36" fill="none" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />
              <rect x="12" y="32" width="3.5" height="8" rx="1" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.5" />
            </g>

            {/* ================= ICONIC U.S. BUS FRONT BICYCLE RACK ================= */}
            <g id="us-bus-front-bike-rack" transform="translate(6, 64)">
              {/* Folded Stainless Steel Tubular Frame */}
              <path
                d="M 14 8 L 0 8 L 0 0 L 14 0"
                fill="none"
                stroke="#64748b"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <line x1="0" y1="4" x2="14" y2="4" stroke="#94a3b8" strokeWidth="1.2" />
              {/* Wheel Trays */}
              <rect x="2" y="-1" width="10" height="2" rx="0.8" fill="#334155" />
              <rect x="2" y="7" width="10" height="2" rx="0.8" fill="#334155" />
              {/* Spring Release Support Arm */}
              <line x1="6" y1="0" x2="6" y2="8" stroke="#ef4444" strokeWidth="1.2" />
              <circle cx="6" cy="4" r="1.5" fill="#ef4444" />
            </g>

            {/* Active Projector Forward Headlight Beam */}
            {isActive && (
              <g>
                <polygon points="20,58 -80,26 -80,95 20,72" fill="url(#usBusHeadlightBeam)" opacity="0.8" />
                <circle cx="22" cy="64" r="8" fill="#ffffff" opacity="0.95" filter="blur(2px)" />
                <circle cx="22" cy="64" r="18" fill="#38bdf8" opacity="0.45" filter="blur(4px)" />
              </g>
            )}

            {/* ================= FRONT TRANSIT WHEEL (x: 62, y: 78, r: 16) ================= */}
            <g transform="translate(62, 78)">
              {/* Rubber Low-Profile Transit Tyre */}
              <circle cx="0" cy="0" r="16" fill="#090d16" />
              <circle cx="0" cy="0" r="13" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
              {/* Rotating Alcoa Transit Alloy Rim */}
              <motion.g
                animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="10" fill="url(#usBusRimGrad)" stroke="#475569" strokeWidth="0.8" />
                {/* 8 Alcoa Ventilation Holes */}
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                  <circle
                    key={`front-vent-${deg}`}
                    cx={6.5 * Math.cos((deg * Math.PI) / 180)}
                    cy={6.5 * Math.sin((deg * Math.PI) / 180)}
                    r="1.2"
                    fill="#0f172a"
                  />
                ))}
                {/* Transit Center Hub Cap */}
                <circle cx="0" cy="0" r="3.5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="0" cy="0" r="1.5" fill="#0284c7" />
              </motion.g>
            </g>

            {/* ================= REAR TRANSIT WHEEL (x: 170, y: 78, r: 16) ================= */}
            <g transform="translate(170, 78)">
              <circle cx="0" cy="0" r="16" fill="#090d16" />
              <circle cx="0" cy="0" r="13" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
              <motion.g
                animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="10" fill="url(#usBusRimGrad)" stroke="#475569" strokeWidth="0.8" />
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                  <circle
                    key={`rear-vent-${deg}`}
                    cx={6.5 * Math.cos((deg * Math.PI) / 180)}
                    cy={6.5 * Math.sin((deg * Math.PI) / 180)}
                    r="1.2"
                    fill="#0f172a"
                  />
                ))}
                <circle cx="0" cy="0" r="3.5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="0" cy="0" r="1.5" fill="#0284c7" />
              </motion.g>
            </g>
          </svg>
        </motion.div>

        {/* Dynamic Brake Dust Smoke when stopping */}
        <AnimatePresence>
          {showBrakeDust && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible">
              {[
                { cx: 42, cy: 75, r: 8, delay: 0 },
                { cx: 62, cy: 70, r: 13, delay: 0.05 },
                { cx: 80, cy: 78, r: 10, delay: 0.1 },
                { cx: 150, cy: 76, r: 9, delay: 0.02 },
                { cx: 170, cy: 72, r: 14, delay: 0.08 },
                { cx: 188, cy: 80, r: 11, delay: 0.12 },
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
