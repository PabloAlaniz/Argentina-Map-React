import { useMemo } from "react";
import { samplePalette } from "./color";
import { PALETTES } from "./palettes";

/** Default sequential blue palette (low → high). */
export const DEFAULT_PALETTE = PALETTES.blues;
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
  /** Discriminates numeric scales from {@link CategoryScale}. */
  readonly kind: "numeric";
  /** `[min, max]` the scale spans. */
  readonly domain: readonly [number, number];
  /** Color used for `null` / `undefined` / `NaN` values. */
  readonly unknownColor: string;
  /** Buckets for a discrete legend (always populated). */
  readonly bins: readonly LegendBin[];
  /** Inner class breaks, ascending (empty for a continuous scale). */
  readonly breaks: readonly number[];
  /** Neutral value of a diverging scale, when set. */
  readonly midpoint?: number;
  /** `linear-gradient(...)` string for a continuous legend bar. */
  readonly gradientCss: string;
  /** `true` when classed (`steps` or `thresholds`), `false` when continuous. */
  readonly discrete: boolean;
}

export interface ChoroplethOptions {
  /** Values used to auto-compute the domain (and quantile breaks). */
  data?: Record<string, number | null | undefined> | Iterable<number>;
  /** Force the `[min, max]` domain instead of deriving it from `data`. */
  domain?: [number, number];
  /** Palette stops, low → high. Defaults to a sequential blue. See `PALETTES`. */
  colors?: readonly string[];
  /** Classify into N buckets. Omit for a continuous scale. */
  steps?: number;
  /**
   * How `steps` buckets are cut: `"equal"` intervals (default) or
   * `"quantile"` (each bucket holds about the same number of regions — the
   * usual choice for skewed data such as population).
   */
  method?: "equal" | "quantile";
  /**
   * Explicit class breaks, ascending: `[10, 20]` gives three classes
   * (`< 10`, `10 – 20`, `≥ 20`). Takes precedence over `steps` / `method`.
   */
  thresholds?: readonly number[];
  /**
   * Neutral value of a diverging scale (0, an average, 100 %): it gets the
   * palette's middle color, each side its own half. Use a diverging palette
   * (`PALETTES.purpleOrange`, `PALETTES.redBlue`). Works continuous or with
   * equal `steps`.
   */
  midpoint?: number;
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
      : (Object.values(data as Record<string, unknown>) as unknown[]);
  return [...iter].filter((n): n is number => typeof n === "number" && !Number.isNaN(n));
}

const defaultFormat = (n: number): string =>
  Number.isInteger(n) ? String(n) : Number(n.toFixed(2)).toString();

/** Linear-interpolated quantile of a sorted array (`p` in 0..1). */
export function quantile(sorted: readonly number[], p: number): number {
  if (sorted.length === 0) return NaN;
  const i = (sorted.length - 1) * p;
  const lo = Math.floor(i);
  const hi = Math.ceil(i);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo);
}

/** Number of breaks `<= v`: the class index of `v`. */
function classOf(breaks: readonly number[], v: number): number {
  let i = 0;
  while (i < breaks.length && breaks[i] <= v) i++;
  return i;
}

/** Build a `value → color` scale. Pure — safe to call outside React. */
export function createChoropleth(options: ChoroplethOptions = {}): ColorScale {
  const colors = options.colors?.length ? options.colors : DEFAULT_PALETTE;
  const unknownColor = options.unknownColor ?? DEFAULT_UNKNOWN;
  const fmt = options.format ?? defaultFormat;
  const values = valuesOf(options.data);
  const thresholds = options.thresholds?.length
    ? [...options.thresholds].sort((a, b) => a - b)
    : null;

  let min: number;
  let max: number;
  if (options.domain) {
    [min, max] = options.domain;
  } else if (values.length) {
    min = Math.min(...values);
    max = Math.max(...values);
  } else if (thresholds) {
    min = thresholds[0];
    max = thresholds[thresholds.length - 1];
  } else {
    min = 0;
    max = 1;
  }
  if (min === max) max = min + 1; // avoid divide-by-zero on flat data

  // value ↔ position on the palette (0..1). Linear, or piecewise around the
  // midpoint so each side of a diverging scale gets half the palette.
  const mid = options.midpoint;
  const diverging = mid != null && mid > min && mid < max;
  const toT = (v: number): number =>
    diverging
      ? v < mid
        ? (0.5 * (v - min)) / (mid - min)
        : 0.5 + (0.5 * (v - mid)) / (max - mid)
      : (v - min) / (max - min);
  const fromT = (t: number): number =>
    diverging
      ? t < 0.5
        ? min + (t / 0.5) * (mid - min)
        : mid + ((t - 0.5) / 0.5) * (max - mid)
      : min + t * (max - min);

  const steps =
    typeof options.steps === "number" && options.steps > 0 ? Math.floor(options.steps) : 0;
  let breaks: number[] = [];
  if (thresholds) {
    breaks = thresholds;
  } else if (steps > 0 && options.method === "quantile" && values.length) {
    const sorted = [...values].sort((a, b) => a - b);
    const qs = Array.from({ length: steps - 1 }, (_, i) => quantile(sorted, (i + 1) / steps));
    breaks = [...new Set(qs)]; // ties collapse into fewer classes
  } else if (steps > 0) {
    breaks = Array.from({ length: steps - 1 }, (_, i) => fromT((i + 1) / steps));
  }
  const discrete = thresholds != null || steps > 0;
  const classes = breaks.length + 1;
  const classColor = (i: number): string => samplePalette(colors, (i + 0.5) / classes);

  // Legend bins: the classes when discrete, 5 even slices when continuous.
  const bins: LegendBin[] = [];
  if (discrete) {
    const edges = [Math.min(min, breaks[0] ?? min), ...breaks, Math.max(max, breaks[breaks.length - 1] ?? max)];
    for (let i = 0; i < classes; i++) {
      bins.push({
        color: classColor(i),
        from: edges[i],
        to: edges[i + 1],
        label: `${fmt(edges[i])} – ${fmt(edges[i + 1])}`,
      });
    }
  } else {
    for (let i = 0; i < 5; i++) {
      const from = fromT(i / 5);
      const to = fromT((i + 1) / 5);
      bins.push({
        color: samplePalette(colors, (i + 0.5) / 5),
        from,
        to,
        label: `${fmt(from)} – ${fmt(to)}`,
      });
    }
  }

  const gradientCss = `linear-gradient(to right, ${colors.join(", ")})`;

  const fn = (value: number | null | undefined): string => {
    if (value == null || Number.isNaN(value)) return unknownColor;
    if (discrete) return classColor(classOf(breaks, value));
    return samplePalette(colors, Math.min(1, Math.max(0, toT(value))));
  };

  return Object.assign(fn, {
    kind: "numeric" as const,
    domain: [min, max] as [number, number],
    unknownColor,
    bins,
    breaks,
    midpoint: diverging ? mid : undefined,
    gradientCss,
    discrete,
  });
}

/** Memoized `createChoropleth` for use inside React components. */
export function useChoropleth(options: ChoroplethOptions = {}): ColorScale {
  const { data, domain, colors, steps, method, thresholds, midpoint, unknownColor, format } =
    options;
  return useMemo(
    () =>
      createChoropleth({
        data,
        domain,
        colors,
        steps,
        method,
        thresholds,
        midpoint,
        unknownColor,
        format,
      }),
    [data, domain, colors, steps, method, thresholds, midpoint, unknownColor, format],
  );
}

/** A `category → color` mapper for qualitative data (party, region, type…). */
export interface CategoryScale {
  (value: string | null | undefined): string;
  /** Discriminates categorical scales from {@link ColorScale}. */
  readonly kind: "category";
  /** Categories in legend order. */
  readonly categories: readonly string[];
  /** One entry per category, for the legend. */
  readonly entries: readonly { category: string; color: string }[];
  /** Color for missing or unlisted values. */
  readonly unknownColor: string;
}

export interface CategoryOptions {
  /** Values to derive the categories from (sorted, de-duplicated) when `categories` is omitted. */
  data?: Record<string, string | null | undefined> | Iterable<string>;
  /** Categories in legend order. */
  categories?: readonly string[];
  /** One color per category (cycled if short). Defaults to `PALETTES.okabeIto`. */
  colors?: readonly string[];
  /** Color for missing or unlisted values. */
  unknownColor?: string;
}

/** Build a `category → color` scale. Pure. */
export function createCategoryScale(options: CategoryOptions = {}): CategoryScale {
  const colors = options.colors?.length ? options.colors : PALETTES.okabeIto;
  const unknownColor = options.unknownColor ?? DEFAULT_UNKNOWN;
  let categories = options.categories;
  if (!categories) {
    const data = options.data;
    const iter: unknown[] = !data
      ? []
      : Symbol.iterator in Object(data)
        ? [...(data as Iterable<string>)]
        : Object.values(data);
    categories = [...new Set(iter.filter((v): v is string => typeof v === "string"))].sort(
      (a, b) => a.localeCompare(b),
    );
  }
  const entries = categories.map((category, i) => ({
    category,
    color: colors[i % colors.length],
  }));
  const byCategory = new Map(entries.map((e) => [e.category, e.color]));
  const fn = (value: string | null | undefined): string =>
    (value != null && byCategory.get(value)) || unknownColor;
  return Object.assign(fn, {
    kind: "category" as const,
    categories,
    entries,
    unknownColor,
  });
}

/** Memoized {@link createCategoryScale}. */
export function useCategoryScale(options: CategoryOptions = {}): CategoryScale {
  const { data, categories, colors, unknownColor } = options;
  return useMemo(
    () => createCategoryScale({ data, categories, colors, unknownColor }),
    [data, categories, colors, unknownColor],
  );
}
