import React, { useState, useRef, useEffect } from "react";
import { Smile, RotateCcw, Plus, Sparkles, Check } from "lucide-react";

// Massive comprehensive emoji set categorized by themes
export const EMOJI_CATEGORIES = {
  smileys: [
    "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "😊", "😇", "🙂", "🙃", "😉", "😌", "😍", "🥰", 
    "😘", "😗", "😙", "😚", "😋", "😛", "😝", "😜", "🤪", "🤨", "🧐", "🤓", "😎", "🥸", "🤩", "🥳", 
    "😏", "😒", "😞", "😔", "😟", "😕", "🙁", "☹️", "😣", "😖", "😫", "😩", "🥺", "😢", "😭", "😤", 
    "😠", "😡", "🤬", "🤯", "😳", "🥵", "🥶", "😱", "😨", "😰", "😥", "😓", "🤗", "🤔", "🫣", "🤭", 
    "🤫", "🤥", "😶", "😶‍🌫️", "😐", "😑", "😬", "🙄", "😯", "😦", "😧", "😮", "😲", "🥱", "😴", "🤤",
    "😪", "😵", "😵‍💫", "🤐", "🥴", "🤢", "🤮", "🤧", "😷", "🤒", "🤕", "🤑", "🤠", "😈", "👿", "👹",
    "👺", "🤡", "💩", "👻", "💀", "☠️", "👽", "👾", "🤖", "🎃", "😺", "😸", "😹", "😻", "😼", "😽"
  ],
  people: [
    "👶", "👧", "🧒", "👦", "👩", "🧑", "👨", "👩‍🦱", "🧑‍🦱", "👨‍🦱", "👩‍🦰", "🧑‍🦰", "👨‍🦰", "👱‍♀️", "👱", 
    "👱‍♂️", "👩‍🦳", "🧑‍🦳", "👨‍🦳", "👩‍🦲", "🧑‍🦲", "👨‍🦲", "👵", "🧓", "👴", "👲", "👳‍♀️", "👳", "👳‍♂️", "🧕", 
    "👮‍♀️", "👮", "👮‍♂️", "👷‍♀️", "👷", "👷‍♂️", "💂‍♀️", "💂", "💂‍♂️", "🕵️‍♀️", "🕵️", "🕵️‍♂️", "👩‍⚕️", "🧑‍⚕️", "👨‍⚕️",
    "👩‍Grad", "🧑‍🎓", "👨‍🎓", "👩‍🏫", "🧑‍🏫", "👨‍🏫", "👩‍⚖️", "🧑‍⚖️", "👨‍⚖️", "👩‍🌾", "🧑‍🌾", "👨‍🌾", "👩‍🍳", "🧑‍🍳", "👨‍🍳",
    "👩‍🔧", "🧑‍🔧", "👨‍🔧", "👩‍🏭", "🧑‍🏭", "👨‍🏭", "👩‍💼", "🧑‍💼", "👨‍💼", "👩‍🔬", "🧑‍🔬", "👨‍🔬", "👩‍💻", "🧑‍💻", "👨‍💻",
    "👩‍🎤", "🧑‍🎤", "👨‍🎤", "👩‍🎨", "🧑‍🎨", "👨‍🎨", "👩‍✈️", "🧑‍✈️", "👨‍✈️", "👩‍🚀", "🧑‍🚀", "👨‍🚀", "👩‍🚒", "🧑‍🚒", "👨‍🚒",
    "🥷", "🧙‍♀️", "🧙", "🧙‍♂️", "🧚‍♀️", "🧚", "🧚‍♂️", "🧛‍♀️", "🧛", "🧛‍♂️", "🧜‍♀️", "🧜", "🧜‍♂️",
    "🚶‍♀️", "🚶", "🚶‍♂️", "🏃‍♀️", "🏃", "🏃‍♂️", "💃", "🕺", "🕴️", "🧗‍♀️", "🧗", "🧗‍♂️", "🧘‍♀️", "🧘", "🧘‍♂️", "🛌"
  ],
  hands: [
    "👋", "🤚", "🖐️", "✋", "🖖", "👌", "🤌", "🤏", "✌️", "🤞", "🤟", "🤘", "🤙", "👈", "👉", "👆", "🖕", "👇", "☝️", "👍", "👎", "✊", "👊", "🤛", "🤜", "👏", "🙌", "👐", "🤲", "🤝", "🙏", "✍️", "💅", "🤳", "💪", "🦾", "🫱", "🫲", "🫳", "🫴", "🫰", "🫵", "🫶"
  ],
  body_parts: [
    "🧠", "🫀", "🫁", "🦷", "🦴", "👀", "👁️", "👄", "👅", "👃", "👂", "🦻", "🦶", "🦵", "🦿", "👁️‍🗨️"
  ],
  love_symbols: [
    "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎", "🩵", "🩶", "🩷", "💔", "❣️", "💕", "💞", "💓", "💗", "💖", "💘", "💝", "💟", "❤️‍🔥", "❤️‍🩹", "👩‍❤️‍👨", "👨‍❤️‍👨", "👩‍❤️‍👩", "💑", "👩‍❤️‍💋‍👨", "👨‍❤️‍💋‍👨", "👩‍❤️‍💋‍👩", "💏", "💌", "💒", "💐", "🍫"
  ],
  animals: [
    "🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐻‍❄️", "🐨", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵", 
    "🐔", "🐧", "🐦", "🦆", "🦅", "🦉", "🦇", "🐺", "🐗", "🐴", "🦄", "🐍", "🦎", "🐙", "🦑", "🦞", 
    "🦀", "🐡", "🐠", "🐟", "🐬", "🐳", "🐋", "🦈", "🐊", "🐅", "🐆", "🦓", "🦍", "🦧", "🐘", "🦛",
    "🦏", "🐪", "🐫", "🦒", "🦘", "🦬", "🐃", "🐂", "🐄", "🐎", "🐖", "🐏", "🐑", "🐐", "🦌", "🐕",
    "🐩", "🐈", "🐓", "🦃", "🦚", "🦜", "🦢", "🦩", "🕊️", "🦝", "🦡", "🦦", "🦥", "🐁", "🐀",
    "🐿️", "🦔", "🐉", "🦕", "🦖", "🐛", "🦋", "🐌", "🐞", "🐜", "🦟", "🦗", "🕷️", "🕸️", "🐝",
    "🦫", "🦡", "🐒", "🦙", "🦣", "🦭", "🦐"
  ],
  nature: [
    "🌸", "💮", "🏵️", "🌹", "🥀", "🌺", "🌻", "🌼", "🌷", "🌱", "🪴", "🌲", "🌳", "🌴", "🌵", "🌾",
    "🌿", "🍀", "🍁", "🍂", "🍃", "🍄", "🐚", "🪨", "🌎", "🌍", "🌏", "⭐", "🌟", "✨", "⚡", "☄️",
    "💥", "🔥", "🌪️", "🌈", "☀️", "🌤️", "⛅", "⛈️", "🌧️", "🌨️", "❄️", "💨", "☔", "☂️", "🌊", "💧",
    "💤", "🐾", "🪐", "🌙", "🌛", "🌕", "🌖", "🌗", "🌘", "🌑", "🌒", "🌓", "🌔", "🌝", "🌞", "🌋",
    "🪵", "🗻", "🏜️", "🏕️", "🏞️", "🌅", "🌆", "🌌", "🌉", "🌦️", "🌩️", "🌫️", "🌬️", "🌀", "💦"
  ],
  food: [
    "🍏", "🍎", "🍐", "🍊", "🍋", "🍌", "🍉", "🍇", "🍓", "🫐", "🍒", "🍑", "🥭", "🍍", "🥥", "🥝",
    "🍅", "🍆", "🥑", "🥦", "🥬", "🥒", "🌶️", "🫑", "🌽", "🥕", "🫒", "🧄", "🧅", "🥔", "🍠",
    "🥐", "🥯", "🍞", "🥖", "🧀", "🥞", "🧇", "🥩", "🍗", "🍖", "🌭", "🍔", "🍟", "🍕", "🥪", "🍳",
    "🍲", "🥣", "🥗", "🍿", "🧈", "🧂", "🥫", "🍱", "🍘", "🍙", "🍚", "🍛", "🍜", "🍝", "🍢",
    "🍣", "🍤", "🍥", "🦪", "🥟", "🥠", "🥡", "🍡", "🍧", "🍨", "🍦", "🥧", "🍰", "🎂", "🍮",
    "🍩", "🍪", "🍫", "🍬", "🍭", "🍯", "🥜", "🌰"
  ],
  drink: [
    "☕", "🍵", "🍶", "🍼", "🥛", "🥤", "🧃", "🧉", "🍺", "🍻", "🥂", "🍷", "🥃", "🍸", "🍹", "🍾", "🧊", "🫖"
  ],
  activity: [
    "⚽", "🏀", "🏈", "⚾", "🥎", "🎾", "🏐", "🏉", "🥏", "🎱", "🪀", "🏓", "🏸", "🏒", "🏑", "🥍",
    "🏏", "🪃", "🏹", "🎣", "🤿", "🥊", "🥋", "🛹", "𛼼", "🏋️‍♀️", "🏋️", "🏋️‍♂️", "🤺", "🏇", "🤽",
    "🎮", "🕹️", "🎰", "🎲", "🧩", "🎯", "🎳", "🎭", "🎨", "🎬", "🎤", "🎧", "🎼", "🎹", "🥁", "🎸",
    "🎻", "🎺", "🎷", "🪗", "🎟️", "🎫", "🏆", "🏅", "🥇", "🥈", "🥉", "🎪", "🧘", "🪘"
  ],
  travel: [
    "🚗", "🚕", "🚙", "🚌", "🚎", "🏎️", "🚓", "🚑", "🚒", "🚐", "🛻", "🚚", "🚛", "🚜", "🛵", "🏍️",
    "🚲", "🛴", "🛺", "🚃", "🚄", "🚅", "🚆", "🚇", "🚈", "🚂", "⚓", "✈️", "🛸", "🪂", "🚁", "🚠",
    "🛶", "⛵", "🛳️", "⛴️", "🚢", "🛫", "🛬", "🛰️", "🚀"
  ],
  places: [
    "🏠", "🏡", "🏢", "🏣", "🏥", "🏦", "🏨", "🏩", "🏪", "🏫", "🏬", "🏭", "🏰", "🏯", "🏟️", "⛪",
    "🕌", "🕍", "⛩️", "🕋", "⛺", "🌁", "🌃", "🏙️", "🌄", "🌅", "🌆", "🌇", "🌉", "🎡", "🎢",
    "🏝️", "🏜️", "🏔️", "⛰️", "🏞️", "🏕️", "🛖", "🗼"
  ],
  objects: [
    "⏳", "⌚", "📱", "📲", "💻", "⌨️", "🖱️", "🖨️", "📀", "🎥", "🎬", "📺", "📷", "📸", "📹", "📼", "🔍", 
    "💡", "🔦", "🕯️", "🪔", "🏷️", "📦", "📬", "📮", "💌", "📜", "📄", "📈", "📉", "📊", "📁", "📅", 
    "🗑️", "🔒", "🔓", "🔏", "🔐", "🔑", "🗝️", "🔨", "🪓", "🔧", "🪛", "🔩", "⚙️", "🧱", "⛓️", 
    "🔬", "🔭", "📡", "💉", "🩸", "💊", "🩹", "🩺", "🚪", "🛗", "🪞", "🪟", "🛏️", "🛋️", "🚽", "🧴",
    "🪒", "🧺", "🧻", "🧹", "🧼", "🧽", "🪣", "🪇", "🪚", "⚖️", "🛡️", "⚔️", "🔫",
    "🧪", "🧬", "🔮", "🧿", "📿", "💈", "🛎️", "🧳", "🎈", "🎉", "🎊", "🧧", "🧸", "🪁", "🎁", "🛍️"
  ],
  symbols: [
    "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎", "💔", "❣️", "💕", "💞", "💓", "💗", "💖",
    "💘", "💝", "💟", "🕉️", "☮️", "✝️", "☪️", "☸️", "✡️", "☯️", "☦️", "⛎", "♈", "♉", "♊", "♋",
    "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓", "📳", "📴", "⚠️", "⚡", "🛑", "🚫", "⚧️",
    "🔇", "🔈", "🔉", "🔊", "📢", "📣", "📯", "🔔", "🔕", "🎼", "🎵", "🎶", "💹", "🛄", "🛅", "🛆",
    "🔞", "☢️", "☣️", "⬆️", "↗️", "➡️", "↘️", "⬇️", "↙️", "⬅️", "↖️", "↕️", "↔️", "↩️", "↪️", "⤴️",
    "⤵️", "🔁", "🔂", "🔄", "🔃", "🔀", "▶️", "⏩", "⏭️", "⏯️", "◀️", "⏪", "⏮️", "🔽", "🔺", "🔻"
  ],
  flags: [
    "🏁", "🚩", "🎌", "🏴", "🏳️", "🏳️‍🌈", "🏳️‍⚧️", "🇺🇸", "🇬🇧", "🇨🇦", "🇦🇺", "🇯🇵", "🇩🇪", "🇫🇷", "🇮🇹", "🇪🇸",
    "🇷🇺", "🇨🇳", "🇮🇳", "🇧🇷", "🇿🇦", "🇲🇽", "🇰🇷", "🇸🇦", "🇹🇷", "🇦🇪", "🇸🇬", "🇨🇭", "🇳🇱", "🇸🇪", "🇳🇴", "🇩🇰",
    "🇫🇮", "🇮🇪", "🇵🇹", "🇧🇪", "🇺🇦", "🇬🇷", "🇳🇿", "🇮🇩", "🇲🇾", "🇵🇭", "🇻🇳", "🇹🇭", "🇵🇰", "🇧🇩"
  ]
};

export type EmojiCategory =
  | "recent"
  | "smileys"
  | "people"
  | "hands"
  | "body_parts"
  | "love_symbols"
  | "animals"
  | "nature"
  | "food"
  | "drink"
  | "activity"
  | "travel"
  | "places"
  | "objects"
  | "symbols"
  | "flags";

interface EmojiSelectorProps {
  onSelectEmoji: (emoji: string, isSticker?: boolean) => void;
  onClose: () => void;
  onBackspace?: () => void;
}

interface EmojiGridButtonProps {
  key?: any;
  emoji: string;
  isRecent: boolean;
  isSelected: boolean;
  isMixerActive: boolean;
  onTap: (emoji: string) => void;
  onLongPressDelete: (emoji: string) => void;
}

function EmojiGridButton({
  emoji,
  isRecent,
  isSelected,
  isMixerActive,
  onTap,
  onLongPressDelete
}: EmojiGridButtonProps) {
  const [timerId, setTimerId] = useState<any>(null);
  const pressStartTime = useRef<number>(0);
  const wasLongPressed = useRef<boolean>(false);

  const startPress = (e: React.MouseEvent | React.TouchEvent) => {
    wasLongPressed.current = false;
    pressStartTime.current = Date.now();
    
    if (isRecent) {
      if (timerId) clearTimeout(timerId);
      const id = setTimeout(() => {
        wasLongPressed.current = true;
        onLongPressDelete(emoji);
        if (navigator.vibrate) {
          try {
            navigator.vibrate(40);
          } catch (err) {}
        }
      }, 700);
      setTimerId(id);
    }
  };

  const cancelPress = () => {
    if (timerId) {
      clearTimeout(timerId);
      setTimerId(null);
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    cancelPress();
    if (wasLongPressed.current) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    const duration = Date.now() - pressStartTime.current;
    if (isRecent && duration > 700) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    onTap(emoji);
  };

  return (
    <button
      onMouseDown={startPress}
      onMouseUp={cancelPress}
      onMouseLeave={cancelPress}
      onTouchStart={startPress}
      onTouchEnd={cancelPress}
      onClick={handleClick}
      className={`text-2xl w-10 h-10 flex items-center justify-center rounded-lg transition-all transform hover:scale-115 active:scale-95 duration-100 cursor-pointer select-none relative group ${
        isSelected && isMixerActive
          ? "bg-amber-500/20 border border-amber-500"
          : "hover:bg-zinc-800/70 border border-transparent"
      }`}
      title={isRecent ? "Long press to delete" : undefined}
    >
      {emoji}
      {isRecent && (
        <span className="absolute -top-1 -right-1 text-[7px] w-3.5 h-3.5 bg-red-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none text-white font-bold">
          ×
        </span>
      )}
    </button>
  );
}

export default function EmojiSelector({ onSelectEmoji, onClose, onBackspace }: EmojiSelectorProps) {
  const [activeCategory, setActiveCategory] = useState<EmojiCategory>("recent");
  const [selectedForMix, setSelectedForMix] = useState<string[]>([]);
  const [mixedOutput, setMixedOutput] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [emojiToDelete, setEmojiToDelete] = useState<string | null>(null);

  const handleStartDeleteConfirmation = (emoji: string) => {
    setEmojiToDelete(emoji);
  };

  // Load persistent recent emojis from localStorage so they remain intact permanently
  const [recentEmojis, setRecentEmojis] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("persistent_recent_emojis_v2");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed.slice(0, 35);
      }
    } catch (e) {}
    return ["😀", "🔥", "👍", "❤️", "✨", "🎉", "👀", "😂", "🚀", "🌟"];
  });

  // Track if blend mixer module toggle is active or not (Logo Switch)
  const [isMixerActive, setIsMixerActive] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("blend_mixer_active_state_v2");
      return saved === "true"; // Default to false
    } catch (e) {
      return false;
    }
  });

  const toggleMixerActive = () => {
    setIsMixerActive((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("blend_mixer_active_state_v2", String(next));
      } catch (e) {}
      // Clear current mix selection if turning off
      if (!next) {
        setSelectedForMix([]);
        setMixedOutput(null);
      }
      return next;
    });
  };

  const addToRecent = (emoji: string) => {
    setRecentEmojis((prev) => {
      const filtered = prev.filter((e) => e !== emoji);
      const updated = [emoji, ...filtered].slice(0, 35);
      try {
        localStorage.setItem("persistent_recent_emojis_v2", JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const handleDeleteRecent = (emojiToDelete: string) => {
    setRecentEmojis((prev) => {
      const updated = prev.filter((e) => e !== emojiToDelete);
      try {
        localStorage.setItem("persistent_recent_emojis_v2", JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const handleEmojiTap = (emoji: string) => {
    addToRecent(emoji);
    if (isMixerActive) {
      // Toggle for mixing
      toggleEmojiForMix(emoji);
    } else {
      // Direct typing tap
      onSelectEmoji(emoji, false);
    }
  };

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

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 4;

    const size = selectedForMix.length;
    ctx.font = "bold 96px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (size === 2) {
      ctx.save();
      ctx.translate(128, 128);
      ctx.fillText(selectedForMix[0], -45, 0);
      ctx.globalAlpha = 0.9;
      ctx.fillText(selectedForMix[1], 45, 0);
      ctx.restore();
    } else if (size === 3) {
      ctx.fillText(selectedForMix[0], 128, 90);
      ctx.globalAlpha = 0.95;
      ctx.fillText(selectedForMix[1], 80, 170);
      ctx.fillText(selectedForMix[2], 176, 170);
    } else if (size === 4) {
      ctx.fillText(selectedForMix[0], 80, 80);
      ctx.fillText(selectedForMix[1], 176, 80);
      ctx.fillText(selectedForMix[2], 80, 176);
      ctx.fillText(selectedForMix[3], 176, 176);
    }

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

  const emojisToRender = activeCategory === "recent" 
    ? recentEmojis 
    : EMOJI_CATEGORIES[activeCategory as keyof typeof EMOJI_CATEGORIES] || [];

  const CATEGORIES: { id: EmojiCategory; label: string }[] = [
    { id: "recent", label: "Recent" },
    { id: "smileys", label: "Smileys" },
    { id: "people", label: "People" },
    { id: "hands", label: "Hands" },
    { id: "body_parts", label: "Body Parts" },
    { id: "love_symbols", label: "Love Symbols" },
    { id: "animals", label: "Wildlife" },
    { id: "nature", label: "Nature" },
    { id: "food", label: "Food" },
    { id: "drink", label: "Drink" },
    { id: "activity", label: "Activity" },
    { id: "travel", label: "Travel" },
    { id: "places", label: "Places" },
    { id: "objects", label: "Objects" },
    { id: "symbols", label: "Symbols" },
    { id: "flags", label: "Flags" }
  ];

  return (
    <div id="emoji-keyboard-container" className="absolute bottom-16 left-0 z-50 w-80 sm:w-96 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl p-4 text-white flex flex-col h-[420px] relative">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-2.5">
        <div className="flex items-center gap-1.5 text-zinc-100 font-medium">
          <Smile className="w-5 h-5 text-amber-500" />
          <span className="font-semibold text-sm">Typing Emoji</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            className="text-xs px-2.5 py-1 rounded-md hover:bg-zinc-800 text-zinc-450 hover:text-white transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>

      {/* Blend Mixer Activation Switch / Controller */}
      <div className="flex items-center gap-2 bg-zinc-950 px-3 py-2 rounded-xl border border-zinc-800/80 justify-between mb-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <Sparkles className={`w-4 h-4 ${isMixerActive ? "text-amber-500 animate-pulse animate-spin-slow" : "text-zinc-550"}`} />
          <span className="text-xs font-semibold text-zinc-300">Blend Mixer</span>
          <span className="text-[9px] text-zinc-500 bg-zinc-900/85 px-1.5 py-0.5 rounded border border-zinc-800/50">
            {isMixerActive ? "ON" : "OFF (Direct Type)"}
          </span>
        </div>
        <button
          onClick={toggleMixerActive}
          className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            isMixerActive ? "bg-amber-500" : "bg-zinc-800"
          }`}
          title="Toggle Blend Mixer"
        >
          <span
            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-black shadow-lg ring-0 transition duration-200 ease-in-out ${
              isMixerActive ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      {/* Emoji Mix Input Bar - active only when blend mixer is active */}
      {isMixerActive && (
        <div className="mb-3.5 bg-zinc-950 rounded-xl p-2 border border-zinc-800/80 shrink-0">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] text-zinc-450 tracking-wider uppercase font-semibold">
              Selected to fuse ({selectedForMix.length}/4)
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
              <span className="text-[11px] text-zinc-500 italic mx-auto self-center">
                Tap up to 4 emojis below to fuse them
              </span>
            ) : (
              <div className="flex items-center gap-2 overflow-x-auto w-full pr-16 scrollbar-none">
                {selectedForMix.map((emoji, idx) => (
                  <div
                    key={idx}
                    onClick={() => toggleEmojiForMix(emoji)}
                    className="w-9 h-9 flex items-center justify-center bg-zinc-800 hover:bg-red-900/20 hover:border-red-500/50 rounded-md border border-zinc-700/60 text-xl cursor-col-resize animate-fade-in relative group"
                  >
                    {emoji}
                    <div className="absolute -top-1 -right-1 bg-red-500 rounded-full w-3.5 h-3.5 text-[8px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                      ×
                    </div>
                  </div>
                ))}
                {selectedForMix.length < 4 && (
                  <div className="w-9 h-9 flex items-center justify-center bg-zinc-800/30 border border-dashed border-zinc-700 rounded-md text-zinc-550">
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
                <Check className="w-3.5 h-3.5" /> Stamp
              </button>
            )}
          </div>
        </div>
      )}

      {/* Categories Toggle Row */}
      <div className="flex items-center gap-1.5 mb-2.5 overflow-x-auto scrollbar-none bg-zinc-950 p-1.5 rounded-xl border border-zinc-800/80 shrink-0">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => { setActiveCategory(cat.id); }}
            className={`px-3 py-1 rounded-md text-[10px] uppercase font-bold tracking-wider whitespace-nowrap transition-all cursor-pointer ${
              activeCategory === cat.id
                ? "bg-amber-500 text-black shadow-md shadow-amber-500/10 scale-105"
                : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/50"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Emojis Grid (Scrollable) */}
      <div className="flex-1 overflow-y-auto pr-1 grid grid-cols-7 gap-1.5 content-start pb-8">
        {emojisToRender.length === 0 ? (
          <div className="col-span-7 py-8 text-center text-zinc-550 text-xs italic">
            No emojis in this category yet
          </div>
        ) : (
          emojisToRender.map((emoji, idx) => (
            <EmojiGridButton
              key={idx}
              emoji={emoji}
              isRecent={activeCategory === "recent"}
              isSelected={selectedForMix.includes(emoji)}
              isMixerActive={isMixerActive}
              onTap={handleEmojiTap}
              onLongPressDelete={handleStartDeleteConfirmation}
            />
          ))
        )}
      </div>

      {/* Floating Backspace Logo Button - placed at the lower right side */}
      {!emojiToDelete && onBackspace && (
        <button
          onClick={onBackspace}
          className="absolute bottom-3 right-3 z-40 bg-zinc-800 hover:bg-zinc-700 active:scale-90 text-amber-500 border border-zinc-700 hover:border-amber-500/50 rounded-full w-10 h-10 flex items-center justify-center shadow-xl transition-all cursor-pointer"
          title="Backspace text"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
            <line x1="18" y1="9" x2="12" y2="15" />
            <line x1="12" y1="9" x2="18" y2="15" />
          </svg>
        </button>
      )}

      {/* Deletion slide confirmation with 2 tap selectors: Delete and Cancel */}
      {emojiToDelete && (
        <div className="absolute bottom-0 left-0 right-0 bg-zinc-950 border-t border-amber-500/40 rounded-b-2xl p-3 flex flex-col justify-between animate-fade-in z-[999] shadow-[0_-10px_35px_rgba(0,0,0,0.95)]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] text-zinc-350 font-medium tracking-wide">
              Delete emoji <span className="text-sm font-bold text-amber-500 ml-1">{emojiToDelete}</span> from recents?
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            {/* Delete Tap Switch (Left) */}
            <button
              onClick={() => {
                if (emojiToDelete) {
                  handleDeleteRecent(emojiToDelete);
                }
                setEmojiToDelete(null);
              }}
              className="flex items-center justify-between bg-zinc-900 hover:bg-zinc-850 active:scale-95 text-red-500 border border-red-900/30 hover:border-red-500/50 rounded-xl px-3 py-2 w-1/2 transition-all cursor-pointer select-none"
            >
              <span className="text-[10px] uppercase font-bold tracking-wider">Delete</span>
              <div className="w-5 h-5 bg-red-950 text-red-400 border border-red-900/50 rounded-md flex items-center justify-center font-bold text-[9px]">
                TAP
              </div>
            </button>

            {/* Cancel Tap Switch (Right) */}
            <button
              onClick={() => {
                setEmojiToDelete(null);
              }}
              className="flex items-center justify-between bg-zinc-900 hover:bg-zinc-850 active:scale-95 text-zinc-400 border border-zinc-800 hover:border-zinc-700 rounded-xl px-3 py-2 w-1/2 transition-all cursor-pointer select-none"
            >
              <span className="text-[10px] uppercase font-bold tracking-wider">Cancel</span>
              <div className="w-5 h-5 bg-zinc-800 text-zinc-400 border border-zinc-700 rounded-md flex items-center justify-center font-bold text-[9px]">
                TAP
              </div>
            </button>
          </div>
        </div>
      )}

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
