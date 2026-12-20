import React, { useMemo } from "react";
import { PROVINCE_COMPONENTS } from "../provincias/registry";
import { JURISDICCIONES, type ProvinceKey } from "../jurisdicciones";
import { keyData, PROVINCE_KEYS } from "../geo/keys";
import { useChoropleth, type ChoroplethOptions, type ColorScale } from "./choropleth";
import { useTooltip, Tooltip } from "./Tooltip";
import { Legend } from "./Legend";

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
  /** The region's value in `data`, if any. */
  value: number | undefined;
  /** Fill color the scale gave it. */
  color: string;
}

export interface ChoroplethMapProps
  extends Omit<React.SVGProps<SVGSVGElement>, "onClick" | "ref" | "format" | "scale">,
    Pick<ChoroplethOptions, "colors" | "steps" | "domain" | "unknownColor" | "format"> {
  /**
   * One value per jurisdiction, keyed any way `resolveProvince` understands:
   * component name, name with or without accents, ISO 3166-2 (`"AR-X"`),
   * INDEC code (`"14"`), slug or a known alias (`"CABA"`).
   */
  data: Readonly<Record<string, number | null | undefined>>;
  /** A prebuilt scale (e.g. shared with your own `<Legend>`); overrides the scale options. */
  scale?: ColorScale;
  /** Border color between regions. */
  borderColor?: string;
  /** Click handler; also makes every region keyboard-operable. */
  onRegionClick?: (region: ChoroplethRegion, event: React.MouseEvent<SVGPathElement>) => void;
  /** Tooltip content on hover. Omit for no tooltip. */
  tooltip?: (region: ChoroplethRegion) => React.ReactNode;
  /** Render a `<Legend>` under the map: `true`, or the legend title. */
  legend?: boolean | React.ReactNode;
  /** Extra props per region (`className`, `opacity`, handlers…); they win over the defaults. */
  regionProps?: (region: ChoroplethRegion) => Omit<React.SVGProps<SVGPathElement>, "ref">;
  /** Called with each `data` key that matches no jurisdiction. */
  onUnknownKey?: (key: string | number) => void;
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
  scale: scaleProp,
  colors,
  steps,
  domain,
  unknownColor,
  format,
  borderColor = "#ffffff",
  onRegionClick,
  tooltip,
  legend,
  regionProps,
  onUnknownKey,
  ...svgProps
}: ChoroplethMapProps) {
  const keyed = useMemo(
    () => keyData(data, { onUnknown: onUnknownKey }),
    // onUnknownKey is a reporting callback: a new identity must not re-key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data],
  );
  const values = useMemo(
    () => Object.values(keyed).filter((v): v is number => typeof v === "number"),
    [keyed],
  );
  const ownScale = useChoropleth({ data: values, colors, steps, domain, unknownColor, format });
  const scale = scaleProp ?? ownScale;
  const tip = useTooltip<ChoroplethRegion>();
  const fmt = format ?? String;

  return (
    <>
      <svg
        viewBox="0 0 1000 1000"
        // A role="img" may not contain focusable descendants.
        role={onRegionClick ? "group" : "img"}
        aria-label="Mapa de Argentina"
        {...svgProps}
      >
        <g data-id="features">
          {PROVINCE_KEYS.map((key) => {
            const Province = PROVINCE_COMPONENTS[key];
            const value = keyed[key] ?? undefined;
            const region: ChoroplethRegion = {
              key,
              ...JURISDICCIONES[key],
              value,
              color: scale(value),
            };
            return (
              <Province
                key={key}
                fill={region.color}
                stroke={borderColor}
                {...(tooltip ? tip.bind(region) : {})}
                {...(onRegionClick
                  ? {
                      onClick: (e: React.MouseEvent<SVGPathElement>) => onRegionClick(region, e),
                      "aria-label": value == null ? region.name : `${region.name}: ${fmt(value)}`,
                    }
                  : {})}
                {...regionProps?.(region)}
              />
            );
          })}
        </g>
      </svg>
      {legend != null && legend !== false && (
        <Legend scale={scale} title={legend === true ? undefined : legend} />
      )}
      {tooltip && <Tooltip state={tip.state}>{tooltip}</Tooltip>}
    </>
  );
}
