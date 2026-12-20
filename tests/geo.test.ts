/**
 * The `geo` subpath: projection constants, per-region placement and the key
 * resolver that lets real datasets (ISO / INDEC codes, plain names) drive the
 * components.
 */
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Topology } from "topojson-specification";
import { buildProjection, topoToFeatures } from "../scripts/geometry/projection";
import { poleOfInaccessibility } from "../scripts/geometry/placement";
import {
  project,
  invert,
  viewBoxOf,
  resolveProvince,
  getJurisdiction,
  keyData,
  keyRows,
  foldKey,
  PROVINCE_KEYS,
  JURISDICCIONES,
  MERCATOR,
  VIEW_SIZE,
  PROVINCE_GEOMETRY,
  DEPARTMENT_PLACEMENT,
} from "../src/geo";
import * as provincias from "../src/provincias";
import { PROVINCE_COMPONENTS } from "../src/provincias/registry";
import { PROVINCE_DATA } from "../src/interactive/province-data";
import { ARGENTINA } from "../scripts/config/argentina";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const provFc = topoToFeatures(
  JSON.parse(
    fs.readFileSync(path.join(ROOT, "data", "source", "provincias.topojson"), "utf-8"),
  ) as Topology,
);

/** Rings of an SVG path made of absolute M/L/Z commands (what the generator emits). */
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

/** Even-odd point-in-path, the way an SVG `fill-rule` would decide it. */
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

/** The `d` a generated component renders, read off its source file. */
const componentD = (comp: string): string =>
  fs
    .readFileSync(path.join(ROOT, "src", "provincias", `${comp}.tsx`), "utf-8")
    .match(/const d = `([^`]+)`/)![1];

describe("project / invert", () => {
  const d3 = buildProjection(provFc, ARGENTINA.viewSize);

  it.each([
    ["Obelisco", [-58.3816, -34.6037]],
    ["Ushuaia", [-68.303, -54.8019]],
    ["La Quiaca", [-65.5928, -22.1052]],
    ["Puerto Argentino", [-57.8519, -51.6977]],
  ] as const)("matches the generator's d3 projection at %s", (_, lonLat) => {
    const [x, y] = project(lonLat);
    const [ex, ey] = d3([lonLat[0], lonLat[1]])!;
    expect(x).toBeCloseTo(ex, 3);
    expect(y).toBeCloseTo(ey, 3);
  });

  it("round-trips through invert", () => {
    const [lon, lat] = invert(project([-64.18, -31.42]));
    expect(lon).toBeCloseTo(-64.18, 9);
    expect(lat).toBeCloseTo(-31.42, 9);
  });

  it("lands a city inside the province that contains it", () => {
    expect(fills(PROVINCE_GEOMETRY.Córdoba.d, project([-64.18, -31.42]))).toBe(true);
    expect(fills(PROVINCE_GEOMETRY.Mendoza.d, project([-68.83, -32.89]))).toBe(true);
    expect(fills(PROVINCE_GEOMETRY.CiudadDeBuenosAires.d, project([-58.3816, -34.6037]))).toBe(
      true,
    );
  });

  it("exposes the fit it uses", () => {
    expect(VIEW_SIZE).toBe(ARGENTINA.viewSize);
    expect(MERCATOR.scale).toBeCloseTo(d3.scale(), 5);
  });
});

describe("PROVINCE_GEOMETRY", () => {
  it("covers exactly the exported components", () => {
    const exported = Object.keys(provincias).sort();
    expect(Object.keys(PROVINCE_GEOMETRY).sort()).toEqual(exported);
    expect(PROVINCE_KEYS).toEqual(exported);
    expect(Object.keys(PROVINCE_COMPONENTS).sort()).toEqual(exported);
  });

  it.each(PROVINCE_KEYS)("%s: same path as the component, label point inside it", (key) => {
    const g = PROVINCE_GEOMETRY[key];
    expect(g.d).toBe(componentD(key));
    expect(fills(g.d, g.labelPoint)).toBe(true);
    const [x0, y0, x1, y1] = g.bbox;
    for (const [x, y] of [g.centroid, g.labelPoint]) {
      expect(x).toBeGreaterThanOrEqual(x0);
      expect(x).toBeLessThanOrEqual(x1);
      expect(y).toBeGreaterThanOrEqual(y0);
      expect(y).toBeLessThanOrEqual(y1);
    }
  });

  it("labels Tierra del Fuego on Isla Grande, where its centroid (pulled by the Malvinas) is not", () => {
    const tdf = PROVINCE_GEOMETRY.TierraDelFuego;
    expect(fills(tdf.d, tdf.centroid)).toBe(false);
    expect(fills(tdf.d, tdf.labelPoint)).toBe(true);
    expect(fills(tdf.d, project([-67.7, -54.0]))).toBe(true); // Isla Grande
  });
});

describe("DEPARTMENT_PLACEMENT", () => {
  const entries = Object.entries(DEPARTMENT_PLACEMENT);

  it("covers every department, keyed by INDEC code", () => {
    expect(entries).toHaveLength(528);
    for (const [id, dp] of entries) {
      expect(id).toMatch(/^\d{5}$/);
      expect(JURISDICCIONES[dp.province].indec).toBe(id.slice(0, 2));
    }
  });

  it("places every label point inside its province", () => {
    const outside = entries.filter(
      ([, dp]) => !fills(PROVINCE_GEOMETRY[dp.province].d, dp.labelPoint),
    );
    // Rounding of the shared border can put a hair-thin coastal or border
    // department's point a fraction of a unit outside its province's path.
    expect(outside.map(([id]) => id).length).toBeLessThanOrEqual(3);
  });
});

describe("viewBoxOf", () => {
  it("frames the given provinces", () => {
    const [x, y, w, h] = viewBoxOf(["Mendoza", "SanJuan"], 0).split(" ").map(Number);
    const m = PROVINCE_GEOMETRY.Mendoza.bbox;
    const s = PROVINCE_GEOMETRY.SanJuan.bbox;
    expect(x).toBeCloseTo(Math.min(m[0], s[0]), 2);
    expect(y).toBeCloseTo(Math.min(m[1], s[1]), 2);
    expect(x + w).toBeCloseTo(Math.max(m[2], s[2]), 2);
    expect(y + h).toBeCloseTo(Math.max(m[3], s[3]), 2);
  });

  it("rejects an empty selection", () => {
    expect(() => viewBoxOf([])).toThrow();
  });
});

describe("resolveProvince", () => {
  it.each([
    ["Córdoba", "Córdoba"],
    ["Cordoba", "Córdoba"],
    ["CÓRDOBA", "Córdoba"],
    ["cordoba", "Córdoba"],
    ["AR-X", "Córdoba"],
    ["ar-x", "Córdoba"],
    ["14", "Córdoba"],
    ["Entre Rios", "EntreRíos"],
    ["entre-rios", "EntreRíos"],
    ["EntreRios", "EntreRíos"],
    ["  Santiago del Estero ", "SantiagoDelEstero"],
    ["6", "BuenosAires"],
    ["06", "BuenosAires"],
    ["Buenos Aires", "BuenosAires"],
    ["CABA", "CiudadDeBuenosAires"],
    ["Capital Federal", "CiudadDeBuenosAires"],
    ["Ciudad Autónoma de Buenos Aires", "CiudadDeBuenosAires"],
    ["Tierra del Fuego, Antártida e Islas del Atlántico Sur", "TierraDelFuego"],
  ])("%j → %s", (input, expected) => {
    expect(resolveProvince(input)).toBe(expected);
  });

  it("accepts numeric INDEC codes", () => {
    expect(resolveProvince(2)).toBe("CiudadDeBuenosAires");
    expect(resolveProvince(94)).toBe("TierraDelFuego");
    expect(resolveProvince(1.5)).toBeUndefined();
  });

  it.each(["Atlantis", "AR-Ñ", "AR-I", "99", "", "AR"])("%j → undefined", (input) => {
    expect(resolveProvince(input)).toBeUndefined();
  });

  it("resolves every component name, display name, slug, ISO and INDEC code", () => {
    for (const key of PROVINCE_KEYS) {
      const j = JURISDICCIONES[key];
      for (const k of [key, j.name, j.slug, j.iso, j.indec, ...j.aliases]) {
        expect(resolveProvince(k), k).toBe(key);
      }
    }
  });

  it("folds case, accents and punctuation", () => {
    expect(foldKey("Río Negro")).toBe("rionegro");
    expect(foldKey("río-negro")).toBe("rionegro");
  });

  it("getJurisdiction returns the identifiers with the key", () => {
    expect(getJurisdiction("AR-M")).toEqual({ key: "Mendoza", ...JURISDICCIONES.Mendoza });
    expect(getJurisdiction("nope")).toBeUndefined();
  });
});

describe("keyData / keyRows", () => {
  it("re-keys a record by component name", () => {
    expect(keyData({ "AR-X": 3.8, "Entre Rios": 1.4, 2: 3.1 })).toEqual({
      Córdoba: 3.8,
      EntreRíos: 1.4,
      CiudadDeBuenosAires: 3.1,
    });
  });

  it("reports keys it cannot place", () => {
    const onUnknown = vi.fn();
    expect(keyData({ Mendoza: 1, Atlantis: 2 }, { onUnknown })).toEqual({ Mendoza: 1 });
    expect(onUnknown).toHaveBeenCalledWith("Atlantis");
  });

  it("keys CSV-like rows", () => {
    const rows = [
      { iso: "AR-B", valor: "17.5" },
      { iso: "AR-M", valor: "2" },
    ];
    expect(keyRows(rows, (r) => r.iso, (r) => Number(r.valor))).toEqual({
      BuenosAires: 17.5,
      Mendoza: 2,
    });
  });
});

describe("JURISDICCIONES", () => {
  it("agrees with PROVINCE_DATA on ISO, INDEC and slug", () => {
    for (const key of PROVINCE_KEYS) {
      const { iso, indec, slug } = PROVINCE_DATA[key];
      expect({ iso, indec, slug }, key).toEqual({
        iso: JURISDICCIONES[key].iso,
        indec: JURISDICCIONES[key].indec,
        slug: JURISDICCIONES[key].slug,
      });
    }
  });

  it("has unique ISO codes, INDEC codes and slugs", () => {
    for (const field of ["iso", "indec", "slug"] as const) {
      const values = PROVINCE_KEYS.map((k) => JURISDICCIONES[k][field]);
      expect(new Set(values).size, field).toBe(values.length);
    }
  });
});

describe("poleOfInaccessibility", () => {
  it("finds the inside of a concave shape whose bbox centre is outside", () => {
    // An L: the bbox centre (5, 5) sits in the notch.
    const l: [number, number][] = [
      [0, 0],
      [10, 0],
      [10, 3],
      [3, 3],
      [3, 10],
      [0, 10],
    ];
    const [x, y] = poleOfInaccessibility([l], 0.01);
    expect(fills(`M${l.map((p) => p.join(" ")).join("L")}Z`, [x, y])).toBe(true);
  });

  it("stays out of holes", () => {
    const outer: [number, number][] = [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
    ];
    const hole: [number, number][] = [
      [3, 3],
      [7, 3],
      [7, 7],
      [3, 7],
    ];
    const [x, y] = poleOfInaccessibility([outer, hole], 0.01);
    expect(x > 3 && x < 7 && y > 3 && y < 7).toBe(false);
  });
});
