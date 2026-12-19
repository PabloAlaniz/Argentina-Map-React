import type React from "react";
import { useEffect, useState } from "react";

/**
 * Style that animates `fill` changes on a region — spread it (or merge it)
 * into a province/department's `style` so choropleth updates cross-fade
 * instead of snapping:
 *
 * ```tsx
 * <Province style={fillTransition()} fill={scale(value)} />
 * ```
 */
export function fillTransition(ms = 200): React.CSSProperties {
  return { transition: `fill ${ms}ms ease` };
}

/** {@link fillTransition} with the default 200ms. */
export const FILL_TRANSITION: React.CSSProperties = fillTransition();

/**
 * True when the OS asks for reduced motion. SSR-safe (initially `false`) and
 * reactive to live preference changes. The library's own animations honor it
 * automatically; use it to gate yours.
 */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  return reduced;
}

/** Props for {@link Fade}. */
export interface FadeProps {
  /** Fade-in duration in ms; `0` renders children directly. */
  ms: number;
  children: React.ReactNode;
}

/**
 * Opacity fade-in on mount (used by `<DrillDownMap transitionMs>`); re-key it
 * to replay. Not exported from the package — internal building block.
 */
export function useFadeIn(ms: number): React.CSSProperties | undefined {
  const [visible, setVisible] = useState(ms <= 0);
  useEffect(() => {
    if (ms <= 0) return;
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, [ms]);
  if (ms <= 0) return undefined;
  return { opacity: visible ? 1 : 0, transition: `opacity ${ms}ms ease` };
}
