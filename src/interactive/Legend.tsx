import React from "react";
import type { CategoryScale, ColorScale } from "./choropleth";
import { hatchCss } from "./NoDataPattern";

export interface LegendProps {
  /** Scale from `useChoropleth()` / `createChoropleth()`, or a categorical one from `createCategoryScale()`. */
  scale: ColorScale | CategoryScale;
  title?: React.ReactNode;
  /**
   * `"swatches"` = discrete color boxes, `"gradient"` = continuous bar.
   * `"auto"` (default) picks by whether the scale is discrete.
   */
  variant?: "auto" | "swatches" | "gradient";
  /** Adds a swatch for regions without data, with this label (hatched when the map hatches them). */
  noData?: React.ReactNode;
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

const swatchStyle = (background: string): React.CSSProperties => ({
  width: 14,
  height: 14,
  borderRadius: 2,
  background,
  flex: "0 0 auto",
});

/** Swatch background for a fill: SVG pattern references become a CSS hatch. */
const swatchFill = (fill: string): string => (fill.startsWith("url(") ? hatchCss() : fill);

/** A choropleth legend: discrete swatches, a continuous gradient bar, or categories. */
export function Legend({ scale, title, variant = "auto", noData, className, style }: LegendProps) {
  const items: { color: string; label: React.ReactNode }[] =
    scale.kind === "category"
      ? scale.entries.map((e) => ({ color: e.color, label: e.category }))
      : scale.bins.map((b) => ({ color: b.color, label: b.label }));
  if (noData != null) items.push({ color: swatchFill(scale.unknownColor), label: noData });
  const mode =
    scale.kind === "category"
      ? "swatches"
      : variant === "auto"
        ? scale.discrete
          ? "swatches"
          : "gradient"
        : variant;
  return (
    <div className={className} style={{ ...(className ? {} : wrapStyle), ...style }}>
      {title != null && <div style={{ fontWeight: 600 }}>{title}</div>}
      {mode === "gradient" && scale.kind !== "category" ? (
        <>
          <GradientBar scale={scale} />
          {noData != null && (
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span aria-hidden style={swatchStyle(swatchFill(scale.unknownColor))} />
              <span>{noData}</span>
            </div>
          )}
        </>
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
          {items.map((b, i) => (
            <li key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span aria-hidden style={swatchStyle(b.color)} />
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
        {scale.midpoint != null && <span>{scale.midpoint}</span>}
        <span>{max}</span>
      </div>
    </div>
  );
}
