import { MERCATOR, PROVINCE_GEOMETRY } from "./data";
import type { ProvinceKey } from "../jurisdicciones";

const RAD = Math.PI / 180;
const { scale: k, translate } = MERCATOR;
const [tx, ty] = translate;

/**
 * Project a `[longitude, latitude]` (degrees) into national-map units — the
 * same `0 0 1000 1000` viewBox every first-level component and
 * `<MapaArgentina>` use, so a marker drawn at the result lands on the map.
 * Departments and barrios share that projection; the bicontinental map does not.
 *
 * Pure and dependency-free: the same Mercator fit the generator used.
 */
export function project([lon, lat]: readonly [number, number]): [number, number] {
  return [tx + k * lon * RAD, ty - k * Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2))];
}

/** Inverse of {@link project}: national-map units → `[longitude, latitude]`. */
export function invert([x, y]: readonly [number, number]): [number, number] {
  return [(x - tx) / k / RAD, (2 * Math.atan(Math.exp((ty - y) / k)) - Math.PI / 2) / RAD];
}

/**
 * The `viewBox` (`"x y width height"`) that frames a set of first-level
 * regions, with a margin as a fraction of the larger side. Handy to zoom a
 * hand-composed `<svg>` onto a few provinces.
 */
export function viewBoxOf(keys: readonly ProvinceKey[], padding = 0.02): string {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const key of keys) {
    const [a0, b0, a1, b1] = PROVINCE_GEOMETRY[key].bbox;
    x0 = Math.min(x0, a0);
    y0 = Math.min(y0, b0);
    x1 = Math.max(x1, a1);
    y1 = Math.max(y1, b1);
  }
  if (!Number.isFinite(x0)) throw new Error("viewBoxOf: no regions given");
  const pad = Math.max(x1 - x0, y1 - y0) * padding;
  const r = (n: number) => Math.round(n * 1000) / 1000;
  return `${r(x0 - pad)} ${r(y0 - pad)} ${r(x1 - x0 + 2 * pad)} ${r(y1 - y0 + 2 * pad)}`;
}
