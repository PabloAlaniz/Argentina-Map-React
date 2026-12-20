/**
 * Sprint 2 layouts and scales: the equal-area projection (runtime twin vs
 * d3, and that it really preserves area), the tile grid, the border mesh, the
 * callouts, and the classed / diverging / categorical scales.
 */
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { geoArea } from "d3-geo";
import type { Topology } from "topojson-specification";
import {
  buildConicProjection,
  topoToFeatures,
} from "../scripts/geometry/projection";
import { buildTileGrid } from "../scripts/application/build";
import { ARGENTINA } from "../scripts/config/argentina";
import {
  EQUIAREA_PARAMS,
  EQUIAREA_SET,
  EQUIAREA_BORDERS,
  projectEquiarea,
  invertEquiarea,
} from "../src/equiarea";
import { GRILLA_SET, GRILLA_CENTERS } from "../src/grilla";
import {
  PROVINCE_BORDERS,
  PROVINCE_GEOMETRY,
  PROVINCE_KEYS,
  PROVINCE_LABEL_POINTS,
  PROVINCE_CALLOUTS,
  JURISDICCIONES,
  project,
  type ProvinceKey,
} from "../src/geo";
import {
  createChoropleth,
  createCategoryScale,
  quantile,
  PALETTES,
  MERCATOR_SET,
} from "../src/interactive";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const provFc = topoToFeatures(
  JSON.parse(
    fs.readFileSync(path.join(ROOT, "data", "source", "provincias.topojson"), "utf-8"),
  ) as Topology,
);

function ringsOf(d: string): [number, number][][] {
  return d
    .split("M")
    .filter(Boolean)
    .map((sub) =>
      sub
        .replace(/Z/g, "")
        .split("L")
        .map((pt) => pt.trim().split(/\s+/).map(Number) as [number, number]),
    );
}

function fills(d: string, [x, y]: readonly [number, number]): boolean {
  let inside = false;
  for (const ring of ringsOf(d)) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i];
      const [xj, yj] = ring[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
  }
  return inside;
}

/** Planar area of a path: sum of its rings' shoelace areas (no holes in this data). */
function areaOf(d: string): number {
  let total = 0;
  for (const ring of ringsOf(d)) {
    let s = 0;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      s += (ring[j][0] - ring[i][0]) * (ring[j][1] + ring[i][1]);
    }
    total += Math.abs(s) / 2;
  }
  return total;
}

/** The `d` of a generated component, read off its source file. */
const sourceD = (dir: string, comp: string): string =>
  fs
    .readFileSync(path.join(ROOT, "src", dir, `${comp}.tsx`), "utf-8")
    .match(/const d = `([^`]+)`/)![1];

/** Total length of the straight segments of a path. */
function lengthOf(d: string): number {
  let len = 0;
  for (const ring of ringsOf(d)) {
    for (let i = 1; i < ring.length; i++) {
      len += Math.hypot(ring[i][0] - ring[i - 1][0], ring[i][1] - ring[i - 1][1]);
    }
  }
  return len;
}

describe("equal-area projection", () => {
  const ea = ARGENTINA.equalArea!;
  const { projection } = buildConicProjection(
    provFc,
    ARGENTINA.viewSize,
    ea.parallels,
    ea.centralMeridian,
  );

  it.each([
    ["Obelisco", [-58.3816, -34.6037]],
    ["Ushuaia", [-68.303, -54.8019]],
    ["La Quiaca", [-65.5928, -22.1052]],
    ["Puerto Argentino", [-57.8519, -51.6977]],
    ["Mendoza", [-68.83, -32.89]],
  ] as const)("projectEquiarea matches d3 at %s, and inverts", (_, lonLat) => {
    const [x, y] = projectEquiarea(lonLat);
    const [ex, ey] = projection([lonLat[0], lonLat[1]])!;
    expect(x).toBeCloseTo(ex, 3);
    expect(y).toBeCloseTo(ey, 3);
    const [lon, lat] = invertEquiarea([x, y]);
    expect(lon).toBeCloseTo(lonLat[0], 6);
    expect(lat).toBeCloseTo(lonLat[1], 6);
  });

  it("emits the fitted constants", () => {
    expect(EQUIAREA_PARAMS.scale).toBeCloseTo(projection.scale(), 4);
    expect(EQUIAREA_PARAMS.parallels).toEqual(ea.parallels);
  });

  it("preserves relative area, where Mercator does not", () => {
    // Map area / true (spherical) area, per province: constant for an
    // equal-area projection, growing with latitude for Mercator.
    const ratios = (dir: string, dOf: (k: ProvinceKey) => string) =>
      provFc.features
        .filter((f) => f.properties.in1 !== "02") // CABA: too small for 1-decimal paths
        .map((f) => {
          const comp = ARGENTINA.jurisdictions[f.properties.in1].comp as ProvinceKey;
          return areaOf(dOf(comp)) / geoArea(f);
        });
    const spread = (rs: number[]) => Math.max(...rs) / Math.min(...rs);
    const equal = ratios("equiarea", (k) => sourceD("equiarea", k));
    const mercator = ratios("provincias", (k) => PROVINCE_GEOMETRY[k].d);
    expect(spread(equal)).toBeLessThan(1.03);
    expect(spread(mercator)).toBeGreaterThan(1.5);
  });

  it.each(PROVINCE_KEYS)("%s: label point inside its equal-area path", (k) => {
    expect(fills(sourceD("equiarea", k), EQUIAREA_SET.labelPoints[k])).toBe(true);
  });

  it("a city lands in its province", () => {
    expect(fills(sourceD("equiarea", "Córdoba"), projectEquiarea([-64.18, -31.42]))).toBe(true);
  });
});

describe("tile grid", () => {
  it("places the 24 jurisdictions in distinct cells", () => {
    const centers = PROVINCE_KEYS.map((k) => GRILLA_CENTERS[k].join(","));
    expect(new Set(centers).size).toBe(24);
    expect(Object.keys(GRILLA_SET.components).sort()).toEqual(PROVINCE_KEYS);
    expect(GRILLA_SET.project).toBeUndefined();
  });

  it("draws each tile as a square around its center", () => {
    for (const k of PROVINCE_KEYS) {
      const [x0, y0, x1, y1] = sourceD("grilla", k)
        .match(/^M([\d.]+) ([\d.]+)H([\d.]+)V([\d.]+)H[\d.]+Z$/)!
        .slice(1)
        .map(Number);
      expect(x1 - x0).toBe(y1 - y0);
      expect(GRILLA_CENTERS[k]).toEqual([(x0 + x1) / 2, (y0 + y1) / 2]);
    }
  });

  it("keeps rough geography: north above south, west left of east", () => {
    const [, jujuy] = GRILLA_CENTERS.Jujuy;
    const [, tdf] = GRILLA_CENTERS.TierraDelFuego;
    expect(jujuy).toBeLessThan(tdf);
    expect(GRILLA_CENTERS.Mendoza[0]).toBeLessThan(GRILLA_CENTERS.BuenosAires[0]);
  });

  it("rejects an incomplete or overlapping layout", () => {
    const tiles = { ...ARGENTINA.tileGrid!.tiles };
    delete tiles["38"];
    expect(() => buildTileGrid({ ...ARGENTINA, tileGrid: { ...ARGENTINA.tileGrid!, tiles } })).toThrow(
      /faltan \[38\]/,
    );
    const dup = { ...ARGENTINA.tileGrid!.tiles, "38": ARGENTINA.tileGrid!.tiles["66"] };
    expect(() =>
      buildTileGrid({ ...ARGENTINA, tileGrid: { ...ARGENTINA.tileGrid!, tiles: dup } }),
    ).toThrow(/repetida/);
  });
});

describe("border mesh", () => {
  it.each([
    ["mercator", PROVINCE_BORDERS, (k: ProvinceKey) => PROVINCE_GEOMETRY[k].d],
    ["equiarea", EQUIAREA_BORDERS, (k: ProvinceKey) => sourceD("equiarea", k)],
  ] as const)("%s: only interior borders, each once", (_, mesh, dOf) => {
    const perimeters = PROVINCE_KEYS.reduce((sum, k) => sum + lengthOf(dOf(k)), 0);
    const interior = lengthOf(mesh);
    // Region outlines count every interior border twice, plus the coast and
    // the international border; the mesh counts interior borders once.
    expect(interior).toBeGreaterThan(perimeters * 0.15);
    expect(interior).toBeLessThan(perimeters * 0.5);
  });

  it("does not draw the coastline", () => {
    // Golfo San Jorge coast (Chubut/Santa Cruz): open sea just offshore.
    const coast = project([-66.5, -46.0]);
    const near = ringsOf(PROVINCE_BORDERS)
      .flat()
      .some(([x, y]) => Math.hypot(x - coast[0], y - coast[1]) < 3);
    expect(near).toBe(false);
  });
});

describe("label points and callouts", () => {
  it("mercator label points match PROVINCE_GEOMETRY", () => {
    for (const k of PROVINCE_KEYS) {
      expect(PROVINCE_LABEL_POINTS[k]).toEqual(PROVINCE_GEOMETRY[k].labelPoint);
    }
    expect(MERCATOR_SET.labelPoints).toBe(PROVINCE_LABEL_POINTS);
  });

  it("CABA gets a callout over open sea, outside every province", () => {
    const at = PROVINCE_CALLOUTS.CiudadDeBuenosAires!;
    expect(at).toBeTruthy();
    for (const k of PROVINCE_KEYS) expect(fills(PROVINCE_GEOMETRY[k].d, at), k).toBe(false);
    expect(EQUIAREA_SET.callouts.CiudadDeBuenosAires).toBeTruthy();
  });

  it("every jurisdiction has a short abbreviation, unique", () => {
    const abbrs = PROVINCE_KEYS.map((k) => JURISDICCIONES[k].abbr);
    expect(new Set(abbrs).size).toBe(24);
    for (const a of abbrs) expect(a).toMatch(/^[A-Z]{2,4}$/);
  });
});

describe("scales", () => {
  const data = { a: 1, b: 2, c: 3, d: 4, e: 100 };

  it("quantile classes hold about the same number of values", () => {
    const scale = createChoropleth({ data, steps: 2, method: "quantile", colors: ["#000000", "#ffffff"] });
    expect(scale.breaks).toEqual([3]);
    expect(scale(2)).toBe(scale(1));
    expect(scale(3)).toBe(scale(100));
    expect(scale(2)).not.toBe(scale(3));
  });

  it("quantile helper interpolates", () => {
    expect(quantile([1, 2, 3, 4], 0.5)).toBe(2.5);
    expect(quantile([], 0.5)).toBeNaN();
  });

  it("equal steps keep the previous behaviour", () => {
    const scale = createChoropleth({ domain: [0, 100], steps: 4 });
    expect(scale.breaks).toEqual([25, 50, 75]);
    expect(scale.bins.map((b) => [b.from, b.to])).toEqual([
      [0, 25],
      [25, 50],
      [50, 75],
      [75, 100],
    ]);
  });

  it("thresholds set the breaks, one more class than thresholds", () => {
    const scale = createChoropleth({ data, thresholds: [10, 2], colors: ["#000000", "#ffffff"] });
    expect(scale.breaks).toEqual([2, 10]);
    expect(scale.bins).toHaveLength(3);
    expect(scale(1)).toBe(scale.bins[0].color);
    expect(scale(2)).toBe(scale.bins[1].color);
    expect(scale(50)).toBe(scale.bins[2].color);
  });

  it("a diverging scale puts the midpoint on the palette's middle", () => {
    const colors = ["#ff0000", "#ffffff", "#0000ff"];
    const scale = createChoropleth({ domain: [-10, 30], midpoint: 0, colors });
    expect(scale(0)).toBe("#ffffff");
    expect(scale(-10)).toBe("#ff0000");
    expect(scale(30)).toBe("#0000ff");
    expect(scale.midpoint).toBe(0);
    // Equal steps split each side separately.
    const stepped = createChoropleth({ domain: [-10, 30], midpoint: 0, steps: 4, colors });
    expect(stepped.breaks).toEqual([-5, 0, 15]);
  });

  it("ignores a midpoint outside the domain", () => {
    expect(createChoropleth({ domain: [0, 10], midpoint: 20 }).midpoint).toBeUndefined();
  });

  it("categorical scale: sorted categories, cycled palette, unknown color", () => {
    const scale = createCategoryScale({ data: { x: "Sur", y: "Norte", z: "Sur" } });
    expect(scale.categories).toEqual(["Norte", "Sur"]);
    expect(scale("Norte")).toBe(PALETTES.okabeIto[0]);
    expect(scale("Sur")).toBe(PALETTES.okabeIto[1]);
    expect(scale("Oeste")).toBe(scale.unknownColor);
    expect(scale(undefined)).toBe(scale.unknownColor);
    const cycled = createCategoryScale({ categories: ["a", "b", "c"], colors: ["#111111", "#222222"] });
    expect(cycled("c")).toBe("#111111");
  });

  it("every palette is valid hex", () => {
    for (const colors of Object.values(PALETTES)) {
      for (const c of colors) expect(c).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});
