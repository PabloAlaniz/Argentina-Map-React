import React from "react";
import { useZoomPan, type UseZoomPanOptions } from "./zoom";

export interface MapContainerProps
  extends Omit<React.SVGProps<SVGSVGElement>, "viewBox" | "ref">,
    UseZoomPanOptions {
  /** viewBox of the map. Defaults to the national `0 0 1000 1000`. */
  viewBox?: string;
  children: React.ReactNode;
}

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
  children,
  style,
  ...rest
}: MapContainerProps) {
  const zp = useZoomPan({ minScale, maxScale, wheelSpeed, disabled });
  return (
    <svg ref={zp.ref} viewBox={viewBox} {...rest} {...zp.bind} style={{ ...zp.bind.style, ...style }}>
      <g transform={zp.matrix}>{children}</g>
    </svg>
  );
}
