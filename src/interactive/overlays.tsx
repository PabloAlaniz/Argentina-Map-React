import React from "react";
import { JURISDICCIONES, type ProvinceKey } from "../jurisdicciones";
import { keyData, PROVINCE_KEYS } from "../geo/keys";
import type { RegionLayout } from "../region-set";
import { useRegionLayout } from "./sets";

const HALO: React.CSSProperties = { paintOrder: "stroke", strokeLinejoin: "round" };

export interface LabelsProps extends Omit<React.SVGProps<SVGGElement>, "children"> {
  /** Layout to label. Defaults to the enclosing map's, else Mercator. */
  set?: RegionLayout;
  /**
   * What each label says: the abbreviation (`"CBA"`, default — fits even
   * small provinces), the name, the ISO code, or your own text.
   */
  text?: "abbr" | "name" | "iso" | ((key: ProvinceKey) => React.ReactNode);
  /** Font size in map units. Defaults to one suited to the set. */
  fontSize?: number;
  /** Text color. */
  color?: string;
  /** Outline around the text so it reads over any fill; `false` to drop it. */
  halo?: string | false;
  /** Draw callouts (label outside + leader line) for regions too small to hold one. */
  callouts?: boolean;
  /** Jurisdictions to leave unlabelled. */
  exclude?: readonly ProvinceKey[];
}

/**
 * One label per jurisdiction at its precomputed label point (always inside
 * the region), with callouts for the ones too small at national scale (CABA).
 * Render it inside the map's `<svg>`, after the regions. Labels are
 * `aria-hidden`: the regions already carry the names.
 */
export function Labels({
  set: setProp,
  text = "abbr",
  fontSize,
  color = "#1e293b",
  halo = "#ffffff",
  callouts = true,
  exclude = [],
  ...rest
}: LabelsProps) {
  const set = useRegionLayout(setProp);
  const size = fontSize ?? set.labelSize;
  const textOf = (k: ProvinceKey): React.ReactNode =>
    typeof text === "function"
      ? text(k)
      : text === "name"
        ? JURISDICCIONES[k].name
        : text === "iso"
          ? JURISDICCIONES[k].iso
          : JURISDICCIONES[k].abbr;
  const haloProps = halo
    ? { stroke: halo, strokeWidth: size / 4, style: HALO }
    : {};

  return (
    <g aria-hidden fontSize={size} fill={color} fontWeight={600} {...rest}>
      {PROVINCE_KEYS.filter((k) => !exclude.includes(k)).map((k) => {
        const at = set.labelPoints[k];
        const out = callouts ? set.callouts[k] : undefined;
        if (out) {
          return (
            <g key={k} data-id={k}>
              <line x1={at[0]} y1={at[1]} x2={out[0]} y2={out[1]} stroke={color} strokeWidth={size / 12} />
              <circle cx={at[0]} cy={at[1]} r={size / 8} fill={color} />
              <text x={out[0]} y={out[1]} dx={size / 4} dominantBaseline="middle" {...haloProps}>
                {textOf(k)}
              </text>
            </g>
          );
        }
        return (
          <text
            key={k}
            data-id={k}
            x={at[0]}
            y={at[1]}
            textAnchor="middle"
            dominantBaseline="middle"
            {...haloProps}
          >
            {textOf(k)}
          </text>
        );
      })}
    </g>
  );
}

export interface BubblesProps extends Omit<React.SVGProps<SVGGElement>, "children" | "format"> {
  /** One value per jurisdiction, keyed any way `resolveProvince` understands. */
  data: Readonly<Record<string, number | null | undefined>>;
  /** Layout to place them on. Defaults to the enclosing map's, else Mercator. */
  set?: RegionLayout;
  /** Radius of the largest bubble, in map units. */
  maxRadius?: number;
  /** Value that gets `maxRadius`. Defaults to the largest value. */
  maxValue?: number;
  /** Bubble fill. */
  color?: string;
  /** Formats the value in each bubble's tooltip title. */
  format?: (n: number) => string;
}

/**
 * Proportional symbols: one circle per jurisdiction whose AREA is
 * proportional to its value (a count — people, cases, votes — reads better as
 * a bubble than as a fill). Larger bubbles are drawn first so small ones stay
 * on top.
 */
export function Bubbles({
  data,
  set: setProp,
  maxRadius,
  maxValue,
  color = "rgba(220, 38, 38, 0.55)",
  format = String,
  ...rest
}: BubblesProps) {
  const set = useRegionLayout(setProp);
  const keyed = keyData(data);
  const entries = (Object.entries(keyed) as [ProvinceKey, number | null | undefined][]).filter(
    (e): e is [ProvinceKey, number] => typeof e[1] === "number" && e[1] > 0,
  );
  const top = maxValue ?? Math.max(0, ...entries.map(([, v]) => v));
  const rMax = maxRadius ?? set.labelSize * 3;
  return (
    <g {...rest}>
      {entries
        .sort((a, b) => b[1] - a[1])
        .map(([k, v]) => {
          const [cx, cy] = set.labelPoints[k];
          return (
            <circle
              key={k}
              data-id={k}
              cx={cx}
              cy={cy}
              r={top > 0 ? Math.sqrt(v / top) * rMax : 0}
              fill={color}
              stroke="#ffffff"
              strokeWidth={rMax / 30}
            >
              <title>{`${JURISDICCIONES[k].name}: ${format(v)}`}</title>
            </circle>
          );
        })}
    </g>
  );
}

export interface MarkerProps extends Omit<React.SVGProps<SVGGElement>, "children"> {
  /** `[longitude, latitude]` in degrees. */
  at: readonly [number, number];
  /** Layout to place it on. Must be a projection (not the grid). */
  set?: RegionLayout;
  /** Accessible name, rendered as a tooltip title. */
  label?: string;
  /** Radius of the default dot. */
  r?: number;
  /** Fill of the default dot. */
  color?: string;
  /** Custom marker, drawn around `(0, 0)` = the point. Replaces the dot. */
  children?: React.ReactNode;
}

/**
 * A point at a longitude / latitude, projected with the map's own
 * projection — so the same `<Marker>` lands right on the Mercator and the
 * equal-area maps. Renders nothing (and warns) on the tile grid,
 * which has no geography.
 */
export function Marker({
  at,
  set: setProp,
  label,
  r,
  color = "#dc2626",
  children,
  ...rest
}: MarkerProps) {
  const set = useRegionLayout(setProp);
  if (!set.project) {
    console.warn(`<Marker>: the "${set.id}" layout is not a projection; nothing drawn.`);
    return null;
  }
  const [x, y] = set.project(at);
  const size = r ?? set.labelSize / 2.5;
  return (
    <g transform={`translate(${x} ${y})`} {...rest}>
      {label && <title>{label}</title>}
      {children ?? <circle r={size} fill={color} stroke="#ffffff" strokeWidth={size / 3} />}
    </g>
  );
}
