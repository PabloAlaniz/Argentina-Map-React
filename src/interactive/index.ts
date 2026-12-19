// Opt-in interactive helpers for argentina-map-react.
// Published under the `argentina-map-react/interactive` subpath so the base
// package stays a zero-dependency set of SVG <path> components — import these
// only when you want data binding, tooltips or a legend.

export { createChoropleth, useChoropleth, DEFAULT_PALETTE } from "./choropleth";
export type { ColorScale, ChoroplethOptions, LegendBin } from "./choropleth";

export { useTooltip, Tooltip } from "./Tooltip";
export type { UseTooltip, TooltipState, TooltipProps } from "./Tooltip";

export { Legend } from "./Legend";
export type { LegendProps } from "./Legend";

export { MapContainer } from "./MapContainer";
export type { MapContainerProps } from "./MapContainer";
export {
  useZoomPan,
  transformToMatrix,
  zoomAround,
  panBy,
  clampScale,
  IDENTITY_TRANSFORM,
} from "./zoom";
export type { Transform, UseZoomPan, UseZoomPanOptions } from "./zoom";

export { parseHex, toHex, mix, samplePalette } from "./color";
export type { RGB } from "./color";

export { PROVINCE_DATA, getProvinceData, useProvinceData } from "./province-data";
export type { ProvinceData } from "./province-data";

export { DrillDownMap, useDrillDown } from "./DrillDownMap";
export type { DrillDownMapProps, UseDrillDown, ProvinceLoader } from "./DrillDownMap";

export { fillTransition, FILL_TRANSITION, usePrefersReducedMotion } from "./transitions";

export { Recuadro } from "./Recuadro";
export type { RecuadroProps } from "./Recuadro";
export { RECUADROS, MAP_SIZE } from "../recuadros";
export type { RecuadroKey, RecuadroRegion } from "../recuadros";
