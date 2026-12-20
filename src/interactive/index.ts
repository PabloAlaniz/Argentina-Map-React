// Opt-in interactive helpers for argentina-map-react.
// Published under the `argentina-map-react/interactive` subpath so the base
// package stays a zero-dependency set of SVG <path> components — import these
// only when you want data binding, tooltips or a legend.
//
// The built file starts with a "use client" directive (added by tsup.config.ts):
// these are hooks and event handlers, so React Server Components must treat
// the whole subpath as a client boundary.

export {
  createChoropleth,
  useChoropleth,
  createCategoryScale,
  useCategoryScale,
  quantile,
  DEFAULT_PALETTE,
} from "./choropleth";
export type {
  ColorScale,
  ChoroplethOptions,
  LegendBin,
  CategoryScale,
  CategoryOptions,
} from "./choropleth";
export { PALETTES } from "./palettes";
export type { PaletteName } from "./palettes";
export { NoDataPattern, hatchCss } from "./NoDataPattern";
export type { NoDataPatternProps } from "./NoDataPattern";
export { MERCATOR_SET, MERCATOR_LAYOUT, RegionSetContext, useRegionSet, useRegionLayout } from "./sets";
export type { RegionSet, RegionLayout, RegionComponent, Point } from "../region-set";
export { Labels, Bubbles, Marker } from "./overlays";
export type { LabelsProps, BubblesProps, MarkerProps } from "./overlays";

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

export { ChoroplethMap } from "./ChoroplethMap";
export type { ChoroplethMapProps, ChoroplethRegion } from "./ChoroplethMap";

export { Recuadro } from "./Recuadro";
export type { RecuadroProps } from "./Recuadro";
export { RECUADROS, MAP_SIZE } from "../recuadros";
export type { RecuadroKey, RecuadroRegion } from "../recuadros";

export {
  useRegionSelection,
  neighborInDirection,
  arrowDirection,
} from "./selection";
export type {
  SelectionMode,
  Direction,
  RegionSelection,
  UseRegionSelectionOptions,
} from "./selection";
export { DataTable, describeData, visuallyHidden } from "./DataTable";
export type { DataTableProps } from "./DataTable";
