import React, { useEffect, useState, useRef } from "react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";
import { motion, AnimatePresence } from "motion/react";

interface FireEngineSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const FireEngineSideAnimatedEmoji: React.FC<FireEngineSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [showBrakeDust, setShowBrakeDust] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dustTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Synthesize heavy turbo diesel engine rumble + electro-mechanical Fire Brigade siren wail + air horn + brake screech
  const playFireEngineAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. HEAVY DIESEL TURBO ENGINE ROAR (0.0s - 3.5s)
      const engineOsc = ctx.createOscillator();
      const engineGain = ctx.createGain();
      const engineFilter = ctx.createBiquadFilter();

      engineOsc.type = "sawtooth";
      engineFilter.type = "lowpass";
      engineFilter.frequency.setValueAtTime(130, now);
      engineFilter.frequency.linearRampToValueAtTime(320, now + 0.9);
      engineFilter.frequency.linearRampToValueAtTime(220, now + 3.0);

      engineOsc.frequency.setValueAtTime(42, now);
      engineOsc.frequency.linearRampToValueAtTime(105, now + 0.9);
      engineOsc.frequency.linearRampToValueAtTime(65, now + 3.0);

      engineGain.gain.setValueAtTime(0.001, now);
      engineGain.gain.linearRampToValueAtTime(0.045, now + 0.1);
      engineGain.gain.setValueAtTime(0.045, now + 3.3);
      engineGain.gain.linearRampToValueAtTime(0.0001, now + 4.1);

      engineOsc.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(ctx.destination);

      engineOsc.start(now);
      engineOsc.stop(now + 4.2);

      // 2. FIRE BRIGADE MECHANICAL SIREN WAIL + AIR HORNS (0.2s - 3.8s)
      // Long sweeping electromechanical coaster siren (420Hz -> 1050Hz -> 520Hz)
      const sirenOsc = ctx.createOscillator();
      const sirenOvertone = ctx.createOscillator();
      const sirenGain = ctx.createGain();

      sirenOsc.type = "sawtooth";
      sirenOvertone.type = "sine";

      const sirenStartTime = now + 0.2;
      const sirenCycles = 3;
      const cycleLen = 1.1;

      for (let i = 0; i < sirenCycles; i++) {
        const cStart = sirenStartTime + i * cycleLen;
        sirenOsc.frequency.setValueAtTime(420, cStart);
        sirenOsc.frequency.linearRampToValueAtTime(1080, cStart + cycleLen * 0.5);
        sirenOsc.frequency.linearRampToValueAtTime(480, cStart + cycleLen * 0.98);

        sirenOvertone.frequency.setValueAtTime(840, cStart);
        sirenOvertone.frequency.linearRampToValueAtTime(2160, cStart + cycleLen * 0.5);
        sirenOvertone.frequency.linearRampToValueAtTime(960, cStart + cycleLen * 0.98);
      }

      sirenGain.gain.setValueAtTime(0.001, now);
      sirenGain.gain.setValueAtTime(0.001, sirenStartTime);
      sirenGain.gain.linearRampToValueAtTime(0.055, sirenStartTime + 0.1);
      sirenGain.gain.setValueAtTime(0.055, sirenStartTime + 3.25);
      sirenGain.gain.linearRampToValueAtTime(0.0001, sirenStartTime + 3.65);

      sirenOsc.connect(sirenGain);
      sirenOvertone.connect(sirenGain);
      sirenGain.connect(ctx.destination);

      sirenOsc.start(sirenStartTime);
      sirenOvertone.start(sirenStartTime);
      sirenOsc.stop(sirenStartTime + 3.7);
      sirenOvertone.stop(sirenStartTime + 3.7);

      // Emergency Dual-Tone Air Horn Blasts ("HONK! HONK!") at 0.5s & 1.8s
      const playAirHorn = (hornStart: number) => {
        const h1 = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const hGain = ctx.createGain();

        h1.type = "sawtooth";
        h2.type = "sawtooth";
        h1.frequency.setValueAtTime(370, hornStart);
        h2.frequency.setValueAtTime(466, hornStart);

        hGain.gain.setValueAtTime(0.001, hornStart);
        hGain.gain.linearRampToValueAtTime(0.045, hornStart + 0.02);
        hGain.gain.setValueAtTime(0.045, hornStart + 0.22);
        hGain.gain.linearRampToValueAtTime(0.0001, hornStart + 0.28);

        h1.connect(hGain);
        h2.connect(hGain);
        hGain.connect(ctx.destination);

        h1.start(hornStart);
        h2.start(hornStart);
        h1.stop(hornStart + 0.3);
        h2.stop(hornStart + 0.3);
      };

      playAirHorn(now + 0.45);
      playAirHorn(now + 1.85);

      // 3. AIR BRAKE HISS & TIRE SKID BRAKE SCREECH (At 3.35s when fire engine hard-brakes at origin)
      const screechStartTime = now + 3.35;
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
      screechFilter.frequency.linearRampToValueAtTime(1500, screechStartTime + screechDuration * 0.8);
      screechFilter.Q.setValueAtTime(6.5, screechStartTime);

      const screechGain = ctx.createGain();
      screechGain.gain.setValueAtTime(0.001, screechStartTime);
      screechGain.gain.linearRampToValueAtTime(0.075, screechStartTime + 0.04);
      screechGain.gain.linearRampToValueAtTime(0.0001, screechStartTime + screechDuration);

      whiteNoise.connect(screechFilter);
      screechFilter.connect(screechGain);
      screechGain.connect(ctx.destination);

      whiteNoise.start(screechStartTime);
      whiteNoise.stop(screechStartTime + screechDuration + 0.05);

      activeAudioCleanupRef.current = () => {
        try {
          engineOsc.stop();
          sirenOsc.stop();
          sirenOvertone.stop();
          whiteNoise.stop();
          engineGain.disconnect();
          sirenGain.disconnect();
          screechGain.disconnect();
        } catch {
          // ignore
        }
      };
    } catch {
      // AudioContext unavailable or restricted
    }
  };

  useEffect(() => {
    if (tapTrigger === 0) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (dustTimeoutRef.current) clearTimeout(dustTimeoutRef.current);

    setIsActive(true);
    setShowBrakeDust(false);
    playFireEngineAudio();

    // Trigger brake dust exactly when returning to start position (at 3.35s)
    dustTimeoutRef.current = setTimeout(() => {
      setShowBrakeDust(true);
    }, 3350);

    // End active motion state after complete cycle
    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
      setShowBrakeDust(false);
    }, 4500);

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
      title="🚒 Tap to start fire engine, flash red beacons & headlights, sound siren, drive across, and brake with tire dust"
    >
      <ActiveMotionPortal active={isActive} className="relative w-44 h-28 sm:w-52 sm:h-32 flex items-center justify-center overflow-visible">
        {/* ========================================================================= */}
        {/* FIRE ENGINE VEHICLE BODY CONTAINER (Crosses screen right-to-left)         */}
        {/* ========================================================================= */}
        <motion.div
          key={`fireengine-run-${tapTrigger}`}
          animate={
            isActive
              ? {
                  // Motion Sequence:
                  // 0.0s - 0.3s: Engine start / anticipation
                  // 0.3s - 1.8s: Accelerates forward (leftwards) and crosses off the left edge (-120vw)
                  // 1.81s - 3.4s: Re-appears from right edge (+120vw) and charges back into origin (0vw)
                  // 3.4s - 3.9s: Hard brake with front suspension dive and rebound settling
                  x: ["0vw", "1vw", "-25vw", "-120vw", "120vw", "25vw", "0vw", "-1.5vw", "0vw"],
                  y: [0, -1, 1, 0, 0, 1, -2, 1, 0],
                  rotate: [0, 1, -2, -2, -2, -2, 3, -1, 0], // Dips nose forward during hard braking (3.4s)
                  opacity: [1, 1, 0, 0, 1, 1],
                }
              : { x: "0vw", y: 0, rotate: 0, opacity: 1 }
          }
          transition={
            isActive
              ? {
                  duration: 4.4,
                  times: [0, 0.06, 0.22, 0.42, 0.44, 0.65, 0.78, 0.86, 1],
                  ease: "easeInOut",
                  opacity: { duration: 4.4, times: [0, 0.418, 0.42, 0.44, 0.442, 1], ease: "linear" },
                }
              : { duration: 0.3 }
          }
          className="relative w-full h-full flex items-center justify-center will-change-transform"
        >
          <svg
            viewBox="0 0 180 110"
            className="w-full h-full filter drop-shadow-[0_8px_20px_rgba(0,0,0,0.45)] overflow-visible"
          >
            {/* Ground shadow beneath fire truck */}
            <ellipse cx="85" cy="104" rx="72" ry="7" fill="rgba(0,0,0,0.45)" />
            <defs>
              {/* High-Gloss Fire Engine Red Gradient */}
              <linearGradient id="fireEngineRedBody" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ef4444" />
                <stop offset="35%" stopColor="#dc2626" />
                <stop offset="100%" stopColor="#991b1b" />
              </linearGradient>

              {/* Tinted Front Windshield & Crew Windows */}
              <linearGradient id="fireWindshieldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#020617" />
                <stop offset="40%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>

              {/* Brushed Aluminum Equipment Compartment Rollup Doors */}
              <linearGradient id="fireRollupGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#e2e8f0" />
                <stop offset="50%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#94a3b8" />
              </linearGradient>

              {/* Natural High-Intensity Red Strobe Flare */}
              <radialGradient id="fireRedStrobe" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="30%" stopColor="#ff4d4d" />
                <stop offset="70%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="rgba(239,68,68,0)" />
              </radialGradient>

              {/* Natural High-Intensity Amber Beacon Flare */}
              <radialGradient id="fireAmberStrobe" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor="#fde047" />
                <stop offset="75%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="rgba(245,158,11,0)" />
              </radialGradient>

              {/* Headlight Forward Conical Beam (Projecting Leftward) */}
              <linearGradient id="fireHeadlightBeam" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
                <stop offset="25%" stopColor="rgba(254,240,138,0.75)" />
                <stop offset="75%" stopColor="rgba(253,224,71,0.2)" />
                <stop offset="100%" stopColor="rgba(234,179,8,0)" />
              </linearGradient>

              {/* Heavy-Duty Chrome Wheel Rim */}
              <radialGradient id="fireRimAlloyGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="40%" stopColor="#cbd5e1" />
                <stop offset="80%" stopColor="#475569" />
                <stop offset="100%" stopColor="#0f172a" />
              </radialGradient>
            </defs>

            {/* ========================================================================= */}
            {/* 1. ROOF RESCUE LADDER & DECK WATER CANNON                                 */}
            {/* ========================================================================= */}
            {/* Rescue Ladder Mount & Silver Extension Ladder */}
            <g id="fire-roof-ladder">
              <rect x="88" y="26" width="84" height="6" rx="1" fill="#cbd5e1" stroke="#475569" strokeWidth="0.8" />
              <line x1="88" y1="29" x2="172" y2="29" stroke="#64748b" strokeWidth="0.8" />
              {/* Ladder Rungs */}
              {[94, 102, 110, 118, 126, 134, 142, 150, 158, 166].map((rx) => (
                <line key={`ladder-rung-${rx}`} x1={rx} y1="26" x2={rx} y2="32" stroke="#475569" strokeWidth="1.2" />
              ))}
            </g>

            {/* Roof Water Cannon / Deck Monitor */}
            <g id="fire-roof-deck-gun">
              <rect x="68" y="28" width="6" height="8" rx="1" fill="#475569" stroke="#1e293b" strokeWidth="0.8" />
              <path d="M 71 28 L 56 24 L 54 26 L 68 30 Z" fill="#dc2626" stroke="#991b1b" strokeWidth="0.8" />
              <circle cx="71" cy="28" r="3" fill="#cbd5e1" />
            </g>

            {/* ========================================================================= */}
            {/* 2. FIRE ENGINE BODY PROFILE (Left = Cab, Right = Equipment Body)          */}
            {/* ========================================================================= */}
            {/* Main Chassis Silhouette */}
            <path
              d="M 12 74 
                 C 12 66, 18 62, 32 62 
                 L 46 62 
                 C 52 46, 62 36, 74 36 
                 L 174 36 
                 C 177 36, 178 39, 178 44 
                 L 178 88 
                 C 178 92, 174 94, 168 94 
                 L 152 94 
                 C 152 82, 134 82, 134 94 
                 L 58 94 
                 C 58 82, 40 82, 40 94 
                 L 16 94 
                 C 12 94, 12 90, 12 86 Z"
              fill="url(#fireEngineRedBody)"
              stroke="#7f1d1d"
              strokeWidth="1.5"
            />

            {/* High-visibility White Safety Accent Stripe */}
            <path d="M 12 74 L 178 74 L 178 80 L 12 80 Z" fill="#ffffff" />
            <line x1="12" y1="74" x2="178" y2="74" stroke="#facc15" strokeWidth="1" />
            <line x1="12" y1="80" x2="178" y2="80" stroke="#facc15" strokeWidth="1" />

            {/* 3 Equipment Roll-Up Shutter Doors on Right Side */}
            {/* Compartment 1 (x: 84 - 108) */}
            <rect x="84" y="44" width="26" height="28" rx="2" fill="url(#fireRollupGrad)" stroke="#475569" strokeWidth="1" />
            {[48, 52, 56, 60, 64, 68].map((sy) => (
              <line key={`rollup-1-${sy}`} x1="85" y1={sy} x2="109" y2={sy} stroke="#64748b" strokeWidth="0.8" />
            ))}
            <rect x="94" y="70" width="6" height="1.5" rx="0.5" fill="#1e293b" />

            {/* Compartment 2 (x: 114 - 138) */}
            <rect x="114" y="44" width="26" height="28" rx="2" fill="url(#fireRollupGrad)" stroke="#475569" strokeWidth="1" />
            {[48, 52, 56, 60, 64, 68].map((sy) => (
              <line key={`rollup-2-${sy}`} x1="115" y1={sy} x2="139" y2={sy} stroke="#64748b" strokeWidth="0.8" />
            ))}
            <rect x="124" y="70" width="6" height="1.5" rx="0.5" fill="#1e293b" />

            {/* Compartment 3 (x: 144 - 172) */}
            <rect x="144" y="44" width="28" height="28" rx="2" fill="url(#fireRollupGrad)" stroke="#475569" strokeWidth="1" />
            {[48, 52, 56, 60, 64, 68].map((sy) => (
              <line key={`rollup-3-${sy}`} x1="145" y1={sy} x2="171" y2={sy} stroke="#64748b" strokeWidth="0.8" />
            ))}
            <rect x="155" y="70" width="6" height="1.5" rx="0.5" fill="#1e293b" />

            {/* Fire Department Gold Maltese Cross Shield Decal */}
            <circle cx="64" cy="77" r="4" fill="#f59e0b" stroke="#b45309" strokeWidth="0.5" />
            <polygon points="64,74 65,76 67,77 65,78 64,80 63,78 61,77 63,76" fill="#ffffff" />

            {/* "FIRE DEPT" & "ENGINE 1" Decals */}
            <text x="128" y="78.5" fontSize="4.5" fontWeight="900" textAnchor="middle" fill="#dc2626" fontFamily="sans-serif">
              FIRE DEPT
            </text>
            <text x="35" y="78" fontSize="4" fontWeight="bold" textAnchor="middle" fill="#0f172a" fontFamily="sans-serif">
              ENG 1
            </text>

            {/* Diamond Plate Running Board / Step Bar */}
            <rect x="14" y="90" width="164" height="4" rx="1" fill="#cbd5e1" stroke="#64748b" strokeWidth="0.8" />

            {/* ========================================================================= */}
            {/* 3. WINDOWS & CABIN GLASS                                                  */}
            {/* ========================================================================= */}
            {/* Front Driver Windshield & Side Window */}
            <path
              d="M 50 60 L 78 60 L 78 40 L 72 40 C 62 40, 54 48, 50 60 Z"
              fill="url(#fireWindshieldGrad)"
              stroke="#0f172a"
              strokeWidth="1"
            />
            {/* Specular Window Glare */}
            <polygon points="53,59 62,59 72,41 65,41" fill="rgba(255,255,255,0.22)" />

            {/* Driver Door Cut & Handle */}
            <path d="M 48 62 L 80 62 L 80 90 L 48 90" fill="none" stroke="#991b1b" strokeWidth="1" />
            <rect x="72" y="66" width="5" height="2" rx="0.5" fill="#cbd5e1" />

            {/* Side View Mirror */}
            <path d="M 46 62 L 38 60 L 38 65 Z" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.8" />

            {/* Heavy Front Steel Bumper */}
            <rect x="8" y="76" width="8" height="16" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
            <line x1="10" y1="80" x2="14" y2="80" stroke="#64748b" strokeWidth="1.5" />
            <line x1="10" y1="88" x2="14" y2="88" stroke="#64748b" strokeWidth="1.5" />

            {/* ========================================================================= */}
            {/* 4. ROOF EMERGENCY BEACONS (NATURAL RED & AMBER BLINKING STROBES)          */}
            {/* ========================================================================= */}
            <g id="fire-roof-lightbar">
              {/* Lightbar Mount */}
              <rect x="74" y="32" width="28" height="4.5" rx="1.5" fill="#0f172a" stroke="#334155" strokeWidth="0.8" />
              {/* Red Main Beacon */}
              <rect x="76" y="32.5" width="12" height="3.5" rx="1" fill="#ef4444" />
              {/* Amber Secondary Beacon */}
              <rect x="88" y="32.5" width="12" height="3.5" rx="1" fill="#f59e0b" />

              {/* Rear Roof Warning Light */}
              <circle cx="174" cy="38" r="2.5" fill="#ef4444" />

              {/* Natural Red Strobe Flare (Front Half) */}
              {isActive && (
                <motion.g
                  key={`fire-red-flash-${tapTrigger}`}
                  animate={{
                    opacity: [1, 0.1, 1, 0.1, 1, 0, 0.1, 0],
                    scale: [1.6, 0.8, 1.7, 0.85, 1.8, 0.7, 0.9, 0.7],
                  }}
                  transition={{ duration: 0.38, repeat: Infinity, ease: "linear" }}
                  style={{ transformOrigin: "82px 34px" }}
                >
                  <circle cx="82" cy="34" r="16" fill="url(#fireRedStrobe)" />
                  <circle cx="82" cy="34" r="3.5" fill="#ffffff" />
                  <line x1="56" y1="34" x2="108" y2="34" stroke="#ff4d4d" strokeWidth="2.5" strokeLinecap="round" />
                </motion.g>
              )}

              {/* Natural Amber Strobe Flare (Rear Half) */}
              {isActive && (
                <motion.g
                  key={`fire-amber-flash-${tapTrigger}`}
                  animate={{
                    opacity: [0, 0.1, 0, 1, 0.1, 1, 0.1, 1],
                    scale: [0.7, 0.9, 0.7, 1.6, 0.8, 1.7, 0.85, 1.8],
                  }}
                  transition={{ duration: 0.38, repeat: Infinity, ease: "linear" }}
                  style={{ transformOrigin: "94px 34px" }}
                >
                  <circle cx="94" cy="34" r="16" fill="url(#fireAmberStrobe)" />
                  <circle cx="94" cy="34" r="3.5" fill="#ffffff" />
                  <line x1="68" y1="34" x2="120" y2="34" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
                </motion.g>
              )}

              {/* Rear Corner Strobe Blink */}
              {isActive && (
                <motion.circle
                  key={`fire-rear-strobe-${tapTrigger}`}
                  cx="174"
                  cy="38"
                  r="6"
                  fill="url(#fireRedStrobe)"
                  animate={{ opacity: [1, 0.2, 1, 0.2] }}
                  transition={{ duration: 0.38, repeat: Infinity }}
                />
              )}
            </g>

            {/* ========================================================================= */}
            {/* 5. FRONT HEADLIGHTS (LEFT NOSE) & REAR BACK-LIGHTS (RIGHT TAIL)           */}
            {/* ========================================================================= */}
            {/* Dual Front Headlight Assembly (x: 12, y: 68) */}
            <path d="M 12 66 L 18 66 L 16 74 L 12 74 Z" fill="#f8fafc" stroke="#64748b" strokeWidth="0.8" />
            {isActive ? (
              <motion.g
                key={`fire-headlight-flash-${tapTrigger}`}
                animate={{
                  opacity: [1, 0.25, 1, 0.3, 1, 0.2, 1],
                  scale: [1.3, 0.85, 1.4, 0.85, 1.35, 0.8, 1.25],
                }}
                transition={{ duration: 0.5, repeat: Infinity, ease: "linear" }}
                style={{ transformOrigin: "14px 70px" }}
              >
                {/* Conical Light Beam Projecting Forward to Left */}
                <polygon
                  points="14,70 -60,35 -60,105"
                  fill="url(#fireHeadlightBeam)"
                  opacity="0.88"
                />
                <circle cx="14" cy="70" r="6" fill="#ffffff" filter="drop-shadow(0 0 5px #ffffff)" />
                <line x1="-10" y1="70" x2="35" y2="70" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
              </motion.g>
            ) : (
              <circle cx="14" cy="70" r="2.5" fill="#f8fafc" />
            )}

            {/* Front Grille Red Emergency Strobe */}
            {isActive && (
              <motion.circle
                cx="12"
                cy="78"
                r="3"
                fill="#ef4444"
                animate={{ opacity: [1, 0, 1, 0] }}
                transition={{ duration: 0.3, repeat: Infinity }}
              />
            )}

            {/* Rear Back-Lights / Taillights Assembly (x: 176, y: 72) */}
            <path d="M 174 68 L 178 68 L 178 78 L 174 78 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="0.8" />
            {isActive && (
              <motion.g
                key={`fire-taillight-flash-${tapTrigger}`}
                animate={{
                  opacity: showBrakeDust ? [1, 1, 1] : [0.4, 1, 0.4, 1, 0.4],
                  scale: showBrakeDust ? [1.8, 1.8, 1.8] : [1, 1.4, 1, 1.4, 1],
                }}
                transition={{ duration: 0.4, repeat: Infinity, ease: "linear" }}
                style={{ transformOrigin: "176px 73px" }}
              >
                <circle cx="176" cy="73" r="8" fill="url(#fireRedStrobe)" />
                <circle cx="176" cy="73" r="3" fill="#ff4d4d" />
                <line x1="165" y1="73" x2="195" y2="73" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
              </motion.g>
            )}

            {/* ========================================================================= */}
            {/* 6. DYNAMIC ROTATING WHEELS (Front Wheel & Rear Wheel)                      */}
            {/* ========================================================================= */}
            {/* --- FRONT WHEEL (cx: 49, cy: 94) --- */}
            <g id="fire-front-wheel-assembly">
              {/* Wheel Well Shadow */}
              <circle cx="49" cy="94" r="16" fill="#020617" />
              
              {/* Rotating Tire & Rim (Spins counter-clockwise because fire truck travels right-to-left) */}
              <motion.g
                key={`fire-front-wheel-rot-${tapTrigger}`}
                animate={
                  isActive
                    ? {
                        rotate: [0, -360 * 12],
                      }
                    : { rotate: 0 }
                }
                transition={
                  isActive
                    ? {
                        duration: 4.4,
                        ease: "linear",
                      }
                    : { duration: 0.2 }
                }
                style={{ transformOrigin: "49px 94px" }}
              >
                {/* Heavy Duty Rubber Tire Ring */}
                <circle cx="49" cy="94" r="14" fill="#1e293b" stroke="#090d16" strokeWidth="2.5" />
                {/* Chrome Alloy Rim */}
                <circle cx="49" cy="94" r="8.5" fill="url(#fireRimAlloyGrad)" stroke="#64748b" strokeWidth="1" />
                {/* Center Hubcap */}
                <circle cx="49" cy="94" r="3.5" fill="#0f172a" />
                <circle cx="49" cy="94" r="1.5" fill="#f8fafc" />
                {/* 6 Heavy Lug Spokes for visible rotation */}
                <line x1="49" y1="86" x2="49" y2="102" stroke="#0f172a" strokeWidth="1.8" />
                <line x1="42" y1="90" x2="56" y2="98" stroke="#0f172a" strokeWidth="1.8" />
                <line x1="42" y1="98" x2="56" y2="90" stroke="#0f172a" strokeWidth="1.8" />
              </motion.g>
            </g>

            {/* --- REAR WHEEL (cx: 143, cy: 94) --- */}
            <g id="fire-rear-wheel-assembly">
              {/* Wheel Well Shadow */}
              <circle cx="143" cy="94" r="16" fill="#020617" />

              {/* Rotating Tire & Rim */}
              <motion.g
                key={`fire-rear-wheel-rot-${tapTrigger}`}
                animate={
                  isActive
                    ? {
                        rotate: [0, -360 * 12],
                      }
                    : { rotate: 0 }
                }
                transition={
                  isActive
                    ? {
                        duration: 4.4,
                        ease: "linear",
                      }
                    : { duration: 0.2 }
                }
                style={{ transformOrigin: "143px 94px" }}
              >
                {/* Rubber Tire Ring */}
                <circle cx="143" cy="94" r="14" fill="#1e293b" stroke="#090d16" strokeWidth="2.5" />
                {/* Chrome Alloy Rim */}
                <circle cx="143" cy="94" r="8.5" fill="url(#fireRimAlloyGrad)" stroke="#64748b" strokeWidth="1" />
                {/* Center Hubcap */}
                <circle cx="143" cy="94" r="3.5" fill="#0f172a" />
                <circle cx="143" cy="94" r="1.5" fill="#f8fafc" />
                {/* 6 Heavy Lug Spokes for visible rotation */}
                <line x1="143" y1="86" x2="143" y2="102" stroke="#0f172a" strokeWidth="1.8" />
                <line x1="136" y1="90" x2="150" y2="98" stroke="#0f172a" strokeWidth="1.8" />
                <line x1="136" y1="98" x2="150" y2="90" stroke="#0f172a" strokeWidth="1.8" />
              </motion.g>
            </g>
          </svg>

          {/* ========================================================================= */}
          {/* 7. DYNAMIC BRAKE DUST CLOUDS & SMOKE PUFFS ON TIRES                       */}
          {/* ========================================================================= */}
          <AnimatePresence>
            {showBrakeDust && (
              <>
                {/* Front Wheel Brake Dust Puff */}
                <motion.div
                  key={`fire-front-dust-${tapTrigger}`}
                  initial={{ opacity: 0, scale: 0.2, x: 10, y: 0 }}
                  animate={{
                    opacity: [0, 0.85, 0.7, 0.4, 0],
                    scale: [0.3, 1.4, 2.0, 2.6, 3.2],
                    x: [0, -18, -32, -45, -55],
                    y: [0, -6, -14, -20, -26],
                  }}
                  transition={{ duration: 1.0, ease: "easeOut" }}
                  className="absolute left-[24%] bottom-1 pointer-events-none z-10"
                >
                  <div className="w-10 h-10 rounded-full bg-stone-400/60 filter blur-md" />
                </motion.div>
                <motion.div
                  key={`fire-front-dust-sub-${tapTrigger}`}
                  initial={{ opacity: 0, scale: 0.3 }}
                  animate={{
                    opacity: [0, 0.9, 0.5, 0],
                    scale: [0.4, 1.6, 2.4, 3.0],
                    x: [0, 12, 22, 30],
                    y: [0, -4, -10, -16],
                  }}
                  transition={{ duration: 0.85, delay: 0.08, ease: "easeOut" }}
                  className="absolute left-[26%] bottom-2 pointer-events-none z-10"
                >
                  <div className="w-8 h-8 rounded-full bg-neutral-300/70 filter blur-sm" />
                </motion.div>

                {/* Rear Wheel Brake Dust Puff */}
                <motion.div
                  key={`fire-rear-dust-${tapTrigger}`}
                  initial={{ opacity: 0, scale: 0.2, x: 10, y: 0 }}
                  animate={{
                    opacity: [0, 0.9, 0.75, 0.4, 0],
                    scale: [0.3, 1.5, 2.2, 2.8, 3.4],
                    x: [0, 15, 30, 42, 54],
                    y: [0, -6, -15, -22, -28],
                  }}
                  transition={{ duration: 1.05, ease: "easeOut" }}
                  className="absolute right-[16%] bottom-1 pointer-events-none z-10"
                >
                  <div className="w-11 h-11 rounded-full bg-stone-400/65 filter blur-md" />
                </motion.div>
                <motion.div
                  key={`fire-rear-dust-sub-${tapTrigger}`}
                  initial={{ opacity: 0, scale: 0.3 }}
                  animate={{
                    opacity: [0, 0.95, 0.6, 0],
                    scale: [0.4, 1.7, 2.5, 3.1],
                    x: [0, 24, 40, 52],
                    y: [0, -4, -12, -18],
                  }}
                  transition={{ duration: 0.9, delay: 0.05, ease: "easeOut" }}
                  className="absolute right-[14%] bottom-2 pointer-events-none z-10"
                >
                  <div className="w-9 h-9 rounded-full bg-neutral-300/75 filter blur-sm" />
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </motion.div>
      </ActiveMotionPortal>
    </motion.div>
  );
};
