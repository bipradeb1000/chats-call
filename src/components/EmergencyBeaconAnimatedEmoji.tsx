import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import ReactDOM from "react-dom";

interface EmergencyBeaconAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const EmergencyBeaconAnimatedEmoji: React.FC<EmergencyBeaconAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Synthesize realistic emergency situation siren wail (stops previous sound and starts fresh)
  const playEmergencyAudio = () => {
    try {
      // Clean up any currently playing siren immediately
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;

      // Rotating Emergency Siren Modulator (Wail: 780Hz -> 1450Hz -> 780Hz repeating)
      const sirenOsc = ctx.createOscillator();
      const sirenGain = ctx.createGain();
      sirenOsc.type = "sawtooth";

      const cycles = 5;
      const cycleDuration = 0.9;

      for (let i = 0; i < cycles; i++) {
        const cycleStart = now + i * cycleDuration;
        sirenOsc.frequency.setValueAtTime(780, cycleStart);
        sirenOsc.frequency.linearRampToValueAtTime(1450, cycleStart + cycleDuration * 0.45);
        sirenOsc.frequency.linearRampToValueAtTime(780, cycleStart + cycleDuration * 0.95);
      }

      sirenGain.gain.setValueAtTime(0.001, now);
      sirenGain.gain.linearRampToValueAtTime(0.065, now + 0.05);
      sirenGain.gain.setValueAtTime(0.065, now + 4.0);
      sirenGain.gain.linearRampToValueAtTime(0.0001, now + 4.5);

      sirenOsc.connect(sirenGain);
      sirenGain.connect(ctx.destination);

      sirenOsc.start(now);
      sirenOsc.stop(now + 4.55);

      activeAudioCleanupRef.current = () => {
        try {
          sirenOsc.stop();
          sirenOsc.disconnect();
          sirenGain.disconnect();
          ctx.close().catch(() => {});
        } catch {
          // ignore
        }
      };
    } catch {
      // AudioContext unavailable or restricted in browser
    }
  };

  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    setIsActive(true);
    playEmergencyAudio();

    // Emergency duration: 4.5s of intense rotating beam and full screen red alert blinking
    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
    }, 4500);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }
    };
  }, [tapTrigger]);

  return (
    <>
      {/* ========================================================================= */}
      {/* FULL SCREEN EMERGENCY RED LIGHT BLINK OVERLAY (RE-TRIGGERS ON EVERY TAP)  */}
      {/* ========================================================================= */}
      {typeof document !== "undefined" &&
        ReactDOM.createPortal(
          <AnimatePresence mode="wait">
            {isActive && (
              <motion.div
                key={`emergency-fullscreen-blink-${tapTrigger}`}
                initial={{ opacity: 0 }}
                animate={{
                  opacity: [0, 0.95, 0.1, 0.95, 0.15, 0.95, 0.1, 0.95, 0.2, 0.9, 0.1, 0.9, 0.15, 0.8, 0],
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 4.5,
                  times: [0, 0.07, 0.14, 0.21, 0.28, 0.35, 0.42, 0.49, 0.56, 0.63, 0.70, 0.77, 0.85, 0.94, 1],
                  ease: "easeInOut",
                }}
                className="fixed inset-0 pointer-events-none z-[99999] flex items-center justify-center overflow-hidden"
              >
                {/* 1. Full Screen Ambient Flash in Vivid Emergency Red */}
                <div className="absolute inset-0 bg-red-600/40 mix-blend-screen" />

                {/* 2. Heavy Vignette & Alert Edge Pulsing */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(220,38,38,0.85)_100%)]" />

                {/* 3. Emergency Strobe Light Bars Across All Viewport Borders */}
                <div className="absolute top-0 inset-x-0 h-20 bg-gradient-to-b from-red-600 to-transparent filter blur-sm opacity-90" />
                <div className="absolute bottom-0 inset-x-0 h-20 bg-gradient-to-t from-red-600 to-transparent filter blur-sm opacity-90" />
                <div className="absolute left-0 inset-y-0 w-20 bg-gradient-to-r from-red-600 to-transparent filter blur-sm opacity-90" />
                <div className="absolute right-0 inset-y-0 w-20 bg-gradient-to-l from-red-600 to-transparent filter blur-sm opacity-90" />
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* ========================================================================= */}
      {/* 🚨 ROTATING EMERGENCY SIREN BEACON LIGHT (INTERACTIVE TAP EMOJI)           */}
      {/* ========================================================================= */}
      <motion.div
        onClick={(e) => {
          e.stopPropagation();
          onTap();
        }}
        whileTap={{ scale: 0.9 }}
        whileHover={{ scale: 1.05 }}
        className={`relative inline-flex items-center justify-center cursor-pointer select-none group my-1.5 ${className}`}
        title="🚨 Tap to trigger emergency light rotating beam & full-screen red alert blink"
      >
        <div className="relative w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center overflow-visible">
          
          {/* Ambient Glowing Red Halo around Beacon (Restarts on every send & tap) */}
          {isActive && (
            <motion.div
              key={`ambient-halo-${tapTrigger}`}
              animate={{
                opacity: [0.4, 1, 0.3, 1, 0.4, 1, 0.3, 1],
                scale: [0.9, 1.45, 0.9, 1.5, 0.9, 1.4, 0.9, 1.35],
              }}
              transition={{ duration: 1.1, repeat: 4, ease: "easeInOut" }}
              className="absolute w-36 h-36 rounded-full bg-gradient-to-tr from-red-600/50 via-red-500/40 to-rose-400/30 filter blur-xl pointer-events-none"
            />
          )}

          {/* Beacon Pop Surge & Vibration on Send/Tap */}
          <motion.div
            key={`beacon-body-${tapTrigger}`}
            initial={{ scale: 0.85 }}
            animate={
              isActive
                ? {
                    scale: [0.85, 1.14, 1.02, 1.08, 1],
                    y: [4, -3, 2, -1.5, 0.5, 0],
                  }
                : { scale: 1, y: 0 }
            }
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="relative w-full h-full flex items-center justify-center will-change-transform"
          >
            <svg
              viewBox="0 0 140 140"
              className="w-full h-full filter drop-shadow-[0_10px_24px_rgba(220,38,38,0.65)] overflow-visible"
            >
              <defs>
                {/* Heavy Cast Base Collar Gradient */}
                <linearGradient id="beaconBaseGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#1e293b" />
                  <stop offset="25%" stopColor="#475569" />
                  <stop offset="50%" stopColor="#94a3b8" />
                  <stop offset="75%" stopColor="#475569" />
                  <stop offset="100%" stopColor="#0f172a" />
                </linearGradient>

                {/* Translucent Ruby Red Dome Housing Gradient */}
                <radialGradient id="redDomeGrad" cx="40%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#ff4d4d" stopOpacity="0.85" />
                  <stop offset="40%" stopColor="#ef4444" stopOpacity="0.9" />
                  <stop offset="85%" stopColor="#dc2626" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#991b1b" stopOpacity="1" />
                </radialGradient>

                {/* Parabolic Mirror Reflector Chrome Metallic Gradient */}
                <linearGradient id="reflectorChrome" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="35%" stopColor="#cbd5e1" />
                  <stop offset="70%" stopColor="#64748b" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>

                {/* Glowing Halogen Center Bulb Core */}
                <radialGradient id="bulbCoreGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="40%" stopColor="#fff176" />
                  <stop offset="75%" stopColor="#ff1744" />
                  <stop offset="100%" stopColor="#d50000" />
                </radialGradient>

                {/* Sweeping Parabolic Spotlight Beam Left & Right */}
                <linearGradient id="sweepingBeamGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
                  <stop offset="25%" stopColor="rgba(254,202,202,0.85)" />
                  <stop offset="70%" stopColor="rgba(239,68,68,0.5)" />
                  <stop offset="100%" stopColor="rgba(220,38,38,0)" />
                </linearGradient>

                {/* Direct Front Lens Flare Burst */}
                <radialGradient id="beaconFrontFlare" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="30%" stopColor="#ff8a80" />
                  <stop offset="65%" stopColor="#ff1744" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="rgba(213,0,0,0)" />
                </radialGradient>
              </defs>

              {/* 1. Base Shadow */}
              <ellipse cx="70" cy="122" rx="45" ry="8" fill="rgba(0,0,0,0.55)" filter="blur(3px)" />

              {/* 2. Metal Base & Mounting Platform */}
              {/* Bottom Rim */}
              <path
                d="M 28 108 C 28 104 38 100 70 100 C 102 100 112 104 112 108 L 115 120 C 115 125 95 128 70 128 C 45 128 25 125 25 120 Z"
                fill="url(#beaconBaseGrad)"
                stroke="#0f172a"
                strokeWidth="1.5"
              />
              {/* Rubber Base Gasket */}
              <ellipse cx="70" cy="107" rx="40" ry="7" fill="#0f172a" />
              <ellipse cx="70" cy="105" rx="38" ry="6" fill="#334155" />

              {/* ========================================================================= */}
              {/* 3. INSIDE ROTATING BULB & PARABOLIC MIRROR REFLECTOR (ROTATES CONTINUOUS) */}
              {/* ========================================================================= */}
              <g id="beacon-interior-chamber">
                {/* Central Mounting Stem */}
                <rect x="67" y="68" width="6" height="35" rx="2" fill="#475569" stroke="#1e293b" strokeWidth="1" />

                {/* Dynamic 360-Degree Continuous Rotating Reflector Dish & Sweeping Spotlight Beam */}
                <motion.g
                  key={`rotating-reflector-${tapTrigger}`}
                  animate={
                    isActive
                      ? {
                          // Complete continuous 360 rotation around vertical center (cx: 70)
                          scaleX: [1, -1, 1, -1, 1],
                          skewY: [0, 4, 0, -4, 0],
                        }
                      : { scaleX: 1, skewY: 0 }
                  }
                  transition={{
                    duration: 0.88,
                    repeat: isActive ? Infinity : 0,
                    ease: "linear",
                  }}
                  style={{ transformOrigin: "70px 65px" }}
                >
                  {/* Sweeping Spotlight Conical Beams */}
                  {isActive && (
                    <motion.g
                      animate={{
                        opacity: [0.15, 1, 0.15, 0.05, 0.15],
                        scaleX: [0.6, 1.4, 0.6, 0.2, 0.6],
                      }}
                      transition={{ duration: 0.88, repeat: Infinity, ease: "linear" }}
                      style={{ transformOrigin: "70px 65px" }}
                    >
                      {/* Wide Conical Light Sweep Left & Right */}
                      <polygon
                        points="70,65 -20,20 -20,110"
                        fill="url(#sweepingBeamGrad)"
                        transform="rotate(180 70 65)"
                        opacity="0.88"
                      />
                      <polygon
                        points="70,65 160,20 160,110"
                        fill="url(#sweepingBeamGrad)"
                        opacity="0.88"
                      />
                    </motion.g>
                  )}

                  {/* Parabolic Curved Reflector Dish (Mirror chrome) */}
                  <path
                    d="M 50 46 C 50 46 55 65 50 84 C 64 84 75 77 75 65 C 75 53 64 46 50 46 Z"
                    fill="url(#reflectorChrome)"
                    stroke="#1e293b"
                    strokeWidth="1.2"
                  />
                  {/* Reflector Inner Gloss Specular Line */}
                  <path d="M 54 50 C 57 60 57 70 54 80" stroke="#ffffff" strokeWidth="1.6" fill="none" opacity="0.85" />
                </motion.g>

                {/* ========================================================================= */}
                {/* 4. INTENSE GLOWING RED BULB CAPSULE (HOT WHITE FILAMENT CORE)             */}
                {/* ========================================================================= */}
                <g id="beacon-center-bulb">
                  {/* Outer Red/Amber Glow Halo from Bulb */}
                  <circle cx="70" cy="65" r="15" fill="url(#bulbCoreGlow)" opacity={isActive ? 0.98 : 0.65} />

                  {/* Halogen Glass Bulb Envelope */}
                  <ellipse cx="70" cy="65" rx="6.5" ry="9.5" fill="#ff1744" stroke="#d50000" strokeWidth="1" />
                  
                  {/* Hot Incandescent Filament (Glowing White) */}
                  <ellipse cx="70" cy="65" rx="3.8" ry="5.8" fill="#ffffff" filter="drop-shadow(0 0 7px #ffffff)" />
                  <line x1="70" y1="61" x2="70" y2="69" stroke="#fff59d" strokeWidth="2.2" strokeLinecap="round" />

                  {/* Periodic Bright Lens Flare Strobe when Reflector Points Forward */}
                  {isActive && (
                    <motion.g
                      key={`flare-strobe-${tapTrigger}`}
                      animate={{
                        opacity: [0.05, 1, 0.05, 0, 0.05],
                        scale: [0.6, 1.85, 0.6, 0.2, 0.6],
                      }}
                      transition={{ duration: 0.88, repeat: Infinity, ease: "easeInOut" }}
                      style={{ transformOrigin: "70px 65px" }}
                    >
                      <circle cx="70" cy="65" r="30" fill="url(#beaconFrontFlare)" />
                      {/* Horizontal Anamorphic Optical Flare Spike */}
                      <line x1="16" y1="65" x2="124" y2="65" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" />
                      <line x1="45" y1="65" x2="95" y2="65" stroke="#ff8a80" strokeWidth="5.5" strokeLinecap="round" />
                      {/* Vertical Star Spike */}
                      <line x1="70" y1="32" x2="70" y2="98" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" />
                    </motion.g>
                  )}
                </g>
              </g>

              {/* ========================================================================= */}
              {/* 5. RED DOME TRANSPARENT HOUSING & OPTICAL FRESNEL LENS FLUTING            */}
              {/* ========================================================================= */}
              <path
                d="M 33 103 C 33 103 30 50 44 32 C 54 20 86 20 96 32 C 110 50 107 103 107 103 Z"
                fill="url(#redDomeGrad)"
                stroke="#b91c1c"
                strokeWidth="2"
                fillOpacity="0.82"
              />

              {/* Horizontal Fresnel Optical Rings / Fluting Lines */}
              <g stroke="rgba(255,255,255,0.3)" strokeWidth="1.2" fill="none">
                <path d="M 40 45 C 50 42 90 42 100 45" />
                <path d="M 36 58 C 48 55 92 55 104 58" />
                <path d="M 34 72 C 48 69 92 69 106 72" />
                <path d="M 33 86 C 48 83 92 83 107 86" />
                <path d="M 33 98 C 48 95 92 95 107 98" />
              </g>

              {/* Smooth Vertical Dome Curvature Specular Gloss Reflections */}
              <path
                d="M 42 34 C 48 26 58 24 64 24 C 62 38 52 88 44 98 C 38 90 38 50 42 34 Z"
                fill="rgba(255,255,255,0.4)"
              />
              <ellipse cx="70" cy="24" rx="20" ry="5" fill="rgba(255,255,255,0.45)" />

              {/* Metal Dome Top Screw Finial */}
              <circle cx="70" cy="20" r="3.5" fill="#475569" stroke="#1e293b" strokeWidth="0.8" />
              <circle cx="70" cy="20" r="1.5" fill="#94a3b8" />
            </svg>
          </motion.div>
        </div>
      </motion.div>
    </>
  );
};
