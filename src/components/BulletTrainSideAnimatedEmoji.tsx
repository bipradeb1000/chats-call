import React, { useEffect, useState, useRef } from "react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";
import { motion } from "motion/react";

interface BulletTrainSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const BulletTrainSideAnimatedEmoji: React.FC<BulletTrainSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Audio: High-Speed Electric Shinkansen VVVF Inverter Traction Motor Sound & Chime/Horn (No Braking Sound)
  const playBulletTrainAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. HIGH-SPEED ELECTRIC VVVF INVERTER TRACTION MOTOR (Signature Shinkansen sound)
      const vvvfOsc1 = ctx.createOscillator();
      const vvvfOsc2 = ctx.createOscillator();
      const vvvfGain = ctx.createGain();

      vvvfOsc1.type = "sawtooth";
      vvvfOsc2.type = "triangle";

      // Stepped VVVF switching frequencies
      vvvfOsc1.frequency.setValueAtTime(180, now);
      vvvfOsc1.frequency.linearRampToValueAtTime(320, now + 0.6);
      vvvfOsc1.frequency.linearRampToValueAtTime(540, now + 1.4);
      vvvfOsc1.frequency.exponentialRampToValueAtTime(880, now + 2.8);
      vvvfOsc1.frequency.exponentialRampToValueAtTime(480, now + 4.5);
      vvvfOsc1.frequency.linearRampToValueAtTime(200, now + 5.5);

      vvvfOsc2.frequency.setValueAtTime(90, now);
      vvvfOsc2.frequency.linearRampToValueAtTime(160, now + 0.6);
      vvvfOsc2.frequency.linearRampToValueAtTime(270, now + 1.4);
      vvvfOsc2.frequency.exponentialRampToValueAtTime(440, now + 2.8);
      vvvfOsc2.frequency.exponentialRampToValueAtTime(240, now + 4.5);
      vvvfOsc2.frequency.linearRampToValueAtTime(100, now + 5.5);

      vvvfGain.gain.setValueAtTime(0.001, now);
      vvvfGain.gain.linearRampToValueAtTime(0.042, now + 0.25);
      vvvfGain.gain.setValueAtTime(0.042, now + 4.8);
      vvvfGain.gain.linearRampToValueAtTime(0.0001, now + 5.6);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(750, now);
      filter.frequency.linearRampToValueAtTime(1800, now + 2.6);
      filter.frequency.linearRampToValueAtTime(700, now + 5.4);

      vvvfOsc1.connect(filter);
      vvvfOsc2.connect(filter);
      filter.connect(vvvfGain);
      vvvfGain.connect(ctx.destination);

      vvvfOsc1.start(now);
      vvvfOsc2.start(now);
      vvvfOsc1.stop(now + 5.7);
      vvvfOsc2.stop(now + 5.7);

      // 2. HIGH-SPEED STEEL WHEEL ON CONTINUOUS WELDED RAIL (Smooth track clatter & whoosh)
      const noiseBufferSize = Math.floor(ctx.sampleRate * 0.09);
      const noiseBuffer = ctx.createBuffer(1, noiseBufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (noiseBufferSize * 0.45));
      }

      const playWheelRoll = (t: number) => {
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        const bFilter = ctx.createBiquadFilter();
        bFilter.type = "bandpass";
        bFilter.frequency.setValueAtTime(950, t);
        bFilter.Q.setValueAtTime(2.2, t);

        const bGain = ctx.createGain();
        bGain.gain.setValueAtTime(0.024, t);
        bGain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

        noise.connect(bFilter);
        bFilter.connect(bGain);
        bGain.connect(ctx.destination);

        noise.start(t);
        noise.stop(t + 0.085);
      };

      for (let t = 0.25; t < 5.3; t += 0.28) {
        playWheelRoll(now + t);
      }

      // 3. SHINKANSEN BULLET TRAIN TWO-TONE AIR HORN & DEPARTURE JINGLE
      const playBulletHorn = (hornStart: number) => {
        const h1 = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const hGain = ctx.createGain();

        h1.type = "triangle";
        h2.type = "sine";
        h1.frequency.setValueAtTime(659.25, hornStart); // E5
        h2.frequency.setValueAtTime(987.77, hornStart); // B5

        hGain.gain.setValueAtTime(0.001, hornStart);
        hGain.gain.linearRampToValueAtTime(0.06, hornStart + 0.04);
        hGain.gain.setValueAtTime(0.06, hornStart + 0.35);
        hGain.gain.linearRampToValueAtTime(0.0001, hornStart + 0.45);

        h1.connect(hGain);
        h2.connect(hGain);
        hGain.connect(ctx.destination);

        h1.start(hornStart);
        h2.start(hornStart);
        h1.stop(hornStart + 0.48);
        h2.stop(hornStart + 0.48);
      };

      const playJingleNote = (noteStart: number, freq: number) => {
        const osc = ctx.createOscillator();
        const jGain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, noteStart);

        jGain.gain.setValueAtTime(0.001, noteStart);
        jGain.gain.linearRampToValueAtTime(0.05, noteStart + 0.015);
        jGain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.32);

        osc.connect(jGain);
        jGain.connect(ctx.destination);

        osc.start(noteStart);
        osc.stop(noteStart + 0.34);
      };

      // Signature station chime notes & horn blast
      playJingleNote(now + 0.05, 523.25); // C5
      playJingleNote(now + 0.18, 659.25); // E5
      playJingleNote(now + 0.31, 783.99); // G5
      playJingleNote(now + 0.44, 1046.50); // C6
      playBulletHorn(now + 1.1);
      playBulletHorn(now + 3.7);

      activeAudioCleanupRef.current = () => {
        try {
          vvvfOsc1.stop();
          vvvfOsc2.stop();
        } catch {
          // ignore
        }
      };
    } catch {
      // Audio not supported
    }
  };

  useEffect(() => {
    if (tapTrigger === 0) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    setIsActive(true);
    playBulletTrainAudio();

    timeoutRef.current = setTimeout(() => {
      setIsActive(false);
    }, 5700);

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
      {/* BULLET TRAIN CONSIST ('🚅' EMOJI SHINKANSEN 0-SERIES STREAMLINED TRAIN)     */}
      {/* [LEAD CAB] + [BOGIE 1] + [BOGIE 2 (PANTOGRAPH)] + [BOGIE 3] + [REAR CAB]   */}
      {/* (No attached truck line to wheels as requested)                            */}
      {/* ========================================================================= */}
      <motion.div
        ref={containerRef}
        onClick={(e) => {
          e.stopPropagation();
          onTap();
        }}
        whileTap={{ scale: 0.94 }}
        whileHover={{ scale: 1.04 }}
        className={`relative inline-flex items-center justify-center cursor-pointer select-none group my-2 ${className}`}
        title="🚅 Bullet Train: 5-Car Streamlined Shinkansen (Lead Cab + 3 Passenger Bogies + Rear Cab), Self-Contained Wheelsets, Natural Lights, Right-to-Left Loop"
      >
        <ActiveMotionPortal active={isActive} className="relative w-96 h-30 sm:w-[500px] sm:h-36 flex items-center justify-center overflow-visible">
          <motion.div
            key={`bullet-train-run-${tapTrigger}`}
            animate={
              isActive
                ? {
                    x: ["0vw", "0.5vw", "-28vw", "-125vw", "125vw", "28vw", "0vw"],
                    y: [0, -0.4, 0.4, 0, 0, 0.4, 0],
                    rotate: [0, 0.2, -0.2, -0.2, -0.2, -0.2, 0],
                    opacity: [1, 1, 0, 0, 1, 1],
                  }
                : { x: "0vw", y: 0, rotate: 0, opacity: 1 }
            }
            transition={
              isActive
                ? {
                    duration: 5.6,
                    times: [0, 0.06, 0.26, 0.46, 0.48, 0.74, 1],
                    ease: "easeInOut",
                    opacity: { duration: 5.6, times: [0, 0.458, 0.46, 0.48, 0.482, 1], ease: "linear" },
                  }
                : { duration: 0.3 }
            }
            className="relative w-full h-full flex items-center justify-center will-change-transform"
          >
            <svg
              viewBox="0 0 560 120"
              className="w-full h-full filter drop-shadow-[0_10px_26px_rgba(0,0,0,0.5)] overflow-visible"
            >
              {/* Soft aerodynamic train body ground shadow */}
              <ellipse cx="280" cy="106" rx="265" ry="5" fill="rgba(0,0,0,0.4)" />

              <defs>
                {/* 1. Bullet Train Aerodynamic White Body Gradient */}
                <linearGradient id="bulletBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="25%" stopColor="#f8fafc" />
                  <stop offset="70%" stopColor="#e2e8f0" />
                  <stop offset="100%" stopColor="#cbd5e1" />
                </linearGradient>

                {/* 2. Iconic Shinkansen Royal Blue Speed Stripe / Window Band */}
                <linearGradient id="bulletStripeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#1e3a8a" />
                  <stop offset="35%" stopColor="#1d4ed8" />
                  <stop offset="70%" stopColor="#2563eb" />
                  <stop offset="100%" stopColor="#1e40af" />
                </linearGradient>

                {/* 3. Roof Gradient */}
                <linearGradient id="bulletRoofGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#f1f5f9" />
                  <stop offset="50%" stopColor="#cbd5e1" />
                  <stop offset="100%" stopColor="#94a3b8" />
                </linearGradient>

                {/* 4. Streamlined Window Glass */}
                <linearGradient id="bulletWindowGlass" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#0f172a" />
                  <stop offset="50%" stopColor="#1e293b" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>

                {/* 5. Natural Warm Passenger Cabin Interior Lighting */}
                <linearGradient id="bulletInteriorWarmGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="rgba(254, 240, 138, 0.96)" />
                  <stop offset="50%" stopColor="rgba(253, 224, 71, 0.85)" />
                  <stop offset="100%" stopColor="rgba(245, 158, 11, 0.55)" />
                </linearGradient>

                {/* 6. Natural Headlight Projector Beam Flare (Forward to the LEFT) */}
                <linearGradient id="bulletHeadlightBeamLeft" x1="100%" y1="50%" x2="0%" y2="50%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.98)" />
                  <stop offset="25%" stopColor="rgba(254,240,138,0.85)" />
                  <stop offset="65%" stopColor="rgba(253,224,71,0.25)" />
                  <stop offset="100%" stopColor="rgba(234,179,8,0)" />
                </linearGradient>

                {/* 7. High-Speed Steel Wheel Rim Gradient */}
                <radialGradient id="bulletWheelSteelGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#cbd5e1" />
                  <stop offset="45%" stopColor="#64748b" />
                  <stop offset="85%" stopColor="#334155" />
                  <stop offset="100%" stopColor="#0f172a" />
                </radialGradient>
              </defs>

              {/* ================================================================= */}
              {/* SELF-CONTAINED ROTATING TRAIN WHEELSETS (NO ATTACHED TRUCK LINE)  */}
              {/* ================================================================= */}
              {[
                { w1: 42, w2: 84 },
                { w1: 144, w2: 196 },
                { w1: 248, w2: 300 },
                { w1: 352, w2: 404 },
                { w1: 456, w2: 508 },
              ].map((pair, pi) => (
                <g key={`bullet-wheel-pair-${pi}`}>
                  {/* Wheel 1 */}
                  <g transform={`translate(${pair.w1}, 96)`}>
                    {/* Compact Under-chassis Axle Box */}
                    <rect x="-7" y="-7" width="14" height="4" rx="1" fill="#1e293b" stroke="#0f172a" strokeWidth="0.6" />
                    <circle cx="0" cy="0" r="7.5" fill="#0f172a" stroke="#334155" strokeWidth="0.6" />
                    <circle cx="0" cy="0" r="6.2" fill="url(#bulletWheelSteelGrad)" stroke="#1e293b" strokeWidth="0.8" />
                    <motion.g
                      animate={isActive ? { rotate: -360 * 10 } : { rotate: 0 }}
                      transition={isActive ? { duration: 5.6, ease: "easeInOut" } : { duration: 0.3 }}
                    >
                      <circle cx="0" cy="0" r="4.8" fill="#1e293b" stroke="#475569" strokeWidth="0.5" />
                      <line x1="-4" y1="0" x2="4" y2="0" stroke="#94a3b8" strokeWidth="1" />
                      <line x1="0" y1="-4" x2="0" y2="4" stroke="#94a3b8" strokeWidth="1" />
                      <circle cx="0" cy="0" r="2" fill="#cbd5e1" />
                      <circle cx="0.8" cy="0" r="0.4" fill="#dc2626" />
                    </motion.g>
                  </g>

                  {/* Wheel 2 */}
                  <g transform={`translate(${pair.w2}, 96)`}>
                    <rect x="-7" y="-7" width="14" height="4" rx="1" fill="#1e293b" stroke="#0f172a" strokeWidth="0.6" />
                    <circle cx="0" cy="0" r="7.5" fill="#0f172a" stroke="#334155" strokeWidth="0.6" />
                    <circle cx="0" cy="0" r="6.2" fill="url(#bulletWheelSteelGrad)" stroke="#1e293b" strokeWidth="0.8" />
                    <motion.g
                      animate={isActive ? { rotate: -360 * 10 } : { rotate: 0 }}
                      transition={isActive ? { duration: 5.6, ease: "easeInOut" } : { duration: 0.3 }}
                    >
                      <circle cx="0" cy="0" r="4.8" fill="#1e293b" stroke="#475569" strokeWidth="0.5" />
                      <line x1="-4" y1="0" x2="4" y2="0" stroke="#94a3b8" strokeWidth="1" />
                      <line x1="0" y1="-4" x2="0" y2="4" stroke="#94a3b8" strokeWidth="1" />
                      <circle cx="0" cy="0" r="2" fill="#cbd5e1" />
                      <circle cx="0.8" cy="0" r="0.4" fill="#dc2626" />
                    </motion.g>
                  </g>
                </g>
              ))}

              {/* ================================================================= */}
              {/* 5-CAR BULLET TRAIN BODY CONSIST (Facing LEFT as in emoji 🚅)      */}
              {/* [LEAD CAB] + [BOGIE 1] + [BOGIE 2 (PANTOGRAPH)] + [BOGIE 3] + [REAR CAB] */}
              {/* ================================================================= */}

              {/* INTER-CAR ARTICULATION GANGWAY BELLOWS */}
              {[116, 220, 324, 428].map((bx, bi) => (
                <g key={`bullet-bellow-${bi}`}>
                  <rect x={bx} y="32" width="8" height="56" rx="1" fill="#1e293b" stroke="#0f172a" strokeWidth="0.8" />
                  {[34, 40, 46, 52, 58, 64, 70, 76, 82].map((by) => (
                    <line key={`bb-${bi}-${by}`} x1={bx} y1={by} x2={bx + 8} y2={by} stroke="#334155" strokeWidth="1.2" />
                  ))}
                </g>
              ))}

              {/* ================================================================= */}
              {/* 1. LEAD BULLET NOSE CAB CAR (Facing Left, x: 16..116)              */}
              {/* ================================================================= */}
              <g id="bullet-car-1-lead">
                {/* Aerodynamic Shinkansen 0-Series Bullet Nose & Car Body */}
                <path
                  d="M 56 28 
                     C 36 28, 22 38, 18 54 
                     C 15 64, 15 72, 20 80 
                     C 24 88, 32 90, 44 90 
                     L 116 90 
                     L 116 28 Z"
                  fill="url(#bulletBodyGrad)"
                  stroke="#94a3b8"
                  strokeWidth="1.2"
                />

                {/* Roof Fairing */}
                <path
                  d="M 56 28 C 38 28, 26 36, 22 48 L 116 48 L 116 28 Z"
                  fill="url(#bulletRoofGrad)"
                  opacity="0.7"
                />

                {/* Iconic Shinkansen Blue Window Band / Cheatline across side */}
                <path
                  d="M 18 58 
                     C 20 54, 26 50, 36 50 
                     L 116 50 
                     L 116 68 
                     L 32 68 
                     C 24 68, 19 64, 17 60 Z"
                  fill="url(#bulletStripeGrad)"
                />
                <path
                  d="M 22 78 
                     L 116 78 
                     L 116 84 
                     L 30 84 
                     C 25 84, 22 82, 20 80 Z"
                  fill="url(#bulletStripeGrad)"
                />

                {/* Aerodynamic Cockpit Windshield */}
                <path
                  d="M 22 48 
                     C 24 42, 32 38, 44 38 
                     L 52 38 
                     L 52 56 
                     L 25 56 Z"
                  fill={isActive ? "url(#bulletInteriorWarmGlow)" : "url(#bulletWindowGlass)"}
                  stroke="#0f172a"
                  strokeWidth="1.2"
                />
                <line x1="38" y1="38" x2="36" y2="56" stroke="#0f172a" strokeWidth="1" />
                <circle cx="44" cy="47" r="2.8" fill="#0f172a" opacity="0.85" />

                {/* Passenger Panoramic Tinted Windows */}
                {[60, 88].map((wx, i) => (
                  <g key={`bullet-lead-win-${i}`}>
                    <rect
                      x={wx}
                      y="52"
                      width="18"
                      height="14"
                      rx="2.5"
                      fill={isActive ? "url(#bulletInteriorWarmGlow)" : "url(#bulletWindowGlass)"}
                      stroke="#0f172a"
                      strokeWidth="1"
                    />
                    <circle cx={wx + 9} cy="59" r="2.4" fill="#0f172a" opacity="0.8" />
                  </g>
                ))}

                {/* Boarding Door Outline */}
                <rect x="88" y="42" width="18" height="46" rx="2" fill="none" stroke="#64748b" strokeWidth="0.6" strokeDasharray="2,2" />

                {/* Streamlined Nose Cone Headlight Housing */}
                <circle cx="18" cy="62" r="4" fill={isActive ? "#ffffff" : "#e2e8f0"} stroke="#0f172a" strokeWidth="0.8" />
                <circle cx="18" cy="62" r="2.8" fill={isActive ? "#fef08a" : "#cbd5e1"} />
                <circle cx="22" cy="74" r="2.4" fill={isActive ? "#ffffff" : "#94a3b8"} stroke="#0f172a" strokeWidth="0.6" />

                {/* Natural Forward Headlight Beam Projecting Forward to the LEFT */}
                {isActive && (
                  <g>
                    <polygon points="18,58 -95,25 -95,108 18,74" fill="url(#bulletHeadlightBeamLeft)" opacity="0.92" />
                    <circle cx="18" cy="62" r="6" fill="#ffffff" opacity="0.95" filter="blur(2px)" />
                    <circle cx="18" cy="62" r="15" fill="#fef08a" opacity="0.55" filter="blur(4px)" />
                  </g>
                )}
              </g>

              {/* ================================================================= */}
              {/* 2. PASSENGER BOGIE COACH 1 (x: 124..220)                          */}
              {/* ================================================================= */}
              <g id="bullet-bogie-1">
                <rect x="124" y="28" width="96" height="62" rx="3" fill="url(#bulletBodyGrad)" stroke="#94a3b8" strokeWidth="1.2" />
                <rect x="124" y="28" width="96" height="8" fill="url(#bulletRoofGrad)" opacity="0.7" />
                <rect x="124" y="50" width="96" height="18" fill="url(#bulletStripeGrad)" />
                <rect x="124" y="78" width="96" height="6" fill="url(#bulletStripeGrad)" />

                {/* Windows */}
                {[130, 156, 182].map((wx, i) => (
                  <g key={`bullet-b1-win-${i}`}>
                    <rect
                      x={wx}
                      y="52"
                      width="18"
                      height="14"
                      rx="2.5"
                      fill={isActive ? "url(#bulletInteriorWarmGlow)" : "url(#bulletWindowGlass)"}
                      stroke="#0f172a"
                      strokeWidth="1"
                    />
                    <circle cx={wx + 9} cy="59" r="2.4" fill="#0f172a" opacity="0.8" />
                  </g>
                ))}
              </g>

              {/* ================================================================= */}
              {/* 3. PASSENGER BOGIE COACH 2 (Center Coach + Pantograph, x: 228..324) */}
              {/* ================================================================= */}
              <g id="bullet-bogie-2">
                <rect x="228" y="28" width="96" height="62" rx="3" fill="url(#bulletBodyGrad)" stroke="#94a3b8" strokeWidth="1.2" />

                {/* High-Speed Pantograph on Roof */}
                <g id="bullet-pantograph">
                  <rect x="268" y="26" width="16" height="2.5" fill="#475569" />
                  <path d="M 272 26 L 276 16 L 280 26" fill="none" stroke="#ef4444" strokeWidth="1.5" />
                  <line x1="270" y1="16" x2="282" y2="16" stroke="#0f172a" strokeWidth="2" />
                </g>

                <rect x="228" y="28" width="96" height="8" fill="url(#bulletRoofGrad)" opacity="0.7" />
                <rect x="228" y="50" width="96" height="18" fill="url(#bulletStripeGrad)" />
                <rect x="228" y="78" width="96" height="6" fill="url(#bulletStripeGrad)" />

                {/* Windows */}
                {[234, 260, 286].map((wx, i) => (
                  <g key={`bullet-b2-win-${i}`}>
                    <rect
                      x={wx}
                      y="52"
                      width="18"
                      height="14"
                      rx="2.5"
                      fill={isActive ? "url(#bulletInteriorWarmGlow)" : "url(#bulletWindowGlass)"}
                      stroke="#0f172a"
                      strokeWidth="1"
                    />
                    <circle cx={wx + 9} cy="59" r="2.4" fill="#0f172a" opacity="0.8" />
                  </g>
                ))}

                {/* Middle Coach Natural Ambient Indicator Light */}
                {isActive && (
                  <circle cx="276" cy="74" r="2.2" fill="#fde047" opacity="0.9" filter="blur(1px)" />
                )}
              </g>

              {/* ================================================================= */}
              {/* 4. PASSENGER BOGIE COACH 3 (x: 332..428)                          */}
              {/* ================================================================= */}
              <g id="bullet-bogie-3">
                <rect x="332" y="28" width="96" height="62" rx="3" fill="url(#bulletBodyGrad)" stroke="#94a3b8" strokeWidth="1.2" />
                <rect x="332" y="28" width="96" height="8" fill="url(#bulletRoofGrad)" opacity="0.7" />
                <rect x="332" y="50" width="96" height="18" fill="url(#bulletStripeGrad)" />
                <rect x="332" y="78" width="96" height="6" fill="url(#bulletStripeGrad)" />

                {/* Windows */}
                {[338, 364, 390].map((wx, i) => (
                  <g key={`bullet-b3-win-${i}`}>
                    <rect
                      x={wx}
                      y="52"
                      width="18"
                      height="14"
                      rx="2.5"
                      fill={isActive ? "url(#bulletInteriorWarmGlow)" : "url(#bulletWindowGlass)"}
                      stroke="#0f172a"
                      strokeWidth="1"
                    />
                    <circle cx={wx + 9} cy="59" r="2.4" fill="#0f172a" opacity="0.8" />
                  </g>
                ))}
              </g>

              {/* ================================================================= */}
              {/* 5. REAR CAB CAR (Facing Right Tail, x: 436..542)                   */}
              {/* ================================================================= */}
              <g id="bullet-car-5-rear">
                {/* Streamlined Rear Car Body */}
                <path
                  d="M 436 28 
                     L 508 28 
                     C 528 28, 540 38, 544 54 
                     C 548 64, 548 72, 542 80 
                     C 536 88, 526 90, 514 90 
                     L 436 90 Z"
                  fill="url(#bulletBodyGrad)"
                  stroke="#94a3b8"
                  strokeWidth="1.2"
                />

                {/* Roof Fairing */}
                <path
                  d="M 436 28 L 508 28 C 524 28, 534 36, 538 48 L 436 48 Z"
                  fill="url(#bulletRoofGrad)"
                  opacity="0.7"
                />

                {/* Blue Speed Stripes */}
                <path
                  d="M 436 50 
                     L 528 50 
                     C 536 50, 542 54, 544 58 
                     C 542 64, 536 68, 528 68 
                     L 436 68 Z"
                  fill="url(#bulletStripeGrad)"
                />
                <path
                  d="M 436 78 
                     L 528 78 
                     C 536 78, 540 80, 542 82 
                     L 520 84 
                     L 436 84 Z"
                  fill="url(#bulletStripeGrad)"
                />

                {/* Rear Windows */}
                {[442, 470, 498].map((wx, i) => (
                  <g key={`bullet-rear-win-${i}`}>
                    <rect
                      x={wx}
                      y="52"
                      width="18"
                      height="14"
                      rx="2.5"
                      fill={isActive ? "url(#bulletInteriorWarmGlow)" : "url(#bulletWindowGlass)"}
                      stroke="#0f172a"
                      strokeWidth="1"
                    />
                    <circle cx={wx + 9} cy="59" r="2.4" fill="#0f172a" opacity="0.8" />
                  </g>
                ))}

                {/* Rear Observation / Cab Window */}
                <path
                  d="M 518 38 
                     L 528 38 
                     C 536 38, 540 44, 542 52 
                     L 518 56 Z"
                  fill={isActive ? "url(#bulletInteriorWarmGlow)" : "url(#bulletWindowGlass)"}
                  stroke="#0f172a"
                  strokeWidth="1.2"
                />

                {/* Natural Red Rear Marker / Taillights on Right Tail */}
                <circle cx="542" cy="62" r="4" fill={isActive ? "#ef4444" : "#991b1b"} stroke="#0f172a" strokeWidth="0.8" />
                <circle cx="542" cy="62" r="2.8" fill={isActive ? "#f87171" : "#7f1d1d"} />
                {isActive && (
                  <circle cx="542" cy="62" r="8" fill="#ef4444" opacity="0.88" filter="blur(2px)" />
                )}
              </g>
            </svg>
          </motion.div>
        </ActiveMotionPortal>
      </motion.div>
    </>
  );
};
