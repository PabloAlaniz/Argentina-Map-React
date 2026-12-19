import React from "react";
import { RECUADROS, type RecuadroKey } from "../recuadros";

export interface RecuadroProps
  extends Omit<React.SVGProps<SVGGElement>, "x" | "y" | "width" | "height"> {
  /**
   * Window of the national map to magnify: a built-in key (`"amba"`,
   * `"caba"`) or a custom `[x, y, width, height]` in national-map units.
   */
  region: RecuadroKey | readonly [number, number, number, number];
  /** Left edge of the inset, in national-map units. Defaults per region. */
  x?: number;
  /** Top edge of the inset. Defaults per region. */
  y?: number;
  /** Inset width; the height follows the region's aspect ratio. */
  width?: number;
  /** Caption above the frame. Defaults to the region's name; `false` hides it. */
  label?: string | false;
  /** Outline the magnified area on the map and link it to the inset. */
  connector?: boolean;
  /** Fill behind the magnified regions. */
  background?: string;
  /** Color of the frame, connector and caption. */
  frameColor?: string;
  /** The regions to magnify — the same components you render on the map. */
  children?: React.ReactNode;
}

const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));

// Borders are drawn in screen pixels inside the inset; otherwise the default
// 0.5-unit stroke would be magnified along with the geometry.
const INSET_CSS = ".amr-recuadro path{vector-effect:non-scaling-stroke}";

/**
 * Inset ("recuadro") that magnifies a small, dense window of the national map
 * — the AMBA or CABA, which are a few pixels wide at country scale. Render it
 * inside the same `<svg viewBox="0 0 1000 1000">` as the map and pass the
 * regions to magnify as children: every generated component shares one
 * projection, so they land in the right place with no extra math.
 */
export function Recuadro({
  region,
  x,
  y,
  width,
  label,
  connector = true,
  background = "#ffffff",
  frameColor = "#64748b",
  children,
  ...rest
}: RecuadroProps): React.ReactElement {
  const preset = typeof region === "string" ? RECUADROS[region] : undefined;
  const [vx, vy, vw, vh] = preset ? preset.viewBox : (region as readonly number[]);
  const [px, py, pw] = preset ? preset.placement : [0, 0, 250];
  const left = x ?? px;
  const top = y ?? py;
  const w = width ?? pw;
  const h = (w * vh) / vw;
  const caption = label === false ? undefined : (label ?? preset?.label);

  // Shortest link between the source window and the inset frame.
  const toX = clamp(vx + vw / 2, left, left + w);
  const toY = clamp(vy + vh / 2, top, top + h);
  const fromX = clamp(toX, vx, vx + vw);
  const fromY = clamp(toY, vy, vy + vh);

  return (
    <g data-id={`recuadro-${typeof region === "string" ? region : "custom"}`} {...rest}>
      {connector && (
        <g fill="none" stroke={frameColor} strokeWidth={1} pointerEvents="none">
          <rect x={vx} y={vy} width={vw} height={vh} />
          <line x1={fromX} y1={fromY} x2={toX} y2={toY} />
        </g>
      )}
      <rect x={left} y={top} width={w} height={h} fill={background} />
      <svg
        className="amr-recuadro"
        x={left}
        y={top}
        width={w}
        height={h}
        viewBox={`${vx} ${vy} ${vw} ${vh}`}
      >
        <style>{INSET_CSS}</style>
        {children}
      </svg>
      <rect
        x={left}
        y={top}
        width={w}
        height={h}
        fill="none"
        stroke={frameColor}
        strokeWidth={1}
        pointerEvents="none"
      />
      {caption && (
        <text x={left} y={top - 8} fontSize={15} fill={frameColor} fontFamily="system-ui, sans-serif">
          {caption}
        </text>
      )}
    </g>
  );
}
