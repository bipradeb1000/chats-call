import React, { useState, useRef } from "react";
import { Smile, RotateCcw, Plus, Sparkles, Check } from "lucide-react";

// Massive comprehensive emoji set categorized by themes: Faces, Nature, Objects
const EMOJI_CATEGORIES = {
  faces: [
    "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "😊", "😇", "🙂", "🙃", "😉", "😌", "😍", "🥰", 
    "😘", "😗", "😙", "😚", "😋", "😛", "😝", "😜", "🤪", "🤨", "🧐", "🤓", "😎", "🥸", "🤩", "🥳", 
    "😏", "😒", "😞", "😔", "😟", "😕", "🙁", "☹️", "😣", "😖", "😫", "😩", "🥺", "😢", "😭", "😤", 
    "😠", "😡", "🤬", "🤯", "😳", "🥵", "🥶", "😱", "😨", "😰", "😥", "😓", "🤗", "🤔", "🫣", "🤭", 
    "🤫", "🤥", "😶", "😶‍🌫️", "😐", "😑", "😬", "🙄", "😯", "😦", "😧", "😮", "😲", "🥱", "😴", "🤤", 
    "😪", "😵", "😵‍💫", "🤐", "🥴", "🤢", "🤮", "🤧", "😷", "🤒", "🤕", "🤑", "🤠", "😈", "👿", "👹"
  ],
  nature: [
    "🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐻‍❄️", "🐨", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵", 
    "🐔", "🐧", "🐦", "🦆", "🦅", "🦉", "🦇", "🐺", "🐗", "🐴", "🦄", "🐝", "🪱", "🐛", "🦋", "🐌", 
    "🐚", "🪲", "🐞", "🐜", "🦗", "🕷", "🕸", "🦂", "🦟", "🦠", "🐢", "🐍", "🦎", "🐙", "🦑", "🦞", 
    "🦀", "🐡", "🐠", "🐟", "🐬", "🐳", "🐋", "🦈", "🐊", "🐅", "🐆", "🦓", "🦍", "🦧", "🦣", "🐘", 
    "🐪", "🐫", "🦒", "🦘", "🦬", "🐃", "🐮", "🐎", "🐖", "🐑", "🐐", "🦌", "🐕", "🐩", "🐈", "🐓", 
    "🌸", "💮", "🏵️", "🌹", "🥀", "🌺", "🌻", "🌼", "🌷", "🌱", "🪴", "🌲", "🌳", "🌴", "🌵", "🌾"
  ],
  objects: [
    "⌚", "📱", "📲", "💻", "⌨️", "🖱️", "🖨️", "📀", "🎥", "🎬", "📺", "📷", "📸", "📹", "📼", "🔍", 
    "💡", "🔦", "🕯️", "🪔", "🏷️", "📦", "📬", "📮", "💌", "📜", "📄", "📈", "📉", "📊", "📁", "📅", 
    "📆", "🗑️", "🔒", "🔓", "🔏", "🔐", "🔑", "🗝️", "🔨", "🪓", "🔧", "🪛", "🔩", "⚙️", "🧱", "⛓️", 
    "🌡️", "🧪", "🧫", "🧬", "🔭", "📡", "💉", "🩸", "💊", "🩹", "🩺", "🚪", "🛗", "🪞", "🪟", "🛏️", 
    "🛋️", "🚽", "🚿", "🛁", "🧴", "🧹", "🪠", "🧺", "🧻", "🧼", "🪒", "🪙", "💰", "💳", "💎", "⚖️"
  ]
};

type EmojiCategory = "faces" | "nature" | "objects";

interface EmojiSelectorProps {
  onSelectEmoji: (emoji: string, isSticker?: boolean) => void;
  onClose: () => void;
}

export default function EmojiSelector({ onSelectEmoji, onClose }: EmojiSelectorProps) {
  const [activeCategory, setActiveCategory] = useState<EmojiCategory>("faces");
  const [selectedForMix, setSelectedForMix] = useState<string[]>([]);
  const [mixedOutput, setMixedOutput] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const toggleEmojiForMix = (emoji: string) => {
    setMixedOutput(null);
    if (selectedForMix.includes(emoji)) {
      setSelectedForMix(selectedForMix.filter((e) => e !== emoji));
    } else {
      if (selectedForMix.length < 4) {
        setSelectedForMix([...selectedForMix, emoji]);
      }
    }
  };

  const handleComposeMixture = () => {
    if (selectedForMix.length < 2) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear and draw fully transparent
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply special visual effects to create an unified "merged emoji"
    ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 4;

    const size = selectedForMix.length;
    ctx.font = "bold 96px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (size === 2) {
      // Left and right overlap
      ctx.save();
      ctx.translate(128, 128);

      // Draw first emoji slightly scaled down
      ctx.fillText(selectedForMix[0], -45, 0);

      // Draw second emoji slightly scaled down overlapping with blend mode
      ctx.globalAlpha = 0.9;
      ctx.fillText(selectedForMix[1], 45, 0);
      ctx.restore();
    } else if (size === 3) {
      // Triangle stack
      ctx.fillText(selectedForMix[0], 128, 90);
      ctx.globalAlpha = 0.95;
      ctx.fillText(selectedForMix[1], 80, 170);
      ctx.fillText(selectedForMix[2], 176, 170);
    } else if (size === 4) {
      // Grid stack
      ctx.fillText(selectedForMix[0], 80, 80);
      ctx.fillText(selectedForMix[1], 176, 80);
      ctx.fillText(selectedForMix[2], 80, 176);
      ctx.fillText(selectedForMix[3], 176, 176);
    }

    // Convert to Image Data URL
    const mergedUrl = canvas.toDataURL("image/png");
    setMixedOutput(mergedUrl);
  };

  const handleSendMixed = () => {
    if (mixedOutput) {
      onSelectEmoji(mixedOutput, true);
      setSelectedForMix([]);
      setMixedOutput(null);
      onClose();
    }
  };

  return (
    <div id="emoji-keyboard-container" className="absolute bottom-16 left-0 z-50 w-80 sm:w-96 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl p-4 text-white flex flex-col h-[420px]">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-3">
        <div className="flex items-center gap-1.5 text-zinc-100 font-medium">
          <Smile className="w-5 h-5 text-amber-400" />
          <span>Emoji Blender</span>
        </div>
        <button
          onClick={onClose}
          className="text-xs px-2.5 py-1 rounded-md hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer"
        >
          Close
        </button>
      </div>

      {/* Emoji Mix Tool Bar */}
      <div className="mb-3 bg-zinc-950 rounded-xl p-2.5 border border-zinc-800/60">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[10px] text-zinc-400 tracking-wider uppercase font-semibold">
            Blend Mixer ({selectedForMix.length}/4)
          </span>
          {selectedForMix.length > 0 && (
            <button
              onClick={() => { setSelectedForMix([]); setMixedOutput(null); }}
              className="text-[10px] flex items-center gap-1 text-red-400 hover:text-red-300 transition-all cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Clear
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 h-14 bg-zinc-900/60 rounded-lg p-1.5 border border-zinc-800/40 relative">
          {selectedForMix.length === 0 ? (
            <span className="text-xs text-zinc-500 italic mx-auto self-center">
              Tap up to 4 emojis below to fuse them
            </span>
          ) : (
            <div className="flex items-center gap-2 overflow-x-auto w-full pr-16 scrollbar-none">
              {selectedForMix.map((emoji, idx) => (
                <div
                  key={idx}
                  onClick={() => toggleEmojiForMix(emoji)}
                  className="w-9 h-9 flex items-center justify-center bg-zinc-800 hover:bg-red-900/20 hover:border-red-500/50 rounded-md border border-zinc-700/60 text-xl cursor-all-scroll animate-fade-in relative group"
                >
                  {emoji}
                  <div className="absolute -top-1 -right-1 bg-red-500 rounded-full w-3.5 h-3.5 text-[8px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                    ×
                  </div>
                </div>
              ))}
              {selectedForMix.length < 4 && (
                <div className="w-9 h-9 flex items-center justify-center bg-zinc-800/30 border border-dashed border-zinc-700 rounded-md text-zinc-500">
                  <Plus className="w-4 h-4" />
                </div>
              )}
            </div>
          )}

          {selectedForMix.length >= 2 && !mixedOutput && (
            <button
              onClick={handleComposeMixture}
              className="absolute right-1.5 top-1.5 bottom-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-semibold text-xs rounded-md px-3 flex items-center gap-1 shadow-lg shadow-amber-500/10 cursor-pointer animate-pulse"
            >
              <Sparkles className="w-3 h-3" /> Fuse
            </button>
          )}

          {mixedOutput && (
            <button
              onClick={handleSendMixed}
              className="absolute right-1.5 top-1.5 bottom-1.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs rounded-md px-3 flex items-center gap-1 cursor-pointer animate-scale-up"
            >
              <Check className="w-3.5 h-3.5" /> Send Sticker
            </button>
          )}
        </div>
      </div>

      {/* Categories Toggle */}
      <div className="grid grid-cols-3 gap-1 mb-3 text-sm bg-zinc-950 p-1 rounded-lg border border-zinc-800/80">
        {(["faces", "nature", "objects"] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => { setActiveCategory(cat); }}
            className={`py-1 rounded-md text-xs font-medium capitalize transition-all cursor-pointer ${
              activeCategory === cat
                ? "bg-zinc-800 text-white shadow-sm"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Emojis Grid */}
      <div className="flex-1 overflow-y-auto pr-1 grid grid-cols-7 gap-1.5 content-start">
        {EMOJI_CATEGORIES[activeCategory].map((emoji, idx) => {
          const isSelected = selectedForMix.includes(emoji);
          return (
            <button
              key={idx}
              onClick={() => toggleEmojiForMix(emoji)}
              onDoubleClick={() => {
                onSelectEmoji(emoji, false);
                onClose();
              }}
              className={`text-2xl w-10 h-10 flex items-center justify-center rounded-lg transition-all transform hover:scale-115 active:scale-95 duration-100 cursor-pointer ${
                isSelected
                  ? "bg-amber-500/20 border border-amber-500"
                  : "hover:bg-zinc-800/80 border border-transparent"
              }`}
            >
              {emoji}
            </button>
          );
        })}
      </div>

      {/* Invisible Canvas used to assemble custom fused emoji sticker */}
      <canvas
        ref={canvasRef}
        width={256}
        height={256}
        className="hidden"
      />
    </div>
  );
}
