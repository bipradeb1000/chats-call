import React, { useEffect, useState, useRef } from "react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";
import { motion, AnimatePresence } from "motion/react";

interface DeliveryTruckSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const DeliveryTruckSideAnimatedEmoji: React.FC<DeliveryTruckSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [showBrakeDust, setShowBrakeDust] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dustTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  const playCourierAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. HIGH-TECH ADVANCED ELECTRIC / TURBO COURIER DRIVETRAIN WHINE & HUM
      const evOsc = ctx.createOscillator();
      const motorOsc = ctx.createOscillator();
      const evGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      evOsc.type = "sine";
      motorOsc.type = "sawtooth";

      evOsc.frequency.setValueAtTime(140, now);
      evOsc.frequency.linearRampToValueAtTime(420, now + 0.4);
      evOsc.frequency.linearRampToValueAtTime(280, now + 1.2);
      evOsc.frequency.linearRampToValueAtTime(360, now + 3.8);

      motorOsc.frequency.setValueAtTime(45, now);
      motorOsc.frequency.linearRampToValueAtTime(140, now + 0.4);
      motorOsc.frequency.linearRampToValueAtTime(90, now + 1.2);
      motorOsc.frequency.linearRampToValueAtTime(110, now + 3.8);

      evGain.gain.setValueAtTime(0.001, now);
      evGain.gain.linearRampToValueAtTime(0.05, now + 0.1);
      evGain.gain.setValueAtTime(0.05, now + 4.5);
      evGain.gain.linearRampToValueAtTime(0.0001, now + 5.2);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(650, now);
      filter.frequency.linearRampToValueAtTime(1400, now + 0.8);

      evOsc.connect(filter);
      motorOsc.connect(filter);
      filter.connect(evGain);
      evGain.connect(ctx.destination);

      evOsc.start(now);
      motorOsc.start(now);
      evOsc.stop(now + 5.3);
      motorOsc.stop(now + 5.3);

      // 2. MODERN COURIER TRUCK ELECTRONIC DUAL HORN
      const playCourierHorn = (hornStart: number) => {
        const h1 = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const hGain = ctx.createGain();

        h1.type = "sine";
        h2.type = "triangle";
        h1.frequency.setValueAtTime(440, hornStart); // A4
        h2.frequency.setValueAtTime(554.37, hornStart); // C#5

        hGain.gain.setValueAtTime(0.001, hornStart);
        hGain.gain.linearRampToValueAtTime(0.05, hornStart + 0.02);
        hGain.gain.setValueAtTime(0.05, hornStart + 0.2);
        hGain.gain.linearRampToValueAtTime(0.0001, hornStart + 0.25);

        h1.connect(hGain);
        h2.connect(hGain);
        hGain.connect(ctx.destination);

        h1.start(hornStart);
        h2.start(hornStart);
        h1.stop(hornStart + 0.28);
        h2.stop(hornStart + 0.28);
      };

      playCourierHorn(now + 0.4);
      playCourierHorn(now + 0.7);
      playCourierHorn(now + 2.0);

      // 3. BRAKE FRICTION at 4.3s
      const screechStartTime = now + 4.3;
      const screechDuration = 0.7;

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
      screechFilter.frequency.setValueAtTime(2800, screechStartTime);
      screechFilter.frequency.linearRampToValueAtTime(1400, screechStartTime + screechDuration * 0.8);
      screechFilter.Q.setValueAtTime(5.5, screechStartTime);

      const screechGain = ctx.createGain();
      screechGain.gain.setValueAtTime(0.001, screechStartTime);
      screechGain.gain.linearRampToValueAtTime(0.065, screechStartTime + 0.04);
      screechGain.gain.linearRampToValueAtTime(0.0001, screechStartTime + screechDuration);

      whiteNoise.connect(screechFilter);
      screechFilter.connect(screechGain);
      screechGain.connect(ctx.destination);

      whiteNoise.start(screechStartTime);
      whiteNoise.stop(screechStartTime + screechDuration + 0.05);

      activeAudioCleanupRef.current = () => {
        try {
          evOsc.stop();
          motorOsc.stop();
          whiteNoise.stop();
          evGain.disconnect();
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
    playCourierAudio();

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
      title="🚚 Tap to start advanced electric courier delivery van with LED lightbar, aero cargo box, drive right to left, and brake with tyre dust"
    >
      <ActiveMotionPortal active={isActive} className="relative w-46 h-26 sm:w-54 sm:h-30 flex items-center justify-center overflow-visible">
        <motion.div
          key={`advance-courier-truck-run-${tapTrigger}`}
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
            viewBox="0 0 200 95"
            className="w-full h-full filter drop-shadow-[0_10px_24px_rgba(0,0,0,0.5)] overflow-visible"
          >
            {/* Ground shadow */}
            <ellipse cx="100" cy="89" rx="90" ry="5.5" fill="rgba(0,0,0,0.42)" />

            <defs>
              {/* High-Tech Arctic White & Cyan Energy Body Gradient */}
              <linearGradient id="courierBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="50%" stopColor="#f1f5f9" />
                <stop offset="100%" stopColor="#cbd5e1" />
              </linearGradient>

              {/* Electric Cyan / Teal High-Speed Accent Gradient */}
              <linearGradient id="courierTealGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#06b6d4" />
                <stop offset="50%" stopColor="#0ea5e9" />
                <stop offset="100%" stopColor="#0284c7" />
              </linearGradient>

              {/* Tinted High-Visibility Glass Gradient */}
              <linearGradient id="courierGlassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="60%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0891b2" />
              </linearGradient>

              {/* Advanced LED Headlight Beam */}
              <linearGradient id="courierHeadlightBeam" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.98)" />
                <stop offset="25%" stopColor="rgba(207,250,254,0.75)" />
                <stop offset="70%" stopColor="rgba(165,243,252,0.25)" />
                <stop offset="100%" stopColor="rgba(6,182,212,0)" />
              </linearGradient>

              {/* Modern Aerodynamic Aero-Cover Wheel Rim */}
              <radialGradient id="courierRimGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="40%" stopColor="#e2e8f0" />
                <stop offset="75%" stopColor="#475569" />
                <stop offset="100%" stopColor="#0f172a" />
              </radialGradient>
            </defs>

            {/* ================= AERODYNAMIC ROOFTOP FAIRING & SOLAR PANELS ================= */}
            <g id="courier-roof-aero">
              {/* Cab-to-Cargo Roof Wind Deflector Fairing */}
              <path d="M 28 20 C 38 15, 60 14, 75 16 L 75 22 L 28 22 Z" fill="#0f172a" />
              {/* Cargo Box Roof Solar Panel Cells */}
              <rect x="85" y="15" width="40" height="3" rx="1" fill="#0284c7" stroke="#0f172a" strokeWidth="0.5" />
              <rect x="135" y="15" width="40" height="3" rx="1" fill="#0284c7" stroke="#0f172a" strokeWidth="0.5" />
              {/* Roof Amber Clearance LEDs */}
              <circle cx="26" cy="22" r="1.2" fill="#06b6d4" />
              <circle cx="80" cy="17" r="1.2" fill="#f59e0b" />
              <circle cx="130" cy="17" r="1.2" fill="#f59e0b" />
              <circle cx="188" cy="17" r="1.2" fill="#ef4444" />
            </g>

            {/* ================= MAIN COURIER VEHICLE BODY ================= */}
            {/* Aerodynamic Integrated Cab & High-Cube Composite Cargo Body (Facing Left) */}
            <path
              d="M 18 64 
                 C 16 46, 20 25, 30 22 
                 L 75 20 
                 L 190 18 
                 C 194 18, 196 22, 196 28 
                 L 196 78 
                 L 174 78 
                 C 174 65, 148 65, 148 78 
                 L 76 78 
                 C 76 65, 50 65, 50 78 
                 L 18 78 Z"
              fill="url(#courierBodyGrad)"
              stroke="#cbd5e1"
              strokeWidth="1.2"
            />

            {/* High-Tech Black Lower Impact Body Cladding */}
            <path d="M 18 73 L 50 73 L 50 78 L 18 78 Z" fill="#0f172a" />
            <path d="M 76 74 L 148 74 L 148 78 L 76 78 Z" fill="#0f172a" />
            <path d="M 174 73 L 196 73 L 196 78 L 174 78 Z" fill="#0f172a" />

            {/* Futuristic Wrap-Around Panoramic Windshield & Driver Cab Window */}
            <path
              d="M 22 30 L 46 28 L 70 28 L 70 54 L 20 54 C 18 44, 20 36, 22 30 Z"
              fill="url(#courierGlassGrad)"
              stroke="#0f172a"
              strokeWidth="0.8"
            />
            {/* Windshield Reflection Sweep */}
            <path d="M 24 33 L 42 50" stroke="rgba(255,255,255,0.5)" strokeWidth="1.6" strokeLinecap="round" />

            {/* Ergonomic Driver Sliding Pocket Door */}
            <rect x="46" y="28" width="24" height="46" fill="none" stroke="#0f172a" strokeWidth="1" />
            {/* Low-Entry Driver Step */}
            <rect x="52" y="74" width="12" height="2" rx="0.5" fill="#38bdf8" />
            {/* Flush Vertical Door Handle */}
            <rect x="66" y="52" width="1.5" height="6" rx="0.5" fill="#0f172a" />

            {/* High-Tech Electric Courier Dynamic Velocity Stripe (NO logos or flags) */}
            <path
              d="M 18 60 
                 C 45 60, 65 54, 110 54 
                 C 145 54, 175 56, 196 56 
                 L 196 61 
                 C 175 61, 145 58, 110 58 
                 C 65 58, 45 64, 18 64 Z"
              fill="url(#courierTealGrad)"
            />
            <path
              d="M 30 65 C 60 65, 80 60, 120 60 C 155 60, 180 62, 196 62 L 196 63.5 C 180 63.5, 155 61.5, 120 61.5 C 80 61.5, 60 66.5, 30 66.5 Z"
              fill="#ffffff"
              opacity="0.9"
            />

            {/* High-Cube Rear Cargo Box Composite Panels & Roll-Up Door Seams */}
            <g id="courier-cargo-panels">
              {/* Vertical Structural Rib Lines */}
              <line x1="105" y1="20" x2="105" y2="73" stroke="#e2e8f0" strokeWidth="0.8" />
              <line x1="140" y1="20" x2="140" y2="73" stroke="#e2e8f0" strokeWidth="0.8" />
              <line x1="175" y1="20" x2="175" y2="73" stroke="#e2e8f0" strokeWidth="0.8" />

              {/* Rear Roll-Up Shutter Frame */}
              <rect x="188" y="24" width="7" height="50" fill="none" stroke="#0f172a" strokeWidth="0.8" />
              <line x1="188" y1="32" x2="195" y2="32" stroke="#94a3b8" strokeWidth="0.6" />
              <line x1="188" y1="40" x2="195" y2="40" stroke="#94a3b8" strokeWidth="0.6" />
              <line x1="188" y1="48" x2="195" y2="48" stroke="#94a3b8" strokeWidth="0.6" />
              <line x1="188" y1="56" x2="195" y2="56" stroke="#94a3b8" strokeWidth="0.6" />
              <line x1="188" y1="64" x2="195" y2="64" stroke="#94a3b8" strokeWidth="0.6" />

              {/* Rear Integrated Heavy-Duty Step Bumper */}
              <rect x="194" y="74" width="4" height="4" rx="1" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.5" />
            </g>

            {/* Modern Full-Width LED Headlight Strip & Projector */}
            <g id="courier-headlamp">
              <rect x="16" y="56" width="6" height="10" rx="2" fill="#0f172a" stroke="#06b6d4" strokeWidth="0.8" />
              <circle cx="19" cy="59" r="2" fill={isActive ? "#ffffff" : "#cffafe"} />
              <circle cx="19" cy="63" r="1.6" fill={isActive ? "#06b6d4" : "#67e8f9"} />
              {/* Full-width continuous LED DRL Lightbar */}
              <line x1="17" y1="55" x2="24" y2="55" stroke={isActive ? "#ffffff" : "#06b6d4"} strokeWidth="1.2" strokeLinecap="round" />
            </g>

            {/* Rear Modern Vertical LED Blade Taillights */}
            <g id="courier-taillight">
              <rect x="194" y="56" width="2.5" height="14" rx="1" fill="#0f172a" />
              <rect x="194.5" y="57" width="1.5" height="6" rx="0.5" fill={isActive ? "#ef4444" : "#991b1b"} />
              <rect x="194.5" y="64" width="1.5" height="4" rx="0.5" fill="#f59e0b" />
            </g>

            {/* Aerodynamic Digital Camera / Side Mirror Pod */}
            <g id="courier-side-mirror">
              <path d="M 21 28 C 16 26, 12 28, 14 34 L 15 34" fill="none" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />
              <rect x="11" y="30" width="4" height="6" rx="1" fill="#0f172a" stroke="#06b6d4" strokeWidth="0.5" />
              <circle cx="13" cy="33" r="1" fill="#38bdf8" />
            </g>

            {/* Active LED Forward Headlight Beam Flare */}
            {isActive && (
              <g>
                <polygon points="16,56 -80,24 -80,95 16,68" fill="url(#courierHeadlightBeam)" opacity="0.8" />
                <circle cx="18" cy="60" r="8" fill="#ffffff" opacity="0.95" filter="blur(2px)" />
                <circle cx="18" cy="60" r="18" fill="#06b6d4" opacity="0.45" filter="blur(4px)" />
              </g>
            )}

            {/* ================= FRONT AERO ALLOY WHEEL (x: 63, y: 78, r: 15) ================= */}
            <g transform="translate(63, 78)">
              {/* Low-Rolling-Resistance Rubber Tyre */}
              <circle cx="0" cy="0" r="15" fill="#090d16" />
              <circle cx="0" cy="0" r="12" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
              {/* Rotating Aerodynamic EV Wheel Cover Rim */}
              <motion.g
                animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="9.5" fill="url(#courierRimGrad)" stroke="#475569" strokeWidth="0.8" />
                {/* 5 Aero Blade Inserts */}
                {[0, 72, 144, 216, 288].map((deg) => (
                  <g key={`courier-fblade-${deg}`} transform={`rotate(${deg})`}>
                    <polygon points="-1,-8.5 1,-8.5 2,-3 -2,-3" fill="#0f172a" />
                    <line x1="0" y1="-8.5" x2="0" y2="-3" stroke="#06b6d4" strokeWidth="0.8" />
                  </g>
                ))}
                {/* Center Hub */}
                <circle cx="0" cy="0" r="3.2" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="0" cy="0" r="1.4" fill="#06b6d4" />
              </motion.g>
            </g>

            {/* ================= REAR AERO ALLOY WHEEL (x: 161, y: 78, r: 15) ================= */}
            <g transform="translate(161, 78)">
              <circle cx="0" cy="0" r="15" fill="#090d16" />
              <circle cx="0" cy="0" r="12" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
              <motion.g
                animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="9.5" fill="url(#courierRimGrad)" stroke="#475569" strokeWidth="0.8" />
                {[0, 72, 144, 216, 288].map((deg) => (
                  <g key={`courier-rblade-${deg}`} transform={`rotate(${deg})`}>
                    <polygon points="-1,-8.5 1,-8.5 2,-3 -2,-3" fill="#0f172a" />
                    <line x1="0" y1="-8.5" x2="0" y2="-3" stroke="#06b6d4" strokeWidth="0.8" />
                  </g>
                ))}
                <circle cx="0" cy="0" r="3.2" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="0" cy="0" r="1.4" fill="#06b6d4" />
              </motion.g>
            </g>
          </svg>
        </motion.div>

        {/* Dynamic Brake Dust Smoke when stopping */}
        <AnimatePresence>
          {showBrakeDust && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible">
              {[
                { cx: 43, cy: 75, r: 8, delay: 0 },
                { cx: 63, cy: 70, r: 13, delay: 0.05 },
                { cx: 81, cy: 78, r: 10, delay: 0.1 },
                { cx: 141, cy: 76, r: 9, delay: 0.02 },
                { cx: 161, cy: 72, r: 14, delay: 0.08 },
                { cx: 179, cy: 80, r: 11, delay: 0.12 },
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
                    left: `calc(50% - 100px + ${p.cx}px)`,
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
