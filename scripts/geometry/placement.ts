/**
 * Placement: where a region sits once projected — centroid, bounding box and
 * a label point guaranteed to fall inside it. Pure math over d3-geo output.
 *
 * The label point is the pole of inaccessibility (the interior point farthest
 * from any edge) of the region's largest part, found with the usual
 * quadtree-of-cells search: split the polygon's bbox into square cells, keep
 * the best cell centre found so far, and only subdivide cells whose distance
 * bound could still beat it. The centroid alone is not enough: for a concave
 * or multi-part region (Buenos Aires around CABA, Tierra del Fuego with the
 * Malvinas) it can land outside the shape.
 */
import { geoPath, type GeoProjection } from "d3-geo";
import type { Feature, Polygon, Position } from "geojson";
import type { Placement, Point } from "../domain/model";
import { digitsForSize } from "./projection";

type Ring = [number, number][];

/** d3-geo context that records the projected rings instead of drawing them. */
class RingRecorder {
  rings: Ring[] = [];
  private current: Ring | null = null;
  beginPath(): void {}
  moveTo(x: number, y: number): void {
    this.current = [[x, y]];
    this.rings.push(this.current);
  }
  lineTo(x: number, y: number): void {
    this.current?.push([x, y]);
  }
  closePath(): void {
    this.current = null;
  }
  arc(): void {}
}

/** Projected rings of one polygon: the exterior first, then its holes. */
function projectPolygon(projection: GeoProjection, coordinates: Position[][]): Ring[] {
  const rec = new RingRecorder();
  const polygon: Feature<Polygon> = {
    type: "Feature",
    properties: {},
    geometry: { type: "Polygon", coordinates },
  };
  geoPath(projection, rec as unknown as CanvasRenderingContext2D)(polygon);
  return rec.rings.filter((r) => r.length >= 3);
}

/** Shoelace area (unsigned) of a ring. */
function ringArea(ring: Ring): number {
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    sum += (ring[j][0] - ring[i][0]) * (ring[j][1] + ring[i][1]);
  }
  return Math.abs(sum) / 2;
}

/** Squared distance from a point to a segment. */
function segDist2(px: number, py: number, a: [number, number], b: [number, number]): number {
  let [x, y] = a;
  let dx = b[0] - x;
  let dy = b[1] - y;
  if (dx !== 0 || dy !== 0) {
    const t = ((px - x) * dx + (py - y) * dy) / (dx * dx + dy * dy);
    if (t > 1) [x, y] = b;
    else if (t > 0) {
      x += dx * t;
      y += dy * t;
    }
  }
  dx = px - x;
  dy = py - y;
  return dx * dx + dy * dy;
}

/** Signed distance from a point to the polygon outline (negative outside). */
function signedDistance(x: number, y: number, rings: Ring[]): number {
  let inside = false;
  let min = Infinity;
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const a = ring[i];
      const b = ring[j];
      if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) {
        inside = !inside;
      }
      min = Math.min(min, segDist2(x, y, a, b));
    }
  }
  return (inside ? 1 : -1) * Math.sqrt(min);
}

interface Cell {
  x: number;
  y: number;
  h: number;
  d: number;
  max: number;
}

const cell = (x: number, y: number, h: number, rings: Ring[]): Cell => {
  const d = signedDistance(x, y, rings);
  return { x, y, h, d, max: d + h * Math.SQRT2 };
};

/** Pole of inaccessibility of a polygon (exterior + holes), within `precision`. */
export function poleOfInaccessibility(rings: Ring[], precision: number): [number, number] {
  const outer = rings[0];
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y] of outer) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  const size = Math.min(x1 - x0, y1 - y0);
  if (size === 0) return [x0, y0];
  const h = size / 2;

  // Plain array kept sorted by `max` (descending): a few hundred cells at most.
  const queue: Cell[] = [];
  const push = (c: Cell) => {
    let i = queue.length;
    while (i > 0 && queue[i - 1].max < c.max) i--;
    queue.splice(i, 0, c);
  };
  for (let x = x0; x < x1; x += size) {
    for (let y = y0; y < y1; y += size) push(cell(x + h, y + h, h, rings));
  }

  // Seed with the bbox centre; both are always inside-or-near candidates.
  let best = cell(x0 + (x1 - x0) / 2, y0 + (y1 - y0) / 2, 0, rings);
  while (queue.length) {
    const c = queue.shift()!;
    if (c.d > best.d) best = c;
    if (c.max - best.d <= precision) continue;
    const hh = c.h / 2;
    push(cell(c.x - hh, c.y - hh, hh, rings));
    push(cell(c.x + hh, c.y - hh, hh, rings));
    push(cell(c.x - hh, c.y + hh, hh, rings));
    push(cell(c.x + hh, c.y + hh, hh, rings));
  }
  return [best.x, best.y];
}

/** The polygons of a feature, as GeoJSON coordinate arrays. */
function polygonsOf(f: Feature): Position[][][] {
  const g = f.geometry;
  if (g?.type === "Polygon") return [g.coordinates];
  if (g?.type === "MultiPolygon") return g.coordinates;
  return [];
}

/** Centroid, bbox and label point of a feature, rounded to its size. */
export function placementFor(projection: GeoProjection, f: Feature): Placement {
  const path = geoPath(projection);
  const [[x0, y0], [x1, y1]] = path.bounds(f);
  const size = Math.max(x1 - x0, y1 - y0);
  const k = 10 ** digitsForSize(size);
  const r = (n: number) => Math.round(n * k) / k;
  const pt = ([x, y]: readonly [number, number]): Point => [r(x), r(y)];

  // Largest part by projected area: Tierra del Fuego's label goes on Isla
  // Grande, not on whichever island happens to come first in the data.
  let largest: Ring[] = [];
  let largestArea = -1;
  for (const coords of polygonsOf(f)) {
    const rings = projectPolygon(projection, coords);
    if (rings.length === 0) continue;
    const area = ringArea(rings[0]);
    if (area > largestArea) {
      largestArea = area;
      largest = rings;
    }
  }

  const centroid = path.centroid(f);
  const labelPoint =
    largest.length > 0 ? poleOfInaccessibility(largest, Math.max(size / 500, 1 / k)) : centroid;
  return {
    centroid: pt(centroid),
    labelPoint: pt(labelPoint),
    bbox: [r(x0), r(y0), r(x1), r(y1)],
  };
}
