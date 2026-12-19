import React, { Suspense, useCallback, useMemo, useState } from "react";
import { useFadeIn, usePrefersReducedMotion } from "./transitions";

export interface UseDrillDown<T> {
  /** Currently drilled target, or `null` at the overview. */
  current: T | null;
  isDrilled: boolean;
  drill: (target: T) => void;
  back: () => void;
}

/** Headless navigation state for an overview ⇆ detail drill-down. */
export function useDrillDown<T = string>(initial: T | null = null): UseDrillDown<T> {
  const [current, setCurrent] = useState<T | null>(initial);
  const drill = useCallback((target: T) => setCurrent(target), []);
  const back = useCallback(() => setCurrent(null), []);
  return { current, isDrilled: current !== null, drill, back };
}

/** A lazy loader returning a default-exported component for a province's detail view. */
export type ProvinceLoader = () => Promise<{ default: React.ComponentType }>;

export interface DrillDownMapProps {
  /**
   * Render the overview map. Call `drill(slug)` (e.g. from a province's
   * `onClick`) to lazily load and show that province's detail.
   */
  children: (drill: (slug: string) => void) => React.ReactNode;
  /**
   * `slug → loader`. The loader is a dynamic import so each province's
   * departments are code-split and fetched only on demand — keep this object
   * stable (module scope or `useMemo`).
   */
  loaders: Record<string, ProvinceLoader>;
  /** Shown while a province's chunk loads. */
  fallback?: React.ReactNode;
  /** Content of the back control. */
  backLabel?: React.ReactNode;
  /**
   * Fade the view in when drilling in or out, in ms. `0` (default) disables
   * the animation; `prefers-reduced-motion` disables it regardless.
   */
  transitionMs?: number;
  className?: string;
  style?: React.CSSProperties;
}

function FadeView({ ms, children }: { ms: number; children: React.ReactNode }) {
  const style = useFadeIn(ms);
  return style ? <div style={style}>{children}</div> : <>{children}</>;
}

const backButtonStyle: React.CSSProperties = {
  marginBottom: 8,
  padding: "4px 10px",
  font: "13px/1 system-ui, sans-serif",
  cursor: "pointer",
};

/**
 * Overview → detail drill-down with lazy-loaded department maps. The library
 * stays tree-shakeable: you supply the dynamic imports, so your bundler decides
 * what to code-split.
 *
 * ```tsx
 * const loaders = {
 *   "buenos-aires": () =>
 *     import("argentina-map-react/departamentos/buenos-aires").then((m) => ({
 *       default: () => <m.MapaBuenosAires />,
 *     })),
 * };
 *
 * <DrillDownMap loaders={loaders}>
 *   {(drill) =>
 *     provinceEntries.map(([name, P]) => (
 *       <P key={name} onClick={() => drill(getProvinceData(name)!.slug)} />
 *     ))
 *   }
 * </DrillDownMap>;
 * ```
 */
export function DrillDownMap({
  children,
  loaders,
  fallback = null,
  backLabel = "← Volver",
  transitionMs = 0,
  className,
  style,
}: DrillDownMapProps) {
  const { current, isDrilled, drill, back } = useDrillDown<string>();
  const reducedMotion = usePrefersReducedMotion();
  const ms = reducedMotion ? 0 : transitionMs;

  const Detail = useMemo(
    () => (current && loaders[current] ? React.lazy(loaders[current]) : null),
    [current, loaders],
  );

  return (
    <div className={className} style={style}>
      {/* Re-keying per view replays the fade on each drill in/out. */}
      <FadeView key={current ?? "overview"} ms={ms}>
        {isDrilled && Detail ? (
          <>
            <button type="button" onClick={back} style={backButtonStyle}>
              {backLabel}
            </button>
            <Suspense fallback={fallback}>
              <Detail />
            </Suspense>
          </>
        ) : (
          children(drill)
        )}
      </FadeView>
    </div>
  );
}
