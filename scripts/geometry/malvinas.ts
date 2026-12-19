/**
 * Sovereignty invariant: every map of Argentina includes the Islas Malvinas.
 *
 * Shared by the test suite and by `npm run data:fetch` (which imports this
 * file directly; Node ≥ 22.18 strips the types), so a data refresh, a new
 * bbox or a coarser simplification can never silently drop the islands.
 * Dependency-free apart from d3-geo, and only `import type` for the rest.
 */
import { geoArea, geoContains } from "d3-geo";
import type { Feature, FeatureCollection, Geometry, Polygon, Position } from "geojson";

/** A point well inside each main island, [lon, lat]. */
export const MALVINAS_REFERENCE_POINTS = {
  "Isla Soledad": [-58.8, -51.75],
  "Gran Malvina": [-59.95, -51.75],
} as const satisfies Record<string, readonly [number, number]>;

/** Box around the archipelago, [minLon, minLat, maxLon, maxLat]. */
export const MALVINAS_BBOX = [-61.6, -52.6, -57.5, -50.8] as const;

/** Real land area is ~12,000 km²; simplification may shave a little off. */
export const MALVINAS_MIN_AREA_KM2 = 10_000;

const EARTH_RADIUS_KM = 6371;

const inBox = ([x, y]: Position): boolean =>
  x > MALVINAS_BBOX[0] && x < MALVINAS_BBOX[2] && y > MALVINAS_BBOX[1] && y < MALVINAS_BBOX[3];

function polygonsOf(g: Geometry): Position[][][] {
  if (g.type === "Polygon") return [g.coordinates];
  if (g.type === "MultiPolygon") return g.coordinates;
  if (g.type === "GeometryCollection") return g.geometries.flatMap(polygonsOf);
  return [];
}

/** Spherical area in km², independent of the ring's winding order. */
function areaKm2(rings: Position[][]): number {
  const sr = geoArea({ type: "Polygon", coordinates: rings } satisfies Polygon);
  return Math.min(sr, 4 * Math.PI - sr) * EARTH_RADIUS_KM ** 2;
}

export interface MalvinasFootprint {
  /** Polygons of the feature that lie in the Malvinas box. */
  polygons: number;
  /** Their total area, km². */
  areaKm2: number;
  /** Reference points (main islands) the feature does not cover. */
  missing: string[];
}

export function malvinasFootprint(f: Feature): MalvinasFootprint {
  const polys = polygonsOf(f.geometry).filter((rings) => rings[0].some(inBox));
  const missing = Object.entries(MALVINAS_REFERENCE_POINTS)
    .filter(([, p]) => !geoContains(f, [p[0], p[1]]))
    .map(([name]) => name);
  return {
    polygons: polys.length,
    areaKm2: Math.round(polys.reduce((a, rings) => a + areaKm2(rings), 0)),
    missing,
  };
}

/**
 * Throws unless the feature whose `in1` is `code` carries the Malvinas: both
 * main islands and at least MALVINAS_MIN_AREA_KM2 of land.
 */
export function assertMalvinas(fc: FeatureCollection, code: string, label: string): MalvinasFootprint {
  const f = fc.features.find((x) => (x.properties as { in1?: string } | null)?.in1 === code);
  if (!f) throw new Error(`${label}: no feature ${code} (it must contain the Islas Malvinas)`);
  const fp = malvinasFootprint(f);
  if (fp.missing.length || fp.areaKm2 < MALVINAS_MIN_AREA_KM2) {
    throw new Error(
      `${label}: feature ${code} lost the Islas Malvinas ` +
        `(missing: ${fp.missing.join(", ") || "none"}; ${fp.areaKm2} km² < ${MALVINAS_MIN_AREA_KM2})`,
    );
  }
  return fp;
}
