import React from "react";
import { ToolType } from "./DrawingCanvas";

interface IconProps {
  className?: string;
  size?: number;
  color?: string;
  isSelected?: boolean;
}

// Helper to generate a unique gradient/filter ID or consistent SVG styling
const getPenTint = (color?: string, fallback: string = "#3B82F6") => color || fallback;

// ==========================================
// 15 SHAPE TOOL ICONS (Matching Uploaded Image)
// ==========================================

// 1. Slant / Top Trapezoid (Row 1, Col 1 in reference photo)
export const SlantTrapezoidLogo: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor">
    <path
      d="M7 6H17L20.5 18H3.5L7 6Z"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  </svg>
);

// 2. Circle Tool (Row 1, Col 2)
export const CircleLogo: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor">
    <circle
      cx="12"
      cy="12"
      r="7.5"
      stroke="currentColor"
      strokeWidth="2.5"
    />
  </svg>
);

// 3. Ellipse / Oval Tool (Row 1, Col 3)
export const EllipseLogo: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor">
    <ellipse
      cx="12"
      cy="12"
      rx="9"
      ry="5.5"
      stroke="currentColor"
      strokeWidth="2.5"
    />
  </svg>
);

// 4. Parallelogram Tool (Row 1, Col 4)
export const ParallelogramLogo: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor">
    <path
      d="M8.5 6H20.5L15.5 18H3.5L8.5 6Z"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  </svg>
);

// 5. Right Triangle Tool (Row 1, Col 5)
export const RightTriangleLogo: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor">
    <path
      d="M5 5V19H19L5 5Z"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  </svg>
);

// 6. Isosceles Trapezoid Tool (Row 2, Col 1)
export const IsoTrapezoidLogo: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor">
    <path
      d="M7.5 7H16.5L19.5 18H4.5L7.5 7Z"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  </svg>
);

// 7. Equilateral / Upright Triangle Tool (Row 2, Col 2)
export const TriangleLogo: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor">
    <path
      d="M12 4.5L20 18.5H4L12 4.5Z"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  </svg>
);

// 8. Rectangle / Square Tool (Row 2, Col 3)
export const RectangleLogo: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor">
    <rect
      x="4"
      y="4"
      width="16"
      height="16"
      rx="3.5"
      stroke="currentColor"
      strokeWidth="2.5"
    />
  </svg>
);

// 9. Polyline / Connected Nodes Tool (Row 2, Col 4)
export const PolylineLogo: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor">
    <path
      d="M4.5 17L9.5 6L14.5 17L19.5 6"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="4.5" cy="17" r="2.2" fill="currentColor" />
    <circle cx="9.5" cy="6" r="2.2" fill="currentColor" />
    <circle cx="14.5" cy="17" r="2.2" fill="currentColor" />
    <circle cx="19.5" cy="6" r="2.2" fill="currentColor" />
  </svg>
);

// 10. Dotted Polyline / Constellation Tool (Row 2, Col 5)
export const DottedPolylineLogo: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor">
    <path
      d="M4.5 17L9.5 6L14.5 17L19.5 6"
      stroke="currentColor"
      strokeWidth="2"
      strokeDasharray="2 3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="4.5" cy="17" r="2.2" fill="currentColor" />
    <circle cx="9.5" cy="6" r="2.2" fill="currentColor" />
    <circle cx="14.5" cy="17" r="2.2" fill="currentColor" />
    <circle cx="19.5" cy="6" r="2.2" fill="currentColor" />
  </svg>
);

// 11. Dotted Line Tool (Row 3, Col 1)
export const DottedLineLogo: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="4.5" cy="19.5" r="1.8" fill="currentColor" />
    <circle cx="8" cy="16" r="1.8" fill="currentColor" />
    <circle cx="11.5" cy="12.5" r="1.8" fill="currentColor" />
    <circle cx="15" cy="9" r="1.8" fill="currentColor" />
    <circle cx="18.5" cy="5.5" r="1.8" fill="currentColor" />
  </svg>
);

// 12. Wave / Sinuous Line Tool (Row 3, Col 2)
export const WaveLineLogo: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor">
    <path
      d="M3 16C5 12 7 8 10 12C13 16 15 20 18 16C19.5 14 20.5 10 21 8"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
  </svg>
);

// 13. Arrow Tool (Row 3, Col 3)
export const ArrowLogo: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className}>
    {/* Straight shaft with rounded bottom start */}
    <line
      x1="12"
      y1="21"
      x2="12"
      y2="9.5"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    {/* Solid filled triangular arrowhead matching uploaded picture */}
    <path
      d="M12 2.5L6.5 10H17.5L12 2.5Z"
      fill="currentColor"
    />
  </svg>
);

// 14. Straight Line Tool (Row 3, Col 4)
export const StraightLineLogo: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor">
    <line
      x1="4.5"
      y1="19.5"
      x2="19.5"
      y2="4.5"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

// 15. Star Tool (Row 3, Col 5)
export const StarLogo: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor">
    <path
      d="M12 2.8L14.7 8.3L20.8 9.2L16.4 13.5L17.4 19.6L12 16.7L6.6 19.6L7.6 13.5L3.2 9.2L9.3 8.3L12 2.8Z"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  </svg>
);

// 16. Heart Tool
export const HeartLogo: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor">
    <path
      d="M12 7.2C10.5 4.8 7.5 4 5 5.8C2.5 7.6 2 11 5 14.5C7.5 17.5 12 21 12 21C12 21 16.5 17.5 19 14.5C22 11 21.5 7.6 19 5.8C16.5 4 13.5 4.8 12 7.2Z"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  </svg>
);

// ==========================================
// PEN TOOLS ICONS
// ==========================================

// Ball Pen / Stylus
export const BallPenLogo: React.FC<IconProps> = ({ className = "w-5 h-5", color }) => {
  const tint = getPenTint(color, "#3B82F6");
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="9.5" y="6" width="5" height="13" rx="1.5" fill="#27272A" />
      <line x1="9.5" y1="9" x2="14.5" y2="9" stroke="#52525B" strokeWidth="0.8" />
      <line x1="9.5" y1="11" x2="14.5" y2="11" stroke="#52525B" strokeWidth="0.8" />
      {/* Accent Color Grip Ring */}
      <rect x="9.5" y="14" width="5" height="2" fill={tint} />
      {/* Writing Cone & Needle Ball Tip with Active Color */}
      <path d="M9.5 6L12 2L14.5 6H9.5Z" fill="#D4D4D8" />
      <circle cx="12" cy="2" r="1.2" fill={tint} />
      <rect x="10.2" y="19" width="3.6" height="2.5" rx="1" fill="#71717A" />
    </svg>
  );
};

// Sharp Pencil (Matching reference photo: lead tip colored to active color, scalloped wood cone, faceted dark charcoal body)
export const PencilLogo: React.FC<IconProps> = ({ className = "w-5 h-5", color }) => {
  const tint = getPenTint(color, "#F59E0B");
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <defs>
        <linearGradient id="pencilWoodGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8C7A6B" />
          <stop offset="40%" stopColor="#BDB0A4" />
          <stop offset="80%" stopColor="#C9BEB4" />
          <stop offset="100%" stopColor="#8A7869" />
        </linearGradient>
      </defs>

      {/* Sharpened Wood Cone */}
      <path
        d="M12 2.5L7.2 14.5C8.2 13.8 9.5 13.5 10.4 14.2C11.3 13.6 12.7 13.6 13.6 14.2C14.5 13.5 15.8 13.8 16.8 14.5L12 2.5Z"
        fill="url(#pencilWoodGrad)"
      />

      {/* Dynamic Colored Lead Tip at Apex */}
      <path
        d="M12 2.5L10 7.8C10.6 7.4 11.4 7.6 12 7.3C12.6 7.6 13.4 7.4 14 7.8L12 2.5Z"
        fill={tint}
      />

      {/* Hexagonal Faceted Dark Charcoal Body with 3 distinct facets */}
      {/* Left Facet (Darkest) */}
      <path
        d="M7.2 14.5C8.2 13.8 9.5 13.5 10.4 14.2V22.5H7.2V14.5Z"
        fill="#1C1F24"
      />
      {/* Center Facet (Highlighted) */}
      <path
        d="M10.4 14.2C11.3 13.6 12.7 13.6 13.6 14.2V22.5H10.4V14.2Z"
        fill="#2E343B"
      />
      {/* Right Facet (Medium) */}
      <path
        d="M13.6 14.2C14.5 13.5 15.8 13.8 16.8 14.5V22.5H13.6V14.2Z"
        fill="#24282F"
      />
    </svg>
  );
};

// Chisel Highlighter (Matching reference photo: chisel nib colored to active selected color, tapered dark charcoal cone collar, glowing collar ring, dark cylindrical barrel)
export const HighlighterLogo: React.FC<IconProps> = ({ className = "w-5 h-5", color }) => {
  const tint = getPenTint(color, "#00F0FF");
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <defs>
        <linearGradient id="hlConeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1E2026" />
          <stop offset="35%" stopColor="#454854" />
          <stop offset="65%" stopColor="#353842" />
          <stop offset="100%" stopColor="#16181D" />
        </linearGradient>
        <linearGradient id="hlBarrelGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#22242B" />
          <stop offset="35%" stopColor="#4A4E5C" />
          <stop offset="65%" stopColor="#393C48" />
          <stop offset="100%" stopColor="#1A1C22" />
        </linearGradient>
      </defs>
      {/* Dynamic Angled Chisel Nib */}
      <path d="M10 6L14 3.5L14 6H10Z" fill={tint} />
      <rect x="10" y="6" width="4" height="1.2" fill={tint} />
      
      {/* Tapered Dark Matte Cone Collar */}
      <path d="M9.5 7.2L8 14H16L14.5 7.2H9.5Z" fill="url(#hlConeGrad)" />
      
      {/* Dynamic Colored Collar Ring */}
      <rect x="8" y="14" width="8" height="1.8" rx="0.3" fill={tint} />
      
      {/* Dark Matte Cylindrical Barrel */}
      <rect x="7.5" y="15.8" width="9" height="7.2" rx="0.5" fill="url(#hlBarrelGrad)" />
      <line x1="10.5" y1="16" x2="10.5" y2="23" stroke="#64748B" strokeWidth="0.6" opacity="0.4" />
    </svg>
  );
};

// Chinese Brush / Tuli
export const ChineseBrushLogo: React.FC<IconProps> = ({ className = "w-5 h-5", color }) => {
  const tint = getPenTint(color, "#1C1917");
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      {/* Sable Hair Tip dipped in active color */}
      <path
        d="M12 1.8C10.5 4.5 9 6.5 9.5 8.5C10 10.2 11.2 10.5 12 10.5C12.8 10.5 14 10.2 14.5 8.5C15 6.5 13.5 4.5 12 1.8Z"
        fill="#2A2421"
      />
      <path
        d="M12 1.8C11 3.5 10.5 5 11 6.5C11.5 7.2 12.5 7.2 13 6.5C13.5 5 13 3.5 12 1.8Z"
        fill={tint}
      />
      <rect x="9.8" y="10.5" width="4.4" height="2" rx="0.5" fill="#D97706" />
      <path d="M10.5 12.5L11 22.5H13L13.5 12.5H10.5Z" fill="#27272A" />
    </svg>
  );
};

// Flat Paint Brush
export const PaintBrushLogo: React.FC<IconProps> = ({ className = "w-5 h-5", color }) => {
  const tint = getPenTint(color, "#3B82F6");
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M8.5 7.5L8.5 3C8.5 2.5 9.5 2.5 9.5 2.5H14.5C14.5 2.5 15.5 2.5 15.5 3L15.5 7.5H8.5Z" fill="#27272A" />
      {/* Bristle Dip in Active Color */}
      <path d="M8.5 5L8.5 3C8.5 2.5 9.5 2.5 9.5 2.5H14.5C14.5 2.5 15.5 2.5 15.5 3L15.5 5H8.5Z" fill={tint} />
      <line x1="10.8" y1="2.5" x2="10.8" y2="7.5" stroke="#0B0E14" strokeWidth="0.8" />
      <line x1="13.2" y1="2.5" x2="13.2" y2="7.5" stroke="#0B0E14" strokeWidth="0.8" />
      <rect x="8" y="7.5" width="8" height="4.5" rx="0.5" fill="#E4E4E7" />
      <line x1="8" y1="9.5" x2="16" y2="9.5" stroke="#71717A" strokeWidth="0.8" />
      <path d="M9.5 12L10.5 22H13.5L14.5 12H9.5Z" fill="#B45309" />
    </svg>
  );
};

// Neon Brush / Silver Stylus with 3 Black Bands (Matching reference photo)
export const NeonBrushLogo: React.FC<IconProps> = ({ className = "w-5 h-5", color }) => {
  const tint = getPenTint(color, "#00F0FF");
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <defs>
        <linearGradient id="neonMetalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#71717A" />
          <stop offset="25%" stopColor="#E4E4E7" />
          <stop offset="50%" stopColor="#FFFFFF" />
          <stop offset="75%" stopColor="#D4D4D8" />
          <stop offset="100%" stopColor="#52525B" />
        </linearGradient>
        <linearGradient id="neonDividerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#A1A1AA" />
          <stop offset="45%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#71717A" />
        </linearGradient>
      </defs>
      
      {/* Upper Cap / Cylinder with Neon Color Dome Accent */}
      <rect x="9" y="3" width="6" height="7.2" rx="1.2" fill="url(#neonMetalGrad)" />
      <circle cx="12" cy="4" r="1.3" fill={tint} />
      
      {/* 3 Dark Horizontal Bands with metallic dividers */}
      <rect x="8.8" y="10.2" width="6.4" height="1.1" rx="0.3" fill="#09090B" />
      <rect x="9" y="11.3" width="6" height="0.7" fill={tint} />
      <rect x="8.8" y="12" width="6.4" height="1.1" rx="0.3" fill="#09090B" />
      <rect x="9" y="13.1" width="6" height="0.7" fill={tint} />
      <rect x="8.8" y="13.8" width="6.4" height="1.1" rx="0.3" fill="#09090B" />
      
      {/* Lower Barrel */}
      <rect x="9" y="14.9" width="6" height="7.1" rx="0.5" fill="url(#neonMetalGrad)" />
      
      {/* Vertical metallic highlight glint */}
      <line x1="11.5" y1="3.5" x2="11.5" y2="10" stroke="#FFFFFF" strokeWidth="0.8" opacity="0.95" strokeLinecap="round" />
      <line x1="11.5" y1="15.1" x2="11.5" y2="21.8" stroke="#FFFFFF" strokeWidth="0.8" opacity="0.95" strokeLinecap="round" />
    </svg>
  );
};

export const MagicWandLogo = NeonBrushLogo;

// Fountain Pen (Matching reference photo: metallic nib with colored breather dot, stepped metallic collar, dark tapered barrel with colored ink window)
export const FountainPenLogo: React.FC<IconProps> = ({ className = "w-5 h-5", color }) => {
  const tint = getPenTint(color, "#FF4500");
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <defs>
        <linearGradient id="fountainNibGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#71717A" />
          <stop offset="35%" stopColor="#E4E4E7" />
          <stop offset="50%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#D4D4D8" />
          <stop offset="100%" stopColor="#52525B" />
        </linearGradient>
        <linearGradient id="fountainBarrelGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1E2228" />
          <stop offset="30%" stopColor="#3F4652" />
          <stop offset="55%" stopColor="#4F5866" />
          <stop offset="80%" stopColor="#383E49" />
          <stop offset="100%" stopColor="#181B20" />
        </linearGradient>
      </defs>

      {/* Fountain Nib (Pointy silver nib) */}
      <path
        d="M12 1.5L10 6C9.5 8 9.6 9.8 9.6 10.5H14.4C14.4 9.8 14.5 8 14 6L12 1.5Z"
        fill="url(#fountainNibGrad)"
      />

      {/* Nib Central Slit Line */}
      <line x1="12" y1="1.8" x2="12" y2="8" stroke="#3F3F46" strokeWidth="0.5" />

      {/* Dynamic Breather Hole in Active Color */}
      <circle cx="12" cy="8.2" r="1" fill={tint} />

      {/* Stepped Collar Ring */}
      <rect x="9.4" y="10.5" width="5.2" height="1" fill="#71717A" />
      <rect x="9.1" y="11.4" width="5.8" height="0.8" fill="#A1A1AA" />

      {/* Tapered Dark Barrel */}
      <path
        d="M9.1 12.2L8.2 23H15.8L14.9 12.2H9.1Z"
        fill="url(#fountainBarrelGrad)"
      />

      {/* Dynamic Ink Window Slot in Active Color */}
      <rect x="11.2" y="14" width="1.6" height="6.8" rx="0.8" fill={tint} />
      <rect x="11.5" y="14.4" width="0.5" height="5.8" rx="0.25" fill="#FFFFFF" opacity="0.6" />
    </svg>
  );
};

// Jel Pen
export const JelPenLogo: React.FC<IconProps> = ({ className = "w-5 h-5", color }) => {
  const tint = getPenTint(color, "#3B82F6");
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M11 5L12 1.8L13 5H11Z" fill="#D4D4D8" />
      <circle cx="12" cy="1.8" r="0.9" fill={tint} />
      <line x1="12" y1="1.8" x2="12" y2="3.5" stroke="#3F3F46" strokeWidth="0.8" />
      {/* Stepped Cone & Grip in Active Color */}
      <path d="M9.5 8L11 5H13L14.5 8H9.5Z" fill={tint} />
      <rect x="9" y="8" width="6" height="6.5" rx="1" fill={tint} />
      <line x1="9" y1="10" x2="15" y2="10" stroke="#FFFFFF" strokeWidth="0.6" opacity="0.5" />
      <line x1="9" y1="12" x2="15" y2="12" stroke="#FFFFFF" strokeWidth="0.6" opacity="0.5" />
      {/* Translucent Barrel with Active Ink Column */}
      <rect x="9.5" y="14.5" width="5" height="6" rx="0.5" fill="#27272A" />
      <rect x="10.5" y="15" width="3" height="5" rx="0.3" fill={tint} opacity="0.9" />
      <rect x="10" y="20.5" width="4" height="2" rx="0.5" fill="#18181B" />
    </svg>
  );
};

// Holographic Pen (Matching sci-fi cyberpunk reference photo: glowing needle tip, crystal barrel with electric cyan edges, internal glowing plasma filament)
export const HolographicLogo: React.FC<IconProps> = ({ className = "w-5 h-5", color }) => {
  const tint = getPenTint(color, "#FF00FF");
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <defs>
        <linearGradient id="holoGlassCyan" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#00F0FF" />
          <stop offset="30%" stopColor="#0EA5E9" />
          <stop offset="70%" stopColor="#1E1B4B" />
          <stop offset="100%" stopColor="#00F0FF" />
        </linearGradient>
        <filter id="holoGlowSmall" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="0.8" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Dynamic Glowing Tip Needle in Active Color */}
      <path d="M12 1.5L9.8 6.5H14.2L12 1.5Z" fill={tint} filter="url(#holoGlowSmall)" />
      <path d="M12 2.2L10.8 5.8H13.2L12 2.2Z" fill="#FFF0F5" opacity="0.9" />

      {/* Crystal Tapered Neck */}
      <path d="M10.2 6.5L9.5 9.5H14.5L13.8 6.5H10.2Z" fill="url(#holoGlassCyan)" />
      <rect x="9.5" y="9.5" width="5" height="1" fill="#38BDF8" opacity="0.8" />

      {/* Mid Crystal Barrel with Cyan Edges */}
      <rect x="9.5" y="10.5" width="5" height="5" fill="#0F172A" />
      <line x1="9.8" y1="10.5" x2="9.8" y2="15.5" stroke="#00F0FF" strokeWidth="0.8" />
      <line x1="14.2" y1="10.5" x2="14.2" y2="15.5" stroke="#00F0FF" strokeWidth="0.8" />
      <line x1="12" y1="10.5" x2="12" y2="15.5" stroke={tint} strokeWidth="0.8" opacity="0.95" />

      {/* Glowing Collar Seam */}
      <rect x="9.5" y="15.5" width="5" height="0.8" fill={tint} />

      {/* Lower Chamber with Glowing Dual Neon Core */}
      <rect x="9.5" y="16.3" width="5" height="5.5" rx="0.5" fill="#090A12" />
      <line x1="9.8" y1="16.3" x2="9.8" y2="21.8" stroke="#00F0FF" strokeWidth="0.8" />
      <line x1="14.2" y1="16.3" x2="14.2" y2="21.8" stroke="#00F0FF" strokeWidth="0.8" />
      <rect x="10.8" y="17" width="1" height="4" rx="0.5" fill={tint} filter="url(#holoGlowSmall)" />
      <rect x="12.2" y="17" width="1" height="4" rx="0.5" fill="#FFCC00" filter="url(#holoGlowSmall)" />

      {/* Metallic Cap Base with Cyan Glow */}
      <rect x="10" y="21.8" width="4" height="1.2" rx="0.5" fill="#00F0FF" />
    </svg>
  );
};

// Eraser Pen / Block (Matching reference photo: smooth rounded grey/translucent eraser block in dark grey sleeve)
export const EraserLogo: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className}>
    <defs>
      <linearGradient id="eraserBlockGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#4B5563" />
        <stop offset="25%" stopColor="#9CA3AF" />
        <stop offset="50%" stopColor="#E5E7EB" />
        <stop offset="75%" stopColor="#9CA3AF" />
        <stop offset="100%" stopColor="#4B5563" />
      </linearGradient>
      <linearGradient id="eraserSleeveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#181B20" />
        <stop offset="35%" stopColor="#323842" />
        <stop offset="65%" stopColor="#3F4652" />
        <stop offset="100%" stopColor="#1E2228" />
      </linearGradient>
    </defs>

    {/* Top Eraser Block (Smooth rounded top corners) */}
    <rect x="7" y="3" width="10" height="11" rx="3" fill="url(#eraserBlockGrad)" />
    {/* Inner soft top highlight */}
    <rect x="8" y="4.2" width="8" height="3" rx="1.5" fill="#FFFFFF" opacity="0.3" />

    {/* Bottom Dark Sleeve / Casing */}
    <rect x="6.8" y="11.5" width="10.4" height="11.5" rx="0.8" fill="url(#eraserSleeveGrad)" />
    {/* Sleeve top border rim */}
    <line x1="6.8" y1="11.5" x2="17.2" y2="11.5" stroke="#4B5563" strokeWidth="0.6" />
    {/* Subtle sleeve highlight sheen */}
    <line x1="11.5" y1="12" x2="11.5" y2="22.5" stroke="#525B6A" strokeWidth="0.8" strokeLinecap="round" opacity="0.6" />
  </svg>
);

// Master Dynamic Tool Icon Dispatcher
export const DrawingToolIcon: React.FC<{
  tool: ToolType | string;
  className?: string;
  color?: string;
}> = ({ tool, className = "w-5 h-5", color }) => {
  switch (tool) {
    // Shapes
    case "slanttrapezoid":
      return <SlantTrapezoidLogo className={className} />;
    case "circle":
      return <CircleLogo className={className} />;
    case "ellipse":
      return <EllipseLogo className={className} />;
    case "parallelogram":
      return <ParallelogramLogo className={className} />;
    case "righttriangle":
      return <RightTriangleLogo className={className} />;
    case "trapezoid":
    case "isotrapezoid":
      return <IsoTrapezoidLogo className={className} />;
    case "triangle":
      return <TriangleLogo className={className} />;
    case "rectangle":
      return <RectangleLogo className={className} />;
    case "polyline":
      return <PolylineLogo className={className} />;
    case "dottedpolyline":
      return <DottedPolylineLogo className={className} />;
    case "dottedline":
      return <DottedLineLogo className={className} />;
    case "waveline":
      return <WaveLineLogo className={className} />;
    case "arrow":
      return <ArrowLogo className={className} />;
    case "straightline":
      return <StraightLineLogo className={className} />;
    case "star":
      return <StarLogo className={className} />;
    case "heart":
      return <HeartLogo className={className} />;

    // Pens with Dynamic Nib / Needle / Lead / Ink Color
    case "pencil":
      return <PencilLogo className={className} color={color} />;
    case "ballpen":
      return <BallPenLogo className={className} color={color} />;
    case "highlighter":
      return <HighlighterLogo className={className} color={color} />;
    case "tuli":
      return <ChineseBrushLogo className={className} color={color} />;
    case "brush":
      return <ChineseBrushLogo className={className} color={color} />;
    case "paintbrush":
      return <PaintBrushLogo className={className} color={color} />;
    case "neon":
      return <MagicWandLogo className={className} color={color} />;
    case "holographic":
      return <HolographicLogo className={className} color={color} />;
    case "fountainpen":
      return <FountainPenLogo className={className} color={color} />;
    case "jelpen":
      return <JelPenLogo className={className} color={color} />;
    case "eraser":
      return <EraserLogo className={className} color={color} />;
    default:
      return <BallPenLogo className={className} color={color} />;
  }
};

// =========================================================================
// REALISTIC 3D STANDING PENS FOR THE PEN HOLDER RACK (Matching Uploaded Pic)
// =========================================================================

// 1. Standing Pencil: Sharpened golden wood cone, lead tip colored to selected color, black hexagonal faceted body
export const StandingPencil: React.FC<{ isSelected?: boolean; className?: string; color?: string }> = ({ isSelected, className = "w-9 h-24", color }) => {
  const tint = getPenTint(color, "#F59E0B");
  return (
    <svg viewBox="0 0 36 100" fill="none" className={className}>
      <defs>
        <linearGradient id="stPencilWood" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8A7665" />
          <stop offset="25%" stopColor="#C4B4A2" />
          <stop offset="60%" stopColor="#E2D4C3" />
          <stop offset="100%" stopColor="#84705F" />
        </linearGradient>
        <linearGradient id="stPencilFacetLeft" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#181A1F" />
          <stop offset="100%" stopColor="#252830" />
        </linearGradient>
        <linearGradient id="stPencilFacetCenter" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#323842" />
          <stop offset="50%" stopColor="#4A5260" />
          <stop offset="100%" stopColor="#343A44" />
        </linearGradient>
        <linearGradient id="stPencilFacetRight" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#22252C" />
          <stop offset="100%" stopColor="#16181D" />
        </linearGradient>
        <filter id="stPencilShadow" x="-20%" y="-10%" width="140%" height="120%">
          <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#000" floodOpacity="0.4" />
        </filter>
      </defs>

      <g filter={isSelected ? "url(#stPencilShadow)" : undefined}>
        {/* Wood cone */}
        <path
          d="M18 6L7 36C9 34.5 12 34 14.5 35.2C17 34.2 19 34.2 21.5 35.2C24 34 27 34.5 29 36L18 6Z"
          fill="url(#stPencilWood)"
        />
        {/* Dynamic Colored Lead Tip */}
        <path
          d="M18 6L14 17C15.5 16 16.8 16.3 18 16C19.2 16.3 20.5 16 22 17L18 6Z"
          fill={tint}
        />
        {/* Hexagonal Barrel Facets */}
        {/* Left Facet */}
        <path d="M7 36C9 34.5 12 34 14.5 35.2V96H7V36Z" fill="url(#stPencilFacetLeft)" />
        {/* Center Facet */}
        <path d="M14.5 35.2C17 34.2 19 34.2 21.5 35.2V96H14.5V35.2Z" fill="url(#stPencilFacetCenter)" />
        {/* Right Facet */}
        <path d="M21.5 35.2C24 34 27 34.5 29 36V96H21.5V35.2Z" fill="url(#stPencilFacetRight)" />
        {/* Gold brand ring / ferrule at bottom */}
        <rect x="7" y="88" width="22" height="2" fill="#D4AF37" opacity="0.8" />
      </g>
    </svg>
  );
};

// 2. Standing Paintbrush (Flat / Broad): Soft dark bristles with color dip, silver ferrule band, black handle
export const StandingPaintBrush: React.FC<{ isSelected?: boolean; className?: string; color?: string }> = ({ isSelected, className = "w-9 h-24", color }) => {
  const tint = getPenTint(color, "#3B82F6");
  return (
    <svg viewBox="0 0 36 100" fill="none" className={className}>
      <defs>
        <linearGradient id="stBrushFerrule" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#71717A" />
          <stop offset="30%" stopColor="#E4E4E7" />
          <stop offset="50%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#D4D4D8" />
          <stop offset="100%" stopColor="#52525B" />
        </linearGradient>
        <linearGradient id="stBristles" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1C1917" />
          <stop offset="35%" stopColor="#44403C" />
          <stop offset="65%" stopColor="#292524" />
          <stop offset="100%" stopColor="#0C0A09" />
        </linearGradient>
        <linearGradient id="stBrushHandle" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#18181B" />
          <stop offset="35%" stopColor="#3F3F46" />
          <stop offset="60%" stopColor="#27272A" />
          <stop offset="100%" stopColor="#09090B" />
        </linearGradient>
      </defs>

      {/* Bristle Head */}
      <path
        d="M10 16C10 11 11.5 10 18 10C24.5 10 26 11 26 16V28H10V16Z"
        fill="url(#stBristles)"
      />
      {/* Bristle Tip Color Dip */}
      <path
        d="M10 14C10 11 11.5 10 18 10C24.5 10 26 11 26 14V19H10V14Z"
        fill={tint}
      />
      {/* Bristle texture lines */}
      <line x1="13" y1="11" x2="13" y2="27" stroke="#57534E" strokeWidth="0.8" strokeLinecap="round" />
      <line x1="16" y1="10.5" x2="16" y2="27" stroke="#78716C" strokeWidth="0.8" strokeLinecap="round" />
      <line x1="20" y1="10.5" x2="20" y2="27" stroke="#78716C" strokeWidth="0.8" strokeLinecap="round" />
      <line x1="23" y1="11" x2="23" y2="27" stroke="#57534E" strokeWidth="0.8" strokeLinecap="round" />

      {/* Silver Ferrule */}
      <rect x="9" y="28" width="18" height="12" rx="1.5" fill="url(#stBrushFerrule)" />
      <line x1="9" y1="33" x2="27" y2="33" stroke="#52525B" strokeWidth="0.8" />
      <line x1="9" y1="36" x2="27" y2="36" stroke="#A1A1AA" strokeWidth="0.6" />

      {/* Black Handle */}
      <path
        d="M10 40L12 96H24L26 40H10Z"
        fill="url(#stBrushHandle)"
      />
      <line x1="16.5" y1="41" x2="16.5" y2="94" stroke="#71717A" strokeWidth="0.8" opacity="0.6" />
    </svg>
  );
};

// 3. Standing Highlighter (Matching reference photo: chisel nib colored dynamically, tapered dark cone collar, glowing ring, dark cylindrical barrel)
export const StandingHighlighter: React.FC<{ isSelected?: boolean; className?: string; color?: string }> = ({ isSelected, className = "w-9 h-24", color }) => {
  const tint = getPenTint(color, "#00F0FF");
  return (
    <svg viewBox="0 0 36 100" fill="none" className={className}>
      <defs>
        <linearGradient id="stHlCone2" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1E2026" />
          <stop offset="35%" stopColor="#454854" />
          <stop offset="65%" stopColor="#353842" />
          <stop offset="100%" stopColor="#16181D" />
        </linearGradient>
        <linearGradient id="stHlBarrel2" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#22242B" />
          <stop offset="35%" stopColor="#4A4E5C" />
          <stop offset="65%" stopColor="#393C48" />
          <stop offset="100%" stopColor="#1A1C22" />
        </linearGradient>
        <filter id="stHlCyanGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Dynamic Bright Chisel Nib */}
      <path
        d="M14 16L22 7.5L22 16H14Z"
        fill={tint}
        filter="url(#stHlCyanGlow)"
      />
      <rect x="14" y="16" width="8" height="2" fill={tint} />

      {/* Tapered Dark Matte Cone Collar */}
      <path
        d="M13.2 18L10 38H26L22.8 18H13.2Z"
        fill="url(#stHlCone2)"
      />
      <line x1="15" y1="19" x2="13" y2="37" stroke="#64748B" strokeWidth="0.7" opacity="0.5" />

      {/* Bright Glowing Ring / Band */}
      <rect x="9.8" y="38" width="16.4" height="4" rx="0.8" fill={tint} filter="url(#stHlCyanGlow)" />
      <rect x="10.5" y="39" width="15" height="2" fill="#FFFFFF" opacity="0.5" />

      {/* Dark Matte Cylindrical Lower Barrel */}
      <rect x="9" y="42" width="18" height="54" rx="1.5" fill="url(#stHlBarrel2)" />
      <line x1="14" y1="43" x2="14" y2="94" stroke="#71717A" strokeWidth="0.8" opacity="0.5" />
      <line x1="22" y1="43" x2="22" y2="94" stroke="#000000" strokeWidth="0.8" opacity="0.4" />
    </svg>
  );
};

// 4. Standing Tuli / Chinese Calligraphy Brush: Contoured sculpted black handle, fine sable hair tip dipped in selected color
export const StandingTuli: React.FC<{ isSelected?: boolean; className?: string; color?: string }> = ({ isSelected, className = "w-9 h-24", color }) => {
  const tint = getPenTint(color, "#1C1917");
  return (
    <svg viewBox="0 0 36 100" fill="none" className={className}>
      <defs>
        <linearGradient id="stTuliHair" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1C1917" />
          <stop offset="40%" stopColor="#44403C" />
          <stop offset="70%" stopColor="#292524" />
          <stop offset="100%" stopColor="#0C0A09" />
        </linearGradient>
        <linearGradient id="stTuliGold" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#B45309" />
          <stop offset="40%" stopColor="#FBBF24" />
          <stop offset="80%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <linearGradient id="stTuliWood" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#111113" />
          <stop offset="35%" stopColor="#33353D" />
          <stop offset="60%" stopColor="#1E2026" />
          <stop offset="100%" stopColor="#0A0B0D" />
        </linearGradient>
      </defs>

      {/* Pointed Sable Hair Tip */}
      <path
        d="M18 5C14.5 12 12.5 18 13.5 24C14.5 28 16 29 18 29C20 29 21.5 28 22.5 24C23.5 18 21.5 12 18 5Z"
        fill="url(#stTuliHair)"
      />
      {/* Bristle Dip Apex */}
      <path
        d="M18 5C16 10 14.5 14 15.5 18C16.5 20 17.5 20.5 18 20.5C18.5 20.5 19.5 20 20.5 18C21.5 14 20 10 18 5Z"
        fill={tint}
      />
      <path d="M18 5C17 11 16 16 16.5 22C17 25 17.5 27 18 28.5" stroke="#78716C" strokeWidth="0.6" opacity="0.6" />

      {/* Gold Ferrule Collar */}
      <rect x="14" y="29" width="8" height="4" rx="0.8" fill="url(#stTuliGold)" />

      {/* Sculpted Organic Contoured Wooden Handle */}
      <path
        d="M15 33C15 42 13 54 13 66C13 78 14.5 90 15 96H21C21.5 90 23 78 23 66C23 54 21 42 21 33H15Z"
        fill="url(#stTuliWood)"
      />
      {/* Ergonomic handle sheen highlight */}
      <path
        d="M17 34C17 44 15.5 56 15.5 67C15.5 78 16.5 88 17 95"
        stroke="#525866"
        strokeWidth="0.8"
        strokeLinecap="round"
        opacity="0.8"
      />
    </svg>
  );
};

// 5. Standing Neon / Silver Stylus: Metallic chrome barrel with dynamic glow accent
export const StandingNeonStylus: React.FC<{ isSelected?: boolean; className?: string; color?: string }> = ({ isSelected, className = "w-9 h-24", color }) => {
  const tint = getPenTint(color, "#00F0FF");
  return (
    <svg viewBox="0 0 36 100" fill="none" className={className}>
      <defs>
        <linearGradient id="stSilverChrome" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#71717A" />
          <stop offset="25%" stopColor="#E4E4E7" />
          <stop offset="50%" stopColor="#FFFFFF" />
          <stop offset="75%" stopColor="#D4D4D8" />
          <stop offset="100%" stopColor="#52525B" />
        </linearGradient>
      </defs>

      {/* Top Rounded Dome / Cap */}
      <rect x="11" y="10" width="14" height="26" rx="3.5" fill="url(#stSilverChrome)" />
      <circle cx="18" cy="13" r="2.5" fill={tint} />
      <line x1="16" y1="16" x2="16" y2="34" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" opacity="0.9" />

      {/* 3 Black Horizontal Bands with Dynamic Color Dividers */}
      <rect x="10.5" y="38" width="15" height="3" rx="0.8" fill="#18181B" />
      <rect x="11" y="42" width="14" height="1.5" fill={tint} />
      <rect x="10.5" y="44.5" width="15" height="3" rx="0.8" fill="#18181B" />
      <rect x="11" y="48.5" width="14" height="1.5" fill={tint} />
      <rect x="10.5" y="51" width="15" height="3" rx="0.8" fill="#18181B" />

      {/* Lower Barrel */}
      <rect x="11" y="56" width="14" height="40" rx="1.5" fill="url(#stSilverChrome)" />
      <line x1="16" y1="58" x2="16" y2="94" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" opacity="0.9" />
    </svg>
  );
};

// 6. Standing Holographic Pen (Matching sci-fi cyberpunk reference photo: sharp glowing crystal needle tip, crystal neck, plasma filaments)
export const StandingHolographicPen: React.FC<{ isSelected?: boolean; className?: string; color?: string }> = ({ isSelected, className = "w-9 h-24", color }) => {
  const tint = getPenTint(color, "#FF00FF");
  return (
    <svg viewBox="0 0 36 100" fill="none" className={className}>
      <defs>
        <linearGradient id="stHoloGlassEdge" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#00F0FF" />
          <stop offset="25%" stopColor="#0284C7" />
          <stop offset="50%" stopColor="#090D1A" />
          <stop offset="75%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#00F0FF" />
        </linearGradient>
        <filter id="stHoloPinkAura" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <filter id="stHoloNeonCore" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Ambient Glow behind Pen */}
      <ellipse cx="18" cy="45" rx="8" ry="38" fill={tint} opacity="0.25" filter="url(#stHoloPinkAura)" />

      {/* 1. Pointed Crystal Nib with Glow in Active Color */}
      <g filter="url(#stHoloPinkAura)">
        <path
          d="M18 4L14.5 16H21.5L18 4Z"
          fill={tint}
        />
        <path
          d="M18 5.5L16 14.5H20L18 5.5Z"
          fill="#FFE4E6"
          opacity="0.9"
        />
      </g>

      {/* Nib Collar Crystal Ring */}
      <rect x="14" y="16" width="8" height="2.5" rx="0.5" fill="#38BDF8" opacity="0.9" />

      {/* 2. Tapered Glass Neck with Cyan Glints */}
      <path
        d="M14.5 18.5L13.5 28H22.5L21.5 18.5H14.5Z"
        fill="url(#stHoloGlassEdge)"
      />
      <line x1="14" y1="19" x2="13.2" y2="28" stroke="#00F0FF" strokeWidth="1.2" opacity="0.95" />
      <line x1="22" y1="19" x2="22.8" y2="28" stroke="#00F0FF" strokeWidth="1.2" opacity="0.95" />
      <line x1="18" y1="20" x2="18" y2="27" stroke={tint} strokeWidth="0.9" opacity="0.85" />

      {/* Threaded Glass Transition Ring */}
      <rect x="13" y="28" width="10" height="4" rx="0.8" fill="#A5F3FC" opacity="0.75" />
      <line x1="13" y1="29.5" x2="23" y2="29.5" stroke="#0284C7" strokeWidth="0.6" />
      <line x1="13" y1="31" x2="23" y2="31" stroke="#0284C7" strokeWidth="0.6" />

      {/* 3. Mid Crystal Barrel with Cyan Edges & Internal Plasma Channel */}
      <rect x="13" y="32" width="10" height="24" rx="1" fill="#0A0C16" />
      {/* Cyan Edge Reflections */}
      <line x1="13.5" y1="32" x2="13.5" y2="56" stroke="#00F0FF" strokeWidth="1.5" />
      <line x1="22.5" y1="32" x2="22.5" y2="56" stroke="#00F0FF" strokeWidth="1.5" />
      {/* Internal Plasma Beam */}
      <line x1="18" y1="33" x2="18" y2="55" stroke={tint} strokeWidth="1.4" filter="url(#stHoloNeonCore)" />
      <line x1="18" y1="36" x2="18" y2="52" stroke="#FFFFFF" strokeWidth="0.6" />

      {/* Mid Ring Glass Divider */}
      <rect x="12.5" y="56" width="11" height="3" rx="0.6" fill="#00F0FF" opacity="0.8" />
      <line x1="12.5" y1="57.5" x2="23.5" y2="57.5" stroke={tint} strokeWidth="0.8" />

      {/* 4. Lower Chamber with Dual Vertical Neon Rods */}
      <rect x="13" y="59" width="10" height="33" rx="2" fill="#070810" />
      {/* Glass Rim Glints */}
      <line x1="13.5" y1="60" x2="13.5" y2="90" stroke="#00F0FF" strokeWidth="1.4" />
      <line x1="22.5" y1="60" x2="22.5" y2="90" stroke="#00F0FF" strokeWidth="1.4" />
      
      {/* Left Glowing Neon Rod */}
      <rect x="15" y="62" width="2.2" height="26" rx="1.1" fill={tint} filter="url(#stHoloNeonCore)" />
      <line x1="16.1" y1="63.5" x2="16.1" y2="86.5" stroke="#FFFFFF" strokeWidth="0.6" opacity="0.8" />

      {/* Right Glowing Neon Rod */}
      <rect x="18.8" y="62" width="2.2" height="26" rx="1.1" fill="#FFAA00" filter="url(#stHoloNeonCore)" />
      <line x1="19.9" y1="63.5" x2="19.9" y2="86.5" stroke="#FFFFFF" strokeWidth="0.6" opacity="0.8" />

      {/* Bottom Glowing Ring */}
      <rect x="13" y="92" width="10" height="2.5" rx="0.5" fill={tint} filter="url(#stHoloPinkAura)" />

      {/* Metallic End Cap with Cyan Rim */}
      <path d="M13.5 94.5L14.5 98H21.5L22.5 94.5H13.5Z" fill="#00F0FF" opacity="0.85" />
      <rect x="14.5" y="97" width="7" height="1.5" rx="0.5" fill="#0369A1" />
    </svg>
  );
};

export const StandingMagicWand = StandingHolographicPen;

// 7. Standing Eraser / Smudge Pen: Dark barrel, grooved silver ferrule, black rubber dome tip
export const StandingEraserPen: React.FC<{ isSelected?: boolean; className?: string; color?: string }> = ({ isSelected, className = "w-9 h-24" }) => (
  <svg viewBox="0 0 36 100" fill="none" className={className}>
    <defs>
      <linearGradient id="stEraserRubber" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#1E1E24" />
        <stop offset="35%" stopColor="#4B5563" />
        <stop offset="60%" stopColor="#374151" />
        <stop offset="100%" stopColor="#111827" />
      </linearGradient>
      <linearGradient id="stEraserSilver" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#71717A" />
        <stop offset="30%" stopColor="#E4E4E7" />
        <stop offset="50%" stopColor="#FFFFFF" />
        <stop offset="70%" stopColor="#D4D4D8" />
        <stop offset="100%" stopColor="#52525B" />
      </linearGradient>
      <linearGradient id="stEraserWood" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#27272A" />
        <stop offset="35%" stopColor="#52525B" />
        <stop offset="65%" stopColor="#3F3F46" />
        <stop offset="100%" stopColor="#18181B" />
      </linearGradient>
    </defs>

    {/* Black / Dark Grey Rubber Dome Head */}
    <path
      d="M12 18C12 11 14.5 9 18 9C21.5 9 24 11 24 18V24H12V18Z"
      fill="url(#stEraserRubber)"
    />
    <ellipse cx="18" cy="12" rx="3.5" ry="1.5" fill="#9CA3AF" opacity="0.4" />

    {/* Silver Metallic Ferrule with Ribbed Crimp Lines */}
    <rect x="11.5" y="24" width="13" height="15" fill="url(#stEraserSilver)" />
    <line x1="11.5" y1="28" x2="24.5" y2="28" stroke="#52525B" strokeWidth="0.8" />
    <line x1="11.5" y1="31" x2="24.5" y2="31" stroke="#27272A" strokeWidth="0.8" />
    <line x1="11.5" y1="34" x2="24.5" y2="34" stroke="#52525B" strokeWidth="0.8" />

    {/* Matte Dark Barrel */}
    <rect x="12" y="39" width="12" height="57" rx="1" fill="url(#stEraserWood)" />
    <line x1="16" y1="40" x2="16" y2="94" stroke="#71717A" strokeWidth="0.8" opacity="0.6" />
  </svg>
);

// 8. Standing Fountain Pen: Silver pointed nib with dynamic breather hole, stepped collar, dark barrel with dynamic ink window
export const StandingFountainPen: React.FC<{ isSelected?: boolean; className?: string; color?: string }> = ({ isSelected, className = "w-9 h-24", color }) => {
  const tint = getPenTint(color, "#FF4500");
  return (
    <svg viewBox="0 0 36 100" fill="none" className={className}>
      <defs>
        <linearGradient id="stFountainNib" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#71717A" />
          <stop offset="35%" stopColor="#E4E4E7" />
          <stop offset="50%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#D4D4D8" />
          <stop offset="100%" stopColor="#52525B" />
        </linearGradient>
        <linearGradient id="stFountainBody" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#181A1F" />
          <stop offset="35%" stopColor="#3F4652" />
          <stop offset="65%" stopColor="#2A2F38" />
          <stop offset="100%" stopColor="#101216" />
        </linearGradient>
      </defs>

      {/* Fountain Nib (Pointy two-tone silver) */}
      <path
        d="M18 5L14 15C13 19 13.5 23 13.5 25H22.5C22.5 23 23 19 22 15L18 5Z"
        fill="url(#stFountainNib)"
      />
      <line x1="18" y1="6" x2="18" y2="19" stroke="#3F3F46" strokeWidth="0.7" />
      <circle cx="18" cy="19.5" r="1.3" fill={tint} />

      {/* Stepped Metallic Collar */}
      <rect x="13" y="25" width="10" height="3" fill="#71717A" />
      <rect x="12.5" y="28" width="11" height="2" fill="#A1A1AA" />

      {/* Tapered Dark Barrel */}
      <path
        d="M12.5 30L11.5 96H24.5L23.5 30H12.5Z"
        fill="url(#stFountainBody)"
      />

      {/* Dynamic Ink Reservoir Window in Selected Color */}
      <rect x="16.5" y="38" width="3" height="18" rx="1.5" fill={tint} />
      <rect x="17.2" y="40" width="0.8" height="14" rx="0.4" fill="#FFFFFF" opacity="0.6" />
    </svg>
  );
};

// 9. Standing Jel Pen: Rollerball needle tip, stepped cone, translucent barrel with dynamic ink column
export const StandingJelPen: React.FC<{ isSelected?: boolean; className?: string; color?: string }> = ({ isSelected, className = "w-9 h-24", color }) => {
  const tint = getPenTint(color, "#3B82F6");
  return (
    <svg viewBox="0 0 36 100" fill="none" className={className}>
      {/* Needle rollerball point with active color needle */}
      <rect x="17.2" y="6" width="1.6" height="6" fill="#A1A1AA" />
      <circle cx="18" cy="6" r="1.2" fill={tint} />

      {/* Stepped cone in Active Color */}
      <path d="M15 12L16.5 7H19.5L21 12H15Z" fill={tint} />
      <rect x="14" y="12" width="8" height="12" rx="1" fill={tint} />
      <line x1="14" y1="16" x2="22" y2="16" stroke="#FFFFFF" strokeWidth="0.8" opacity="0.6" />
      <line x1="14" y1="20" x2="22" y2="20" stroke="#FFFFFF" strokeWidth="0.8" opacity="0.6" />

      {/* Translucent barrel with dynamic ink column */}
      <rect x="13.5" y="24" width="9" height="72" rx="1.5" fill="#27272A" />
      <rect x="15.5" y="28" width="5" height="60" rx="1" fill={tint} opacity="0.9" />
      <line x1="15" y1="26" x2="15" y2="92" stroke="#FFFFFF" strokeWidth="0.8" opacity="0.4" />
    </svg>
  );
};

// 10. Standing Ball Pen / Stylus: Modern metallic body with dynamic colored needle/tip
export const StandingBallPen: React.FC<{ isSelected?: boolean; className?: string; color?: string }> = ({ isSelected, className = "w-9 h-24", color }) => {
  const tint = getPenTint(color, "#3B82F6");
  return (
    <svg viewBox="0 0 36 100" fill="none" className={className}>
      <defs>
        <linearGradient id="stBallChrome" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#71717A" />
          <stop offset="35%" stopColor="#E4E4E7" />
          <stop offset="50%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#D4D4D8" />
          <stop offset="100%" stopColor="#52525B" />
        </linearGradient>
        <linearGradient id="stBallBody" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#18181B" />
          <stop offset="40%" stopColor="#3F3F46" />
          <stop offset="100%" stopColor="#09090B" />
        </linearGradient>
      </defs>

      {/* Point tip and Ball Needle */}
      <path d="M18 5L15.5 14H20.5L18 5Z" fill="url(#stBallChrome)" />
      <circle cx="18" cy="5" r="1.3" fill={tint} />

      {/* Upper Body */}
      <rect x="13.5" y="14" width="9" height="30" rx="1" fill="url(#stBallBody)" />
      {/* Accent Color Grip Ring */}
      <rect x="13" y="44" width="10" height="3" fill={tint} />
      {/* Lower Body */}
      <rect x="13.5" y="47" width="9" height="45" rx="1" fill="url(#stBallBody)" />
      {/* Chrome End Cap */}
      <rect x="14" y="92" width="8" height="4" rx="1" fill="url(#stBallChrome)" />
      <line x1="16.5" y1="15" x2="16.5" y2="90" stroke="#FFFFFF" strokeWidth="0.8" opacity="0.5" />
    </svg>
  );
};

// Dynamic Standing Pen Selector
export const StandingPenGraphic: React.FC<{
  tool: ToolType | string;
  isSelected?: boolean;
  className?: string;
  color?: string;
}> = ({ tool, isSelected = false, className = "w-10 h-24", color }) => {
  switch (tool) {
    case "pencil":
      return <StandingPencil isSelected={isSelected} className={className} color={color} />;
    case "paintbrush":
      return <StandingPaintBrush isSelected={isSelected} className={className} color={color} />;
    case "highlighter":
      return <StandingHighlighter isSelected={isSelected} className={className} color={color} />;
    case "tuli":
    case "brush":
      return <StandingTuli isSelected={isSelected} className={className} color={color} />;
    case "neon":
      return <StandingNeonStylus isSelected={isSelected} className={className} color={color} />;
    case "holographic":
      return <StandingMagicWand isSelected={isSelected} className={className} color={color} />;
    case "eraser":
      return <StandingEraserPen isSelected={isSelected} className={className} color={color} />;
    case "fountainpen":
      return <StandingFountainPen isSelected={isSelected} className={className} color={color} />;
    case "jelpen":
      return <StandingJelPen isSelected={isSelected} className={className} color={color} />;
    case "ballpen":
    default:
      return <StandingBallPen isSelected={isSelected} className={className} color={color} />;
  }
};

