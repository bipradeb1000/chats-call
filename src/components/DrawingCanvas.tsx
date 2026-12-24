import React, { useState, useRef, useEffect, useImperativeHandle, forwardRef } from "react";
import { 
  Send, Undo, Redo, Trash2, Palette, Check, X, Sliders
} from "lucide-react";
import { DrawingToolIcon, StandingPenGraphic } from "./DrawingToolIcons";

export interface StrokePoint {
  x: number;
  y: number;
  t: number;
}

export interface DrawingStroke {
  id: string;
  tool: string;
  color: string;
  thickness: number;
  points: StrokePoint[];
  // Shape parameters if shape tool
  startX?: number;
  startY?: number;
  endX?: number;
  endY?: number;
}

export interface DrawingCanvasProps {
  initialStrokes?: DrawingStroke[];
  onSendDrawing: (dataUrl: string, strokes: DrawingStroke[], drawnWidth?: number, drawnHeight?: number, initialStrokeCount?: number) => void;
  onDrawingStateChange?: (isDrawing: boolean) => void;
  onCanvasUpdate?: (state: DrawingCanvasState) => void;
  hideOverlayControls?: boolean;
}

// Helper to normalize strokes timing so that any button switching, color picking, or undo gaps are cut from replay
export const normalizeStrokesTiming = (
  rawStrokes: DrawingStroke[],
  baseStrokeCount: number = 0
): DrawingStroke[] => {
  if (!rawStrokes || rawStrokes.length === 0) return [];
  const validBaseCount = Math.max(0, Math.min(baseStrokeCount, rawStrokes.length));

  let currentRelTime = 0;
  if (validBaseCount > 0) {
    const baseStrokes = rawStrokes.slice(0, validBaseCount);
    let maxBaseT = 0;
    baseStrokes.forEach((s) => {
      if (s.points && s.points.length > 0) {
        const last = s.points[s.points.length - 1];
        if (typeof last.t === "number" && last.t > maxBaseT) {
          maxBaseT = last.t;
        }
      }
    });
    currentRelTime = maxBaseT > 0 ? maxBaseT + 140 : 0;
  }

  return rawStrokes.map((stroke, sIdx) => {
    if (sIdx < validBaseCount) {
      return stroke;
    }
    if (!stroke.points || stroke.points.length === 0) {
      currentRelTime += 140;
      return stroke;
    }

    const firstPtTime =
      typeof stroke.points[0].t === "number" && stroke.points[0].t >= 0
        ? stroke.points[0].t
        : 0;
    const hasValidTimes = typeof stroke.points[0].t === "number";

    const normalizedPoints = stroke.points.map((p, pIdx) => {
      let ptOffset = 0;
      if (hasValidTimes && typeof p.t === "number" && p.t >= firstPtTime) {
        ptOffset = p.t - firstPtTime;
      } else {
        ptOffset = pIdx * 16;
      }
      return {
        ...p,
        t: currentRelTime + ptOffset,
      };
    });

    const lastPt = stroke.points[stroke.points.length - 1];
    let strokeDuration = 0;
    if (hasValidTimes && typeof lastPt.t === "number" && lastPt.t >= firstPtTime) {
      strokeDuration = lastPt.t - firstPtTime;
    } else {
      strokeDuration = (stroke.points.length - 1) * 16;
    }

    currentRelTime += Math.max(strokeDuration, 30) + 140;

    return {
      ...stroke,
      points: normalizedPoints,
    };
  });
};

export interface DrawingCanvasState {
  canUndo: boolean;
  canRedo: boolean;
  hasStrokes: boolean;
  canSend: boolean;
  canClear?: boolean;
  isEditingExisting?: boolean;
  selectedTool: ToolType;
  selectedPen: ToolType;
  selectedShape: ToolType;
  isShapeMode: boolean;
  selectedColor: string;
  activeToolDef: ToolDef;
  activeThickness: number;
  upperTapState: number; // 0 = closed, 1 = pen menu open
  shapeTapState: number; // 0 = closed, 1 = shape menu open
  isThicknessOpen: boolean;
  isColorPickerOpen: boolean;
  hue: number;
  sat: number;
  light: number;
}

export interface DrawingCanvasRef {
  undo: () => void;
  redo: () => void;
  clear: () => void;
  send: () => void;
  handleUpperCircleTap: () => void; // Pen menu
  handleShapeCircleTap: () => void; // Shape menu
  toggleColorPicker: () => void;
  toggleThickness: () => void;
  closePopups: () => void;
  setSelectedTool: (tool: ToolType) => void;
  setSelectedPen: (tool: ToolType) => void;
  setSelectedShape: (tool: ToolType) => void;
  setSelectedColor: (color: string) => void;
  setToolThickness: (thickness: number) => void;
  setShapeThickness: (thickness: number) => void;
  setUpperTapState: React.Dispatch<React.SetStateAction<number>>;
  setShapeTapState: React.Dispatch<React.SetStateAction<number>>;
  setIsThicknessOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setIsColorPickerOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setHue: (hue: number) => void;
  getState: () => DrawingCanvasState;
}

export type PenToolType = 
  | "ballpen"
  | "jelpen"
  | "fountainpen"
  | "pencil"
  | "highlighter"
  | "brush"
  | "tuli"
  | "paintbrush"
  | "neon"
  | "holographic"
  | "eraser";

export type ShapeToolType =
  | "slanttrapezoid"
  | "circle"
  | "ellipse"
  | "parallelogram"
  | "righttriangle"
  | "trapezoid"
  | "triangle"
  | "rectangle"
  | "polyline"
  | "dottedpolyline"
  | "dottedline"
  | "waveline"
  | "arrow"
  | "straightline"
  | "star"
  | "heart";

export type ToolType = PenToolType | ShapeToolType;

export interface ToolDef {
  id: ToolType;
  name: string;
  icon: string;
  defaultThickness: number;
  minThickness: number;
  maxThickness: number;
  isShape?: boolean;
}

// 10 Pen Tools matching requested order: Ball Pen, Jel Pen, Fountain Pen, Pencil, Highlighter, Brush, Eraser Pen, Tuli, Neon brush, Holographic pen
export const PEN_TOOLS: ToolDef[] = [
  { id: "ballpen", name: "Ball Pen", icon: "🖊️", defaultThickness: 3, minThickness: 1, maxThickness: 15 },
  { id: "jelpen", name: "Jel Pen", icon: "✒️", defaultThickness: 5, minThickness: 2, maxThickness: 20 },
  { id: "fountainpen", name: "Fountain Pen", icon: "🖋️", defaultThickness: 6, minThickness: 2, maxThickness: 25 },
  { id: "pencil", name: "Pencil", icon: "✏️", defaultThickness: 3, minThickness: 1, maxThickness: 15 },
  { id: "highlighter", name: "Highlighter", icon: "🖍️", defaultThickness: 22, minThickness: 8, maxThickness: 50 },
  { id: "paintbrush", name: "Brush", icon: "🎨", defaultThickness: 12, minThickness: 4, maxThickness: 40 },
  { id: "eraser", name: "Eraser Pen", icon: "🧹", defaultThickness: 20, minThickness: 5, maxThickness: 60 },
  { id: "tuli", name: "Tuli", icon: "🪶", defaultThickness: 7, minThickness: 2, maxThickness: 30 },
  { id: "neon", name: "Neon Brush", icon: "💫", defaultThickness: 8, minThickness: 3, maxThickness: 30 },
  { id: "holographic", name: "Holographic Pen", icon: "⭐", defaultThickness: 7, minThickness: 3, maxThickness: 25 },
];

// 16 Shape Tools (4x4 grid, thickness 1px to 50px)
export const SHAPE_TOOLS: ToolDef[] = [
  // Row 1
  { id: "slanttrapezoid", name: "Top Trapezoid", icon: "⏢", defaultThickness: 4, minThickness: 1, maxThickness: 50, isShape: true },
  { id: "circle", name: "Circle", icon: "⭕", defaultThickness: 4, minThickness: 1, maxThickness: 50, isShape: true },
  { id: "ellipse", name: "Ellipse / Oval", icon: "⬭", defaultThickness: 4, minThickness: 1, maxThickness: 50, isShape: true },
  { id: "parallelogram", name: "Parallelogram", icon: "▱", defaultThickness: 4, minThickness: 1, maxThickness: 50, isShape: true },

  // Row 2
  { id: "righttriangle", name: "Right Triangle", icon: "📐", defaultThickness: 4, minThickness: 1, maxThickness: 50, isShape: true },
  { id: "trapezoid", name: "Trapezoid", icon: "⏢", defaultThickness: 4, minThickness: 1, maxThickness: 50, isShape: true },
  { id: "triangle", name: "Triangle", icon: "🔺", defaultThickness: 4, minThickness: 1, maxThickness: 50, isShape: true },
  { id: "rectangle", name: "Rectangle", icon: "⬛", defaultThickness: 4, minThickness: 1, maxThickness: 50, isShape: true },

  // Row 3
  { id: "polyline", name: "Polyline (Nodes)", icon: "⫯", defaultThickness: 4, minThickness: 1, maxThickness: 50, isShape: true },
  { id: "dottedpolyline", name: "Dotted Polyline", icon: "⫯", defaultThickness: 4, minThickness: 1, maxThickness: 50, isShape: true },
  { id: "dottedline", name: "Dotted Line", icon: "┈", defaultThickness: 4, minThickness: 1, maxThickness: 50, isShape: true },
  { id: "waveline", name: "Wave Line", icon: "〰️", defaultThickness: 4, minThickness: 1, maxThickness: 50, isShape: true },

  // Row 4
  { id: "arrow", name: "Arrow", icon: "🏹", defaultThickness: 4, minThickness: 1, maxThickness: 50, isShape: true },
  { id: "straightline", name: "Straight Line", icon: "📏", defaultThickness: 4, minThickness: 1, maxThickness: 50, isShape: true },
  { id: "star", name: "Star", icon: "⭐", defaultThickness: 4, minThickness: 1, maxThickness: 50, isShape: true },
  { id: "heart", name: "Heart", icon: "❤️", defaultThickness: 4, minThickness: 1, maxThickness: 50, isShape: true },
];

export const TOOLS: ToolDef[] = [...PEN_TOOLS, ...SHAPE_TOOLS];

export const isShapeTool = (tool: string): boolean => {
  return SHAPE_TOOLS.some(t => t.id === tool);
};

export const PRESET_COLORS = [
  "#ffffff", "#000000", "#ff3b30", "#ff9500", 
  "#ffcc00", "#34c759", "#00c7be", "#30b0c7", 
  "#32ade6", "#007aff", "#5856d6", "#af52de", 
  "#ff2d55", "#a2845e", "#00f0ff", "#ff007f"
];

// Helper to draw authentic calligraphic fountain pen strokes (smooth ribbon polygon with nib angle and speed/entry/exit taper)
export const drawFountainPenStroke = (
  ctx: CanvasRenderingContext2D,
  points: { x: number; y: number; t?: number }[],
  thickness: number,
  color: string,
  limit?: number
) => {
  const pts = limit !== undefined ? points.slice(0, Math.min(limit, points.length)) : points;
  if (!pts || pts.length === 0) return;

  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;

  if (pts.length === 1) {
    ctx.save();
    ctx.translate(pts[0].x, pts[0].y);
    ctx.rotate(-Math.PI * 0.22);
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.max(1, thickness * 0.7), Math.max(0.6, thickness * 0.28), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();
    return;
  }

  const N = pts.length;
  const leftPts: { x: number; y: number }[] = [];
  const rightPts: { x: number; y: number }[] = [];
  
  // Calligraphic nib angle (~-40 degrees)
  const nibAngle = -Math.PI * 0.22;
  const cosNib = Math.cos(nibAngle);
  const sinNib = Math.sin(nibAngle);

  for (let i = 0; i < N; i++) {
    const cur = pts[i];
    
    // Determine tangent / direction vector
    let dx = 0;
    let dy = 0;
    if (i === 0) {
      dx = pts[1].x - cur.x;
      dy = pts[1].y - cur.y;
    } else if (i === N - 1) {
      dx = cur.x - pts[i - 1].x;
      dy = cur.y - pts[i - 1].y;
    } else {
      dx = pts[i + 1].x - pts[i - 1].x;
      dy = pts[i + 1].y - pts[i - 1].y;
    }

    const strokeAngle = Math.atan2(dy, dx);
    // Angle factor: maximum perpendicular to nib, minimum parallel
    const angleDiff = Math.abs(Math.sin(strokeAngle - nibAngle));
    const angleWidthFactor = 0.32 + 0.68 * Math.pow(angleDiff, 1.2);

    // Natural entry and exit tapering
    let taper = 1;
    if (i < 5 && N > 3) {
      taper = Math.min(taper, 0.25 + 0.75 * (i / 4.5));
    }
    if (i >= N - 6 && N > 4) {
      const exitProgress = (N - 1 - i) / 5.5;
      taper = Math.min(taper, 0.2 + 0.8 * Math.sin(exitProgress * Math.PI * 0.5));
    }

    const currentRadius = Math.max(0.6, (thickness * angleWidthFactor * taper) / 2);

    // Offset along nib angle axis
    leftPts.push({
      x: cur.x - cosNib * currentRadius,
      y: cur.y - sinNib * currentRadius,
    });
    rightPts.push({
      x: cur.x + cosNib * currentRadius,
      y: cur.y + sinNib * currentRadius,
    });
  }

  // Draw continuous filled ribbon with smooth curves
  ctx.beginPath();
  ctx.moveTo(leftPts[0].x, leftPts[0].y);

  // Left edge smooth curve
  for (let i = 0; i < leftPts.length - 1; i++) {
    const xc = (leftPts[i].x + leftPts[i + 1].x) / 2;
    const yc = (leftPts[i].y + leftPts[i + 1].y) / 2;
    ctx.quadraticCurveTo(leftPts[i].x, leftPts[i].y, xc, yc);
  }
  ctx.lineTo(leftPts[leftPts.length - 1].x, leftPts[leftPts.length - 1].y);

  // Cap at the end
  ctx.lineTo(rightPts[rightPts.length - 1].x, rightPts[rightPts.length - 1].y);

  // Right edge smooth curve back to start
  for (let i = rightPts.length - 1; i > 0; i--) {
    const xc = (rightPts[i].x + rightPts[i - 1].x) / 2;
    const yc = (rightPts[i].y + rightPts[i - 1].y) / 2;
    ctx.quadraticCurveTo(rightPts[i].x, rightPts[i].y, xc, yc);
  }
  ctx.lineTo(rightPts[0].x, rightPts[0].y);
  ctx.closePath();
  ctx.fill();

  // Subtle stroke along the edge to ensure clean antialiasing
  ctx.lineWidth = 0.5;
  ctx.stroke();

  ctx.restore();
};

// Helper for authentic textured colored pencil / graphite strokes with paper grain and tooth
export const drawPencilStroke = (
  ctx: CanvasRenderingContext2D,
  points: { x: number; y: number }[],
  thickness: number,
  color: string,
  limit?: number
) => {
  const pts = limit !== undefined ? points.slice(0, Math.min(limit, points.length)) : points;
  if (!pts || pts.length === 0) return;

  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const pseudoRand = (seed: number) => {
    const s = Math.sin(seed) * 43758.5453123;
    return s - Math.floor(s);
  };

  const radius = Math.max(1, thickness / 2);

  // Single tap / dot
  if (pts.length === 1) {
    const p = pts[0];
    const dotCount = Math.max(12, Math.floor(thickness * 4));
    for (let d = 0; d < dotCount; d++) {
      const rSeed = pseudoRand(p.x * 12.9898 + p.y * 78.233 + d * 3.7);
      const aSeed = pseudoRand(p.x * 39.346 + p.y * 11.135 + d * 5.1);
      const dist = Math.pow(rSeed, 0.65) * radius;
      const angle = aSeed * Math.PI * 2;
      const dotR = 0.4 + pseudoRand(d * 9.3) * 0.8;
      const alpha = 0.2 + pseudoRand(d * 7.1) * 0.55;
      
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(p.x + Math.cos(angle) * dist, p.y + Math.sin(angle) * dist, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Pass 1: Base soft lead core
  ctx.globalAlpha = 0.38;
  ctx.lineWidth = Math.max(1, thickness * 0.75);
  drawSmoothPointsPath(ctx, pts);

  // Pass 2: Multiple micro-jittered pencil lead strands for realistic graphite fiber texture
  const strandCount = Math.max(3, Math.min(6, Math.floor(thickness * 0.8)));
  for (let s = 0; s < strandCount; s++) {
    const strandAlpha = 0.18 + pseudoRand(s * 17.3) * 0.22;
    const strandWidth = Math.max(0.6, thickness * (0.2 + pseudoRand(s * 3.9) * 0.2));
    ctx.globalAlpha = strandAlpha;
    ctx.lineWidth = strandWidth;

    const jitteredPts = pts.map((pt, idx) => {
      const seed = pt.x * 7.13 + pt.y * 19.41 + s * 31.7 + idx * 3.3;
      const offsetDist = (pseudoRand(seed) - 0.5) * (radius * 0.85);
      // perpendicular estimation
      let angle = 0;
      if (idx < pts.length - 1) {
        angle = Math.atan2(pts[idx + 1].y - pt.y, pts[idx + 1].x - pt.x) + Math.PI / 2;
      } else if (idx > 0) {
        angle = Math.atan2(pt.y - pts[idx - 1].y, pt.x - pts[idx - 1].x) + Math.PI / 2;
      }
      return {
        x: pt.x + Math.cos(angle) * offsetDist,
        y: pt.y + Math.sin(angle) * offsetDist,
      };
    });

    drawSmoothPointsPath(ctx, jitteredPts);
  }

  // Pass 3: Paper tooth / chalky micro-grain speckles along interpolated curve
  for (let i = 0; i < pts.length - 1; i++) {
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dist = Math.hypot(dx, dy);
    const stepSize = Math.max(1.2, radius * 0.4);
    const steps = Math.max(1, Math.floor(dist / stepSize));
    const normalAngle = Math.atan2(dy, dx) + Math.PI / 2;
    const cosN = Math.cos(normalAngle);
    const sinN = Math.sin(normalAngle);

    for (let step = 0; step <= steps; step++) {
      const t = step / steps;
      const baseX = p1.x + dx * t;
      const baseY = p1.y + dy * t;
      const grainSeed = baseX * 13.91 + baseY * 97.43 + i * 19.1;

      // 2-3 grains per step position across stroke width
      const grainsHere = Math.max(2, Math.floor(thickness * 0.45));
      for (let g = 0; g < grainsHere; g++) {
        const gSeed = grainSeed + g * 23.7;
        const spread = (pseudoRand(gSeed) - 0.5) * 2; // -1 to 1
        const offset = spread * (radius * 0.95);
        const gx = baseX + cosN * offset;
        const gy = baseY + sinN * offset;

        const grainRadius = 0.45 + pseudoRand(gSeed + 5.1) * Math.max(0.4, radius * 0.22);
        const grainAlpha = 0.22 + pseudoRand(gSeed + 9.7) * 0.58;

        ctx.globalAlpha = grainAlpha;
        ctx.beginPath();
        ctx.arc(gx, gy, grainRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.restore();
};

// Helper for authentic holographic / sparkle dust particle pen strokes matching reference screenshots with slow random floating motion
export const drawHolographicStroke = (
  ctx: CanvasRenderingContext2D,
  points: { x: number; y: number; t?: number }[],
  thickness: number,
  color: string,
  limit?: number,
  animTime?: number
) => {
  const pts = limit !== undefined ? points.slice(0, Math.min(limit, points.length)) : points;
  if (!pts || pts.length === 0) return;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const pseudoRand = (seed: number) => {
    const s = Math.sin(seed) * 43758.5453123;
    return s - Math.floor(s);
  };

  const timeSec = animTime !== undefined ? animTime : (typeof performance !== "undefined" ? performance.now() * 0.001 : Date.now() * 0.001);
  const radius = Math.max(1.5, thickness / 2);

  // Single point / dot tap
  if (pts.length === 1) {
    const p = pts[0];
    // Main central dot
    ctx.globalAlpha = 1.0;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.fill();

    // Floating sparkle particles around single tap with faster organic drift
    const particleCount = 5;
    for (let i = 0; i < particleCount; i++) {
      const pSeed = p.x * 17.13 + p.y * 31.79 + i * 13.37;
      const baseAngle = pseudoRand(pSeed) * Math.PI * 2;
      const baseDist = (radius * 1.2) + pseudoRand(pSeed + 3.1) * (radius * 2.8);
      
      const driftSpeed = 1.4 + pseudoRand(pSeed + 4.9) * 1.5;
      const orbitPhase = pseudoRand(pSeed + 7.3) * Math.PI * 2;
      const wanderX = Math.sin(timeSec * driftSpeed + orbitPhase) * (radius * 0.45) + Math.cos(timeSec * driftSpeed * 0.6 + orbitPhase * 1.3) * (radius * 0.25);
      const wanderY = Math.cos(timeSec * driftSpeed * 0.85 + orbitPhase) * (radius * 0.45) + Math.sin(timeSec * driftSpeed * 0.4 + orbitPhase * 0.7) * (radius * 0.25);

      const dotRadius = Math.max(0.5, (0.5 + pseudoRand(pSeed + 7.7) * 0.9) * (radius * 0.28));
      const baseAlpha = 0.35 + pseudoRand(pSeed + 11.2) * 0.65;
      const twinkle = 0.82 + 0.18 * Math.sin(timeSec * (2.8 + pseudoRand(pSeed + 8.1) * 2.5) + orbitPhase);

      ctx.globalAlpha = Math.min(1.0, Math.max(0.2, baseAlpha * twinkle));
      ctx.beginPath();
      ctx.arc(p.x + Math.cos(baseAngle) * baseDist + wanderX, p.y + Math.sin(baseAngle) * baseDist + wanderY, dotRadius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Pass 1: Solid, clean central stroke in user's selected color
  ctx.globalAlpha = 1.0;
  ctx.lineWidth = thickness;
  drawSmoothPointsPath(ctx, pts);

  // Pass 2: Scattered stardust / magical sparkle particles with lower density and brisk floating speed
  for (let i = 0; i < pts.length - 1; i++) {
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dist = Math.hypot(dx, dy);
    
    // Spacing between particle clusters along the stroke (increased for lower density)
    const stepSize = Math.max(12, thickness * 1.5);
    const steps = Math.max(1, Math.floor(dist / stepSize));
    const normalAngle = Math.atan2(dy, dx) + Math.PI / 2;
    const cosN = Math.cos(normalAngle);
    const sinN = Math.sin(normalAngle);

    for (let step = 0; step <= steps; step++) {
      const t = step / steps;
      const baseX = p1.x + dx * t;
      const baseY = p1.y + dy * t;
      const clusterSeed = baseX * 19.93 + baseY * 67.21 + i * 29.17 + step * 7.89;

      // 1 or rarely 2 particles per step position for clean, balanced density
      const particlesHere = pseudoRand(clusterSeed) > 0.7 ? 2 : 1;
      for (let p = 0; p < particlesHere; p++) {
        const pSeed = clusterSeed + p * 37.41;
        const side = pseudoRand(pSeed) > 0.5 ? 1 : -1;
        // Distance from stroke centerline: beyond the stroke radius (1.2x to 3.6x radius)
        const offsetDist = (radius * 1.25) + pseudoRand(pSeed + 5.3) * (radius * 2.8);
        const alongJitter = (pseudoRand(pSeed + 9.1) - 0.5) * stepSize * 0.9;

        // Lively, smooth floating / wandering motion with brisk speed
        const driftSpeed = 1.3 + pseudoRand(pSeed + 2.7) * 1.6;
        const phaseX = pseudoRand(pSeed + 6.1) * Math.PI * 2;
        const phaseY = pseudoRand(pSeed + 11.3) * Math.PI * 2;
        const wanderRange = Math.max(2.0, radius * 0.65);

        // Smooth continuous 2D harmonic float
        const wanderX = Math.sin(timeSec * driftSpeed + phaseX) * wanderRange + Math.cos(timeSec * driftSpeed * 0.55 + phaseY) * (wanderRange * 0.4);
        const wanderY = Math.cos(timeSec * driftSpeed * 0.8 + phaseY) * wanderRange + Math.sin(timeSec * driftSpeed * 0.45 + phaseX) * (wanderRange * 0.4);

        const px = baseX + cosN * (side * offsetDist) - (sinN * alongJitter) + wanderX;
        const py = baseY + sinN * (side * offsetDist) + (cosN * alongJitter) + wanderY;

        // Particle size (tiny dust specks to soft medium sparkles)
        const dotRadius = Math.max(0.5, (0.45 + pseudoRand(pSeed + 13.7) * 0.85) * Math.min(2.0, Math.max(0.8, radius * 0.26)));
        const baseAlpha = 0.3 + pseudoRand(pSeed + 17.9) * 0.7;
        const twinkle = 0.85 + 0.15 * Math.sin(timeSec * (2.6 + pseudoRand(pSeed + 23.1) * 2.8) + phaseX);

        ctx.globalAlpha = Math.min(1.0, Math.max(0.18, baseAlpha * twinkle));
        ctx.beginPath();
        ctx.arc(px, py, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Add particles around the start and end tips with brisk floating drift
  const tipIndices = [0, pts.length - 1];
  for (const idx of tipIndices) {
    const pt = pts[idx];
    for (let p = 0; p < 2; p++) {
      const tipSeed = pt.x * 23.45 + pt.y * 51.19 + idx * 43.1 + p * 19.7;
      const angle = pseudoRand(tipSeed) * Math.PI * 2;
      const dist = (radius * 1.2) + pseudoRand(tipSeed + 3.9) * (radius * 2.5);
      
      const driftSpeed = 1.2 + pseudoRand(tipSeed + 6.7) * 1.5;
      const phase = pseudoRand(tipSeed + 9.3) * Math.PI * 2;
      const wanderX = Math.sin(timeSec * driftSpeed + phase) * (radius * 0.55);
      const wanderY = Math.cos(timeSec * driftSpeed * 0.75 + phase) * (radius * 0.55);

      const dotRadius = Math.max(0.5, (0.45 + pseudoRand(tipSeed + 7.1) * 0.8) * Math.min(1.8, Math.max(0.8, radius * 0.25)));
      const baseAlpha = 0.35 + pseudoRand(tipSeed + 11.3) * 0.65;
      const twinkle = 0.85 + 0.15 * Math.sin(timeSec * (2.7 + pseudoRand(tipSeed + 15.3) * 2.5) + phase);

      ctx.globalAlpha = Math.min(1.0, Math.max(0.2, baseAlpha * twinkle));
      ctx.beginPath();
      ctx.arc(pt.x + Math.cos(angle) * dist + wanderX, pt.y + Math.sin(angle) * dist + wanderY, dotRadius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
};

// Helper to draw a smooth continuous curve through stroke points with quadratic interpolation
export const drawSmoothPointsPath = (
  ctx: CanvasRenderingContext2D,
  points: { x: number; y: number }[],
  limit?: number
) => {
  const pts = limit !== undefined ? points.slice(0, Math.min(limit, points.length)) : points;
  if (pts.length === 0) return;
  if (pts.length === 1) {
    ctx.beginPath();
    ctx.arc(pts[0].x, pts[0].y, Math.max(ctx.lineWidth / 2, 0.5), 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (pts.length === 2) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    ctx.lineTo(pts[1].x, pts[1].y);
    ctx.stroke();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const xc = (pts[i].x + pts[i + 1].x) / 2;
    const yc = (pts[i].y + pts[i + 1].y) / 2;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
  }
  ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
  ctx.stroke();
};

// Helper to draw all 15 shape types cleanly onto canvas
export const drawShapeOnCanvas = (
  ctx: CanvasRenderingContext2D,
  tool: string,
  sX: number,
  sY: number,
  eX: number,
  eY: number,
  thickness: number,
  pointLimitRatio: number = 1
) => {
  const curX = sX + (eX - sX) * pointLimitRatio;
  const curY = sY + (eY - sY) * pointLimitRatio;

  const minX = Math.min(sX, curX);
  const maxX = Math.max(sX, curX);
  const minY = Math.min(sY, curY);
  const maxY = Math.max(sY, curY);
  const w = maxX - minX;
  const h = maxY - minY;

  ctx.beginPath();

  switch (tool) {
    case "straightline": {
      ctx.moveTo(sX, sY);
      ctx.lineTo(curX, curY);
      ctx.stroke();
      break;
    }
    case "arrow": {
      const dx = curX - sX;
      const dy = curY - sY;
      const len = Math.hypot(dx, dy);
      if (len < 2) {
        ctx.moveTo(sX, sY);
        ctx.lineTo(curX, curY);
        ctx.stroke();
        break;
      }

      const ux = dx / len;
      const uy = dy / len;
      const nx = -uy;
      const ny = ux;

      // Sizing for arrowhead matching uploaded reference picture (Screenshot_20260815-180554.png)
      const headLen = Math.min(len * 0.45, Math.max(thickness * 3.8, 16));
      const headWidth = Math.max(thickness * 3.4, headLen * 0.95);

      // Base point of arrowhead along arrow shaft
      const bx = curX - ux * headLen;
      const by = curY - uy * headLen;

      // Base left and right corners
      const lx = bx + nx * (headWidth / 2);
      const ly = by + ny * (headWidth / 2);
      const rx = bx - nx * (headWidth / 2);
      const ry = by - ny * (headWidth / 2);

      // 1. Draw shaft from start to base of arrowhead
      ctx.beginPath();
      ctx.moveTo(sX, sY);
      ctx.lineTo(bx + ux * (thickness * 0.4), by + uy * (thickness * 0.4));
      ctx.stroke();

      // 2. Draw solid filled arrowhead triangle pointing at (curX, curY)
      ctx.beginPath();
      ctx.moveTo(curX, curY);
      ctx.lineTo(lx, ly);
      ctx.lineTo(rx, ry);
      ctx.closePath();
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fill();
      break;
    }
    case "dottedline": {
      ctx.save();
      ctx.setLineDash([Math.max(thickness * 1.5, 4), Math.max(thickness * 1.5, 4)]);
      ctx.moveTo(sX, sY);
      ctx.lineTo(curX, curY);
      ctx.stroke();
      ctx.restore();
      break;
    }
    case "waveline": {
      const dx = curX - sX;
      const dy = curY - sY;
      const dist = Math.hypot(dx, dy);
      if (dist < 2) {
        ctx.moveTo(sX, sY);
        ctx.lineTo(curX, curY);
        ctx.stroke();
        break;
      }
      const angle = Math.atan2(dy, dx);
      const waves = Math.max(2, Math.round(dist / 35));
      const amp = Math.min(dist * 0.18, Math.max(thickness * 2.2, 12));

      ctx.save();
      ctx.translate(sX, sY);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      const steps = waves * 24;
      for (let i = 1; i <= steps; i++) {
        const x = (i / steps) * dist;
        const y = Math.sin((i / steps) * waves * Math.PI * 2) * amp;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      break;
    }
    case "polyline": {
      const dx = curX - sX;
      const dy = curY - sY;
      const p0 = { x: sX, y: sY };
      const p1 = { x: sX + dx * 0.33, y: sY + dy * 0.85 };
      const p2 = { x: sX + dx * 0.66, y: sY + dy * 0.15 };
      const p3 = { x: curX, y: curY };

      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.stroke();

      const dotRadius = Math.max(thickness * 1.1, 3.5);
      [p0, p1, p2, p3].forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
    case "dottedpolyline": {
      const dx = curX - sX;
      const dy = curY - sY;
      const p0 = { x: sX, y: sY };
      const p1 = { x: sX + dx * 0.33, y: sY + dy * 0.85 };
      const p2 = { x: sX + dx * 0.66, y: sY + dy * 0.15 };
      const p3 = { x: curX, y: curY };

      ctx.save();
      ctx.setLineDash([Math.max(thickness * 1.2, 3), Math.max(thickness * 1.2, 3)]);
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.stroke();
      ctx.restore();

      const dotRadius = Math.max(thickness * 1.1, 3.5);
      [p0, p1, p2, p3].forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
    case "circle": {
      const rx = w / 2;
      const ry = h / 2;
      const r = Math.max(rx, ry, 1);
      const cx = minX + rx;
      const cy = minY + ry;
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case "ellipse": {
      const rx = Math.max(w / 2, 1);
      const ry = Math.max(h / 2, 1);
      const cx = minX + rx;
      const cy = minY + ry;
      ctx.ellipse(cx, cy, rx, ry, 0, 0, 2 * Math.PI);
      ctx.stroke();
      break;
    }
    case "rectangle": {
      ctx.strokeRect(minX, minY, Math.max(w, 1), Math.max(h, 1));
      break;
    }
    case "triangle": {
      ctx.moveTo((minX + maxX) / 2, minY);
      ctx.lineTo(maxX, maxY);
      ctx.lineTo(minX, maxY);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case "righttriangle": {
      if (curX >= sX) {
        if (curY >= sY) {
          ctx.moveTo(minX, minY);
          ctx.lineTo(minX, maxY);
          ctx.lineTo(maxX, maxY);
        } else {
          ctx.moveTo(minX, maxY);
          ctx.lineTo(minX, minY);
          ctx.lineTo(maxX, minY);
        }
      } else {
        ctx.moveTo(maxX, minY);
        ctx.lineTo(maxX, maxY);
        ctx.lineTo(minX, maxY);
      }
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case "trapezoid": {
      const topInset = w * 0.22;
      ctx.moveTo(minX + topInset, minY);
      ctx.lineTo(maxX - topInset, minY);
      ctx.lineTo(maxX, maxY);
      ctx.lineTo(minX, maxY);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case "slanttrapezoid": {
      ctx.moveTo(minX, minY);
      ctx.lineTo(maxX - w * 0.3, minY);
      ctx.lineTo(maxX, maxY);
      ctx.lineTo(minX, maxY);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case "parallelogram": {
      const slant = w * 0.26;
      ctx.moveTo(minX + slant, minY);
      ctx.lineTo(maxX, minY);
      ctx.lineTo(maxX - slant, maxY);
      ctx.lineTo(minX, maxY);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case "star": {
      const rx = Math.max(w / 2, 2);
      const ry = Math.max(h / 2, 2);
      const cx = minX + rx;
      const cy = minY + ry;
      const outerR = Math.max(rx, ry, 2);
      const innerR = outerR / 2.2;
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const x = cx + r * Math.cos(a);
        const y = cy + r * Math.sin(a);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case "heart": {
      if (w < 2 || h < 2) {
        ctx.moveTo(sX, sY);
        ctx.lineTo(curX, curY);
        ctx.stroke();
        break;
      }
      const cx = minX + w / 2;
      const cleftY = minY + h * 0.24;
      const bottomY = maxY;

      ctx.beginPath();
      ctx.moveTo(cx, cleftY);

      // Left lobe: from cleft over top crest, around outer left bulge down to bottom tip
      ctx.bezierCurveTo(
        cx - w * 0.12, minY + h * 0.04,
        minX + w * 0.08, minY,
        minX + w * 0.24, minY
      );
      ctx.bezierCurveTo(
        minX - w * 0.02, minY + h * 0.08,
        minX + w * 0.05, minY + h * 0.58,
        cx, bottomY
      );

      // Right lobe: from bottom tip, around outer right flank, over top crest down to cleft
      ctx.bezierCurveTo(
        minX + w * 0.95, minY + h * 0.58,
        minX + w + w * 0.02, minY + h * 0.08,
        minX + w * 0.76, minY
      );
      ctx.bezierCurveTo(
        maxX - w * 0.08, minY,
        cx + w * 0.12, minY + h * 0.04,
        cx, cleftY
      );

      ctx.closePath();
      ctx.stroke();
      break;
    }
    default: {
      ctx.moveTo(sX, sY);
      ctx.lineTo(curX, curY);
      ctx.stroke();
      break;
    }
  }
};

const EMPTY_STROKES: DrawingStroke[] = [];

export const DrawingCanvas = forwardRef<DrawingCanvasRef, DrawingCanvasProps>(({
  initialStrokes = EMPTY_STROKES,
  onSendDrawing,
  onDrawingStateChange,
  onCanvasUpdate,
  hideOverlayControls = true,
}, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const initialStrokeCountRef = useRef<number>(initialStrokes?.length || 0);
  const prevInitialStrokesRef = useRef<DrawingStroke[] | undefined>(initialStrokes);
  const [strokes, setStrokes] = useState<DrawingStroke[]>(initialStrokes || EMPTY_STROKES);
  const [redoStack, setRedoStack] = useState<DrawingStroke[]>([]);

  // Update strokes and initial stroke count when initialStrokes changes
  useEffect(() => {
    if (prevInitialStrokesRef.current === initialStrokes) return;
    prevInitialStrokesRef.current = initialStrokes;

    if (initialStrokes && initialStrokes.length > 0) {
      setStrokes(initialStrokes);
      initialStrokeCountRef.current = initialStrokes.length;
      setRedoStack([]);
    } else {
      setStrokes([]);
      initialStrokeCountRef.current = 0;
      setRedoStack([]);
    }
  }, [initialStrokes]);
  
  // Selected Tool, Pen & Shape Tracking with local persistence
  const [selectedTool, setSelectedTool] = useState<ToolType>(() => {
    try {
      const saved = localStorage.getItem("pg_draw_selectedTool");
      if (saved && TOOLS.some(t => t.id === saved)) return saved as ToolType;
    } catch (e) {}
    return "ballpen";
  });
  const [selectedPen, setSelectedPen] = useState<ToolType>(() => {
    try {
      const saved = localStorage.getItem("pg_draw_selectedPen");
      if (saved && PEN_TOOLS.some(t => t.id === saved)) return saved as ToolType;
    } catch (e) {}
    return "ballpen";
  });
  const [selectedShape, setSelectedShape] = useState<ToolType>(() => {
    try {
      const saved = localStorage.getItem("pg_draw_selectedShape");
      if (saved && SHAPE_TOOLS.some(t => t.id === saved)) return saved as ToolType;
    } catch (e) {}
    return "rectangle";
  });
  
  const [toolThicknesses, setToolThicknesses] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    TOOLS.forEach(t => { map[t.id] = t.defaultThickness; });
    try {
      const saved = localStorage.getItem("pg_draw_toolThicknesses");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          Object.assign(map, parsed);
        }
      }
    } catch (e) {}
    return map;
  });
  const [selectedColor, setSelectedColor] = useState<string>(() => {
    try {
      const saved = localStorage.getItem("pg_draw_selectedColor");
      if (saved && typeof saved === "string") return saved;
    } catch (e) {}
    return "#ffcc00";
  });

  // Save changes to localStorage for persistent state across close/reopen
  useEffect(() => {
    try {
      localStorage.setItem("pg_draw_selectedTool", selectedTool);
    } catch (e) {}
  }, [selectedTool]);

  useEffect(() => {
    try {
      localStorage.setItem("pg_draw_selectedPen", selectedPen);
    } catch (e) {}
  }, [selectedPen]);

  useEffect(() => {
    try {
      localStorage.setItem("pg_draw_selectedShape", selectedShape);
    } catch (e) {}
  }, [selectedShape]);

  useEffect(() => {
    try {
      localStorage.setItem("pg_draw_selectedColor", selectedColor);
    } catch (e) {}
  }, [selectedColor]);

  useEffect(() => {
    try {
      localStorage.setItem("pg_draw_toolThicknesses", JSON.stringify(toolThicknesses));
    } catch (e) {}
  }, [toolThicknesses]);
  
  // Upper Circle Tap State: 0 = closed, 1 = pen tools menu open
  const [upperTapState, setUpperTapState] = useState<number>(0);
  
  // Shape Circle Tap State: 0 = closed, 1 = shape menu open
  const [shapeTapState, setShapeTapState] = useState<number>(0);

  // Thickness Adjuster visibility (for 2nd tap on pen)
  const [isThicknessOpen, setIsThicknessOpen] = useState<boolean>(false);
  
  // Color Picker open/close
  const [isColorPickerOpen, setIsColorPickerOpen] = useState<boolean>(false);

  // Custom Color State for 16 Million Colors
  const [hue, setHue] = useState<number>(45);
  const [sat, setSat] = useState<number>(100);
  const [light, setLight] = useState<number>(50);

  // Drawing active state
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const currentStrokeRef = useRef<DrawingStroke | null>(null);
  const strokeRealStartTimeRef = useRef<number>(0);
  const strokeVirtualStartTimeRef = useRef<number>(0);

  // Current active tool object
  const activeToolDef = TOOLS.find(t => t.id === selectedTool) || TOOLS[0];
  const activeThickness = toolThicknesses[selectedTool] ?? activeToolDef.defaultThickness;

  // Track parent container size
  const containerRef = useRef<HTMLDivElement | null>(null);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const getCurrentState = (): DrawingCanvasState => {
    const baseCount = initialStrokeCountRef.current;
    const isEditing = baseCount > 0;
    const hasAddedNewStrokes = strokes.length > baseCount;
    return {
      canUndo: isEditing ? hasAddedNewStrokes : strokes.length > 0,
      canRedo: redoStack.length > 0,
      hasStrokes: strokes.length > 0,
      canSend: isEditing ? hasAddedNewStrokes : strokes.length > 0,
      canClear: isEditing ? hasAddedNewStrokes : strokes.length > 0,
      isEditingExisting: isEditing,
      selectedTool,
      selectedPen,
      selectedShape,
      isShapeMode: isShapeTool(selectedTool),
      selectedColor,
      activeToolDef,
      activeThickness,
      upperTapState,
      shapeTapState,
      isThicknessOpen,
      isColorPickerOpen,
      hue,
      sat,
      light,
    };
  };

  const onCanvasUpdateRef = useRef(onCanvasUpdate);
  useEffect(() => {
    onCanvasUpdateRef.current = onCanvasUpdate;
  });

  // Notify parent whenever canvas state changes
  useEffect(() => {
    onCanvasUpdateRef.current?.(getCurrentState());
  }, [strokes.length, redoStack.length, selectedTool, selectedPen, selectedShape, selectedColor, activeThickness, upperTapState, shapeTapState, isThicknessOpen, isColorPickerOpen, hue, sat, light]);

  const handleUndo = () => {
    const baseCount = initialStrokeCountRef.current;
    if (baseCount > 0) {
      if (strokes.length <= baseCount) return;
    } else {
      if (strokes.length === 0) return;
    }
    const last = strokes[strokes.length - 1];
    setStrokes(prev => prev.slice(0, prev.length - 1));
    setRedoStack(prev => [...prev, last]);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const last = redoStack[redoStack.length - 1];
    setRedoStack(prev => prev.slice(0, prev.length - 1));

    let prevEndT = 0;
    if (strokes.length > 0) {
      const s = strokes[strokes.length - 1];
      if (s.points && s.points.length > 0) {
        const lastPt = s.points[s.points.length - 1];
        if (typeof lastPt.t === "number") prevEndT = lastPt.t;
      }
    }
    const newStartT = prevEndT > 0 ? prevEndT + 140 : 0;

    let reanchoredStroke = last;
    if (last.points && last.points.length > 0) {
      const origStartT = last.points[0].t || 0;
      const reanchoredPoints = last.points.map(p => ({
        ...p,
        t: newStartT + (p.t - origStartT),
      }));
      reanchoredStroke = { ...last, points: reanchoredPoints };
    }
    setStrokes(prev => [...prev, reanchoredStroke]);
  };

  const handleClear = () => {
    const baseCount = initialStrokeCountRef.current;
    if (baseCount > 0) {
      setStrokes(strokes.slice(0, baseCount));
      setRedoStack([]);
    } else {
      setStrokes([]);
      setRedoStack([]);
    }
  };

  const handleSend = () => {
    const baseCount = initialStrokeCountRef.current;
    if (baseCount > 0 && strokes.length <= baseCount) {
      return;
    }
    if (strokes.length === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL("image/png");
    const container = containerRef.current;
    const rect = container ? container.getBoundingClientRect() : canvas.getBoundingClientRect();
    const drawnWidth = Math.round(rect.width) || 320;
    const drawnHeight = Math.round(rect.height) || 210;
    const cleanStrokes = normalizeStrokesTiming(strokes, initialStrokeCountRef.current);
    onSendDrawing(dataUrl, cleanStrokes, drawnWidth, drawnHeight, initialStrokeCountRef.current);
  };

  // Pen Menu Circle Tap: tap to open, tap again to close
  const handleUpperCircleTap = () => {
    if (upperTapState > 0) {
      setUpperTapState(0);
      setIsThicknessOpen(false);
    } else {
      setSelectedTool(selectedPen);
      setUpperTapState(1);
      setShapeTapState(0);
      setIsColorPickerOpen(false);
      setIsThicknessOpen(false);
    }
  };

  // Shape Menu Circle Tap: tap to open, tap again to close
  const handleShapeCircleTap = () => {
    if (shapeTapState > 0) {
      setShapeTapState(0);
    } else {
      setSelectedTool(selectedShape);
      setShapeTapState(1);
      setUpperTapState(0);
      setIsColorPickerOpen(false);
      setIsThicknessOpen(false);
    }
  };

  const toggleThickness = () => {
    setIsThicknessOpen(prev => !prev);
  };

  const toggleColorPicker = () => {
    setIsColorPickerOpen(prev => !prev);
    setUpperTapState(0);
    setShapeTapState(0);
    setIsThicknessOpen(false);
  };

  const closePopups = () => {
    setUpperTapState(0);
    setShapeTapState(0);
    setIsThicknessOpen(false);
    setIsColorPickerOpen(false);
  };

  useImperativeHandle(ref, () => ({
    undo: handleUndo,
    redo: handleRedo,
    clear: handleClear,
    send: handleSend,
    handleUpperCircleTap,
    handleShapeCircleTap,
    toggleColorPicker,
    toggleThickness,
    closePopups,
    setSelectedTool: (tool: ToolType) => {
      setSelectedTool(tool);
      if (isShapeTool(tool)) {
        setSelectedShape(tool);
      } else {
        setSelectedPen(tool);
      }
    },
    setSelectedPen,
    setSelectedShape,
    setSelectedColor,
    setToolThickness: (thickness: number) => {
      setToolThicknesses(prev => ({ ...prev, [selectedTool]: thickness }));
    },
    setShapeThickness: (thickness: number) => {
      setToolThicknesses(prev => {
        const next = { ...prev };
        SHAPE_TOOLS.forEach(st => {
          next[st.id] = thickness;
        });
        return next;
      });
    },
    setUpperTapState,
    setShapeTapState,
    setIsThicknessOpen,
    setIsColorPickerOpen,
    setHue: (h: number) => {
      setHue(h);
      setSelectedColor(`hsl(${h}, ${sat}%, ${light}%)`);
    },
    getState: getCurrentState,
  }), [strokes, redoStack, selectedTool, selectedPen, selectedShape, selectedColor, activeToolDef, activeThickness, upperTapState, shapeTapState, isThicknessOpen, isColorPickerOpen, hue, sat, light]);

  // Redraw all strokes onto canvas
  const redrawCanvas = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    allStrokes: DrawingStroke[],
    tempStroke?: DrawingStroke | null
  ) => {
    ctx.clearRect(0, 0, width, height);

    const baseCount = initialStrokeCountRef.current;
    const listToDraw = tempStroke ? [...allStrokes, tempStroke] : allStrokes;

    if (baseCount > 0 && listToDraw.length > baseCount) {
      for (let i = 0; i < Math.min(baseCount, listToDraw.length); i++) {
        drawSingleStroke(ctx, listToDraw[i]);
      }

      if (!offscreenCanvasRef.current) {
        offscreenCanvasRef.current = document.createElement("canvas");
      }
      const offscreen = offscreenCanvasRef.current;
      if (offscreen.width !== ctx.canvas.width || offscreen.height !== ctx.canvas.height) {
        offscreen.width = ctx.canvas.width;
        offscreen.height = ctx.canvas.height;
      }
      const offCtx = offscreen.getContext("2d");
      if (offCtx) {
        offCtx.clearRect(0, 0, offscreen.width, offscreen.height);
        offCtx.save();
        const transform = ctx.getTransform();
        offCtx.setTransform(transform);

        for (let i = baseCount; i < listToDraw.length; i++) {
          drawSingleStroke(offCtx, listToDraw[i]);
        }
        offCtx.restore();

        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(offscreen, 0, 0);
        ctx.restore();
        ctx.setTransform(transform);
      }
    } else {
      listToDraw.forEach(stroke => {
        drawSingleStroke(ctx, stroke);
      });
    }
  };

  // Helper to draw a single stroke based on tool parameters
  const drawSingleStroke = (ctx: CanvasRenderingContext2D, stroke: DrawingStroke) => {
    ctx.save();

    const { tool, color, thickness, points, startX, startY, endX, endY } = stroke;

    if (tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = thickness;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.fillStyle = "#000000";

      if (points && points.length > 0) {
        drawSmoothPointsPath(ctx, points);
      }
      ctx.restore();
      return;
    }

    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = thickness;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Shape tools
    if (isShapeTool(tool)) {
      const sX = startX !== undefined ? startX : (points && points[0] ? points[0].x : 0);
      const sY = startY !== undefined ? startY : (points && points[0] ? points[0].y : 0);
      const eX = endX !== undefined ? endX : (points && points.length > 0 ? points[points.length - 1].x : sX);
      const eY = endY !== undefined ? endY : (points && points.length > 0 ? points[points.length - 1].y : sY);

      drawShapeOnCanvas(ctx, tool, sX, sY, eX, eY, thickness);
      ctx.restore();
      return;
    }

    // Freehand stroke tools
    if (!points || points.length === 0) {
      ctx.restore();
      return;
    }

    if (tool === "highlighter") {
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = thickness;
      drawSmoothPointsPath(ctx, points);
    } else if (tool === "pencil") {
      drawPencilStroke(ctx, points, thickness, color);
    } else if (tool === "jelpen") {
      ctx.shadowColor = color;
      ctx.shadowBlur = thickness * 0.9;
      ctx.lineWidth = thickness;
      drawSmoothPointsPath(ctx, points);
    } else if (tool === "fountainpen") {
      drawFountainPenStroke(ctx, points, thickness, color);
    } else if (tool === "neon") {
      // Pass 1: Outer vibrant colored glow tube (the selected color)
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = Math.max(4, thickness * 0.9);
      ctx.lineWidth = thickness;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      drawSmoothPointsPath(ctx, points);
      ctx.restore();

      // Pass 2: Bright white inner core tube (matching reference image)
      ctx.save();
      ctx.strokeStyle = "#ffffff";
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.lineWidth = Math.max(1.5, thickness * 0.52);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      drawSmoothPointsPath(ctx, points);
      ctx.restore();
    } else if (tool === "holographic") {
      drawHolographicStroke(ctx, points, thickness, color);
    } else if (tool === "tuli") {
      const len = points.length;
      if (len === 1) {
        ctx.beginPath();
        ctx.arc(points[0].x, points[0].y, thickness * 0.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        for (let i = 1; i < len; i++) {
          const p1 = points[i - 1];
          const p2 = points[i];
          const progress = i / len;
          const taper = Math.sin(progress * Math.PI);
          ctx.lineWidth = Math.max(1, thickness * (0.35 + taper * 0.85));
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
    } else if (tool === "paintbrush") {
      const offsets = [-thickness * 0.25, 0, thickness * 0.25];
      offsets.forEach(off => {
        ctx.lineWidth = thickness * 0.4;
        const offsetPts = points.map(p => ({ x: p.x + off, y: p.y + off }));
        drawSmoothPointsPath(ctx, offsetPts);
      });
    } else {
      ctx.lineWidth = thickness;
      drawSmoothPointsPath(ctx, points);
    }

    ctx.restore();
  };

  // Re-render when strokes or current stroke updates
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    redrawCanvas(ctx, canvas.width, canvas.height, strokes, currentStrokeRef.current);
  }, [strokes]);

  // Continuous animation loop for animated strokes like Holographic floating dots
  useEffect(() => {
    const hasHolographic = strokes.some(s => s.tool === "holographic") || selectedTool === "holographic" || currentStrokeRef.current?.tool === "holographic";
    if (!hasHolographic) return;

    let animId: number;
    const animate = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const rect = canvas.getBoundingClientRect();
          redrawCanvas(ctx, rect.width, rect.height, strokes, currentStrokeRef.current);
        }
      }
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(animId);
    };
  }, [strokes, selectedTool, isDrawing]);

  // Adjust canvas size to fit container dynamically with ResizeObserver
  useEffect(() => {
    const updateSize = () => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = window.devicePixelRatio || 1;

      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.scale(dpr, dpr);
        redrawCanvas(ctx, rect.width, rect.height, strokes, currentStrokeRef.current);
      }
    };

    updateSize();

    const container = containerRef.current;
    let observer: ResizeObserver | null = null;
    if (container && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => {
        updateSize();
      });
      observer.observe(container);
    }

    window.addEventListener("resize", updateSize);
    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("resize", updateSize);
    };
  }, [strokes]);

  // Handle Mouse/Touch Drawing Events
  const getCanvasCoords = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();

    let clientX = 0;
    let clientY = 0;

    if ("touches" in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if ("clientX" in e) {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const handleStartDraw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    closePopups();
    const { x, y } = getCanvasCoords(e);

    let prevEndT = 0;
    if (strokes.length > 0) {
      const lastStroke = strokes[strokes.length - 1];
      if (lastStroke.points && lastStroke.points.length > 0) {
        const lastPt = lastStroke.points[lastStroke.points.length - 1];
        if (typeof lastPt.t === "number") prevEndT = lastPt.t;
      }
    }
    const virtualStart = prevEndT > 0 ? prevEndT + 140 : 0;
    strokeVirtualStartTimeRef.current = virtualStart;
    strokeRealStartTimeRef.current = Date.now();

    const newStroke: DrawingStroke = {
      id: "stroke_" + Math.random().toString(36).substr(2, 9),
      tool: selectedTool,
      color: selectedColor,
      thickness: activeThickness,
      points: [{ x, y, t: virtualStart }],
      startX: x,
      startY: y,
      endX: x,
      endY: y,
    };

    currentStrokeRef.current = newStroke;
    setIsDrawing(true);
    if (onDrawingStateChange) onDrawingStateChange(true);

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        const rect = canvas.getBoundingClientRect();
        redrawCanvas(ctx, rect.width, rect.height, strokes, newStroke);
      }
    }
  };

  const handleMoveDraw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !currentStrokeRef.current) return;
    e.preventDefault();

    const { x, y } = getCanvasCoords(e);
    const elapsed = Date.now() - strokeRealStartTimeRef.current;
    const currentPointT = strokeVirtualStartTimeRef.current + elapsed;

    if (activeToolDef.isShape) {
      currentStrokeRef.current.endX = x;
      currentStrokeRef.current.endY = y;
      currentStrokeRef.current.points.push({ x, y, t: currentPointT });
    } else {
      currentStrokeRef.current.points.push({ x, y, t: currentPointT });
    }

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        const rect = canvas.getBoundingClientRect();
        redrawCanvas(ctx, rect.width, rect.height, strokes, currentStrokeRef.current);
      }
    }
  };

  const handleEndDraw = (e?: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !currentStrokeRef.current) return;
    if (e) e.preventDefault();

    const elapsed = Date.now() - strokeRealStartTimeRef.current;
    const finalPointT = strokeVirtualStartTimeRef.current + elapsed;
    const completedStroke = currentStrokeRef.current;
    if (completedStroke.points && completedStroke.points.length > 0) {
      const lastPt = completedStroke.points[completedStroke.points.length - 1];
      if (lastPt.t < finalPointT) {
        completedStroke.points.push({ x: lastPt.x, y: lastPt.y, t: finalPointT });
      }
    }
    currentStrokeRef.current = null;
    setIsDrawing(false);
    if (onDrawingStateChange) onDrawingStateChange(false);

    setStrokes(prev => [...prev, completedStroke]);
    setRedoStack([]);
  };

  return (
    <div className="relative w-full h-full flex-1 min-h-[260px] bg-[#0A0D12] overflow-hidden flex flex-col select-none">
      {/* DRAW SPACE CANVAS */}
      <div 
        ref={containerRef}
        className="w-full h-full relative cursor-crosshair touch-none"
        onMouseDown={handleStartDraw}
        onMouseMove={handleMoveDraw}
        onMouseUp={handleEndDraw}
        onMouseLeave={handleEndDraw}
        onTouchStart={handleStartDraw}
        onTouchMove={handleMoveDraw}
        onTouchEnd={handleEndDraw}
        onTouchCancel={handleEndDraw}
      >
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      {/* Floating Controls Overlay (When hideOverlayControls is false) */}
      {!hideOverlayControls && !isDrawing && (
        <>
          {/* Top-Left: Circle Options */}
          <div 
            className="absolute top-3 left-3 flex items-center gap-2 z-30"
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            {/* Circle 1: Pen Tools Button */}
            <div className="relative">
              <button
                onClick={handleUpperCircleTap}
                className={`w-9 h-9 rounded-full bg-zinc-900 border flex items-center justify-center text-base shadow-xl transition-all cursor-pointer active:scale-90 ${
                  !isShapeTool(selectedTool) && upperTapState > 0
                    ? "border-amber-400 text-amber-300 ring-2 ring-amber-500/40 bg-zinc-800"
                    : "border-zinc-700 text-zinc-200 hover:border-zinc-500"
                }`}
                title="Pen Tools Menu"
              >
                <DrawingToolIcon tool={selectedPen} color={selectedColor} className="w-5 h-5" />
              </button>

              {/* Pen Tools Menu Popover (Matching Uploaded Picture) */}
              {upperTapState === 1 && (
                <div 
                  className="absolute top-full left-0 mt-2.5 bg-[#D4D6E6] border border-[#B5B7CC] rounded-2xl p-3 shadow-[0_16px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl w-[310px] sm:w-[330px] animate-scale-up z-50 flex flex-col gap-2.5 select-none"
                  onMouseDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Pointer Caret Tail pointing up to Pen Button */}
                  <div className="absolute -top-2 left-3.5 w-4 h-4 bg-[#D4D6E6] border-l border-t border-[#B5B7CC] rotate-45 pointer-events-none" />

                  {/* Top Section: Pen Name + Thickness px reading + ALWAYS VISIBLE Thickness Adjuster Slider with Dot Preview */}
                  <div className="flex flex-col gap-1 px-1">
                    <div className="flex items-center justify-between text-[10px] font-semibold text-[#414457]">
                      <span className="tracking-wide text-[10px] uppercase font-bold text-[#2E3142]">
                        {activeToolDef.name}
                      </span>
                      <span className="font-mono font-bold bg-[#BFC2D6] text-[#1E202B] px-1.5 py-0.5 rounded text-[9px] shadow-xs">
                        {activeThickness} px
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 py-0.5">
                      {/* Slider Track */}
                      <div className="flex-1 flex items-center relative">
                        <input
                          type="range"
                          min={activeToolDef.minThickness || 1}
                          max={activeToolDef.maxThickness || 40}
                          value={activeThickness}
                          onChange={(e) => {
                            e.stopPropagation();
                            const val = Number(e.target.value);
                            setToolThicknesses(prev => ({ ...prev, [selectedTool]: val }));
                          }}
                          className="w-full h-2 bg-[#A8AABF] rounded-lg appearance-none cursor-pointer accent-[#4F5268]"
                        />
                      </div>

                      {/* Live Dot Preview Window */}
                      <div 
                        className="w-8 h-8 rounded-full bg-[#E5E6F0] border border-[#B9BBCF] flex items-center justify-center shrink-0 shadow-inner relative overflow-hidden"
                        title={`Thickness: ${activeThickness}px`}
                      >
                        <div 
                          className="absolute inset-0 opacity-15"
                          style={{
                            backgroundImage: "radial-gradient(#000 15%, transparent 16%)",
                            backgroundSize: "6px 6px"
                          }}
                        />
                        <div
                          className="rounded-full transition-all duration-75 shadow-sm relative z-10"
                          style={{
                            width: `${Math.max(3, Math.min(activeThickness * 0.9, 22))}px`,
                            height: `${Math.max(3, Math.min(activeThickness * 0.9, 22))}px`,
                            backgroundColor: selectedTool === "eraser" ? "#FFFFFF" : selectedColor
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Bottom Section: Recessed Pen Holder Shelves Tray (Vertical standing pens) */}
                  <div className="bg-[#C5C7DB] border border-[#B0B3C9] rounded-xl p-2 shadow-[inset_0_2px_6px_rgba(0,0,0,0.22)]">
                    <div className="flex items-end justify-between gap-1 overflow-x-auto scrollbar-none py-1 px-0.5">
                      {PEN_TOOLS.map((tool) => {
                        const isSelected = selectedTool === tool.id;
                        return (
                          <button
                            key={tool.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTool(tool.id);
                              setSelectedPen(tool.id);
                            }}
                            className={`flex flex-col items-center justify-end shrink-0 transition-all duration-150 cursor-pointer group relative p-0.5 rounded-lg ${
                              isSelected ? "-translate-y-2.5 scale-105" : "hover:-translate-y-1 opacity-90 hover:opacity-100"
                            }`}
                            title={tool.name}
                          >
                            {/* Standing 3D Pen Graphic */}
                            <div className="w-7 h-20 sm:w-8 sm:h-22 flex items-center justify-center">
                              <StandingPenGraphic tool={tool.id} isSelected={isSelected} color={selectedColor} className="w-full h-full drop-shadow-md" />
                            </div>

                            {/* Shelf Base Glow Indicator when Selected */}
                            {isSelected ? (
                              <div className="w-4 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b] mt-1" />
                            ) : (
                              <div className="w-4 h-1 rounded-full bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity mt-1" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Circle 2: Shapes Tools Button */}
            <div className="relative">
              <button
                onClick={handleShapeCircleTap}
                className={`w-9 h-9 rounded-full bg-zinc-900 border flex items-center justify-center text-base shadow-xl transition-all cursor-pointer active:scale-90 ${
                  isShapeTool(selectedTool) || shapeTapState > 0
                    ? "border-amber-400 text-amber-300 ring-2 ring-amber-500/40 bg-zinc-800"
                    : "border-zinc-700 text-zinc-200 hover:border-zinc-500"
                }`}
                title="Shape Tools Menu (1px to 50px)"
              >
                <DrawingToolIcon tool={selectedShape} className="w-5 h-5" />
              </button>

              {/* Shapes Menu Popover (Matching Reference Photo) */}
              {shapeTapState === 1 && (
                <div 
                  className="absolute top-full left-0 mt-2 bg-[#181B22]/98 border border-zinc-700/80 rounded-2xl p-3 shadow-2xl backdrop-blur-xl w-[260px] animate-scale-up z-40 flex flex-col gap-2.5"
                  onMouseDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono font-bold text-zinc-300 uppercase tracking-wider pb-1 border-b border-zinc-700/60">
                    <span>Shapes</span>
                    <span className="text-amber-400 font-semibold">{activeThickness}px</span>
                  </div>

                  {/* 4x4 Shapes Grid */}
                  <div className="grid grid-cols-4 gap-1.5">
                    {SHAPE_TOOLS.map((tool) => {
                      const isSelected = selectedTool === tool.id;
                      return (
                        <button
                          key={tool.id}
                          onClick={() => {
                            setSelectedTool(tool.id);
                            setSelectedShape(tool.id);
                          }}
                          className={`flex items-center justify-center h-10 rounded-xl transition-all cursor-pointer relative ${
                            isSelected
                              ? "bg-zinc-700/90 border-2 border-amber-400 text-amber-300 shadow-md scale-105"
                              : "bg-zinc-800/80 hover:bg-zinc-750 text-zinc-300 border border-zinc-700/40"
                          }`}
                          title={tool.name}
                        >
                          <DrawingToolIcon tool={tool.id} className="w-5 h-5" />
                        </button>
                      );
                    })}
                  </div>

                  {/* Divider line */}
                  <div className="border-t border-zinc-700/60 my-0.5" />

                  {/* Bottom Row: Dot Preview & 1px - 50px Thickness Slider */}
                  <div className="flex items-center gap-3 pt-0.5">
                    {/* Dot Thickness Preview */}
                    <div className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-700 flex items-center justify-center shrink-0 relative">
                      <div
                        className="rounded-full bg-white transition-all duration-75"
                        style={{
                          width: `${Math.max(2, Math.min(activeThickness * 0.45, 20))}px`,
                          height: `${Math.max(2, Math.min(activeThickness * 0.45, 20))}px`,
                          backgroundColor: selectedColor
                        }}
                      />
                    </div>

                    {/* Thickness Slider (1px to 50px) */}
                    <div className="flex-1 flex flex-col gap-1">
                      <div className="flex items-center justify-between text-[9px] font-mono text-zinc-400">
                        <span>1px</span>
                        <span className="text-amber-400 font-bold">{activeThickness}px</span>
                        <span>50px</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={50}
                        value={activeThickness}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setToolThicknesses(prev => {
                            const next = { ...prev };
                            SHAPE_TOOLS.forEach(st => { next[st.id] = val; });
                            next[selectedTool] = val;
                            return next;
                          });
                        }}
                        className="w-full accent-amber-500 cursor-pointer h-1.5 bg-zinc-700 rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Circle 3: Color Selector Button */}
            <div className="relative">
              <button
                onClick={toggleColorPicker}
                className="w-9 h-9 rounded-full border-2 border-white/90 shadow-xl transition-all cursor-pointer active:scale-90 flex items-center justify-center hover:scale-105"
                style={{ backgroundColor: selectedColor }}
                title="16 Million Color Picker"
              >
                {isColorPickerOpen && <Check className="w-4 h-4 text-black drop-shadow-md stroke-[3]" />}
              </button>

              {/* Color Picker Popover */}
              {isColorPickerOpen && (
                <div 
                  className="absolute top-full left-0 mt-2 bg-zinc-950/95 border border-zinc-800 rounded-2xl p-3 shadow-2xl backdrop-blur-xl w-[230px] animate-scale-up z-40 flex flex-col gap-2.5"
                  onMouseDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono font-bold text-zinc-300 uppercase border-b border-zinc-800 pb-1.5">
                    <span className="flex items-center gap-1.5">
                      <Palette className="w-3.5 h-3.5 text-amber-400" />
                      <span>16M Color Picker</span>
                    </span>
                    <button
                      onClick={() => setIsColorPickerOpen(false)}
                      className="text-zinc-500 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Presets */}
                  <div className="grid grid-cols-8 gap-1">
                    {PRESET_COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={() => setSelectedColor(c)}
                        className={`w-5 h-5 rounded-md border transition cursor-pointer active:scale-90 ${
                          selectedColor.toLowerCase() === c.toLowerCase()
                            ? "border-white ring-2 ring-amber-400 scale-110"
                            : "border-zinc-800 hover:border-zinc-500"
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>

                  {/* Spectrum Slider */}
                  <div className="flex flex-col gap-1 mt-0.5">
                    <span className="text-[9px] font-mono text-zinc-400">Spectrum:</span>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={hue}
                      onChange={(e) => {
                        const h = Number(e.target.value);
                        setHue(h);
                        setSelectedColor(`hsl(${h}, ${sat}%, ${light}%)`);
                      }}
                      className="w-full h-3 rounded-lg appearance-none cursor-pointer"
                      style={{
                        background: "linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)"
                      }}
                    />
                  </div>

                  {/* Native Color Hex Input */}
                  <div className="flex items-center justify-between bg-zinc-900 p-1.5 rounded-xl border border-zinc-800">
                    <span className="text-[10px] font-mono text-zinc-300 uppercase">Custom Hex:</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={selectedColor.startsWith("#") ? selectedColor : "#ffcc00"}
                        onChange={(e) => setSelectedColor(e.target.value)}
                        className="w-6 h-6 rounded-md border-0 bg-transparent cursor-pointer"
                      />
                      <span className="text-[9.5px] font-mono text-amber-400 font-bold uppercase">{selectedColor}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Top-Right: Undo, Redo, Clear, Send */}
          <div 
            className="absolute top-3 right-3 flex items-center gap-1.5 z-30"
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <button
              onClick={handleUndo}
              disabled={initialStrokeCountRef.current > 0 ? strokes.length <= initialStrokeCountRef.current : strokes.length === 0}
              className="w-8 h-8 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 disabled:opacity-30 flex items-center justify-center border border-zinc-800 shadow-md transition cursor-pointer active:scale-95"
              title="Undo Stroke"
            >
              <Undo className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              className="w-8 h-8 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 disabled:opacity-30 flex items-center justify-center border border-zinc-800 shadow-md transition cursor-pointer active:scale-95"
              title="Redo Stroke"
            >
              <Redo className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleClear}
              disabled={initialStrokeCountRef.current > 0 ? strokes.length <= initialStrokeCountRef.current : strokes.length === 0}
              className="w-8 h-8 rounded-xl bg-zinc-900/90 hover:bg-red-950/50 hover:text-red-400 text-zinc-400 disabled:opacity-30 flex items-center justify-center border border-zinc-800 shadow-md transition cursor-pointer active:scale-95"
              title={initialStrokeCountRef.current > 0 ? "Clear Added Strokes" : "Delete / Clear Canvas"}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleSend}
              disabled={initialStrokeCountRef.current > 0 ? strokes.length <= initialStrokeCountRef.current : strokes.length === 0}
              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-black font-bold rounded-xl text-xs flex items-center gap-1 shadow-md transition cursor-pointer active:scale-95 ml-1"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </div>
        </>
      )}

      {/* Watermark / Guidance when canvas empty */}
      {strokes.length === 0 && !isDrawing && (
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center text-zinc-600/50 select-none">
          <span className="text-3xl mb-1 opacity-40">✏️</span>
          <span className="text-xs font-mono tracking-widest uppercase opacity-60">Draw anything on canvas</span>
        </div>
      )}
    </div>
  );
});

export default DrawingCanvas;
