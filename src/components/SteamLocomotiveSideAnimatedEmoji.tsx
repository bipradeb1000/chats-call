import React, { useEffect, useState, useRef } from "react";
import { getSharedAudioContext } from "../utils/audio";
import { ActiveMotionPortal } from "./ActiveMotionPortal";
import { motion, AnimatePresence } from "motion/react";

interface SteamLocomotiveSideAnimatedEmojiProps {
  tapTrigger: number;
  onTap: () => void;
  className?: string;
}

export const SteamLocomotiveSideAnimatedEmoji: React.FC<SteamLocomotiveSideAnimatedEmojiProps> = ({
  tapTrigger,
  onTap,
  className = "",
}) => {
  const [isActive, setIsActive] = useState(false);
  const [showBrakeDust, setShowBrakeDust] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dustTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeAudioCleanupRef = useRef<(() => void) | null>(null);

  const playIndianSteamAudio = () => {
    try {
      if (activeAudioCleanupRef.current) {
        activeAudioCleanupRef.current();
        activeAudioCleanupRef.current = null;
      }

      const ctx = getSharedAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. AUTHENTIC INDIAN HEAVY STEAM CHUGGING (Rhythmic Chuff-Chuff)
      const chugNoiseLength = Math.floor(ctx.sampleRate * 5.2);
      const chugBuffer = ctx.createBuffer(1, chugNoiseLength, ctx.sampleRate);
      const cData = chugBuffer.getChannelData(0);
      for (let i = 0; i < chugNoiseLength; i++) {
        cData[i] = Math.random() * 2 - 1;
      }

      const chugSource = ctx.createBufferSource();
      chugSource.buffer = chugBuffer;

      const chugFilter = ctx.createBiquadFilter();
      chugFilter.type = "bandpass";
      chugFilter.frequency.setValueAtTime(480, now);
      chugFilter.frequency.linearRampToValueAtTime(700, now + 1.2);
      chugFilter.frequency.linearRampToValueAtTime(520, now + 4.0);
      chugFilter.Q.setValueAtTime(3.5, now);

      const chugGain = ctx.createGain();
      chugGain.gain.setValueAtTime(0.001, now);
      
      // Heavy steam chuff pulses
      const pulseTimes = [
        0.05, 0.22, 0.38, 0.52, 0.65, 0.77, 0.88, 0.98,
        1.10, 1.25, 1.40, 1.55, 1.70, 1.85, 2.00, 2.15,
        2.30, 2.45, 2.60, 2.75, 2.90, 3.05, 3.20, 3.35,
        3.50, 3.65, 3.80, 4.00, 4.20
      ];

      pulseTimes.forEach((pt) => {
        if (pt < 4.4) {
          chugGain.gain.setValueAtTime(0.075, now + pt);
          chugGain.gain.linearRampToValueAtTime(0.004, now + pt + 0.08);
        }
      });
      chugGain.gain.setValueAtTime(0.0001, now + 4.6);

      chugSource.connect(chugFilter);
      chugFilter.connect(chugGain);
      chugGain.connect(ctx.destination);

      chugSource.start(now);
      chugSource.stop(now + 5.3);

      // 2. ICONIC INDIAN RAILWAYS 5-CHIME STEAM WHISTLE (Melodic, haunting Indian steam whistle)
      const playIndianSteamWhistle = (whistleStart: number, duration: number) => {
        const freqs = [392.0, 493.88, 587.33, 783.99, 987.77]; // G4, B4, D5, G5, B5 chime chord
        const oscs: OscillatorNode[] = [];
        const wMasterGain = ctx.createGain();
        wMasterGain.gain.setValueAtTime(0.001, whistleStart);
        wMasterGain.gain.linearRampToValueAtTime(0.065, whistleStart + 0.05);
        wMasterGain.gain.setValueAtTime(0.065, whistleStart + duration - 0.06);
        wMasterGain.gain.linearRampToValueAtTime(0.0001, whistleStart + duration);

        // Subtle flutter/steam vibrato
        const vibrato = ctx.createOscillator();
        const vibratoGain = ctx.createGain();
        vibrato.frequency.setValueAtTime(6.5, whistleStart);
        vibratoGain.gain.setValueAtTime(5.0, whistleStart);
        vibrato.connect(vibratoGain);

        freqs.forEach((f, i) => {
          const osc = ctx.createOscillator();
          osc.type = i % 2 === 0 ? "sawtooth" : "triangle";
          osc.frequency.setValueAtTime(f, whistleStart);
          vibratoGain.connect(osc.frequency);

          const fGain = ctx.createGain();
          fGain.gain.setValueAtTime(1.0 / freqs.length, whistleStart);
          osc.connect(fGain);
          fGain.connect(wMasterGain);

          osc.start(whistleStart);
          osc.stop(whistleStart + duration + 0.08);
          oscs.push(osc);
        });

        vibrato.start(whistleStart);
        vibrato.stop(whistleStart + duration + 0.08);

        wMasterGain.connect(ctx.destination);
      };

      // Play traditional Indian long-short-long whistle pattern
      playIndianSteamWhistle(now + 0.35, 0.45);
      playIndianSteamWhistle(now + 0.9, 0.25);
      playIndianSteamWhistle(now + 1.25, 0.75);

      // 3. CYLINDER DRAIN STEAM BLOW-OFF & STEEL BRAKE FLANGE SKID at 4.3s
      const screechStartTime = now + 4.3;
      const screechDuration = 0.8;

      const screechBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * screechDuration), ctx.sampleRate);
      const sData = screechBuffer.getChannelData(0);
      for (let i = 0; i < sData.length; i++) {
        sData[i] = Math.random() * 2 - 1;
      }
      const screechSource = ctx.createBufferSource();
      screechSource.buffer = screechBuffer;

      const screechFilter = ctx.createBiquadFilter();
      screechFilter.type = "bandpass";
      screechFilter.frequency.setValueAtTime(2200, screechStartTime);
      screechFilter.frequency.linearRampToValueAtTime(1100, screechStartTime + screechDuration * 0.8);
      screechFilter.Q.setValueAtTime(5.5, screechStartTime);

      const screechGain = ctx.createGain();
      screechGain.gain.setValueAtTime(0.001, screechStartTime);
      screechGain.gain.linearRampToValueAtTime(0.08, screechStartTime + 0.04);
      screechGain.gain.linearRampToValueAtTime(0.0001, screechStartTime + screechDuration);

      screechSource.connect(screechFilter);
      screechFilter.connect(screechGain);
      screechGain.connect(ctx.destination);

      screechSource.start(screechStartTime);
      screechSource.stop(screechStartTime + screechDuration + 0.05);

      activeAudioCleanupRef.current = () => {
        try {
          chugSource.stop();
          screechSource.stop();
          chugGain.disconnect();
          screechGain.disconnect();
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
    if (dustTimeoutRef.current) clearTimeout(dustTimeoutRef.current);

    setIsActive(true);
    setShowBrakeDust(false);
    playIndianSteamAudio();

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
      title="🚂 Tap to start iconic Indian broad-gauge Pacific steam locomotive with bullet nose cone, red buffer beam, brass dome, coal tender, chuffing steam clouds, and heritage whistle"
    >
      <ActiveMotionPortal active={isActive} className="relative w-56 h-28 sm:w-64 sm:h-32 flex items-center justify-center overflow-visible">
        <motion.div
          key={`indian-steam-train-run-${tapTrigger}`}
          animate={
            isActive
              ? {
                  x: ["0vw", "1vw", "-26vw", "-120vw", "120vw", "26vw", "0vw", "-1.5vw", "0vw"],
                  y: [0, -1, 1, 0, 0, 1, -2, 1, 0],
                  rotate: [0, 0.5, -1.0, -1.0, -1.0, -1.0, 1.8, -0.8, 0],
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
            viewBox="0 0 230 100"
            className="w-full h-full filter drop-shadow-[0_10px_24px_rgba(0,0,0,0.55)] overflow-visible"
          >
            {/* Track / Ground shadow */}
            <ellipse cx="115" cy="92" rx="105" ry="6" fill="rgba(0,0,0,0.45)" />

            {/* Railway Track Rails & Sleepers underneath */}
            <g id="rail-track" opacity="0.85">
              {/* Ballast / Base Line */}
              <line x1="8" y1="92" x2="222" y2="92" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
              {/* Steel Rail */}
              <line x1="10" y1="90" x2="220" y2="90" stroke="#cbd5e1" strokeWidth="1.6" />
              {/* Wooden Sleepers */}
              {[15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180, 195, 210].map((sx) => (
                <rect key={`sleeper-${sx}`} x={sx} y="91" width="6" height="3" rx="0.5" fill="#78350f" />
              ))}
            </g>

            <defs>
              {/* Indian Steam Locomotive Boiler Jet-Black & Charcoal Sheen */}
              <linearGradient id="indianBoilerGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="25%" stopColor="#1e293b" />
                <stop offset="60%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#020617" />
              </linearGradient>

              {/* Indian Railway Heritage Deep Crimson / Maroon Cab Gradient */}
              <linearGradient id="indianCabMaroonGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#b91c1c" />
                <stop offset="35%" stopColor="#991b1b" />
                <stop offset="75%" stopColor="#7f1d1d" />
                <stop offset="100%" stopColor="#450a0a" />
              </linearGradient>

              {/* Polished Indian Railway Brass Fittings (Domes, Whistle, Bands) */}
              <linearGradient id="indianBrassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="35%" stopColor="#facc15" />
                <stop offset="70%" stopColor="#ca8a04" />
                <stop offset="100%" stopColor="#78350f" />
              </linearGradient>

              {/* Polished Copper Boiler Rings & Piping */}
              <linearGradient id="indianCopperGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#fb923c" />
                <stop offset="50%" stopColor="#ea580c" />
                <stop offset="100%" stopColor="#9a3412" />
              </linearGradient>

              {/* Iconic Red Cowcatcher / Buffer Beam Gradient */}
              <linearGradient id="indianRedPilotGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ef4444" />
                <stop offset="50%" stopColor="#dc2626" />
                <stop offset="100%" stopColor="#991b1b" />
              </linearGradient>

              {/* Heritage Central Projector Headlight Beam */}
              <linearGradient id="indianHeadlightBeam" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.98)" />
                <stop offset="25%" stopColor="rgba(254,240,138,0.75)" />
                <stop offset="70%" stopColor="rgba(250,204,21,0.2)" />
                <stop offset="100%" stopColor="rgba(234,179,8,0)" />
              </linearGradient>

              {/* Indian Red & Chrome Driving Wheel Spokes */}
              <radialGradient id="indianDriveWheelGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="30%" stopColor="#ef4444" />
                <stop offset="75%" stopColor="#991b1b" />
                <stop offset="100%" stopColor="#450a0a" />
              </radialGradient>
            </defs>

            {/* ================= BILLOWING STEAM AND SMOKE PUFFS ================= */}
            {/* Smokestack Chimney Steam Ejection (x: 48, y: 15) */}
            {isActive && (
              <g id="indian-steam-smoke-plume">
                {[0, 1, 2, 3, 4].map((idx) => (
                  <motion.circle
                    key={`steam-plume-${idx}`}
                    cx="48"
                    cy="16"
                    r="8"
                    fill="rgba(248, 250, 252, 0.88)"
                    filter="blur(2.5px)"
                    animate={{
                      cx: [48, 62 + idx * 12, 95 + idx * 20, 145 + idx * 28],
                      cy: [16, 4 - idx * 4, -8 - idx * 7, -20 - idx * 9],
                      r: [7, 14, 22, 32],
                      opacity: [0.95, 0.8, 0.4, 0],
                    }}
                    transition={{
                      duration: 1.3,
                      repeat: Infinity,
                      delay: idx * 0.25,
                      ease: "easeOut",
                    }}
                  />
                ))}

                {/* Cylinder Petcocks Low-Level Steam Jet (x: 32, y: 78) */}
                <motion.ellipse
                  cx="30"
                  cy="80"
                  rx="12"
                  ry="4"
                  fill="rgba(255,255,255,0.75)"
                  filter="blur(2px)"
                  animate={{
                    cx: [30, 20, 8],
                    rx: [8, 16, 24],
                    opacity: [0.8, 0.5, 0],
                  }}
                  transition={{
                    duration: 0.6,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                />
              </g>
            )}

            {/* ================= ICONIC INDIAN PACIFIC / WP-CLASS BOILER & FRONT ================= */}
            {/* Smokestack / Chimney with Brass Cap Ring (x: 43 - 53, y: 18 - 36) */}
            <path d="M 43 18 L 53 18 L 51 36 L 45 36 Z" fill="#0f172a" stroke="#334155" strokeWidth="0.8" />
            <ellipse cx="48" cy="18" rx="6" ry="2" fill="url(#indianBrassGrad)" stroke="#78350f" strokeWidth="0.6" />

            {/* Indian Brass Domes: Sand Dome & Steam Dome */}
            {/* Sand Dome (Front Dome, x: 70, y: 24) */}
            <path d="M 64 36 C 64 24, 76 24, 76 36 Z" fill="url(#indianBrassGrad)" stroke="#78350f" strokeWidth="0.8" />
            {/* Steam Dome (Center Dome with Safety Valve, x: 94, y: 22) */}
            <path d="M 88 36 C 88 20, 102 20, 102 36 Z" fill="url(#indianBrassGrad)" stroke="#78350f" strokeWidth="0.8" />
            {/* Steam Safety Valve Pipes on Top of Dome */}
            <line x1="93" y1="20" x2="93" y2="15" stroke="url(#indianBrassGrad)" strokeWidth="1.2" />
            <line x1="97" y1="20" x2="97" y2="15" stroke="url(#indianBrassGrad)" strokeWidth="1.2" />

            {/* Iconic Indian Chime Steam Whistle (In front of cab) */}
            <g id="indian-steam-whistle" transform="translate(112, 18)">
              <rect x="0" y="4" width="3" height="14" rx="0.8" fill="url(#indianBrassGrad)" stroke="#78350f" strokeWidth="0.5" />
              <circle cx="1.5" cy="4" r="2" fill="url(#indianBrassGrad)" />
              <line x1="1.5" y1="6" x2="6" y2="12" stroke="url(#indianCopperGrad)" strokeWidth="0.8" />
            </g>

            {/* High-Pressure Copper Steam Delivery Pipes running along Boiler */}
            <path d="M 50 38 L 120 38" stroke="url(#indianCopperGrad)" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M 72 44 L 120 44" stroke="url(#indianCopperGrad)" strokeWidth="1.2" strokeLinecap="round" />

            {/* Main Locomotive Boiler Cylinder (Facing Left, x: 28 - 124, y: 34 - 72) */}
            <rect x="28" y="34" width="96" height="38" rx="3" fill="url(#indianBoilerGrad)" stroke="#0f172a" strokeWidth="1.2" />
            
            {/* Polished Brass Boiler Retaining Bands & Cream Heritage Pinstripes */}
            {[48, 68, 88, 108].map((bx) => (
              <g key={`brass-band-${bx}`}>
                <line x1={bx} y1="34" x2={bx} y2="72" stroke="url(#indianBrassGrad)" strokeWidth="1.8" />
                <line x1={bx + 0.8} y1="34" x2={bx + 0.8} y2="72" stroke="#fef08a" strokeWidth="0.6" />
              </g>
            ))}

            {/* Handrail along Boiler with Brass Stanchions */}
            <line x1="28" y1="52" x2="124" y2="52" stroke="url(#indianBrassGrad)" strokeWidth="1.2" />
            {[34, 60, 86, 112].map((sx) => (
              <circle key={`stanchion-${sx}`} cx={sx} cy="52" r="1.4" fill="url(#indianBrassGrad)" />
            ))}

            {/* ================= ICONIC INDIAN "BULLET NOSE" CONICAL SMOKEBOX FRONT ================= */}
            <g id="indian-bullet-nose">
              {/* Conical Streamlined Bullet Nose Front Casting */}
              <path
                d="M 28 34 
                   C 14 34, 10 46, 10 53 
                   C 10 60, 14 72, 28 72 Z"
                fill="url(#indianBoilerGrad)"
                stroke="#0f172a"
                strokeWidth="1.2"
              />
              {/* Bullet Nose Brass Trim Ring */}
              <ellipse cx="28" cy="53" rx="4" ry="19" fill="none" stroke="url(#indianBrassGrad)" strokeWidth="1.4" />

              {/* Indian Heritage Roundel Boss on Front Cone Tip */}
              <circle cx="12" cy="53" r="3.5" fill="url(#indianBrassGrad)" stroke="#78350f" strokeWidth="0.8" />
              <circle cx="12" cy="53" r="1.8" fill="#b91c1c" />
            </g>

            {/* ================= GIANT INDIAN CENTRAL PROJECTOR HEADLIGHT ================= */}
            {/* Front Giant Golden Lantern / Electrical Projector Headlamp (Mounted on Smokestack/Nose) */}
            <g id="indian-central-headlamp" transform="translate(4, 45)">
              {/* Heavy Cast Brass Headlight Housing */}
              <rect x="0" y="0" width="10" height="15" rx="2" fill="url(#indianBrassGrad)" stroke="#78350f" strokeWidth="0.8" />
              <ellipse cx="0" cy="7.5" rx="2" ry="7.5" fill="#fef08a" />
              {/* Top Ornamental Brass Cap */}
              <path d="M 2 0 Q 5 -3 8 0 Z" fill="url(#indianBrassGrad)" />
              {/* Golden Reflector Lens */}
              <ellipse cx="1" cy="7.5" rx="1.5" ry="6" fill={isActive ? "#ffffff" : "#fef08a"} />
            </g>

            {/* Active Headlight High-Beam Flare Projection */}
            {isActive && (
              <g>
                <polygon points="4,52 -90,16 -90,95 4,56" fill="url(#indianHeadlightBeam)" opacity="0.85" />
                <circle cx="4" cy="52" r="8" fill="#ffffff" opacity="0.95" filter="blur(2px)" />
                <circle cx="4" cy="52" r="18" fill="#facc15" opacity="0.45" filter="blur(4px)" />
              </g>
            )}

            {/* ================= INDIAN RAILWAYS RED COWCATCHER & BUFFER BEAM ================= */}
            {/* Heavy Steel Buffer Beam (Deep Crimson Red with White Border) */}
            <g id="indian-buffer-beam">
              {/* Red Buffer Beam Crossmember */}
              <rect x="4" y="74" width="22" height="7" rx="1" fill="url(#indianRedPilotGrad)" stroke="#ffffff" strokeWidth="0.8" />
              
              {/* Twin Left & Right Heavy Railway Disc Buffers */}
              <rect x="0" y="75" width="4" height="5" rx="0.5" fill="#0f172a" />
              <ellipse cx="0" cy="77.5" rx="1.5" ry="3.5" fill="#cbd5e1" stroke="#0f172a" strokeWidth="0.6" />

              {/* Center Screw Coupling Hook & Shackle */}
              <circle cx="8" cy="77.5" r="1.5" fill="#0f172a" />
              <path d="M 8 77.5 L 4 82 L 2 80" fill="none" stroke="#e2e8f0" strokeWidth="1.2" strokeLinecap="round" />

              {/* Triangular V-Shaped Cowcatcher / Slotted Pilot Bars */}
              <polygon points="2,87 22,74 22,87" fill="url(#indianRedPilotGrad)" stroke="#7f1d1d" strokeWidth="0.8" />
              {/* Diagonal Cattle Guard Slats */}
              <line x1="6" y1="87" x2="18" y2="79" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
              <line x1="10" y1="87" x2="21" y2="80" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
              <line x1="14" y1="87" x2="22" y2="82" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
            </g>

            {/* ================= STEAM PISTON CYLINDERS & WALSCHAERTS VALVE GEAR ================= */}
            {/* Heavy Cast Steam Piston Cylinder (x: 24 - 44, y: 66 - 80) */}
            <rect x="24" y="66" width="20" height="13" rx="2" fill="#0f172a" stroke="url(#indianBrassGrad)" strokeWidth="1" />
            <ellipse cx="24" cy="72.5" rx="2.5" ry="6.5" fill="url(#indianBrassGrad)" stroke="#78350f" strokeWidth="0.6" />
            {/* Cylinder Lubricator Cup */}
            <circle cx="34" cy="65" r="1.5" fill="url(#indianBrassGrad)" />

            {/* ================= INDIAN RAILWAYS LOCOMOTIVE CABIN (MAROON & GOLD) ================= */}
            <g id="indian-loco-cab">
              {/* Main Driver Cab Shell with Classic Slanted Front Wall */}
              <path
                d="M 124 34 
                   L 124 24 
                   L 168 22 
                   L 168 76 
                   L 124 76 Z"
                fill="url(#indianCabMaroonGrad)"
                stroke="#450a0a"
                strokeWidth="1.2"
              />

              {/* Classic Indian Railways Curved Roof Overhang & Sun Visor */}
              <path
                d="M 120 24 
                   C 120 20, 172 18, 172 22 
                   L 172 25 
                   L 120 25 Z"
                fill="#0f172a"
                stroke="#334155"
                strokeWidth="0.8"
              />

              {/* Cab Arched Windows with Polished Brass Frames */}
              {/* Front Driver Observation Window */}
              <rect x="130" y="30" width="14" height="20" rx="3" fill="#020617" stroke="url(#indianBrassGrad)" strokeWidth="1" />
              {/* Side Window Glass Reflection */}
              <line x1="132" y1="33" x2="142" y2="47" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" strokeLinecap="round" />
              
              {/* Rear Cab Window */}
              <rect x="148" y="30" width="14" height="20" rx="3" fill="#020617" stroke="url(#indianBrassGrad)" strokeWidth="1" />
              <line x1="150" y1="33" x2="160" y2="47" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" strokeLinecap="round" />

              {/* Cab Heritage Gold Line Striping & Indian Broad Gauge Nameplate */}
              <rect x="128" y="56" width="36" height="7" rx="1.5" fill="#0f172a" stroke="url(#indianBrassGrad)" strokeWidth="0.8" />
              <text x="146" y="61.2" fontSize="4.2" fontWeight="900" fontFamily="sans-serif" fill="#fef08a" textAnchor="middle" letterSpacing="0.8">
                WP 7200
              </text>

              {/* Yellow Safety Handrails for Cab Entry */}
              <line x1="166" y1="28" x2="166" y2="76" stroke="#facc15" strokeWidth="1.4" strokeLinecap="round" />
              {/* Cab Step Iron */}
              <rect x="162" y="74" width="6" height="2" fill="url(#indianBrassGrad)" />
            </g>

            {/* ================= COAL TENDER (INDIAN BROAD GAUGE BOGIE TENDER) ================= */}
            <g id="indian-coal-tender">
              {/* Tender Coal Bunker Body (Deep Maroon Livery with Heritage Gold Stripes) */}
              <rect x="172" y="44" width="52" height="32" rx="2" fill="url(#indianCabMaroonGrad)" stroke="#450a0a" strokeWidth="1.2" />
              
              {/* Gold Heritage Double Pinstripe on Tender Sides */}
              <rect x="176" y="48" width="44" height="24" rx="1" fill="none" stroke="url(#indianBrassGrad)" strokeWidth="0.9" strokeDasharray="120" />
              <rect x="178" y="50" width="40" height="20" rx="1" fill="none" stroke="#fef08a" strokeWidth="0.5" />

              {/* Tender Water Tank Filler Dome (Rear Top) */}
              <path d="M 210 44 C 210 40, 218 40, 218 44 Z" fill="url(#indianBrassGrad)" />

              {/* Real Heaped Anthracite Lump Coal in Tender Bunker */}
              <path
                d="M 172 44 
                   C 178 35, 188 32, 196 34 
                   C 204 32, 214 36, 224 44 Z"
                fill="#090d16"
              />
              {/* Coal Texture Highlights */}
              <circle cx="184" cy="38" r="2.2" fill="#1e293b" />
              <circle cx="192" cy="36" r="2.5" fill="#334155" />
              <circle cx="200" cy="37" r="2.2" fill="#1e293b" />
              <circle cx="208" cy="40" r="2" fill="#334155" />

              {/* Rear Red Marker Lamp on Tender */}
              <circle cx="222" cy="52" r="3" fill={isActive ? "#ef4444" : "#991b1b"} stroke="#0f172a" strokeWidth="0.8" />
              {isActive && (
                <circle cx="222" cy="52" r="5" fill="#ef4444" opacity="0.6" filter="blur(2px)" />
              )}

              {/* Rear Tender Buffer Beam & Twin Buffers */}
              <rect x="222" y="74" width="4" height="6" rx="0.5" fill="url(#indianRedPilotGrad)" stroke="#ffffff" strokeWidth="0.6" />
              <ellipse cx="226" cy="77" rx="1.5" ry="3" fill="#cbd5e1" stroke="#0f172a" strokeWidth="0.5" />
            </g>

            {/* ================= FRONT 2-AXLE LEADING BOGIE WHEELS (cx: 34, 48, cy: 82, r: 8) ================= */}
            {[34, 48].map((lx) => (
              <g key={`lead-wheel-${lx}`} transform={`translate(${lx}, 82)`}>
                {/* Outer Steel Tire */}
                <circle cx="0" cy="0" r="8" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1" />
                <circle cx="0" cy="0" r="6.8" fill="#991b1b" />
                <motion.g
                  animate={isActive ? { rotate: -360 * 8 } : { rotate: 0 }}
                  transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
                >
                  <circle cx="0" cy="0" r="5.5" fill="url(#indianBrassGrad)" stroke="#78350f" strokeWidth="0.6" />
                  {/* Wheel Spokes */}
                  {[0, 60, 120, 180, 240, 300].map((deg) => (
                    <line
                      key={`lspoke-${deg}`}
                      x1="0"
                      y1="-5"
                      x2="0"
                      y2="5"
                      stroke="#991b1b"
                      strokeWidth="1.1"
                      transform={`rotate(${deg})`}
                    />
                  ))}
                  <circle cx="0" cy="0" r="2.2" fill="#0f172a" />
                </motion.g>
              </g>
            ))}

            {/* ================= 3 GIANT INDIAN PACIFIC DRIVING WHEELS (cx: 68, 96, 124, cy: 73, r: 17) ================= */}
            {[68, 96, 124].map((wx) => (
              <g key={`drive-wheel-${wx}`} transform={`translate(${wx}, 73)`}>
                {/* White Tire Rim (Classic Indian Heritage Railway White Painted Tire Bands) */}
                <circle cx="0" cy="0" r="17" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.2" />
                <circle cx="0" cy="0" r="15" fill="#0f172a" />
                {/* Rotating Spokes & Counterweight */}
                <motion.g
                  animate={isActive ? { rotate: -360 * 6 } : { rotate: 0 }}
                  transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
                >
                  {/* Wheel Hub & Red Spoke Wheel Face */}
                  <circle cx="0" cy="0" r="14" fill="url(#indianDriveWheelGrad)" stroke="url(#indianBrassGrad)" strokeWidth="1.2" />
                  {/* Crescent Balance Counterweight */}
                  <path d="M -11 -6 A 13 13 0 0 1 11 -6 Z" fill="#7f1d1d" opacity="0.9" />

                  {/* 12 Indian Locomotive Wheel Spokes */}
                  {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                    <line
                      key={`spoke-${wx}-${deg}`}
                      x1="0"
                      y1="-13"
                      x2="0"
                      y2="13"
                      stroke="#fef08a"
                      strokeWidth="1.3"
                      transform={`rotate(${deg})`}
                    />
                  ))}
                  {/* Center Brass Axle Cap */}
                  <circle cx="0" cy="0" r="4.2" fill="url(#indianBrassGrad)" stroke="#78350f" strokeWidth="0.8" />
                  <circle cx="0" cy="0" r="1.8" fill="#b91c1c" />

                  {/* Eccentric Crank Pin */}
                  <circle cx="7" cy="0" r="2.2" fill="#ffffff" stroke="#0f172a" strokeWidth="0.5" />
                </motion.g>
              </g>
            ))}

            {/* Heavy Polished Steel Side Connecting / Coupling Rods connecting all 3 Driving Wheels */}
            <motion.g
              animate={
                isActive
                  ? {
                      x: [0, -3.5, 0, 3.5, 0],
                      y: [0, -3.5, 0, 3.5, 0],
                    }
                  : { x: 0, y: 0 }
              }
              transition={
                isActive
                  ? {
                      duration: 0.9,
                      repeat: Infinity,
                      ease: "linear",
                    }
                  : { duration: 0.3 }
              }
            >
              {/* Main Side Coupling Rod connecting driving wheels 1, 2, 3 */}
              <rect x="70" y="71" width="60" height="3.5" rx="1.5" fill="#e2e8f0" stroke="#0f172a" strokeWidth="0.8" />
              <circle cx="75" cy="72.8" r="2.2" fill="#cbd5e1" stroke="#0f172a" strokeWidth="0.5" />
              <circle cx="103" cy="72.8" r="2.2" fill="#cbd5e1" stroke="#0f172a" strokeWidth="0.5" />
              <circle cx="131" cy="72.8" r="2.2" fill="#cbd5e1" stroke="#0f172a" strokeWidth="0.5" />

              {/* Main Connecting Rod from Cylinder Crosshead to Wheel 2 */}
              <line x1="38" y1="72" x2="103" y2="72.8" stroke="#f1f5f9" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="38" cy="72" r="2" fill="#475569" />
            </motion.g>

            {/* ================= REAR 1-AXLE TRAILING TRUCK WHEEL UNDER CAB (cx: 154, cy: 82, r: 8) ================= */}
            <g transform="translate(154, 82)">
              <circle cx="0" cy="0" r="8" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1" />
              <circle cx="0" cy="0" r="6.8" fill="#991b1b" />
              <motion.g
                animate={isActive ? { rotate: -360 * 8 } : { rotate: 0 }}
                transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
              >
                <circle cx="0" cy="0" r="5.5" fill="url(#indianBrassGrad)" stroke="#78350f" strokeWidth="0.6" />
                {[0, 60, 120, 180, 240, 300].map((deg) => (
                  <line
                    key={`tspoke-${deg}`}
                    x1="0"
                    y1="-5"
                    x2="0"
                    y2="5"
                    stroke="#991b1b"
                    strokeWidth="1.1"
                    transform={`rotate(${deg})`}
                  />
                ))}
                <circle cx="0" cy="0" r="2.2" fill="#0f172a" />
              </motion.g>
            </g>

            {/* ================= TENDER BOGIE WHEELS (2-AXLE TENDER BOGIE, cx: 184, 212, cy: 82, r: 8) ================= */}
            {[184, 212].map((twx) => (
              <g key={`tender-bogie-${twx}`} transform={`translate(${twx}, 82)`}>
                <circle cx="0" cy="0" r="8" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1" />
                <circle cx="0" cy="0" r="6.8" fill="#991b1b" />
                <motion.g
                  animate={isActive ? { rotate: -360 * 8 } : { rotate: 0 }}
                  transition={isActive ? { duration: 5.4, ease: "linear" } : { duration: 0.3 }}
                >
                  <circle cx="0" cy="0" r="5.5" fill="url(#indianBrassGrad)" stroke="#78350f" strokeWidth="0.6" />
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                    <line
                      key={`tbspoke-${twx}-${deg}`}
                      x1="0"
                      y1="-5"
                      x2="0"
                      y2="5"
                      stroke="#fef08a"
                      strokeWidth="1.1"
                      transform={`rotate(${deg})`}
                    />
                  ))}
                  <circle cx="0" cy="0" r="2.2" fill="#0f172a" />
                </motion.g>
              </g>
            ))}
          </svg>
        </motion.div>

        {/* Dynamic Indian Locomotive Brake Dust & Steam Release when stopping */}
        <AnimatePresence>
          {showBrakeDust && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible">
              {[
                { cx: 30, cy: 76, r: 10, delay: 0 },
                { cx: 58, cy: 72, r: 14, delay: 0.04 },
                { cx: 96, cy: 74, r: 16, delay: 0.08 },
                { cx: 124, cy: 72, r: 15, delay: 0.02 },
                { cx: 154, cy: 76, r: 12, delay: 0.06 },
                { cx: 184, cy: 78, r: 14, delay: 0.1 },
                { cx: 212, cy: 76, r: 13, delay: 0.12 },
              ].map((p, idx) => (
                <motion.div
                  key={`dust-${idx}`}
                  initial={{ opacity: 0, scale: 0.2, x: 0, y: 0 }}
                  animate={{
                    opacity: [0, 0.8, 0],
                    scale: [0.3, 1.8, 2.6],
                    x: (Math.random() - 0.5) * 25,
                    y: -15 - Math.random() * 15,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.0, delay: p.delay, ease: "easeOut" }}
                  className="absolute rounded-full bg-slate-300/70 blur-sm"
                  style={{
                    width: `${p.r * 2}px`,
                    height: `${p.r * 2}px`,
                    left: `calc(50% - 115px + ${p.cx}px)`,
                    top: `calc(50% - 50px + ${p.cy}px)`,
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
