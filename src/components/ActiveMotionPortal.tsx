import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface ActiveMotionPortalProps {
  active: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * Keeps an animated emoji's motion layer inside a document.body fixed portal
 * while active, anchored at the exact viewport coordinates of its placeholder.
 * This prevents chat scroll containers (overflow-y: auto) or transformed rows
 * from clipping full-screen vehicle/rocket/plane/boat animations or spawning scrollbars.
 */
export const ActiveMotionPortal: React.FC<ActiveMotionPortalProps> = ({
  active,
  className = "",
  children,
}) => {
  const anchorRef = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState<{ left: number; top: number; width: number; height: number } | null>(null);

  const measure = () => {
    const el = anchorRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    setRect({ left: r.left, top: r.top, width: r.width, height: r.height });
  };

  useLayoutEffect(() => {
    if (!active) {
      setRect(null);
      return;
    }
    measure();
    const rafId = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(rafId);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
    };
  }, [active]);

  const canPortal = active && rect !== null && typeof document !== "undefined";

  return (
    <div ref={anchorRef} className={className}>
      {canPortal
        ? createPortal(
            <div
              style={{
                position: "fixed",
                left: `${rect.left}px`,
                top: `${rect.top}px`,
                width: `${rect.width}px`,
                height: `${rect.height}px`,
                pointerEvents: "none",
                zIndex: 45,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "visible",
              }}
            >
              {children}
            </div>,
            document.body
          )
        : children}
    </div>
  );
};
