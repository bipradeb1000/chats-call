import React, { useState, useRef, useEffect, useMemo } from "react";
import { RotateCcw, Edit3, Gauge } from "lucide-react";
import { DrawingStroke, drawSmoothPointsPath, drawShapeOnCanvas, isShapeTool, drawFountainPenStroke, drawPencilStroke, drawHolographicStroke } from "./DrawingCanvas";

export interface DrawingReplayCanvasProps {
  strokes?: DrawingStroke[];
  staticDataUrl?: string;
  width?: number;
  height?: number;
  isExpanded?: boolean;
  onEditDrawing?: (strokes: DrawingStroke[], isExpanded?: boolean) => void;
  speedMultiplier?: number;
  onSpeedChange?: (speed: number) => void;
  replayTriggerKey?: number;
  editStartStrokeIndex?: number;
  onPlayingChange?: (isPlaying: boolean) => void;
}

const SPEED_OPTIONS = [0.125, 0.25, 0.5, 1, 2, 4];

interface NormalizedTimelinePoint {
  strokeIdx: number;
  pointIdx: number; // -1 for full shape stroke
  relTime: number; // relative milliseconds from playback start
}

export const DrawingReplayCanvas: React.FC<DrawingReplayCanvasProps> = ({
  strokes = [],
  staticDataUrl,
  width = 320,
  height = 210,
  isExpanded = false,
  onEditDrawing,
  speedMultiplier,
  onSpeedChange,
  replayTriggerKey,
  editStartStrokeIndex = 0,
  onPlayingChange,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const isPlayingRef = useRef<boolean>(true);
  const onPlayingChangeRef = useRef<((isPlaying: boolean) => void) | undefined>(onPlayingChange);
  onPlayingChangeRef.current = onPlayingChange;

  const updatePlayingState = (playing: boolean) => {
    setIsPlaying(playing);
    isPlayingRef.current = playing;
    if (onPlayingChangeRef.current) {
      onPlayingChangeRef.current(playing);
    }
  };
  const [internalSpeed, setInternalSpeed] = useState<number>(speedMultiplier || 1);
  const playbackSpeedRef = useRef<number>(speedMultiplier || 1);
  const animFrameRef = useRef<number | null>(null);
  const hasAnimatedInitialRef = useRef<boolean>(false);
  const prevReplayKeyRef = useRef<number | undefined>(replayTriggerKey);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sync external speed prop if passed
  useEffect(() => {
    if (speedMultiplier !== undefined) {
      setInternalSpeed(speedMultiplier);
      playbackSpeedRef.current = speedMultiplier;
    }
  }, [speedMultiplier]);

  const activeSpeed = speedMultiplier !== undefined ? speedMultiplier : internalSpeed;

  const handleSpeedToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const currentIdx = SPEED_OPTIONS.indexOf(activeSpeed);
    const nextIdx = (currentIdx + 1) % SPEED_OPTIONS.length;
    const nextSpeed = SPEED_OPTIONS[nextIdx];
    if (onSpeedChange) {
      onSpeedChange(nextSpeed);
    } else {
      setInternalSpeed(nextSpeed);
      playbackSpeedRef.current = nextSpeed;
    }
  };

  const canvasWidth = width || (isExpanded ? 600 : 320);
  const canvasHeight = height || (isExpanded ? 400 : 210);

  // Clear canvas completely regardless of transforms
  const clearEntireCanvas = (ctx: CanvasRenderingContext2D) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  };

  // Setup high-DPI canvas resolution
  const setupCanvasResolution = () => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas) return null;

    const dpr = window.devicePixelRatio || 2;
    const rect = container ? container.getBoundingClientRect() : null;
    const displayW = rect && rect.width > 0 ? rect.width : canvasWidth;
    const displayH = rect && rect.height > 0 ? rect.height : canvasHeight;

    canvas.width = Math.round(displayW * dpr);
    canvas.height = Math.round(displayH * dpr);

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      const scaleX = (displayW / canvasWidth) * dpr;
      const scaleY = (displayH / canvasHeight) * dpr;
      ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    }
    return ctx;
  };

  // Helper to draw a single stroke point segment
  const drawStrokeSegment = (
    ctx: CanvasRenderingContext2D,
    stroke: DrawingStroke,
    pointIndexLimit?: number
  ) => {
    ctx.save();
    const { tool, color, thickness, points, startX, startY, endX, endY } = stroke;

    if (tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = thickness;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.fillStyle = "#000000";

      if (points && points.length > 0) {
        drawSmoothPointsPath(ctx, points, pointIndexLimit);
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

    if (isShapeTool(tool)) {
      const sX = startX !== undefined ? startX : (points && points[0] ? points[0].x : 0);
      const sY = startY !== undefined ? startY : (points && points[0] ? points[0].y : 0);
      let eX = endX !== undefined ? endX : sX;
      let eY = endY !== undefined ? endY : sY;

      let ratio = 1;
      if (pointIndexLimit !== undefined && points && points.length > 1) {
        ratio = Math.min(1, Math.max(0.1, pointIndexLimit / points.length));
        const pt = points[Math.min(pointIndexLimit, points.length - 1)];
        if (pt) {
          eX = pt.x;
          eY = pt.y;
          ratio = 1;
        }
      }

      drawShapeOnCanvas(ctx, tool, sX, sY, eX, eY, thickness, ratio);
      ctx.restore();
      return;
    }

    if (!points || points.length === 0) {
      ctx.restore();
      return;
    }

    const limit = pointIndexLimit !== undefined ? Math.min(pointIndexLimit, points.length) : points.length;
    if (limit <= 0) {
      ctx.restore();
      return;
    }

    if (tool === "highlighter") {
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = thickness;
      drawSmoothPointsPath(ctx, points, limit);
    } else if (tool === "pencil") {
      drawPencilStroke(ctx, points, thickness, color, limit);
    } else if (tool === "jelpen") {
      ctx.shadowColor = color;
      ctx.shadowBlur = thickness * 0.9;
      ctx.lineWidth = thickness;
      drawSmoothPointsPath(ctx, points, limit);
    } else if (tool === "fountainpen") {
      drawFountainPenStroke(ctx, points, thickness, color, limit);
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
      drawSmoothPointsPath(ctx, points, limit);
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
      drawSmoothPointsPath(ctx, points, limit);
      ctx.restore();
    } else if (tool === "holographic") {
      drawHolographicStroke(ctx, points, thickness, color, limit);
    } else if (tool === "tuli") {
      const len = limit;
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
      offsets.forEach((off) => {
        ctx.lineWidth = thickness * 0.4;
        const offsetPts = points.map((p) => ({ x: p.x + off, y: p.y + off }));
        drawSmoothPointsPath(ctx, offsetPts, limit);
      });
    } else {
      ctx.lineWidth = thickness;
      drawSmoothPointsPath(ctx, points, limit);
    }

    ctx.restore();
  };

  // Build authentic condensed timeline based on real stroke drawing speed
  const { totalDuration, timeline, activeStartStrokeIdx } = useMemo(() => {
    if (!strokes || strokes.length === 0) {
      return { totalDuration: 0, timeline: [] as NormalizedTimelinePoint[], activeStartStrokeIdx: 0 };
    }

    const validStartIdx = Math.max(0, Math.min(editStartStrokeIndex || 0, strokes.length - 1));
    const pts: NormalizedTimelinePoint[] = [];

    let currentRelTime = 0;

    for (let sIdx = validStartIdx; sIdx < strokes.length; sIdx++) {
      const stroke = strokes[sIdx];
      if (!stroke.points || stroke.points.length === 0) {
        pts.push({
          strokeIdx: sIdx,
          pointIdx: -1,
          relTime: currentRelTime,
        });
        currentRelTime += 140;
        continue;
      }

      const firstPt = stroke.points[0];
      const hasValidTimes = typeof firstPt?.t === "number" && firstPt.t >= 0;
      const firstPtTime = hasValidTimes ? firstPt.t : 0;

      stroke.points.forEach((p, pIdx) => {
        let ptOffset = 0;
        if (hasValidTimes && typeof p.t === "number" && p.t >= firstPtTime) {
          ptOffset = p.t - firstPtTime;
        } else {
          ptOffset = pIdx * 16;
        }
        pts.push({
          strokeIdx: sIdx,
          pointIdx: pIdx,
          relTime: currentRelTime + ptOffset,
        });
      });

      const lastPt = stroke.points[stroke.points.length - 1];
      let strokeDuration = 0;
      if (hasValidTimes && typeof lastPt.t === "number" && lastPt.t >= firstPtTime) {
        strokeDuration = lastPt.t - firstPtTime;
      } else {
        strokeDuration = (stroke.points.length - 1) * 16;
      }

      currentRelTime += Math.max(strokeDuration, 30) + 140;
    }

    pts.sort((a, b) => a.relTime - b.relTime);

    const calculatedDuration = currentRelTime > 0 ? currentRelTime - 140 : 0;
    return {
      totalDuration: Math.max(calculatedDuration, 60),
      timeline: pts,
      activeStartStrokeIdx: validStartIdx,
    };
  }, [strokes, editStartStrokeIndex]);

  // Replay animation logic using real-time timeline
  const startReplayAnimation = () => {
    if (strokes.length === 0 || timeline.length === 0) {
      renderStaticStrokes();
      return;
    }
    const ctx = setupCanvasResolution();
    if (!ctx) return;

    updatePlayingState(true);

    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    const spd = speedMultiplier !== undefined ? speedMultiplier : (playbackSpeedRef.current || 1);
    playbackSpeedRef.current = spd;
    const startTime = performance.now();

    const renderStep = (now: number) => {
      const currentSpeed = playbackSpeedRef.current || 1;
      const elapsedRelTime = (now - startTime) * currentSpeed;

      clearEntireCanvas(ctx);

      for (let b = 0; b < activeStartStrokeIdx; b++) {
        drawStrokeSegment(ctx, strokes[b]);
      }

      if (elapsedRelTime >= totalDuration) {
        if (activeStartStrokeIdx > 0) {
          if (!offscreenCanvasRef.current) {
            offscreenCanvasRef.current = document.createElement("canvas");
          }
          const off = offscreenCanvasRef.current;
          if (off.width !== ctx.canvas.width || off.height !== ctx.canvas.height) {
            off.width = ctx.canvas.width;
            off.height = ctx.canvas.height;
          }
          const offCtx = off.getContext("2d");
          if (offCtx) {
            offCtx.clearRect(0, 0, off.width, off.height);
            offCtx.save();
            const transform = ctx.getTransform();
            offCtx.setTransform(transform);
            for (let s = activeStartStrokeIdx; s < strokes.length; s++) {
              drawStrokeSegment(offCtx, strokes[s]);
            }
            offCtx.restore();
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.drawImage(off, 0, 0);
            ctx.restore();
            ctx.setTransform(transform);
          }
        } else {
          strokes.forEach((s) => drawStrokeSegment(ctx, s));
        }
        updatePlayingState(false);
        animFrameRef.current = null;
        return;
      }

      let activeTimelineIdx = -1;

      for (let i = 0; i < timeline.length; i++) {
        if (timeline[i].relTime <= elapsedRelTime) {
          activeTimelineIdx = i;
        } else {
          break;
        }
      }

      if (activeTimelineIdx >= 0) {
        const currItem = timeline[activeTimelineIdx];
        const activeStrokeIdx = currItem.strokeIdx;
        const activePointIdx = currItem.pointIdx;

        if (activeStartStrokeIdx > 0) {
          if (!offscreenCanvasRef.current) {
            offscreenCanvasRef.current = document.createElement("canvas");
          }
          const off = offscreenCanvasRef.current;
          if (off.width !== ctx.canvas.width || off.height !== ctx.canvas.height) {
            off.width = ctx.canvas.width;
            off.height = ctx.canvas.height;
          }
          const offCtx = off.getContext("2d");
          if (offCtx) {
            offCtx.clearRect(0, 0, off.width, off.height);
            offCtx.save();
            const transform = ctx.getTransform();
            offCtx.setTransform(transform);

            for (let s = activeStartStrokeIdx; s < activeStrokeIdx; s++) {
              drawStrokeSegment(offCtx, strokes[s]);
            }

            const activeStroke = strokes[activeStrokeIdx];
            if (activePointIdx === -1) {
              drawStrokeSegment(offCtx, activeStroke);
            } else {
              drawStrokeSegment(offCtx, activeStroke, activePointIdx + 1);
            }
            offCtx.restore();

            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.drawImage(off, 0, 0);
            ctx.restore();
            ctx.setTransform(transform);
          }
        } else {
          for (let s = activeStartStrokeIdx; s < activeStrokeIdx; s++) {
            drawStrokeSegment(ctx, strokes[s]);
          }

          const activeStroke = strokes[activeStrokeIdx];
          if (activePointIdx === -1) {
            drawStrokeSegment(ctx, activeStroke);
          } else {
            drawStrokeSegment(ctx, activeStroke, activePointIdx + 1);
          }
        }
      }

      animFrameRef.current = requestAnimationFrame(renderStep);
    };

    animFrameRef.current = requestAnimationFrame(renderStep);
  };

  // Helper to draw completed final static strokes immediately
  const renderStaticStrokes = () => {
    if (strokes.length === 0) return;
    const ctx = setupCanvasResolution();
    if (!ctx) return;
    clearEntireCanvas(ctx);

    const baseCount = Math.max(0, Math.min(editStartStrokeIndex || 0, strokes.length - 1));
    if (baseCount > 0 && strokes.length > baseCount) {
      for (let b = 0; b < baseCount; b++) {
        drawStrokeSegment(ctx, strokes[b]);
      }
      if (!offscreenCanvasRef.current) {
        offscreenCanvasRef.current = document.createElement("canvas");
      }
      const off = offscreenCanvasRef.current;
      if (off.width !== ctx.canvas.width || off.height !== ctx.canvas.height) {
        off.width = ctx.canvas.width;
        off.height = ctx.canvas.height;
      }
      const offCtx = off.getContext("2d");
      if (offCtx) {
        offCtx.clearRect(0, 0, off.width, off.height);
        offCtx.save();
        const transform = ctx.getTransform();
        offCtx.setTransform(transform);
        for (let s = baseCount; s < strokes.length; s++) {
          drawStrokeSegment(offCtx, strokes[s]);
        }
        offCtx.restore();
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(off, 0, 0);
        ctx.restore();
        ctx.setTransform(transform);
      }
    } else {
      strokes.forEach((s) => drawStrokeSegment(ctx, s));
    }

    updatePlayingState(false);
  };

  useEffect(() => {
    if (!strokes || strokes.length === 0) return;

    const isExplicitReplay =
      replayTriggerKey !== undefined &&
      replayTriggerKey !== prevReplayKeyRef.current &&
      replayTriggerKey > 0;

    if (isExplicitReplay) {
      prevReplayKeyRef.current = replayTriggerKey;
      startReplayAnimation();
      return;
    }

    if (!hasAnimatedInitialRef.current) {
      hasAnimatedInitialRef.current = true;
      prevReplayKeyRef.current = replayTriggerKey;
      startReplayAnimation();
      return;
    }

    if (isPlayingRef.current) {
      return;
    }

    renderStaticStrokes();

    // Idle animation for holographic floating particles when not replaying
    let idleAnimId: number | null = null;
    const hasHolographic = strokes.some(s => s.tool === "holographic");
    if (hasHolographic) {
      const loop = () => {
        if (!isPlayingRef.current) {
          renderStaticStrokes();
          idleAnimId = requestAnimationFrame(loop);
        }
      };
      idleAnimId = requestAnimationFrame(loop);
    }

    return () => {
      if (idleAnimId) {
        cancelAnimationFrame(idleAnimId);
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      updatePlayingState(false);
    };
  }, [strokes, replayTriggerKey]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleResize = () => {
      if (!isPlaying) {
        renderStaticStrokes();
      }
    };

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(handleResize);
      observer.observe(container);
    }
    window.addEventListener("resize", handleResize);

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  }, [isPlaying, strokes]);

  return (
    <div ref={containerRef} className="relative w-full overflow-hidden bg-transparent select-none">
      <div 
        className="relative w-full flex items-center justify-center overflow-hidden bg-transparent"
        style={{ aspectRatio: `${canvasWidth} / ${canvasHeight}` }}
      >
        {strokes.length > 0 ? (
          <canvas
            ref={canvasRef}
            className="w-full h-full object-contain block bg-transparent"
          />
        ) : staticDataUrl ? (
          <img
            src={staticDataUrl}
            alt="User Drawing"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain block bg-transparent"
          />
        ) : (
          <div className="text-zinc-600 text-xs p-4">No drawing content</div>
        )}
      </div>
    </div>
  );
};

export default DrawingReplayCanvas;
