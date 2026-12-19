import { useMemo } from "react";
import { samplePalette } from "./color";

/** Default sequential blue palette (low → high). */
export const DEFAULT_PALETTE = ["#dbeafe", "#60a5fa", "#1e3a8a"];
const DEFAULT_UNKNOWN = "#e2e8f0";

/** One bucket of a discrete legend. */
export interface LegendBin {
  /** Swatch color. */
  color: string;
  /** Inclusive lower edge of the bucket. */
  from: number;
  /** Upper edge of the bucket (inclusive for the last bin). */
  to: number;
  /** Pre-formatted `"from – to"` label. */
  label: string;
}

/** A `value → color` mapper, with everything `<Legend>` needs attached. */
export interface ColorScale {
  (value: number | null | undefined): string;
  /** `[min, max]` the scale spans. */
  readonly domain: readonly [number, number];
  /** Color used for `null` / `undefined` / `NaN` values. */
  readonly unknownColor: string;
  /** Buckets for a discrete legend (always populated). */
  readonly bins: readonly LegendBin[];
  /** `linear-gradient(...)` string for a continuous legend bar. */
  readonly gradientCss: string;
  /** `true` when built with `steps` (quantized), `false` when continuous. */
  readonly discrete: boolean;
}

export interface ChoroplethOptions {
  /** Values used to auto-compute the domain when `domain` is omitted. */
  data?: Record<string, number> | Iterable<number>;
  /** Force the `[min, max]` domain instead of deriving it from `data`. */
  domain?: [number, number];
  /** Palette stops, low → high. Defaults to a sequential blue. */
  colors?: string[];
  /** Quantize into N discrete buckets. Omit for a continuous scale. */
  steps?: number;
  /** Color for missing values. Defaults to a neutral gray. */
  unknownColor?: string;
  /** Number formatter for legend labels. */
  format?: (n: number) => string;
}

function valuesOf(data: ChoroplethOptions["data"]): number[] {
  if (!data) return [];
  const iter =
    Symbol.iterator in Object(data)
      ? (data as Iterable<number>)
      : Object.values(data as Record<string, number>);
  return [...iter].filter((n) => typeof n === "number" && !Number.isNaN(n));
}

const defaultFormat = (n: number): string =>
  Number.isInteger(n) ? String(n) : Number(n.toFixed(2)).toString();

/** Build a `value → color` scale. Pure — safe to call outside React. */
export function createChoropleth(options: ChoroplethOptions = {}): ColorScale {
  const colors = options.colors?.length ? options.colors : DEFAULT_PALETTE;
  const unknownColor = options.unknownColor ?? DEFAULT_UNKNOWN;
  const fmt = options.format ?? defaultFormat;

  let min: number;
  let max: number;
  if (options.domain) {
    [min, max] = options.domain;
  } else {
    const vs = valuesOf(options.data);
    min = vs.length ? Math.min(...vs) : 0;
    max = vs.length ? Math.max(...vs) : 1;
  }
  if (min === max) max = min + 1; // avoid divide-by-zero on flat data
  const span = max - min;

  const discrete = typeof options.steps === "number" && options.steps > 0;
  const steps = discrete ? Math.floor(options.steps as number) : 5;

  const bins: LegendBin[] = [];
  for (let i = 0; i < steps; i++) {
    const from = min + (span * i) / steps;
    const to = min + (span * (i + 1)) / steps;
    bins.push({
      color: samplePalette(colors, (i + 0.5) / steps),
      from,
      to,
      label: `${fmt(from)} – ${fmt(to)}`,
    });
  }

  const gradientCss = `linear-gradient(to right, ${colors.join(", ")})`;

  const fn = (value: number | null | undefined): string => {
    if (value == null || Number.isNaN(value)) return unknownColor;
    const t = (value - min) / span;
    if (discrete) {
      const idx = Math.min(steps - 1, Math.max(0, Math.floor(t * steps)));
      return samplePalette(colors, (idx + 0.5) / steps);
    }
    return samplePalette(colors, t);
  };

  return Object.assign(fn, {
    domain: [min, max] as [number, number],
    unknownColor,
    bins,
    gradientCss,
    discrete,
  });
}

/** Memoized `createChoropleth` for use inside React components. */
export function useChoropleth(options: ChoroplethOptions = {}): ColorScale {
  const { data, domain, colors, steps, unknownColor, format } = options;
  return useMemo(
    () => createChoropleth({ data, domain, colors, steps, unknownColor, format }),
    [data, domain, colors, steps, unknownColor, format],
  );
}
