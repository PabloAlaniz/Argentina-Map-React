// Geometry and identifiers as plain data: no React, no dependencies.
// Published under `argentina-map-react/geo` for markers, labels, custom
// renderers (canvas, other frameworks) and for matching real-world datasets
// (ISO / INDEC codes, names without accents) to the package's components.

export { project, invert, viewBoxOf } from "./projection";
export {
  resolveProvince,
  getJurisdiction,
  keyData,
  keyRows,
  foldKey,
  PROVINCE_KEYS,
} from "./keys";
export type { KeyDataOptions } from "./keys";
export { JURISDICCIONES } from "../jurisdicciones";
export type { JurisdictionInfo, ProvinceKey } from "../jurisdicciones";
export {
  VIEW_SIZE,
  MERCATOR,
  PROVINCE_GEOMETRY,
  DEPARTMENT_PLACEMENT,
} from "./data";
export type {
  RegionPlacement,
  ProvinceGeometry,
  DepartmentPlacement,
} from "./data";
