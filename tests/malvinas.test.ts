/**
 * Sovereignty invariant: the Islas Malvinas are part of every map of
 * Argentina this package ships. They are never optional, never clipped out of
 * view and never called by any other name.
 *
 * Checked at three levels so a regression is caught wherever it starts:
 *   1. the committed source data (data/source/*.topojson),
 *   2. the rendered SVG of each map that must show them (geometry + viewBox),
 *   3. the text of the repository (no foreign toponym).
 */
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { GeoProjection } from "d3-geo";
import type { Topology } from "topojson-specification";
import {
  buildConicProjection,
  buildProjection,
  buildTransverseProjection,
  topoToFeatures,
} from "../scripts/geometry/projection";
import {
  assertMalvinas,
  MALVINAS_MIN_AREA_KM2,
  MALVINAS_REFERENCE_POINTS,
} from "../scripts/geometry/malvinas";
import { ARGENTINA } from "../scripts/config/argentina";
import { MapaArgentina } from "../src";
import { MapaTierraDelFuego } from "../src/departamentos/tierra-del-fuego";
import { MapaArgentinaBicontinental } from "../src/bicontinental";
import { MapaArgentinaEquiarea } from "../src/equiarea";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fcOf = (file: string) =>
  topoToFeatures(
    JSON.parse(fs.readFileSync(path.join(ROOT, "data", "source", file), "utf-8")) as Topology,
  );
const provinces = fcOf("provincias.topojson");
const departments = fcOf("departamentos.topojson");
const bicontinental = fcOf("bicontinental.topojson");

describe("Islas Malvinas — source data", () => {
  it.each([
    ["provincias.topojson", provinces, "94", "Tierra del Fuego, Antártida e Islas del Atlántico Sur"],
    ["departamentos.topojson", departments, "94021", "Islas del Atlántico Sur"],
    ["bicontinental.topojson", bicontinental, "94021", "Islas del Atlántico Sur"],
  ])("%s: both main islands, ≥ 10,000 km² (feature %s)", (file, fc, code) => {
    const fp = assertMalvinas(fc, code, file);
    expect(fp.missing).toEqual([]);
    expect(fp.areaKm2).toBeGreaterThanOrEqual(MALVINAS_MIN_AREA_KM2);
  });
});

// ── rendered maps ────────────────────────────────────────────────────────────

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
function fills(d: string, [x, y]: [number, number]): boolean {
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

function pathOf(svg: string, dataId: string): string {
  const tag = svg.match(new RegExp(`<path[^>]*data-id="${dataId}"[^>]*>`))?.[0];
  const d = tag?.match(/\sd="([^"]+)"/)?.[1];
  if (!d) throw new Error(`no <path data-id="${dataId}"> in the rendered map`);
  return d;
}

function viewBoxOf(svg: string): [number, number, number, number] {
  const vb = svg.match(/<svg[^>]*viewBox="([^"]+)"/)?.[1];
  if (!vb) throw new Error("rendered map has no viewBox");
  return vb.split(/\s+/).map(Number) as [number, number, number, number];
}

const national = buildProjection(provinces, ARGENTINA.viewSize);
const bi = ARGENTINA.bicontinental!;
const transverse = buildTransverseProjection(bicontinental, bi.viewWidth, bi.centralMeridian).projection;
const ea = ARGENTINA.equalArea!;
const conic = buildConicProjection(provinces, ARGENTINA.viewSize, ea.parallels, ea.centralMeridian).projection;

const MAPS: [string, ComponentType, string, GeoProjection][] = [
  ["MapaArgentina", MapaArgentina as ComponentType, "TierraDelFuego", national],
  ["MapaTierraDelFuego", MapaTierraDelFuego as ComponentType, "94021", national],
  ["MapaArgentinaBicontinental", MapaArgentinaBicontinental as ComponentType, "IslasDelAtlánticoSur", transverse],
  ["MapaArgentinaEquiarea", MapaArgentinaEquiarea as ComponentType, "TierraDelFuego", conic],
];

describe("Islas Malvinas — rendered maps", () => {
  describe.each(MAPS)("%s", (_name, Map, region, projection) => {
    const svg = renderToStaticMarkup(createElement(Map));
    const d = pathOf(svg, region);
    const [vx, vy, vw, vh] = viewBoxOf(svg);

    it.each(Object.entries(MALVINAS_REFERENCE_POINTS))(
      `%s is drawn by <${region}> and inside the viewBox`,
      (_island, lonLat) => {
        const p = projection([lonLat[0], lonLat[1]]) as [number, number];
        expect(fills(d, p)).toBe(true);
        expect(p[0]).toBeGreaterThan(vx);
        expect(p[0]).toBeLessThan(vx + vw);
        expect(p[1]).toBeGreaterThan(vy);
        expect(p[1]).toBeLessThan(vy + vh);
      },
    );
  });

  it("the point-in-path check is not vacuous (open sea is not filled)", () => {
    const d = pathOf(renderToStaticMarkup(createElement(MapaArgentina)), "TierraDelFuego");
    expect(fills(d, national([-55, -50]) as [number, number])).toBe(false);
  });
});

// ── toponymy ─────────────────────────────────────────────────────────────────

describe("Islas Malvinas — toponymy", () => {
  it("no tracked text file uses the foreign name for the islands", () => {
    // Built from parts so this file does not match itself.
    const foreign = new RegExp(["falk", "land"].join(""), "i");
    const files = execFileSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "utf-8" })
      .split("\0")
      .filter((f) => f && !/\.(png|jpe?g|gif|ico|woff2?)$/i.test(f));
    const offenders = files.filter((f) => {
      const p = path.join(ROOT, f);
      return fs.existsSync(p) && foreign.test(fs.readFileSync(p, "utf-8"));
    });
    expect(offenders).toEqual([]);
  });
});
