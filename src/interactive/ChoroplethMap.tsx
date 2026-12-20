import React, { useMemo, useState } from "react";
import { JURISDICCIONES, type ProvinceKey } from "../jurisdicciones";
import { keyData, PROVINCE_KEYS } from "../geo/keys";
import type { RegionSet } from "../region-set";
import {
  useCategoryScale,
  useChoropleth,
  type CategoryScale,
  type ChoroplethOptions,
  type ColorScale,
} from "./choropleth";
import { useTooltip, Tooltip } from "./Tooltip";
import { Legend } from "./Legend";
import { NoDataPattern } from "./NoDataPattern";
import { RegionSetContext, useRegionSet } from "./sets";

/** What every callback of {@link ChoroplethMap} receives about a region. */
export interface ChoroplethRegion {
  /** Component name (`"Córdoba"`). */
  key: ProvinceKey;
  name: string;
  /** ISO 3166-2 code. */
  iso: string;
  /** INDEC code. */
  indec: string;
  /** Slug of its departments subpath. */
  slug: string;
  /** Short label (`"CBA"`). */
  abbr: string;
  /** The region's value in `data`, if any: a number, or a category. */
  value: number | string | undefined;
  /** Fill the scale gave it. */
  color: string;
}

export interface ChoroplethMapProps
  extends Omit<React.SVGProps<SVGSVGElement>, "onClick" | "ref" | "format" | "scale" | "method">,
    Pick<
      ChoroplethOptions,
      "colors" | "steps" | "method" | "thresholds" | "midpoint" | "domain" | "unknownColor" | "format"
    > {
  /**
   * One value per jurisdiction, keyed any way `resolveProvince` understands:
   * component name, name with or without accents, ISO 3166-2 (`"AR-X"`),
   * INDEC code (`"14"`), slug or a known alias (`"CABA"`). Numbers make a
   * numeric scale; strings, a categorical one.
   */
  data: Readonly<Record<string, number | string | null | undefined>>;
  /**
   * How to draw the jurisdictions: `MERCATOR_SET` (default), `EQUIAREA_SET`
   * (`argentina-map-react/equiarea`, true areas — the honest choice for a
   * choropleth) or `GRILLA_SET` (`argentina-map-react/grilla`, one equal cell each).
   */
  set?: RegionSet;
  /** A prebuilt scale (e.g. shared with your own `<Legend>`); overrides the scale options. */
  scale?: ColorScale | CategoryScale;
  /** Border color between regions. */
  borderColor?: string;
  /**
   * Interior borders as one path (`PROVINCE_BORDERS` from `geo`,
   * `EQUIAREA_BORDERS` from `equiarea`): each shared border drawn once, at a
   * constant screen width. Without it every region strokes its own outline.
   */
  borders?: string;
  /** Border width; in screen pixels with `borders`, in map units without. */
  borderWidth?: number;
  /** Hatch regions without data instead of filling them with `unknownColor`. */
  noDataPattern?: boolean;
  /** Click handler; also makes every region keyboard-operable. */
  onRegionClick?: (region: ChoroplethRegion, event: React.MouseEvent<SVGPathElement>) => void;
  /** Tooltip content on hover. Omit for no tooltip. */
  tooltip?: (region: ChoroplethRegion) => React.ReactNode;
  /** Render a `<Legend>` under the map: `true`, or the legend title. */
  legend?: boolean | React.ReactNode;
  /** Label of the legend's no-data swatch (shown when some region has no data). */
  noDataLabel?: React.ReactNode;
  /** Extra props per region (`className`, `opacity`, handlers…); they win over the defaults. */
  regionProps?: (region: ChoroplethRegion) => Omit<React.SVGProps<SVGPathElement>, "ref">;
  /** Called with each `data` key that matches no jurisdiction. */
  onUnknownKey?: (key: string | number) => void;
  /** Drawn over the regions, inside the `<svg>`: `<Labels>`, `<Bubbles>`, `<Marker>`… */
  children?: React.ReactNode;
}

let patternCount = 0;
/** A stable unique id; `React.useId` where available (React 18+), else a counter. */
function usePatternId(): string {
  const useId = (React as { useId?: () => string }).useId;
  // The branch is fixed for the lifetime of the app (it depends on the React
  // version only), so hook order is stable.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const id = useId ? useId() : useState(() => String(++patternCount))[0];
  return `amr-nodata-${id.replace(/:/g, "")}`;
}

/**
 * A national choropleth in one element: pass the data, get a shaded map with
 * optional tooltip, legend and click handling. Keys are matched leniently, so
 * a dataset keyed by ISO code or by plain names works as-is.
 *
 * ```tsx
 * <ChoroplethMap data={{ "AR-B": 17.6, Cordoba: 4.0, CABA: 3.1 }} steps={4} legend="Población (M)" />
 * ```
 *
 * For full control, compose the province components with `useChoropleth`
 * instead — this is a shortcut, not a replacement.
 */
export function ChoroplethMap({
  data,
  set: setProp,
  scale: scaleProp,
  colors,
  steps,
  method,
  thresholds,
  midpoint,
  domain,
  unknownColor,
  format,
  borderColor = "#ffffff",
  borders,
  borderWidth,
  noDataPattern = false,
  onRegionClick,
  tooltip,
  legend,
  noDataLabel = "Sin dato",
  regionProps,
  onUnknownKey,
  children,
  ...svgProps
}: ChoroplethMapProps) {
  const set = useRegionSet(setProp);
  const keyed = useMemo(
    () => keyData(data, { onUnknown: onUnknownKey }),
    // onUnknownKey is a reporting callback: a new identity must not re-key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data],
  );
  const { numbers, strings } = useMemo(() => {
    const vs = Object.values(keyed);
    return {
      numbers: vs.filter((v): v is number => typeof v === "number"),
      strings: vs.filter((v): v is string => typeof v === "string"),
    };
  }, [keyed]);

  const patternId = usePatternId();
  const missingFill = noDataPattern ? `url(#${patternId})` : unknownColor;
  const numeric = useChoropleth({
    data: numbers,
    colors,
    steps,
    method,
    thresholds,
    midpoint,
    domain,
    unknownColor: missingFill,
    format,
  });
  const categorical = useCategoryScale({ data: strings, colors, unknownColor: missingFill });
  const scale: ColorScale | CategoryScale =
    scaleProp ?? (strings.length > numbers.length ? categorical : numeric);
  const colorOf = (v: number | string | undefined): string =>
    scale.kind === "category"
      ? scale(typeof v === "string" ? v : undefined)
      : scale(typeof v === "number" ? v : undefined);

  const tip = useTooltip<ChoroplethRegion>();
  const fmt = format ?? String;
  const anyMissing = PROVINCE_KEYS.some((k) => keyed[k] == null);
  const mesh = borders != null;

  return (
    <RegionSetContext.Provider value={set}>
      <svg
        viewBox={set.viewBox}
        // A role="img" may not contain focusable descendants.
        role={onRegionClick ? "group" : "img"}
        aria-label={set.label}
        {...svgProps}
      >
        {noDataPattern && <NoDataPattern id={patternId} />}
        <g data-id="features">
          {PROVINCE_KEYS.map((key) => {
            const Region = set.components[key];
            const value = keyed[key] ?? undefined;
            const region: ChoroplethRegion = {
              key,
              ...JURISDICCIONES[key],
              value,
              color: colorOf(value),
            };
            const shown = typeof value === "number" ? fmt(value) : value;
            return (
              <Region
                key={key}
                fill={region.color}
                stroke={mesh ? "none" : borderColor}
                {...(!mesh && borderWidth != null ? { strokeWidth: borderWidth } : {})}
                {...(tooltip ? tip.bind(region) : {})}
                {...(onRegionClick
                  ? {
                      onClick: (e: React.MouseEvent<SVGPathElement>) => onRegionClick(region, e),
                      "aria-label": shown == null ? region.name : `${region.name}: ${shown}`,
                    }
                  : {})}
                {...regionProps?.(region)}
              />
            );
          })}
        </g>
        {mesh && (
          <path
            data-id="borders"
            d={borders}
            fill="none"
            stroke={borderColor}
            strokeWidth={borderWidth ?? 1}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            pointerEvents="none"
            aria-hidden
          />
        )}
        {children}
      </svg>
      {legend != null && legend !== false && (
        <Legend
          scale={scale}
          title={legend === true ? undefined : legend}
          noData={anyMissing ? noDataLabel : undefined}
        />
      )}
      {tooltip && <Tooltip state={tip.state}>{tooltip}</Tooltip>}
    </RegionSetContext.Provider>
  );
}
