import React, { useEffect, useState, useRef } from "react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";
import { motion, AnimatePresence } from "motion/react";

interface ArticulatedLorrySideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const ArticulatedLorrySideAnimatedEmoji: React.FC<ArticulatedLorrySideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [showBrakeDust, setShowBrakeDust] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dustTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  const playLuxurySemiTruckAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. HEAVY LUXURY 18-WHEELER TURBO-DIESEL ENGINE ROAR
      const truckOsc = ctx.createOscillator();
      const subOsc = ctx.createOscillator();
      const truckGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      truckOsc.type = "sawtooth";
      subOsc.type = "sawtooth";

      truckOsc.frequency.setValueAtTime(26, now);
      truckOsc.frequency.linearRampToValueAtTime(95, now + 0.6);
      truckOsc.frequency.linearRampToValueAtTime(54, now + 1.2);
      truckOsc.frequency.linearRampToValueAtTime(65, now + 3.8);

      subOsc.frequency.setValueAtTime(52, now);
      subOsc.frequency.linearRampToValueAtTime(190, now + 0.6);
      subOsc.frequency.linearRampToValueAtTime(108, now + 1.2);
      subOsc.frequency.linearRampToValueAtTime(130, now + 3.8);

      truckGain.gain.setValueAtTime(0.001, now);
      truckGain.gain.linearRampToValueAtTime(0.065, now + 0.1);
      truckGain.gain.setValueAtTime(0.065, now + 4.5);
      truckGain.gain.linearRampToValueAtTime(0.0001, now + 5.2);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(180, now);
      filter.frequency.linearRampToValueAtTime(450, now + 0.8);

      truckOsc.connect(filter);
      subOsc.connect(filter);
      filter.connect(truckGain);
      truckGain.connect(ctx.destination);

      truckOsc.start(now);
      subOsc.start(now);
      truckOsc.stop(now + 5.3);
      subOsc.stop(now + 5.3);

      // 2. HEAVY BIG-RIG TRAIN / AIR HORN ("HOOOONK!")
      const playBigRigHorn = (hornStart: number) => {
        const h1 = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const hGain = ctx.createGain();

        h1.type = "sawtooth";
        h2.type = "sawtooth";
        h1.frequency.setValueAtTime(233.08, hornStart); // Bb3
        h2.frequency.setValueAtTime(293.66, hornStart); // D4

        hGain.gain.setValueAtTime(0.001, hornStart);
        hGain.gain.linearRampToValueAtTime(0.07, hornStart + 0.03);
        hGain.gain.setValueAtTime(0.07, hornStart + 0.35);
        hGain.gain.linearRampToValueAtTime(0.0001, hornStart + 0.42);

        h1.connect(hGain);
        h2.connect(hGain);
        hGain.connect(ctx.destination);

        h1.start(hornStart);
        h2.start(hornStart);
        h1.stop(hornStart + 0.45);
        h2.stop(hornStart + 0.45);
      };

      playBigRigHorn(now + 0.35);
      playBigRigHorn(now + 1.9);

      // 3. AIR BRAKE "PSHHHT" RELEASE & HEAVY TIRE SKID at 4.3s
      const screechStartTime = now + 4.3;
      const screechDuration = 0.85;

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
      screechFilter.frequency.setValueAtTime(1900, screechStartTime);
      screechFilter.frequency.linearRampToValueAtTime(900, screechStartTime + screechDuration * 0.8);
      screechFilter.Q.setValueAtTime(4.5, screechStartTime);

      const screechGain = ctx.createGain();
      screechGain.gain.setValueAtTime(0.001, screechStartTime);
      screechGain.gain.linearRampToValueAtTime(0.09, screechStartTime + 0.05);
      screechGain.gain.linearRampToValueAtTime(0.0001, screechStartTime + screechDuration);

      whiteNoise.connect(screechFilter);
      screechFilter.connect(screechGain);
      screechGain.connect(ctx.destination);

      whiteNoise.start(screechStartTime);
      whiteNoise.stop(screechStartTime + screechDuration + 0.05);

      activeAudioCleanupRef.current = () => {
        try {
          truckOsc.stop();
          subOsc.stop();
          whiteNoise.stop();
          truckGain.disconnect();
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
    playLuxurySemiTruckAudio();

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
      title="🚛 Tap to start heavy luxury semi truck with extra intermodal container, chrome stacks, drive right to left, and brake with air release"
    >
      <ActiveMotionPortal active={isActive} className="relative w-56 h-28 sm:w-64 sm:h-32 flex items-center justify-center overflow-visible">
        <motion.div
          key={`heavy-luxury-truck-run-${tapTrigger}`}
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
            viewBox="0 0 240 95"
            className="w-full h-full filter drop-shadow-[0_10px_26px_rgba(0,0,0,0.6)] overflow-visible"
          >
            {/* Ground shadow */}
            <ellipse cx="120" cy="89" rx="114" ry="5.5" fill="rgba(0,0,0,0.45)" />

            <defs>
              {/* Luxury Semi Tractor Deep Garnet Metallic / Obsidian Paint */}
              <linearGradient id="luxuryTractorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#991b1b" />
                <stop offset="40%" stopColor="#7f1d1d" />
                <stop offset="80%" stopColor="#450a0a" />
                <stop offset="100%" stopColor="#1c1917" />
              </linearGradient>

              {/* Polished Mirror Chrome Gradient */}
              <linearGradient id="truckChromeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="25%" stopColor="#e2e8f0" />
                <stop offset="60%" stopColor="#94a3b8" />
                <stop offset="85%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#475569" />
              </linearGradient>

              {/* Container 1: Deep Ocean Cobalt Corrugated Steel */}
              <linearGradient id="container1Grad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1e3a8a" />
                <stop offset="30%" stopColor="#1e40af" />
                <stop offset="70%" stopColor="#1d4ed8" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              {/* Container 2 (Extra Container): Slate Charcoal Corrugated Steel */}
              <linearGradient id="container2Grad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="30%" stopColor="#475569" />
                <stop offset="70%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              {/* High-Beam Quad LED Headlight Flare */}
              <linearGradient id="truckHeadlightBeam" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.98)" />
                <stop offset="25%" stopColor="rgba(254,249,195,0.75)" />
                <stop offset="70%" stopColor="rgba(253,224,71,0.25)" />
                <stop offset="100%" stopColor="rgba(234,179,8,0)" />
              </linearGradient>

              {/* Chrome Wheel Rim Radial Gradient */}
              <radialGradient id="truckRimGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor="#f1f5f9" />
                <stop offset="75%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#1e293b" />
              </radialGradient>
            </defs>

            {/* ================= EXTRA CONTAINER TRAILER CHASSIS & CONTAINERS ================= */}
            {/* Extended Skeletal Gooseneck Trailer Chassis Frame */}
            <g id="trailer-chassis">
              {/* Heavy-Duty I-Beam Chassis Rail */}
              <rect x="70" y="70" width="166" height="5" rx="1" fill="#0f172a" stroke="#334155" strokeWidth="0.8" />
              {/* Fifth Wheel Hitch Connection to Tractor */}
              <rect x="64" y="68" width="12" height="4" rx="1" fill="url(#truckChromeGrad)" />
              <circle cx="70" cy="70" r="2.5" fill="#0f172a" />

              {/* DOT-C2 Red and White Alternating Reflective Safety Tape Strip */}
              <g transform="translate(70, 71.5)">
                {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150].map((x, idx) => (
                  <rect
                    key={`dot-tape-${x}`}
                    x={x}
                    y="0"
                    width="5"
                    height="2"
                    fill={idx % 2 === 0 ? "#ef4444" : "#ffffff"}
                  />
                ))}
              </g>

              {/* Trailer Rear Impact Bumper (ICC Bar) & Mudflaps */}
              <rect x="234" y="73" width="4" height="6" fill="#0f172a" />
              <rect x="226" y="78" width="8" height="7" fill="#1e293b" />
              <line x1="226" y1="84" x2="234" y2="84" stroke="#ffffff" strokeWidth="0.8" />
            </g>

            {/* ---------- CONTAINER 1 (FRONT CONTAINER: DEEP COBALT BLUE) ---------- */}
            <g id="container-1" transform="translate(72, 18)">
              {/* Main Container Shell */}
              <rect x="0" y="0" width="76" height="51" rx="1.5" fill="url(#container1Grad)" stroke="#0f172a" strokeWidth="1" />
              
              {/* Corrugated Vertical Steel Ribs */}
              {[6, 12, 18, 24, 30, 36, 42, 48, 54, 60, 66, 70].map((x) => (
                <g key={`c1-rib-${x}`}>
                  <line x1={x} y1="3" x2={x} y2="48" stroke="#1d4ed8" strokeWidth="1.6" />
                  <line x1={x + 0.8} y1="3" x2={x + 0.8} y2="48" stroke="#0f172a" strokeWidth="0.8" />
                </g>
              ))}

              {/* Heavy Cast Steel Corner Twist-Lock Castings */}
              <rect x="0" y="0" width="4.5" height="4.5" fill="url(#truckChromeGrad)" stroke="#0f172a" strokeWidth="0.6" />
              <rect x="71.5" y="0" width="4.5" height="4.5" fill="url(#truckChromeGrad)" stroke="#0f172a" strokeWidth="0.6" />
              <rect x="0" y="46.5" width="4.5" height="4.5" fill="url(#truckChromeGrad)" stroke="#0f172a" strokeWidth="0.6" />
              <rect x="71.5" y="46.5" width="4.5" height="4.5" fill="url(#truckChromeGrad)" stroke="#0f172a" strokeWidth="0.6" />

              {/* Container Twist Lock Holes */}
              <circle cx="2.2" cy="2.2" r="1" fill="#0f172a" />
              <circle cx="73.8" cy="2.2" r="1" fill="#0f172a" />
              <circle cx="2.2" cy="48.8" r="1" fill="#0f172a" />
              <circle cx="73.8" cy="48.8" r="1" fill="#0f172a" />
            </g>

            {/* ---------- CONTAINER 2 (EXTRA CONTAINER: SLATE CHARCOAL) ---------- */}
            <g id="container-2-extra" transform="translate(152, 18)">
              {/* Main Extra Container Shell */}
              <rect x="0" y="0" width="82" height="51" rx="1.5" fill="url(#container2Grad)" stroke="#0f172a" strokeWidth="1" />
              
              {/* Corrugated Vertical Steel Ribs */}
              {[6, 12, 18, 24, 30, 36, 42, 48, 54, 60, 66, 72, 76].map((x) => (
                <g key={`c2-rib-${x}`}>
                  <line x1={x} y1="3" x2={x} y2="48" stroke="#475569" strokeWidth="1.6" />
                  <line x1={x + 0.8} y1="3" x2={x + 0.8} y2="48" stroke="#0f172a" strokeWidth="0.8" />
                </g>
              ))}

              {/* Rear Locking Bars & Cam Rods */}
              <line x1="77" y1="4" x2="77" y2="47" stroke="url(#truckChromeGrad)" strokeWidth="1.5" />
              <line x1="80" y1="4" x2="80" y2="47" stroke="url(#truckChromeGrad)" strokeWidth="1.5" />

              {/* Heavy Cast Steel Corner Twist-Lock Castings */}
              <rect x="0" y="0" width="4.5" height="4.5" fill="url(#truckChromeGrad)" stroke="#0f172a" strokeWidth="0.6" />
              <rect x="77.5" y="0" width="4.5" height="4.5" fill="url(#truckChromeGrad)" stroke="#0f172a" strokeWidth="0.6" />
              <rect x="0" y="46.5" width="4.5" height="4.5" fill="url(#truckChromeGrad)" stroke="#0f172a" strokeWidth="0.6" />
              <rect x="77.5" y="46.5" width="4.5" height="4.5" fill="url(#truckChromeGrad)" stroke="#0f172a" strokeWidth="0.6" />

              {/* Container Twist Lock Holes */}
              <circle cx="2.2" cy="2.2" r="1" fill="#0f172a" />
              <circle cx="79.8" cy="2.2" r="1" fill="#0f172a" />
              <circle cx="2.2" cy="48.8" r="1" fill="#0f172a" />
              <circle cx="79.8" cy="48.8" r="1" fill="#0f172a" />
            </g>

            {/* ================= HEAVY LUXURY LONG-HAUL SLEEPER CABIN ================= */}
            {/* Dual High-Rise Chrome Exhaust Stacks with Perforated Heat Shields */}
            <g id="chrome-exhaust-stacks">
              {/* Rear Stack */}
              <rect x="61" y="8" width="3" height="46" rx="1.5" fill="url(#truckChromeGrad)" stroke="#334155" strokeWidth="0.5" />
              <path d="M 64 8 C 65 6, 68 6, 68 5" fill="none" stroke="url(#truckChromeGrad)" strokeWidth="2.5" strokeLinecap="round" />
              {/* Front Stack */}
              <rect x="57" y="10" width="3.2" height="44" rx="1.6" fill="url(#truckChromeGrad)" stroke="#334155" strokeWidth="0.5" />
              <path d="M 60 10 C 61 8, 64 8, 64 7" fill="none" stroke="url(#truckChromeGrad)" strokeWidth="2.8" strokeLinecap="round" />
              {/* Heat Shield Mesh */}
              <rect x="56" y="24" width="5.2" height="24" rx="1" fill="#0f172a" opacity="0.3" />
            </g>

            {/* Aerodynamic High-Roof Sleeper Cab Shell (Facing Left) */}
            <path
              d="M 12 66 
                 L 12 56 
                 L 22 56 
                 C 22 46, 26 28, 34 22 
                 L 64 22 
                 C 66 22, 68 24, 68 28 
                 L 68 76 
                 L 46 76 
                 C 46 65, 26 65, 26 76 
                 L 12 76 Z"
              fill="url(#luxuryTractorGrad)"
              stroke="#0f172a"
              strokeWidth="1.2"
            />

            {/* Chrome Sun Visor with Teardrop Roof Clearance Lights */}
            <path d="M 18 24 L 36 21 L 36 24 L 18 27 Z" fill="url(#truckChromeGrad)" stroke="#0f172a" strokeWidth="0.6" />
            <circle cx="24" cy="21" r="1.1" fill="#f59e0b" />
            <circle cx="30" cy="20" r="1.1" fill="#f59e0b" />
            <circle cx="36" cy="20" r="1.1" fill="#f59e0b" />
            <circle cx="48" cy="20" r="1.1" fill="#f59e0b" />
            <circle cx="62" cy="20" r="1.1" fill="#f59e0b" />

            {/* Tinted Curved Driver Windshield & Sleeper Side Window */}
            <path
              d="M 24 28 L 38 26 L 38 48 L 22 48 C 21 40, 22 34, 24 28 Z"
              fill="#0f172a"
              stroke="#334155"
              strokeWidth="0.8"
            />
            <path d="M 26 31 L 35 44" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" />
            {/* Sleeper Luxury Window */}
            <rect x="44" y="32" width="14" height="12" rx="2" fill="#0f172a" stroke="url(#truckChromeGrad)" strokeWidth="0.8" />
            <circle cx="51" cy="38" r="3" fill="#fef08a" opacity="0.4" />

            {/* Driver Door Seam & Heavy-Duty Chrome Step Ladder */}
            <rect x="22" y="26" width="20" height="44" fill="none" stroke="#0f172a" strokeWidth="0.8" />
            <rect x="38" y="50" width="2" height="4" rx="0.5" fill="url(#truckChromeGrad)" />
            {/* Steps */}
            <rect x="22" y="68" width="10" height="2" fill="url(#truckChromeGrad)" />
            <rect x="22" y="72" width="10" height="2" fill="url(#truckChromeGrad)" />

            {/* Massive Front Chrome Grille & Heavy-Duty Chrome Bumper */}
            <rect x="8" y="56" width="6" height="22" rx="1.5" fill="url(#truckChromeGrad)" stroke="#0f172a" strokeWidth="0.8" />
            {/* Horizontal Chrome Grille Slats */}
            <line x1="8" y1="59" x2="14" y2="59" stroke="#0f172a" strokeWidth="1" />
            <line x1="8" y1="63" x2="14" y2="63" stroke="#0f172a" strokeWidth="1" />
            <line x1="8" y1="67" x2="14" y2="67" stroke="#0f172a" strokeWidth="1" />
            <line x1="8" y1="71" x2="14" y2="71" stroke="#0f172a" strokeWidth="1" />
            <line x1="8" y1="75" x2="14" y2="75" stroke="#0f172a" strokeWidth="1" />

            {/* Quad Projector LED Headlamps */}
            <g id="truck-headlamp">
              <rect x="7" y="60" width="5" height="14" rx="1.5" fill="#0f172a" stroke="url(#truckChromeGrad)" strokeWidth="0.6" />
              <circle cx="9.5" cy="63" r="2" fill={isActive ? "#ffffff" : "#fef9c3"} />
              <circle cx="9.5" cy="69" r="1.8" fill={isActive ? "#fef08a" : "#ca8a04"} />
              {/* Amber Indicator */}
              <circle cx="12.5" cy="66" r="1.3" fill="#f59e0b" className={isActive ? "animate-pulse" : ""} />
            </g>

            {/* Large West-Coast Heated Chrome Mirror */}
            <g id="truck-side-mirror">
              <path d="M 22 28 C 16 26, 12 28, 14 36 L 15 36" fill="none" stroke="url(#truckChromeGrad)" strokeWidth="1.8" strokeLinecap="round" />
              <rect x="12" y="30" width="3" height="11" rx="1" fill="url(#truckChromeGrad)" stroke="#0f172a" strokeWidth="0.5" />
            </g>

            {/* Active Quad Headlight Forward Beam */}
            {isActive && (
              <g>
                <polygon points="8,58 -80,24 -80,95 8,74" fill="url(#truckHeadlightBeam)" opacity="0.8" />
                <circle cx="10" cy="66" r="8" fill="#ffffff" opacity="0.95" filter="blur(2px)" />
                <circle cx="10" cy="66" r="18" fill="#fef08a" opacity="0.45" filter="blur(4px)" />
              </g>
            )}

            {/* ================= WHEELS (CHROME 10-HOLE ALCOA WHEELS) ================= */}
            {/* 1. FRONT STEER AXLE WHEEL (x: 36, y: 78, r: 14) */}
            <g transform="translate(36, 78)">
              <circle cx="0" cy="0" r="14" fill="#090d16" />
              <circle cx="0" cy="0" r="11" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
              <motion.g
                animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="8.5" fill="url(#truckRimGrad)" stroke="#475569" strokeWidth="0.8" />
                {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
                  <circle
                    key={`steer-vent-${deg}`}
                    cx={5.5 * Math.cos((deg * Math.PI) / 180)}
                    cy={5.5 * Math.sin((deg * Math.PI) / 180)}
                    r="1"
                    fill="#0f172a"
                  />
                ))}
                <circle cx="0" cy="0" r="3" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="0" cy="0" r="1.2" fill="#991b1b" />
              </motion.g>
            </g>

            {/* 2. TRACTOR DRIVE AXLE 1 WHEEL (x: 82, y: 78, r: 14) */}
            <g transform="translate(82, 78)">
              <circle cx="0" cy="0" r="14" fill="#090d16" />
              <circle cx="0" cy="0" r="11" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
              <motion.g
                animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="8.5" fill="url(#truckRimGrad)" stroke="#475569" strokeWidth="0.8" />
                {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
                  <circle
                    key={`drive1-vent-${deg}`}
                    cx={5.5 * Math.cos((deg * Math.PI) / 180)}
                    cy={5.5 * Math.sin((deg * Math.PI) / 180)}
                    r="1"
                    fill="#0f172a"
                  />
                ))}
                <circle cx="0" cy="0" r="3" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="0" cy="0" r="1.2" fill="#991b1b" />
              </motion.g>
            </g>

            {/* 3. TRAILER TANDEM AXLE 1 WHEEL (x: 188, y: 78, r: 14) */}
            <g transform="translate(188, 78)">
              <circle cx="0" cy="0" r="14" fill="#090d16" />
              <circle cx="0" cy="0" r="11" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
              <motion.g
                animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="8.5" fill="url(#truckRimGrad)" stroke="#475569" strokeWidth="0.8" />
                {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
                  <circle
                    key={`trailer1-vent-${deg}`}
                    cx={5.5 * Math.cos((deg * Math.PI) / 180)}
                    cy={5.5 * Math.sin((deg * Math.PI) / 180)}
                    r="1"
                    fill="#0f172a"
                  />
                ))}
                <circle cx="0" cy="0" r="3" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="0" cy="0" r="1.2" fill="#991b1b" />
              </motion.g>
            </g>

            {/* 4. TRAILER TANDEM AXLE 2 WHEEL (x: 216, y: 78, r: 14) */}
            <g transform="translate(216, 78)">
              <circle cx="0" cy="0" r="14" fill="#090d16" />
              <circle cx="0" cy="0" r="11" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
              <motion.g
                animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="8.5" fill="url(#truckRimGrad)" stroke="#475569" strokeWidth="0.8" />
                {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
                  <circle
                    key={`trailer2-vent-${deg}`}
                    cx={5.5 * Math.cos((deg * Math.PI) / 180)}
                    cy={5.5 * Math.sin((deg * Math.PI) / 180)}
                    r="1"
                    fill="#0f172a"
                  />
                ))}
                <circle cx="0" cy="0" r="3" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="0.6" />
                <circle cx="0" cy="0" r="1.2" fill="#991b1b" />
              </motion.g>
            </g>
          </svg>
        </motion.div>

        {/* Dynamic Brake Dust Smoke when stopping */}
        <AnimatePresence>
          {showBrakeDust && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible">
              {[
                { cx: 36, cy: 75, r: 8, delay: 0 },
                { cx: 56, cy: 70, r: 13, delay: 0.05 },
                { cx: 82, cy: 78, r: 12, delay: 0.08 },
                { cx: 168, cy: 76, r: 10, delay: 0.02 },
                { cx: 188, cy: 72, r: 14, delay: 0.08 },
                { cx: 216, cy: 74, r: 15, delay: 0.12 },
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
                    left: `calc(50% - 120px + ${p.cx}px)`,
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
