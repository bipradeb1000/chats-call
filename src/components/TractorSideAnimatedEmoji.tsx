import React, { useEffect, useState, useRef } from "react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";
import { motion, AnimatePresence } from "motion/react";

interface TractorSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const TractorSideAnimatedEmoji: React.FC<TractorSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [showBrakeDust, setShowBrakeDust] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dustTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  const playTractorAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. INDIAN DIESEL TRACTOR ENGINE RHYTHMIC CHUGGING ("Dhug-Dhug-Dhug")
      const engineOsc1 = ctx.createOscillator();
      const engineOsc2 = ctx.createOscillator();
      const engineGain = ctx.createGain();
      const engineFilter = ctx.createBiquadFilter();

      engineOsc1.type = "sawtooth";
      engineOsc2.type = "square";

      // Heavy 3-cylinder diesel chug base frequency
      engineOsc1.frequency.setValueAtTime(32, now);
      engineOsc1.frequency.linearRampToValueAtTime(75, now + 0.5);
      engineOsc1.frequency.linearRampToValueAtTime(50, now + 1.2);
      engineOsc1.frequency.linearRampToValueAtTime(65, now + 3.8);

      engineOsc2.frequency.setValueAtTime(64, now);
      engineOsc2.frequency.linearRampToValueAtTime(150, now + 0.5);
      engineOsc2.frequency.linearRampToValueAtTime(100, now + 1.2);
      engineOsc2.frequency.linearRampToValueAtTime(130, now + 3.8);

      engineGain.gain.setValueAtTime(0.001, now);
      engineGain.gain.linearRampToValueAtTime(0.06, now + 0.1);
      engineGain.gain.setValueAtTime(0.06, now + 4.5);
      engineGain.gain.linearRampToValueAtTime(0.0001, now + 5.2);

      engineFilter.type = "lowpass";
      engineFilter.frequency.setValueAtTime(260, now);
      engineFilter.frequency.linearRampToValueAtTime(450, now + 0.8);

      engineOsc1.connect(engineFilter);
      engineOsc2.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(ctx.destination);

      engineOsc1.start(now);
      engineOsc2.start(now);
      engineOsc1.stop(now + 5.3);
      engineOsc2.stop(now + 5.3);

      // 2. INDIAN TRACTOR DUAL PRESSURE AIR HORN ("Poo-Poo-Pooo!")
      const playIndianTractorHorn = (hornStart: number) => {
        const h1 = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const hGain = ctx.createGain();

        h1.type = "sawtooth";
        h2.type = "square";
        h1.frequency.setValueAtTime(330, hornStart); // E4
        h2.frequency.setValueAtTime(440, hornStart); // A4

        hGain.gain.setValueAtTime(0.001, hornStart);
        hGain.gain.linearRampToValueAtTime(0.07, hornStart + 0.02);
        hGain.gain.setValueAtTime(0.07, hornStart + 0.22);
        hGain.gain.linearRampToValueAtTime(0.0001, hornStart + 0.28);

        h1.connect(hGain);
        h2.connect(hGain);
        hGain.connect(ctx.destination);

        h1.start(hornStart);
        h2.start(hornStart);
        h1.stop(hornStart + 0.3);
        h2.stop(hornStart + 0.3);
      };

      playIndianTractorHorn(now + 0.4);
      playIndianTractorHorn(now + 0.75);
      playIndianTractorHorn(now + 2.2);

      // 3. MECHANICAL BRAKE FRICTION at 4.3s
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
      screechFilter.frequency.setValueAtTime(2000, screechStartTime);
      screechFilter.frequency.linearRampToValueAtTime(900, screechStartTime + screechDuration * 0.85);
      screechFilter.Q.setValueAtTime(4.5, screechStartTime);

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
          engineOsc1.stop();
          engineOsc2.stop();
          whiteNoise.stop();
          engineGain.disconnect();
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
    playTractorAudio();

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
      whileTap={{ scale: 0.92 }}
      whileHover={{ scale: 1.04 }}
      className={`relative inline-flex items-center justify-center cursor-pointer select-none group my-2 ${className}`}
      title="🚜 Tap to start Indian tractor, puff exhaust smoke, illuminate chrome headlamps, drive right to left, and brake with tyre dust"
    >
      <ActiveMotionPortal active={isActive} className="relative w-46 h-28 sm:w-54 sm:h-32 flex items-center justify-center overflow-visible">
        <motion.div
          key={`indian-tractor-run-${tapTrigger}`}
          animate={
            isActive
              ? {
                  x: ["0vw", "1vw", "-26vw", "-120vw", "120vw", "26vw", "0vw", "-1.5vw", "0vw"],
                  y: [0, -1, 1.8, 0, 0, 1.8, -2.5, 1.2, 0],
                  rotate: [0, 1, -2, -2, -2, -2, 3.5, -1, 0],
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
            viewBox="0 0 190 110"
            className="w-full h-full filter drop-shadow-[0_10px_24px_rgba(0,0,0,0.5)] overflow-visible"
          >
            {/* Ground shadow */}
            <ellipse cx="96" cy="98" rx="80" ry="6.5" fill="rgba(0,0,0,0.45)" />

            <defs>
              {/* Vibrant Indian Tractor Red Body Gradient (Mahindra / Swaraj style) */}
              <linearGradient id="indianTractorRedGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ef4444" />
                <stop offset="30%" stopColor="#dc2626" />
                <stop offset="70%" stopColor="#b91c1c" />
                <stop offset="100%" stopColor="#7f1d1d" />
              </linearGradient>

              {/* Indian Tractor Sunshade Canopy Gradient (Yellow/Red) */}
              <linearGradient id="tractorCanopyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#fde047" />
                <stop offset="50%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#ea580c" />
              </linearGradient>

              {/* Headlight Warm Beam */}
              <linearGradient id="indianTractorHeadlightBeam" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.98)" />
                <stop offset="25%" stopColor="rgba(254,240,138,0.75)" />
                <stop offset="70%" stopColor="rgba(253,224,71,0.25)" />
                <stop offset="100%" stopColor="rgba(234,179,8,0)" />
              </linearGradient>

              {/* Rear Wheel Deep-Dish Steel Yellow/Silver Rim Gradient */}
              <radialGradient id="indianTractorRimGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor="#fde047" />
                <stop offset="75%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#854d0e" />
              </radialGradient>
            </defs>

            {/* ================= OVERHEAD INDIAN CANOPY / CHATTRI ================= */}
            <g id="indian-tractor-canopy">
              {/* Tubular Steel Mounting Frame Pillars */}
              <line x1="88" y1="62" x2="88" y2="18" stroke="#1e293b" strokeWidth="2.8" strokeLinecap="round" />
              <line x1="146" y1="62" x2="146" y2="18" stroke="#1e293b" strokeWidth="2.8" strokeLinecap="round" />
              <line x1="88" y1="20" x2="146" y2="20" stroke="#1e293b" strokeWidth="2" />
              {/* Diagonal Support Struts */}
              <line x1="88" y1="36" x2="110" y2="18" stroke="#475569" strokeWidth="1.2" />
              <line x1="146" y1="36" x2="124" y2="18" stroke="#475569" strokeWidth="1.2" />

              {/* Curved Fabric Canopy Roof with Indian Floral/Stripe Trim */}
              <path
                d="M 80 18 C 96 12, 138 12, 154 18 L 152 23 C 136 17, 98 17, 82 23 Z"
                fill="url(#tractorCanopyGrad)"
                stroke="#c2410c"
                strokeWidth="1"
              />
              {/* Canopy Tassels & Border Fringe */}
              <line x1="82" y1="23" x2="152" y2="23" stroke="#b91c1c" strokeWidth="1.5" />
              {[84, 92, 100, 108, 116, 124, 132, 140, 148].map((x) => (
                <circle key={`tassel-${x}`} cx={x} cy="25" r="1.2" fill="#fde047" />
              ))}
            </g>

            {/* ================= EXHAUST SMOKE & TALL VERTICAL STACK ================= */}
            {/* Animated Black/Grey Diesel Smoke Puffs from Exhaust */}
            {isActive && (
              <g id="diesel-smoke-puffs" className="animate-pulse">
                <circle cx="56" cy="12" r="5" fill="#64748b" opacity="0.6" filter="blur(1.5px)" />
                <circle cx="52" cy="6" r="7.5" fill="#475569" opacity="0.45" filter="blur(2px)" />
                <circle cx="46" cy="1" r="10" fill="#334155" opacity="0.3" filter="blur(3px)" />
              </g>
            )}

            {/* Tall Vertical Exhaust Pipe with Rain Flap Cap */}
            <g transform="translate(54, 16)">
              <rect x="0" y="4" width="4.5" height="34" rx="2" fill="#0f172a" stroke="#334155" strokeWidth="0.8" />
              <rect x="-0.5" y="14" width="5.5" height="12" rx="1.5" fill="#1e293b" stroke="#cbd5e1" strokeWidth="0.5" />
              {/* Rain Flap Cap on Top */}
              <line x1="-2" y1="4" x2="6" y2="0" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
            </g>

            {/* Air Cleaner / Snorkel Pre-Filter Cylinder */}
            <g transform="translate(42, 30)">
              <rect x="0" y="0" width="6" height="16" rx="2" fill="#1e293b" stroke="#0f172a" strokeWidth="0.8" />
              <rect x="-1" y="-3" width="8" height="4" rx="1" fill="#0f172a" />
            </g>

            {/* ================= FRONT BUMPER HEAVY BULL-BAR & WEIGHTS ================= */}
            {/* Heavy-duty steel bull-bar frame */}
            <g id="indian-bull-bar">
              <path
                d="M 12 70 L 12 88 L 30 88 L 30 76"
                fill="none"
                stroke="#0f172a"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <line x1="8" y1="74" x2="26" y2="74" stroke="#0f172a" strokeWidth="2.5" />
              <line x1="8" y1="82" x2="26" y2="82" stroke="#0f172a" strokeWidth="2.5" />
              {/* Counterweight Slabs */}
              <rect x="14" y="78" width="12" height="10" rx="1" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />
              {/* Indian Tricolor Stripe Accent on Bumper */}
              <rect x="14" y="73" width="12" height="1.5" fill="#f97316" />
              <rect x="14" y="74.5" width="12" height="1.5" fill="#ffffff" />
              <rect x="14" y="76" width="12" height="1.5" fill="#15803d" />
            </g>

            {/* ================= MAIN TRACTOR BONNET & ENGINE BODY ================= */}
            {/* Rugged Cast-Iron Chassis Underframe */}
            <path d="M 28 78 L 138 78 L 138 88 L 28 88 Z" fill="#0f172a" />

            {/* Exposed 3-Cylinder Diesel Engine Block & Alternator */}
            <rect x="58" y="66" width="28" height="18" rx="2" fill="#1e293b" stroke="#0f172a" strokeWidth="1" />
            <line x1="62" y1="72" x2="82" y2="72" stroke="#475569" strokeWidth="1.5" />
            <line x1="62" y1="78" x2="82" y2="78" stroke="#475569" strokeWidth="1.5" />
            <circle cx="68" cy="75" r="3.5" fill="#cbd5e1" stroke="#334155" strokeWidth="0.8" />

            {/* Indian Red Long Tractor Bonnet (Facing Left) */}
            <path
              d="M 26 50 
                 C 26 46, 30 44, 38 44 
                 L 86 44 
                 L 88 64 
                 L 88 74 
                 L 26 74 Z"
              fill="url(#indianTractorRedGrad)"
              stroke="#7f1d1d"
              strokeWidth="1.2"
            />

            {/* Chrome Grille Slats on Front of Bonnet */}
            <g transform="translate(26, 48)">
              <line x1="2" y1="2" x2="2" y2="22" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="5" y1="3" x2="5" y2="21" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="8" y1="4" x2="8" y2="20" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" />
            </g>

            {/* Chrome Side Trim & Golden Model Decal (e.g., "575 DI / SWARAJ") */}
            <line x1="38" y1="52" x2="84" y2="52" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="42" y1="55" x2="80" y2="55" stroke="#cbd5e1" strokeWidth="0.8" />
            <rect x="50" y="58" width="18" height="3" rx="0.5" fill="#fde047" />
            <text x="59" y="60.5" fontSize="2.8" fontWeight="900" textAnchor="middle" fill="#7f1d1d">
              POWER+
            </text>

            {/* Driver Station: Steering Column, Horn Knob, & Sprung Cushion Seat */}
            {/* Steering Column & Large 3-Spoke Wheel */}
            <line x1="88" y1="62" x2="98" y2="48" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="99" cy="46" rx="6" ry="2" fill="none" stroke="#0f172a" strokeWidth="2.2" />
            <circle cx="99" cy="46" r="1.2" fill="#ef4444" /> {/* Center horn button */}

            {/* Driver Sprung Bucket Seat */}
            <path
              d="M 106 60 C 106 52, 114 50, 122 52 L 122 62 C 114 62, 108 62, 106 60 Z"
              fill="#0f172a"
              stroke="#334155"
              strokeWidth="1"
            />
            {/* Seat Spring Coils */}
            <path d="M 112 62 L 114 66 L 110 68 L 114 70 L 112 74" fill="none" stroke="#64748b" strokeWidth="1.5" />

            {/* Large Curved Rear Mudguard (Indian Tractor Style with grab handles) */}
            <path
              d="M 98 74 C 98 44, 154 44, 154 74 L 148 76 C 148 50, 104 50, 104 76 Z"
              fill="url(#indianTractorRedGrad)"
              stroke="#7f1d1d"
              strokeWidth="1"
            />
            {/* Passenger Side Grab Handle Rail */}
            <path d="M 106 48 L 146 48" fill="none" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />

            {/* Driver Footrest Step */}
            <rect x="88" y="78" width="14" height="3" rx="1" fill="#0f172a" stroke="#475569" strokeWidth="0.6" />

            {/* Chrome-Ringed Front Halogen Headlight */}
            <g id="indian-tractor-headlamp">
              <circle cx="28" cy="54" r="5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.2" />
              <circle
                cx="28"
                cy="54"
                r="3.8"
                fill={isActive ? "#fef08a" : "#fef9c3"}
                stroke="#ca8a04"
                strokeWidth="0.6"
              />
              <circle
                cx="28"
                cy="54"
                r="1.5"
                fill={isActive ? "#ffffff" : "#fef08a"}
                className={isActive ? "animate-pulse" : ""}
              />
            </g>

            {/* Rear Mudguard Taillight */}
            <g id="indian-tractor-taillamp">
              <circle cx="152" cy="62" r="3" fill={isActive ? "#ef4444" : "#7f1d1d"} stroke="#0f172a" strokeWidth="0.6" />
              {isActive && (
                <circle cx="152" cy="62" r="5" fill="#ef4444" opacity="0.6" filter="blur(1.5px)" />
              )}
            </g>

            {/* Active Headlight Forward Beam Flare */}
            {isActive && (
              <g>
                <polygon points="28,50 -70,22 -70,95 28,62" fill="url(#indianTractorHeadlightBeam)" opacity="0.8" />
                <circle cx="28" cy="54" r="7" fill="#ffffff" opacity="0.95" filter="blur(2px)" />
                <circle cx="28" cy="54" r="15" fill="#fef08a" opacity="0.45" filter="blur(4px)" />
              </g>
            )}

            {/* ================= FRONT GUIDE WHEEL (x: 44, y: 84, r: 14) ================= */}
            <g transform="translate(44, 84)">
              <circle cx="0" cy="0" r="15" fill="#090d16" />
              <circle cx="0" cy="0" r="12" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
              {/* Front 3-Rib Steer Tyre Grooves */}
              <circle cx="0" cy="0" r="13.5" fill="none" stroke="#334155" strokeWidth="0.8" strokeDasharray="3 2" />

              {/* Rotating Front Yellow Steel Rim */}
              <motion.g
                animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="8" fill="url(#indianTractorRimGrad)" stroke="#854d0e" strokeWidth="0.8" />
                <circle cx="0" cy="0" r="3.5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.6" />
                {/* 4 Wheel Lug Nuts */}
                {[0, 90, 180, 270].map((deg) => (
                  <circle
                    key={deg}
                    cx={5.5 * Math.cos((deg * Math.PI) / 180)}
                    cy={5.5 * Math.sin((deg * Math.PI) / 180)}
                    r="1"
                    fill="#0f172a"
                  />
                ))}
              </motion.g>
            </g>

            {/* ================= REAR MASSIVE AGRICULTURAL LUG TYRE (x: 126, y: 74, r: 24) ================= */}
            <g transform="translate(126, 74)">
              {/* Massive Outer Agricultural Rubber Tyre */}
              <circle cx="0" cy="0" r="26" fill="#090d16" />
              <circle cx="0" cy="0" r="22" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />

              {/* Rotating Massive Rear Wheel with Heavy Chevron Lugs */}
              <motion.g
                animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                {/* 12 Agricultural Chevron Deep Tread Lugs around perimeter */}
                {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                  <g key={deg} transform={`rotate(${deg})`}>
                    <polygon points="-2,-26 2,-26 0,-21" fill="#475569" />
                  </g>
                ))}

                {/* Deep-Dish Yellow Steel Agricultural Rim */}
                <circle cx="0" cy="0" r="17" fill="url(#indianTractorRimGrad)" stroke="#854d0e" strokeWidth="1" />
                <circle cx="0" cy="0" r="12" fill="#ca8a04" stroke="#854d0e" strokeWidth="0.8" />
                {/* Heavy Hub Center Casting with 6 High-Torque Wheel Studs */}
                <circle cx="0" cy="0" r="7" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.8" />
                {[0, 60, 120, 180, 240, 300].map((deg) => (
                  <circle
                    key={`rear-nut-${deg}`}
                    cx={4.8 * Math.cos((deg * Math.PI) / 180)}
                    cy={4.8 * Math.sin((deg * Math.PI) / 180)}
                    r="1.2"
                    fill="#fde047"
                  />
                ))}
                <circle cx="0" cy="0" r="2.5" fill="#ef4444" />
              </motion.g>
            </g>
          </svg>
        </motion.div>

        {/* Dynamic Brake Dust Smoke when stopping */}
        <AnimatePresence>
          {showBrakeDust && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible">
              {[
                { cx: 28, cy: 78, r: 8, delay: 0 },
                { cx: 42, cy: 74, r: 12, delay: 0.05 },
                { cx: 58, cy: 80, r: 10, delay: 0.1 },
                { cx: 108, cy: 76, r: 11, delay: 0.02 },
                { cx: 126, cy: 70, r: 16, delay: 0.08 },
                { cx: 144, cy: 82, r: 12, delay: 0.12 },
              ].map((p, idx) => (
                <motion.div
                  key={`dust-${idx}`}
                  initial={{ opacity: 0, scale: 0.2, x: 0, y: 0 }}
                  animate={{
                    opacity: [0, 0.8, 0],
                    scale: [0.3, 1.8, 2.5],
                    x: (Math.random() - 0.5) * 25,
                    y: -15 - Math.random() * 15,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.0, delay: p.delay, ease: "easeOut" }}
                  className="absolute rounded-full bg-slate-300/65 blur-sm"
                  style={{
                    width: `${p.r * 2}px`,
                    height: `${p.r * 2}px`,
                    left: `calc(50% - 95px + ${p.cx}px)`,
                    top: `calc(50% - 55px + ${p.cy}px)`,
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
