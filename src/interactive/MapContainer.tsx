import React from "react";
import { useZoomPan, type UseZoomPanOptions } from "./zoom";

export interface MapContainerProps
  extends Omit<React.SVGProps<SVGSVGElement>, "viewBox" | "ref">,
    UseZoomPanOptions {
  /** viewBox of the map. Defaults to the national `0 0 1000 1000`. */
  viewBox?: string;
  /**
   * Keep borders at a constant screen width while zooming
   * (\`vector-effect: non-scaling-stroke\`). Off by default: borders then
   * scale with the map, as they always have.
   */
  nonScalingStroke?: boolean;
  children: React.ReactNode;
}

const NSS_CLASS = "amr-nss";
const NSS_CSS = `.${NSS_CLASS} path{vector-effect:non-scaling-stroke}`;

/**
 * A pan- and wheel-zoomable SVG wrapper. Drop province/department `<path>`
 * components (or any SVG content in the same viewBox) inside it:
 *
 * ```tsx
 * <MapContainer>
 *   {provinceEntries.map(([name, P]) => <P key={name} />)}
 * </MapContainer>
 * ```
 *
 * Drag to pan, wheel to zoom toward the cursor, double-click to reset. For
 * custom controls (buttons, your own `<svg>`), use {@link useZoomPan} directly.
 */
export function MapContainer({
  viewBox = "0 0 1000 1000",
  minScale,
  maxScale,
  wheelSpeed,
  disabled,
  nonScalingStroke = false,
  children,
  style,
  className,
  ...rest
}: MapContainerProps) {
  const zp = useZoomPan({ minScale, maxScale, wheelSpeed, disabled });
  return (
    <svg
      ref={zp.ref}
      viewBox={viewBox}
      className={nonScalingStroke ? [NSS_CLASS, className].filter(Boolean).join(" ") : className}
      {...rest}
      {...zp.bind}
      style={{ ...zp.bind.style, ...style }}
    >
      {nonScalingStroke && <style>{NSS_CSS}</style>}
      <g transform={zp.matrix}>{children}</g>
    </svg>
  );
}
