/**
 * Geometry: TopoJSON → d3-geo projection → rounded SVG path strings.
 *
 * A single projection is fitted to the whole country, so any level projected
 * with it (provincias, departamentos) lines up pixel-for-pixel. d3-geo is used
 * here purely as deterministic math — there is no I/O in this module.
 */
import {
  geoMercator,
  geoTransverseMercator,
  geoPath,
  type GeoPermissibleObjects,
  type GeoProjection,
} from "d3-geo";
import { feature } from "topojson-client";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { Topology, GeometryCollection } from "topojson-specification";

/** Properties carried by every IGN boundary feature (both admin levels). */
export interface BoundaryProps {
  in1: string;
  nam: string;
}

/** Convert the first object of a TopoJSON topology into a FeatureCollection. */
export function topoToFeatures(
  topo: Topology,
): FeatureCollection<Geometry, BoundaryProps> {
  const name = Object.keys(topo.objects)[0];
  const obj = topo.objects[name] as GeometryCollection<BoundaryProps>;
  return feature(topo, obj) as FeatureCollection<Geometry, BoundaryProps>;
}

/** Fit a Mercator projection so the whole collection fills a square viewBox. */
export function buildProjection(
  fc: FeatureCollection,
  size: number,
): GeoProjection {
  return geoMercator().fitSize([size, size], fc);
}

/**
 * Transverse Mercator centred on `centralMeridian`, fitted to `width`. Unlike
 * the plain Mercator it reaches the pole, so the Antarctic sector keeps its
 * true proportion to the mainland. Returns the projection and fitted height.
 */
export function buildTransverseProjection(
  fc: FeatureCollection,
  width: number,
  centralMeridian: number,
): { projection: GeoProjection; height: number } {
  const projection = geoTransverseMercator().rotate([-centralMeridian, 0]).fitWidth(width, fc);
  const [, [, y1]] = geoPath(projection).bounds(fc);
  return { projection, height: Math.ceil(y1) };
}

/**
 * Decimals needed for a feature of the given projected size. Large shapes are
 * fine at 0.1 units; districts only a few units wide (CABA, the conurbano)
 * need more or they turn into staircases when magnified.
 */
export function digitsForSize(size: number): number {
  if (size >= 12) return 1;
  if (size >= 3) return 2;
  return 3;
}

/** Largest side of a feature's projected bounding box. */
export function sizeOf(projection: GeoProjection, f: Feature): number {
  const [[x0, y0], [x1, y1]] = geoPath(projection).bounds(f);
  return Math.max(x1 - x0, y1 - y0);
}

/** Project a feature with as many decimals as its size calls for (at least `minDigits`). */
export function adaptivePathFor(projection: GeoProjection, f: Feature, minDigits = 1): string {
  return pathFor(projection, f, Math.max(minDigits, digitsForSize(sizeOf(projection, f))));
}

/** Minimal d3-geo context that emits a compact, rounded SVG path string. */
class RoundedContext {
  private parts: string[] = [];
  constructor(private readonly digits = 1) {}

  private r(n: number): number {
    const k = 10 ** this.digits;
    return Math.round(n * k) / k;
  }

  beginPath(): void {}
  moveTo(x: number, y: number): void {
    this.parts.push(`M${this.r(x)} ${this.r(y)}`);
  }
  lineTo(x: number, y: number): void {
    this.parts.push(`L${this.r(x)} ${this.r(y)}`);
  }
  arc(x: number, y: number, radius: number): void {
    const r = this.r(radius);
    const cx = this.r(x);
    const cy = this.r(y);
    this.parts.push(`M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`);
  }
  closePath(): void {
    this.parts.push("Z");
  }

  result(): string {
    const s = this.parts.join("");
    this.parts = [];
    return s;
  }
}

/** Project a single feature into a rounded SVG path `d` string. */
export function pathFor(
  projection: GeoProjection,
  f: Feature,
  digits = 1,
): string {
  const ctx = new RoundedContext(digits);
  // d3-geo writes into the context; the path() return value is unused.
  geoPath(projection, ctx as unknown as CanvasRenderingContext2D)(f);
  return ctx.result();
}

/** Projected bounding box `[[x0, y0], [x1, y1]]` of a feature or collection. */
export function boundsFor(
  projection: GeoProjection,
  f: GeoPermissibleObjects,
): [[number, number], [number, number]] {
  return geoPath(projection).bounds(f);
}
