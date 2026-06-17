import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

interface TelegramAnimatedEmojiProps {
  emoji: string;
  messageId: string;
  groupSessionId: string | null;
  lastTappedAt?: number;
}

export function isSingleEmoji(str: string): boolean {
  const trimmed = str.trim();
  if (!trimmed) return false;

  // Segment characters using Intl.Segmenter to support complex emojis (skin tones, flags, etc.)
  let segments: string[] = [];
  try {
    const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
    segments = Array.from(segmenter.segment(trimmed)).map((s) => s.segment);
  } catch {
    segments = Array.from(trimmed);
  }

  if (segments.length !== 1) return false;

  const char = segments[0];
  // Filter out normal plain numbers, letters, space, punctuation
  const isPlainText = /^[a-zA-Z0-9\s,.!?;:'"()#\-+*=<>_@$%^&~`[\]{}|\\/]+$/.test(char);
  if (isPlainText) return false;

  // Check if it's high unicode, flag sequence, or standard symbol blocks
  const isSymbolOrEmoji = /[\uD800-\uDFFF\u2600-\u27BF\u1F300-\u1F9FF\u1F000-\u1F0FF\u1F100-\u1F1FF\u1F200-\u1F2FF\u200D\uFE0F]/u.test(char);
  return isSymbolOrEmoji || char.charCodeAt(0) > 127;
}

export default function TelegramAnimatedEmoji({
  emoji,
  messageId,
  groupSessionId,
  lastTappedAt,
}: TelegramAnimatedEmojiProps) {
  const [tapTrigger, setTapTrigger] = useState(0);
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; scale: number }[]>([]);
  const isFirstRender = useRef(true);

  // Sync animation when other peers tap the message (which updates lastTappedAt in DB)
  useEffect(() => {
    if (lastTappedAt && !isFirstRender.current) {
      setTapTrigger((prev) => prev + 1);
    }
  }, [lastTappedAt]);

  // Run initial animation on mount (when sent or viewed for the first time)
  useEffect(() => {
    isFirstRender.current = false;
    spawnParticles();
  }, []);

  useEffect(() => {
    if (tapTrigger > 0) {
      spawnParticles();
    }
  }, [tapTrigger]);

  const spawnParticles = () => {
    const newParticles = Array.from({ length: 10 }).map((_, i) => ({
      id: Math.random() + Date.now() + i,
      x: (Math.random() - 0.5) * 160, // scatter horizontally
      y: -60 - Math.random() * 160,   // float upwards
      scale: 0.5 + Math.random() * 0.7,
    }));
    setParticles((prev) => [...prev, ...newParticles].slice(-30));
  };

  const handleLocalTap = () => {
    // Increment local trigger count to trigger immediately for the current user
    setTapTrigger((prev) => prev + 1);

    // Call API (updating lastTappedAt) to broadcast to other group members in call/session
    if (groupSessionId) {
      fetch("/api/group/message/tap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupSessionId, messageId }),
      }).catch((err) => console.error("Failed to sync tap status:", err));
    }

    if (navigator.vibrate) {
      navigator.vibrate([25, 40]);
    }
  };

  return (
    <div className="relative inline-block select-none my-2" id={`animated-emoji-${messageId}`}>
      {/* Interactive Floating particles layer */}
      <div className="absolute inset-x-0 bottom-1/2 pointer-events-none z-[100]">
        <AnimatePresence>
          {particles.map((p) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 1, scale: 0, x: 0, y: 0 }}
              animate={{
                opacity: [1, 0.8, 0],
                scale: [0, p.scale, p.scale * 0.4],
                x: p.x,
                y: p.y,
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 1.25,
                ease: "easeOut",
              }}
              className="absolute text-2xl filter drop-shadow-[0_2px_8px_rgba(251,191,36,0.3)]"
              style={{ left: "calc(50% - 12px)", top: "50%" }}
            >
              {emoji}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Main Large animated Emoji core */}
      <motion.div
        onClick={handleLocalTap}
        key={tapTrigger}
        initial={{ scale: 0.85 }}
        animate={{
          scale: [0.85, 1.45, 0.85, 1.2, 0.95, 1],
          y: [0, -45, 5, -15, 2, 0],
          rotate: [0, -15, 15, -8, 4, 0],
        }}
        transition={{
          duration: 0.85,
          ease: "easeInOut",
        }}
        whileHover={{
          scale: 1.12,
          rotate: [0, -5, 5, 0],
          transition: { duration: 0.3 }
        }}
        whileTap={{ scale: 0.8 }}
        className="text-7xl sm:text-8xl cursor-pointer select-none active:scale-95 transition-transform duration-75 inline-block filter drop-shadow-[0_10px_25px_rgba(251,191,36,0.25)]"
        title="Tap to trigger a reactive interactive explosion!"
      >
        {emoji}
      </motion.div>
    </div>
  );
}
