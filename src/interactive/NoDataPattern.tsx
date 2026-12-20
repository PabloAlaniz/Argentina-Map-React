import React from "react";

export interface NoDataPatternProps {
  /** Pattern id; fill a region with `url(#id)`. */
  id: string;
  /** Stripe color. */
  color?: string;
  /** Background color between stripes. */
  background?: string;
  /** Distance between stripes, in map units. */
  spacing?: number;
}

/**
 * Diagonal hatching for regions without data, so "no data" never reads as
 * the lightest class of the scale. Render it inside the `<svg>` and fill with
 * `url(#id)`; `<ChoroplethMap noDataPattern>` does both.
 */
export function NoDataPattern({
  id,
  color = "#94a3b8",
  background = "#f1f5f9",
  spacing = 8,
}: NoDataPatternProps) {
  return (
    <defs>
      <pattern
        id={id}
        width={spacing}
        height={spacing}
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <rect width={spacing} height={spacing} fill={background} />
        <line x1={0} y1={0} x2={0} y2={spacing} stroke={color} strokeWidth={spacing / 3} />
      </pattern>
    </defs>
  );
}

/** CSS twin of {@link NoDataPattern}, for HTML swatches (legends). */
export function hatchCss(color = "#94a3b8", background = "#f1f5f9"): string {
  return `repeating-linear-gradient(45deg, ${color} 0 2px, ${background} 2px 6px)`;
}
