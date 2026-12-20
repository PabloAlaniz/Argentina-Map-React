import type { ProvinceKey } from "../jurisdicciones";
import { PROVINCE_GEOMETRY } from "./data";
import { project } from "./projection";

interface Indexed {
  readonly key: ProvinceKey;
  readonly bbox: readonly [number, number, number, number];
  /** Each ring as a flat `[x0, y0, x1, y1, …]`. */
  readonly rings: readonly Float64Array[];
}

/** The paths are absolute `M x y L x y … Z` only (the generator emits nothing else). */
function parseRings(d: string): Float64Array[] {
  const rings: Float64Array[] = [];
  for (const part of d.split("M")) {
    if (!part) continue;
    const nums = part
      .replace(/Z/g, "")
      .split(/[L\s]+/)
      .filter(Boolean)
      .map(Number);
    if (nums.length >= 6) rings.push(Float64Array.from(nums));
  }
  return rings;
}

let index: Indexed[] | null = null;

/**
 * Parsed once, on first use. Smallest regions first, so a point in CABA is
 * never claimed by the province around it, whatever the path's winding.
 */
function getIndex(): Indexed[] {
  if (index) return index;
  const area = (b: readonly number[]) => (b[2] - b[0]) * (b[3] - b[1]);
  index = (Object.keys(PROVINCE_GEOMETRY) as ProvinceKey[])
    .map((key) => ({
      key,
      bbox: PROVINCE_GEOMETRY[key].bbox,
      rings: parseRings(PROVINCE_GEOMETRY[key].d),
    }))
    .sort((a, b) => area(a.bbox) - area(b.bbox));
  return index;
}

/** Even-odd rule over every ring: holes and multi-part regions both work. */
function contains(rings: readonly Float64Array[], x: number, y: number): boolean {
  let inside = false;
  for (const r of rings) {
    const n = r.length;
    for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
      const xi = r[i],
        yi = r[i + 1],
        xj = r[j],
        yj = r[j + 1];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
  }
  return inside;
}

/**
 * The jurisdiction drawn at a point of the national map, in viewBox units
 * (`0 0 1000 1000`), or `null` outside every region (sea, neighbouring
 * countries). Use it for clicks on a canvas or for hit-testing your own layers.
 */
export function findRegionAt(point: readonly [number, number]): ProvinceKey | null {
  const [x, y] = point;
  for (const r of getIndex()) {
    const [x0, y0, x1, y1] = r.bbox;
    if (x < x0 || x > x1 || y < y0 || y > y1) continue;
    if (contains(r.rings, x, y)) return r.key;
  }
  return null;
}

/**
 * The jurisdiction a `[lon, lat]` falls in, or `null`: geolocation, a GPS
 * fix, an address you geocoded. Tested against the same simplified paths the
 * map draws, so a point within a few hundred metres of a boundary can land on
 * either side. Covers the national map's frame (the American continental
 * sector and the Islas Malvinas); points outside that frame (Georgias del Sur,
 * Sandwich del Sur, Antártida Argentina, all part of Tierra del Fuego,
 * Antártida e Islas del Atlántico Sur) return `null`: they are off this map.
 *
 * ```ts
 * findRegion([-64.18, -31.42]); // "Córdoba"
 * ```
 */
export function findRegion(lonLat: readonly [number, number]): ProvinceKey | null {
  return findRegionAt(project(lonLat));
}
