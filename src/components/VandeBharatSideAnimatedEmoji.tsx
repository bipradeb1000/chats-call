import React, { useEffect, useState, useRef } from "react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";
import { motion } from "motion/react";

interface VandeBharatSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const VandeBharatSideAnimatedEmoji: React.FC<VandeBharatSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  // Audio: Indian Railways "Vande Bharat" Super Fast Train Chhuk-Chhuk Sound, Electric Inverter Hum & Dual Horn
  const playVandeBharatAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. "CHHUK CHHUK" RHYTHMIC TRAIN MOTION SOUND
      // White noise buffer for steam/electric rail rhythm chug
      const bufferSize = Math.floor(ctx.sampleRate * 0.12);
      const chugBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = chugBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
      }

      const playSingleChhuk = (t: number, isAccent: boolean) => {
        const source = ctx.createBufferSource();
        source.buffer = chugBuffer;

        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(isAccent ? 950 : 750, t);
        filter.Q.setValueAtTime(3.2, t);

        const gain = ctx.createGain();
        const baseGain = isAccent ? 0.045 : 0.03;
        gain.gain.setValueAtTime(baseGain, t);
        gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.11);

        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        source.start(t);
        source.stop(t + 0.12);
      };

      // Play continuous "chhuk-chhuk, chhuk-chhuk" rhythmic patterns across the 5.6s journey
      let chugTime = 0.25;
      while (chugTime < 5.3) {
        // First pair (chhuk-chhuk)
        playSingleChhuk(now + chugTime, true);
        playSingleChhuk(now + chugTime + 0.14, false);
        // Second pair (chhuk-chhuk)
        playSingleChhuk(now + chugTime + 0.32, true);
        playSingleChhuk(now + chugTime + 0.46, false);
        chugTime += 0.65;
      }

      // 2. MODERN ELECTRIC TRACTION INVERTER MOTOR ACCELERATION
      const motorOsc1 = ctx.createOscillator();
      const motorOsc2 = ctx.createOscillator();
      const motorGain = ctx.createGain();

      motorOsc1.type = "sawtooth";
      motorOsc2.type = "sine";

      motorOsc1.frequency.setValueAtTime(120, now);
      motorOsc1.frequency.linearRampToValueAtTime(240, now + 0.8);
      motorOsc1.frequency.exponentialRampToValueAtTime(480, now + 2.5);
      motorOsc1.frequency.exponentialRampToValueAtTime(280, now + 4.5);
      motorOsc1.frequency.linearRampToValueAtTime(140, now + 5.5);

      motorOsc2.frequency.setValueAtTime(240, now);
      motorOsc2.frequency.linearRampToValueAtTime(480, now + 0.8);
      motorOsc2.frequency.exponentialRampToValueAtTime(960, now + 2.5);
      motorOsc2.frequency.exponentialRampToValueAtTime(560, now + 4.5);
      motorOsc2.frequency.linearRampToValueAtTime(280, now + 5.5);

      motorGain.gain.setValueAtTime(0.001, now);
      motorGain.gain.linearRampToValueAtTime(0.038, now + 0.2);
      motorGain.gain.setValueAtTime(0.038, now + 4.8);
      motorGain.gain.linearRampToValueAtTime(0.0001, now + 5.6);

      const mFilter = ctx.createBiquadFilter();
      mFilter.type = "lowpass";
      mFilter.frequency.setValueAtTime(650, now);
      mFilter.frequency.linearRampToValueAtTime(1800, now + 2.5);
      mFilter.frequency.linearRampToValueAtTime(650, now + 5.4);

      motorOsc1.connect(mFilter);
      motorOsc2.connect(mFilter);
      mFilter.connect(motorGain);
      motorGain.connect(ctx.destination);

      motorOsc1.start(now);
      motorOsc2.start(now);
      motorOsc1.stop(now + 5.7);
      motorOsc2.stop(now + 5.7);

      // 3. ICONIC INDIAN RAILWAYS / VANDE BHARAT DUAL-TONE RESONANT HORN
      const playVandeBharatHorn = (hornStart: number) => {
        const h1 = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const hGain = ctx.createGain();

        h1.type = "triangle";
        h2.type = "sawtooth";

        // Classic Indian High-Speed Electric Horn (E4 + G#4 chord)
        h1.frequency.setValueAtTime(329.63, hornStart);
        h2.frequency.setValueAtTime(415.3, hornStart);

        hGain.gain.setValueAtTime(0.001, hornStart);
        hGain.gain.linearRampToValueAtTime(0.055, hornStart + 0.05);
        hGain.gain.setValueAtTime(0.055, hornStart + 0.42);
        hGain.gain.linearRampToValueAtTime(0.0001, hornStart + 0.52);

        const hFilter = ctx.createBiquadFilter();
        hFilter.type = "lowpass";
        hFilter.frequency.setValueAtTime(1600, hornStart);

        h1.connect(hFilter);
        h2.connect(hFilter);
        hFilter.connect(hGain);
        hGain.connect(ctx.destination);

        h1.start(hornStart);
        h2.start(hornStart);
        h1.stop(hornStart + 0.55);
        h2.stop(hornStart + 0.55);
      };

      // Horn blast on start and return
      playVandeBharatHorn(now + 0.9);
      playVandeBharatHorn(now + 3.9);

      activeAudioCleanupRef.current = () => {
        try {
          motorOsc1.stop();
          motorOsc2.stop();
        } catch {
          // ignore
        }
      };
    } catch {
      // Audio unsupported
    }
  };

  useEffect(() => {
    if (tapTrigger === 0) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    setIsActive(true);
    playVandeBharatAudio();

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
    <motion.div
      onClick={(e) => {
        e.stopPropagation();
        onTap();
      }}
      whileTap={{ scale: 0.94 }}
      whileHover={{ scale: 1.04 }}
      className={`relative inline-flex items-center justify-center cursor-pointer select-none group my-2 ${className}`}
      title="🚄 Indian Vande Bharat Express Super Train: Aerodynamic Front Engine, 3 Passenger Bogies & Rear Engine, Natural Lights, Chhuk-Chhuk Sound, Right-to-Left Journey"
    >
      <ActiveMotionPortal active={isActive} className="relative w-92 h-28 sm:w-[460px] sm:h-32 flex items-center justify-center overflow-visible">
        <motion.div
          key={`vande-bharat-run-${tapTrigger}`}
          animate={
            isActive
              ? {
                  x: ["0vw", "0.5vw", "-28vw", "-125vw", "125vw", "28vw", "0vw"],
                  y: [0, -0.5, 0.5, 0, 0, 0.5, 0],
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
            viewBox="0 0 540 110"
            className="w-full h-full filter drop-shadow-[0_8px_20px_rgba(0,0,0,0.35)] overflow-visible"
          >
            {/* Soft ground ambient shadow under train */}
            <ellipse cx="270" cy="100" rx="255" ry="4.5" fill="rgba(0,0,0,0.35)" />

            <defs>
              {/* 1. Indian Railways Vande Bharat White Body Gradient */}
              <linearGradient id="vbBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor="#f8fafc" />
                <stop offset="75%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#cbd5e1" />
              </linearGradient>

              {/* 2. Signature Vande Bharat Deep Navy Blue / Royal Blue Stripe */}
              <linearGradient id="vbNavyStripeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e3a8a" />
                <stop offset="25%" stopColor="#1d4ed8" />
                <stop offset="60%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#1e3a8a" />
              </linearGradient>

              {/* 3. Vande Bharat Saffron / Gold Accent Stripe */}
              <linearGradient id="vbSaffronStripeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ea580c" />
                <stop offset="50%" stopColor="#f97316" />
                <stop offset="100%" stopColor="#fb923c" />
              </linearGradient>

              {/* 4. Roof Fairing Gradient */}
              <linearGradient id="vbRoofGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="50%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#94a3b8" />
              </linearGradient>

              {/* 5. Aerodynamic Tinted Glass Window Gradient */}
              <linearGradient id="vbWindowGlass" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="60%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>

              {/* 6. Natural Warm Interior Passenger Cabin Illumination */}
              <linearGradient id="vbCabinWarmGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="rgba(254, 240, 138, 0.98)" />
                <stop offset="50%" stopColor="rgba(253, 224, 71, 0.88)" />
                <stop offset="100%" stopColor="rgba(245, 158, 11, 0.6)" />
              </linearGradient>

              {/* 7. Natural Headlight Beam Projector Flare (Projecting to the LEFT) */}
              <linearGradient id="vbHeadlightBeamLeft" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.98)" />
                <stop offset="25%" stopColor="rgba(254,240,138,0.85)" />
                <stop offset="65%" stopColor="rgba(253,224,71,0.22)" />
                <stop offset="100%" stopColor="rgba(234,179,8,0)" />
              </linearGradient>

              {/* 8. Modern High-Speed Bogie Wheel Radial Gradient */}
              <radialGradient id="vbWheelGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#e2e8f0" />
                <stop offset="45%" stopColor="#64748b" />
                <stop offset="85%" stopColor="#334155" />
                <stop offset="100%" stopColor="#0f172a" />
              </radialGradient>
            </defs>

            {/* ================================================================= */}
            {/* WHEELSETS & BOGIES (Attached to Train Body, Self-Contained)       */}
            {/* ================================================================= */}
            {[
              { bx: 34, w1: 42, w2: 66 },    // Lead Engine Bogie
              { bx: 122, w1: 130, w2: 154 }, // Bogie Coach 1
              { bx: 218, w1: 226, w2: 250 }, // Bogie Coach 2
              { bx: 314, w1: 322, w2: 346 }, // Bogie Coach 3
              { bx: 442, w1: 450, w2: 474 }, // Rear Engine Bogie
            ].map((bogie, bi) => (
              <g key={`vb-bogie-${bi}`} id={`vb-bogie-${bi}`}>
                {/* Modern Fabricated Bogie Frame */}
                <rect x={bogie.bx} y="82" width="40" height="7" rx="2" fill="#1e293b" stroke="#0f172a" strokeWidth="0.8" />
                <rect x={bogie.bx + 14} y="79" width="12" height="5" rx="1" fill="#334155" />
                {/* Secondary Air Spring Suspension */}
                <circle cx={bogie.bx + 20} cy="80" r="3" fill="#475569" stroke="#0f172a" strokeWidth="0.6" />

                {/* Wheel 1 */}
                <g transform={`translate(${bogie.w1}, 90)`}>
                  <motion.g
                    animate={isActive ? { rotate: -360 * 12 } : { rotate: 0 }}
                    transition={
                      isActive
                        ? { duration: 5.6, ease: "easeInOut" }
                        : { duration: 0.3 }
                    }
                  >
                    <circle cx="0" cy="0" r="8" fill="url(#vbWheelGrad)" stroke="#0f172a" strokeWidth="1" />
                    <circle cx="0" cy="0" r="5.5" fill="#475569" stroke="#1e293b" strokeWidth="0.6" />
                    <circle cx="0" cy="0" r="2.5" fill="#e2e8f0" />
                    <line x1="-5" y1="0" x2="5" y2="0" stroke="#0f172a" strokeWidth="0.8" />
                    <line x1="0" y1="-5" x2="0" y2="5" stroke="#0f172a" strokeWidth="0.8" />
                  </motion.g>
                </g>

                {/* Wheel 2 */}
                <g transform={`translate(${bogie.w2}, 90)`}>
                  <motion.g
                    animate={isActive ? { rotate: -360 * 12 } : { rotate: 0 }}
                    transition={
                      isActive
                        ? { duration: 5.6, ease: "easeInOut" }
                        : { duration: 0.3 }
                    }
                  >
                    <circle cx="0" cy="0" r="8" fill="url(#vbWheelGrad)" stroke="#0f172a" strokeWidth="1" />
                    <circle cx="0" cy="0" r="5.5" fill="#475569" stroke="#1e293b" strokeWidth="0.6" />
                    <circle cx="0" cy="0" r="2.5" fill="#e2e8f0" />
                    <line x1="-5" y1="0" x2="5" y2="0" stroke="#0f172a" strokeWidth="0.8" />
                    <line x1="0" y1="-5" x2="0" y2="5" stroke="#0f172a" strokeWidth="0.8" />
                  </motion.g>
                </g>
              </g>
            ))}

            {/* ================================================================= */}
            {/* ARTICULATION GANGWAY BELLOWS (Between Coaches)                    */}
            {/* ================================================================= */}
            {[96, 192, 288, 384].map((bx, bi) => (
              <g key={`vb-bellow-${bi}`}>
                <rect x={bx} y="28" width="8" height="56" rx="1" fill="#1e293b" stroke="#0f172a" strokeWidth="0.8" />
                {[30, 36, 42, 48, 54, 60, 66, 72, 78].map((by) => (
                  <line key={`vbl-${bi}-${by}`} x1={bx} y1={by} x2={bx + 8} y2={by} stroke="#334155" strokeWidth="1.2" />
                ))}
              </g>
            ))}

            {/* ================================================================= */}
            {/* 1. FRONT VANDE BHARAT AERODYNAMIC LEAD ENGINE (Facing Left)       */}
            {/* ================================================================= */}
            <g id="vb-lead-engine">
              {/* Sleek Vande Bharat Nose Cone Body */}
              <path
                d="M 52 22 
                   C 32 22, 20 32, 16 46 
                   C 12 56, 12 66, 18 74 
                   C 24 82, 34 84, 48 84 
                   L 96 84 
                   L 96 22 Z"
                fill="url(#vbBodyGrad)"
                stroke="#94a3b8"
                strokeWidth="1.2"
              />

              {/* Aerodynamic Roof Fairing */}
              <path
                d="M 52 22 C 34 22, 24 30, 20 40 L 96 40 L 96 22 Z"
                fill="url(#vbRoofGrad)"
                opacity="0.7"
              />

              {/* Vande Bharat Saffron Accent Stripe at Top */}
              <path d="M 22 40 L 96 40 L 96 43 L 26 43 Z" fill="url(#vbSaffronStripeGrad)" />

              {/* Signature Navy Blue Window Band with Tapered Nose Wrap */}
              <path
                d="M 16 50 
                   C 20 46, 26 43, 38 43 
                   L 96 43 
                   L 96 62 
                   L 32 62 
                   C 22 62, 18 57, 16 50 Z"
                fill="url(#vbNavyStripeGrad)"
              />

              {/* Lower Navy Accent Stripe */}
              <path d="M 20 74 L 96 74 L 96 79 L 30 79 C 24 79, 21 77, 20 74 Z" fill="url(#vbNavyStripeGrad)" />
              {/* Lower Saffron Pinstripe */}
              <path d="M 22 79 L 96 79 L 96 81 L 32 81 Z" fill="url(#vbSaffronStripeGrad)" />

              {/* Aerodynamic Cockpit Panoramic Windshield */}
              <path
                d="M 20 42 C 24 36, 32 32, 44 32 L 56 32 L 56 49 L 24 49 Z"
                fill={isActive ? "url(#vbCabinWarmGlow)" : "url(#vbWindowGlass)"}
                stroke="#0f172a"
                strokeWidth="1.2"
              />
              <line x1="36" y1="32" x2="34" y2="49" stroke="#0f172a" strokeWidth="1" />
              {/* Driver Silhouette */}
              <circle cx="44" cy="41" r="2.8" fill="#0f172a" opacity="0.85" />

              {/* Engine Crew/Auxiliary Window */}
              <rect
                x="68"
                y="45"
                width="18"
                height="13"
                rx="2"
                fill={isActive ? "url(#vbCabinWarmGlow)" : "url(#vbWindowGlass)"}
                stroke="#0f172a"
                strokeWidth="1"
              />

              {/* Natural High-Power Projector Headlights (Forward facing Left on Nose) */}
              <circle cx="16" cy="54" r="4" fill={isActive ? "#ffffff" : "#e2e8f0"} stroke="#0f172a" strokeWidth="0.8" />
              <circle cx="16" cy="54" r="2.6" fill={isActive ? "#fef08a" : "#cbd5e1"} />
              {/* Lower Ditch Light */}
              <circle cx="20" cy="66" r="2.5" fill={isActive ? "#ffffff" : "#94a3b8"} stroke="#0f172a" strokeWidth="0.6" />

              {/* Natural Warm Headlight Light Beam Projecting Forward to Left */}
              {isActive && (
                <g>
                  <polygon points="16,50 -90,18 -90,95 16,68" fill="url(#vbHeadlightBeamLeft)" opacity="0.94" />
                  <circle cx="16" cy="54" r="6.5" fill="#ffffff" opacity="0.95" filter="blur(2px)" />
                  <circle cx="16" cy="54" r="14" fill="#fef08a" opacity="0.55" filter="blur(4px)" />
                </g>
              )}
            </g>

            {/* ================================================================= */}
            {/* 2. PASSENGER BOGIE 1 (Executive Chair Car Coach, x: 104..192)     */}
            {/* ================================================================= */}
            <g id="vb-coach-1">
              <rect x="104" y="22" width="88" height="62" rx="3" fill="url(#vbBodyGrad)" stroke="#94a3b8" strokeWidth="1.2" />
              <rect x="104" y="22" width="88" height="8" fill="url(#vbRoofGrad)" opacity="0.7" />
              <rect x="104" y="40" width="88" height="3" fill="url(#vbSaffronStripeGrad)" />
              <rect x="104" y="43" width="88" height="19" fill="url(#vbNavyStripeGrad)" />
              <rect x="104" y="74" width="88" height="5" fill="url(#vbNavyStripeGrad)" />
              <rect x="104" y="79" width="88" height="2" fill="url(#vbSaffronStripeGrad)" />

              {/* Wide Panoramic Sealed Windows with Natural Warm Interior Glow */}
              {[110, 134, 158].map((wx, i) => (
                <g key={`vb-c1-win-${i}`}>
                  <rect
                    x={wx}
                    y="45"
                    width="18"
                    height="13"
                    rx="2"
                    fill={isActive ? "url(#vbCabinWarmGlow)" : "url(#vbWindowGlass)"}
                    stroke="#0f172a"
                    strokeWidth="1"
                  />
                  <circle cx={wx + 9} cy="51" r="2.2" fill="#0f172a" opacity="0.8" />
                </g>
              ))}
              {/* Automated Sliding Plug Door */}
              <rect x="178" y="34" width="12" height="46" rx="1.5" fill="none" stroke="#64748b" strokeWidth="0.6" strokeDasharray="2,2" />
            </g>

            {/* ================================================================= */}
            {/* 3. PASSENGER BOGIE 2 (Middle Coach, x: 200..288)                  */}
            {/* ================================================================= */}
            <g id="vb-coach-2">
              <rect x="200" y="22" width="88" height="62" rx="3" fill="url(#vbBodyGrad)" stroke="#94a3b8" strokeWidth="1.2" />
              <rect x="200" y="22" width="88" height="8" fill="url(#vbRoofGrad)" opacity="0.7" />
              <rect x="200" y="40" width="88" height="3" fill="url(#vbSaffronStripeGrad)" />
              <rect x="200" y="43" width="88" height="19" fill="url(#vbNavyStripeGrad)" />
              <rect x="200" y="74" width="88" height="5" fill="url(#vbNavyStripeGrad)" />
              <rect x="200" y="79" width="88" height="2" fill="url(#vbSaffronStripeGrad)" />

              {/* Middle Coach Windows with Natural Warm Light */}
              {[206, 230, 254].map((wx, i) => (
                <g key={`vb-c2-win-${i}`}>
                  <rect
                    x={wx}
                    y="45"
                    width="18"
                    height="13"
                    rx="2"
                    fill={isActive ? "url(#vbCabinWarmGlow)" : "url(#vbWindowGlass)"}
                    stroke="#0f172a"
                    strokeWidth="1"
                  />
                  <circle cx={wx + 9} cy="51" r="2.2" fill="#0f172a" opacity="0.8" />
                </g>
              ))}
              <rect x="274" y="34" width="12" height="46" rx="1.5" fill="none" stroke="#64748b" strokeWidth="0.6" strokeDasharray="2,2" />
              {/* Natural Middle Indicator Ambient Glow */}
              {isActive && (
                <circle cx="244" cy="68" r="2" fill="#fde047" opacity="0.9" filter="blur(1px)" />
              )}
            </g>

            {/* ================================================================= */}
            {/* 4. PASSENGER BOGIE 3 (Chair Car Coach 3, x: 296..384)             */}
            {/* ================================================================= */}
            <g id="vb-coach-3">
              <rect x="296" y="22" width="88" height="62" rx="3" fill="url(#vbBodyGrad)" stroke="#94a3b8" strokeWidth="1.2" />
              <rect x="296" y="22" width="88" height="8" fill="url(#vbRoofGrad)" opacity="0.7" />
              <rect x="296" y="40" width="88" height="3" fill="url(#vbSaffronStripeGrad)" />
              <rect x="296" y="43" width="88" height="19" fill="url(#vbNavyStripeGrad)" />
              <rect x="296" y="74" width="88" height="5" fill="url(#vbNavyStripeGrad)" />
              <rect x="296" y="79" width="88" height="2" fill="url(#vbSaffronStripeGrad)" />

              {/* Windows */}
              {[302, 326, 350].map((wx, i) => (
                <g key={`vb-c3-win-${i}`}>
                  <rect
                    x={wx}
                    y="45"
                    width="18"
                    height="13"
                    rx="2"
                    fill={isActive ? "url(#vbCabinWarmGlow)" : "url(#vbWindowGlass)"}
                    stroke="#0f172a"
                    strokeWidth="1"
                  />
                  <circle cx={wx + 9} cy="51" r="2.2" fill="#0f172a" opacity="0.8" />
                </g>
              ))}
              <rect x="370" y="34" width="12" height="46" rx="1.5" fill="none" stroke="#64748b" strokeWidth="0.6" strokeDasharray="2,2" />
            </g>

            {/* ================================================================= */}
            {/* 5. 1 MORE ENGINE IN BACK (Trailing Aerodynamic Cab, x: 392..472) */}
            {/* ================================================================= */}
            <g id="vb-rear-engine">
              {/* Streamlined Rear Engine Cab Body */}
              <path
                d="M 392 22 
                   L 436 22 
                   C 454 22, 466 32, 470 46 
                   C 474 56, 474 66, 468 74 
                   C 462 82, 452 84, 438 84 
                   L 392 84 Z"
                fill="url(#vbBodyGrad)"
                stroke="#94a3b8"
                strokeWidth="1.2"
              />

              {/* Roof Fairing */}
              <path
                d="M 392 22 L 436 22 C 452 22, 462 30, 466 40 L 392 40 Z"
                fill="url(#vbRoofGrad)"
                opacity="0.7"
              />

              {/* Saffron & Navy Blue Stripes Wrap on Rear Nose */}
              <path d="M 392 40 L 464 40 L 460 43 L 392 43 Z" fill="url(#vbSaffronStripeGrad)" />
              <path
                d="M 392 43 
                   L 448 43 
                   C 460 43, 466 47, 468 51 
                   C 466 57, 460 62, 448 62 
                   L 392 62 Z"
                fill="url(#vbNavyStripeGrad)"
              />
              <path
                d="M 392 74 
                   L 448 74 
                   C 456 74, 460 78, 464 80 
                   L 438 80 
                   L 392 80 Z"
                fill="url(#vbNavyStripeGrad)"
              />
              <path d="M 392 80 L 438 80 L 436 82 L 392 82 Z" fill="url(#vbSaffronStripeGrad)" />

              {/* Rear Engine Window */}
              <rect
                x="402"
                y="45"
                width="18"
                height="13"
                rx="2"
                fill={isActive ? "url(#vbCabinWarmGlow)" : "url(#vbWindowGlass)"}
                stroke="#0f172a"
                strokeWidth="1"
              />

              {/* Rear Cab Driver Windshield */}
              <path
                d="M 430 32 
                   L 442 32 
                   C 454 32, 462 36, 466 42 
                   L 462 49 
                   L 430 49 Z"
                fill={isActive ? "url(#vbCabinWarmGlow)" : "url(#vbWindowGlass)"}
                stroke="#0f172a"
                strokeWidth="1.2"
              />

              {/* Natural Red Marker / Taillights on Rear Tail */}
              <circle cx="470" cy="54" r="4" fill={isActive ? "#ef4444" : "#991b1b"} stroke="#0f172a" strokeWidth="0.8" />
              <circle cx="470" cy="54" r="2.6" fill={isActive ? "#f87171" : "#7f1d1d"} />
              {isActive && (
                <circle cx="470" cy="54" r="8" fill="#ef4444" opacity="0.88" filter="blur(2px)" />
              )}
            </g>
          </svg>
        </motion.div>
      </ActiveMotionPortal>
    </motion.div>
  );
};
