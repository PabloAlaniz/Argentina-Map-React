import React from "react";
import type { ColorScale } from "./choropleth";

export interface LegendProps {
  /** Scale from `useChoropleth()` / `createChoropleth()`. */
  scale: ColorScale;
  title?: React.ReactNode;
  /**
   * `"swatches"` = discrete color boxes, `"gradient"` = continuous bar.
   * `"auto"` (default) picks by whether the scale is discrete.
   */
  variant?: "auto" | "swatches" | "gradient";
  /** When set, the built-in layout styles are dropped so you can style it yourself. */
  className?: string;
  style?: React.CSSProperties;
}

const wrapStyle: React.CSSProperties = {
  display: "inline-flex",
  flexDirection: "column",
  gap: 4,
  font: "12px/1.4 system-ui, sans-serif",
  color: "#334155",
};

/** A choropleth legend: discrete swatches or a continuous gradient bar. */
export function Legend({ scale, title, variant = "auto", className, style }: LegendProps) {
  const mode = variant === "auto" ? (scale.discrete ? "swatches" : "gradient") : variant;
  return (
    <div className={className} style={{ ...(className ? {} : wrapStyle), ...style }}>
      {title != null && <div style={{ fontWeight: 600 }}>{title}</div>}
      {mode === "gradient" ? (
        <GradientBar scale={scale} />
      ) : (
        <ul
          style={{
            listStyle: "none",
            margin: 0,
            padding: 0,
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          {scale.bins.map((b, i) => (
            <li key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span
                aria-hidden
                style={{ width: 14, height: 14, borderRadius: 2, background: b.color, flex: "0 0 auto" }}
              />
              <span>{b.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function GradientBar({ scale }: { scale: ColorScale }) {
  const [min, max] = scale.domain;
  return (
    <div>
      <div aria-hidden style={{ height: 10, borderRadius: 2, background: scale.gradientCss }} />
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}
