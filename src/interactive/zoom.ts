import { useCallback, useEffect, useRef, useState } from "react";

/** Pan/zoom state applied as `translate(x y) scale(k)` to a `<g>`. */
export interface Transform {
  x: number;
  y: number;
  k: number;
}

export const IDENTITY_TRANSFORM: Transform = { x: 0, y: 0, k: 1 };

const round = (n: number): number => Math.round(n * 1e4) / 1e4;

/** SVG `transform` string for a `<g>` wrapping the map content. */
export function transformToMatrix(t: Transform): string {
  return `translate(${round(t.x)} ${round(t.y)}) scale(${round(t.k)})`;
}

export function clampScale(k: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, k));
}

/**
 * Zoom by `factor` around a pivot, keeping the pivot fixed on screen. Pivot and
 * transform live in the same coordinate space (the SVG user/viewBox space).
 */
export function zoomAround(
  t: Transform,
  pivotX: number,
  pivotY: number,
  factor: number,
  min: number,
  max: number,
): Transform {
  const k = clampScale(t.k * factor, min, max);
  const ratio = k / t.k;
  return { k, x: pivotX - ratio * (pivotX - t.x), y: pivotY - ratio * (pivotY - t.y) };
}

export function panBy(t: Transform, dx: number, dy: number): Transform {
  return { x: t.x + dx, y: t.y + dy, k: t.k };
}

export interface UseZoomPanOptions {
  /** Minimum scale (1 = fit). */
  minScale?: number;
  /** Maximum scale. */
  maxScale?: number;
  /** Wheel sensitivity (larger = faster zoom). */
  wheelSpeed?: number;
  /** Disable all interaction. */
  disabled?: boolean;
}

export interface UseZoomPan {
  transform: Transform;
  /** `transform` string for the content `<g>`. */
  matrix: string;
  reset: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  setTransform: React.Dispatch<React.SetStateAction<Transform>>;
  /** Attach to the `<svg>` you pan/zoom. */
  ref: React.RefObject<SVGSVGElement>;
  /** Spread onto the same `<svg>` to wire drag + double-click-to-reset. */
  bind: {
    onPointerDown: (e: React.PointerEvent<SVGSVGElement>) => void;
    onPointerMove: (e: React.PointerEvent<SVGSVGElement>) => void;
    onPointerUp: (e: React.PointerEvent<SVGSVGElement>) => void;
    onPointerLeave: () => void;
    onDoubleClick: () => void;
    style: React.CSSProperties;
  };
}

/** Convert client (screen) coords to the SVG's user space, or null without a CTM. */
function clientToUser(svg: SVGSVGElement, clientX: number, clientY: number): Transform | null {
  const ctm = svg.getScreenCTM();
  if (!ctm || typeof DOMPoint === "undefined") return null;
  const p = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
  return { x: p.x, y: p.y, k: 1 };
}

/**
 * Headless wheel-zoom + drag-pan for an SVG map. Zero dependencies; works on any
 * `<svg>` whose content sits in a single `<g transform>`. Pair with
 * {@link MapContainer} or wire `ref` + `bind` onto your own `<svg>`.
 */
export function useZoomPan(options: UseZoomPanOptions = {}): UseZoomPan {
  const { minScale = 1, maxScale = 8, wheelSpeed = 0.0015, disabled = false } = options;
  const ref = useRef<SVGSVGElement>(null);
  const [transform, setTransform] = useState<Transform>(IDENTITY_TRANSFORM);
  const [dragging, setDragging] = useState(false);
  const last = useRef<{ x: number; y: number } | null>(null);

  const reset = useCallback(() => setTransform(IDENTITY_TRANSFORM), []);

  const zoomAtCenter = useCallback(
    (factor: number) => {
      const svg = ref.current;
      let px = 0;
      let py = 0;
      if (svg) {
        const rect = svg.getBoundingClientRect();
        const c = clientToUser(svg, rect.left + rect.width / 2, rect.top + rect.height / 2);
        if (c) {
          px = c.x;
          py = c.y;
        }
      }
      setTransform((t) => zoomAround(t, px, py, factor, minScale, maxScale));
    },
    [minScale, maxScale],
  );

  const zoomIn = useCallback(() => zoomAtCenter(1.3), [zoomAtCenter]);
  const zoomOut = useCallback(() => zoomAtCenter(1 / 1.3), [zoomAtCenter]);

  // Native wheel listener so we can preventDefault (React's onWheel is passive).
  useEffect(() => {
    const svg = ref.current;
    if (!svg || disabled) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = Math.exp(-e.deltaY * wheelSpeed);
      const pivot = clientToUser(svg, e.clientX, e.clientY);
      setTransform((t) =>
        zoomAround(t, pivot?.x ?? 0, pivot?.y ?? 0, factor, minScale, maxScale),
      );
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [minScale, maxScale, wheelSpeed, disabled]);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (disabled) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      last.current = { x: e.clientX, y: e.clientY };
      setDragging(true);
    },
    [disabled],
  );

  const onPointerMove = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    if (!last.current) return;
    const svg = e.currentTarget;
    const cur = clientToUser(svg, e.clientX, e.clientY);
    const prev = clientToUser(svg, last.current.x, last.current.y);
    last.current = { x: e.clientX, y: e.clientY };
    if (cur && prev) setTransform((t) => panBy(t, cur.x - prev.x, cur.y - prev.y));
  }, []);

  const endDrag = useCallback((e?: React.PointerEvent<SVGSVGElement>) => {
    if (e && e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    last.current = null;
    setDragging(false);
  }, []);

  return {
    transform,
    matrix: transformToMatrix(transform),
    reset,
    zoomIn,
    zoomOut,
    setTransform,
    ref,
    bind: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerLeave: () => endDrag(),
      onDoubleClick: reset,
      style: { cursor: dragging ? "grabbing" : "grab", touchAction: "none" },
    },
  };
}
