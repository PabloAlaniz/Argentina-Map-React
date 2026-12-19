import { describe, it, expect } from "vitest";
import * as AR from "../src";
import { PROVINCE_DATA, getProvinceData } from "../src/interactive/province-data";
import { parseHex, toHex, mix, samplePalette } from "../src/interactive/color";
import { createChoropleth, DEFAULT_PALETTE } from "../src/interactive/choropleth";
import {
  IDENTITY_TRANSFORM,
  clampScale,
  panBy,
  transformToMatrix,
  zoomAround,
} from "../src/interactive/zoom";

describe("color helpers", () => {
  it("parses #rgb and #rrggbb to the same triplet", () => {
    expect(parseHex("#fff")).toEqual([255, 255, 255]);
    expect(parseHex("#ffffff")).toEqual([255, 255, 255]);
    expect(parseHex("#000000")).toEqual([0, 0, 0]);
    expect(parseHex("#1e3a8a")).toEqual([30, 58, 138]);
  });

  it("round-trips through toHex", () => {
    expect(toHex(parseHex("#1e3a8a"))).toBe("#1e3a8a");
  });

  it("mixes endpoints and clamps t", () => {
    expect(mix("#000000", "#ffffff", 0)).toBe("#000000");
    expect(mix("#000000", "#ffffff", 1)).toBe("#ffffff");
    expect(mix("#000000", "#ffffff", 0.5)).toBe("#808080");
    expect(mix("#000000", "#ffffff", 2)).toBe("#ffffff"); // clamped
    expect(mix("#000000", "#ffffff", -1)).toBe("#000000"); // clamped
  });

  it("samples a multi-stop palette at its stops", () => {
    const stops = ["#000000", "#808080", "#ffffff"];
    expect(samplePalette(stops, 0)).toBe("#000000");
    expect(samplePalette(stops, 0.5)).toBe("#808080");
    expect(samplePalette(stops, 1)).toBe("#ffffff");
    expect(samplePalette([], 0.5)).toBe("#000000");
    expect(samplePalette(["#abcabc"], 0.5)).toBe("#abcabc");
  });
});

describe("createChoropleth", () => {
  it("derives the domain from the data when omitted", () => {
    const scale = createChoropleth({ data: { a: 10, b: 30, c: 20 } });
    expect(scale.domain).toEqual([10, 30]);
  });

  it("honors an explicit domain", () => {
    const scale = createChoropleth({ domain: [0, 100] });
    expect(scale.domain).toEqual([0, 100]);
  });

  it("maps the low end to the first stop and the high end to the last", () => {
    const colors = ["#000000", "#ffffff"];
    const scale = createChoropleth({ domain: [0, 100], colors });
    expect(scale(0)).toBe("#000000");
    expect(scale(100)).toBe("#ffffff");
    expect(scale(50)).toBe("#808080");
  });

  it("returns the unknown color for null / undefined / NaN", () => {
    const scale = createChoropleth({ domain: [0, 10], unknownColor: "#eeeeee" });
    expect(scale(null)).toBe("#eeeeee");
    expect(scale(undefined)).toBe("#eeeeee");
    expect(scale(Number.NaN)).toBe("#eeeeee");
  });

  it("clamps out-of-domain values", () => {
    const colors = ["#000000", "#ffffff"];
    const scale = createChoropleth({ domain: [0, 100], colors });
    expect(scale(-50)).toBe("#000000");
    expect(scale(500)).toBe("#ffffff");
  });

  it("avoids divide-by-zero on flat data", () => {
    const scale = createChoropleth({ data: { a: 5, b: 5 } });
    expect(scale.domain).toEqual([5, 6]);
    expect(scale(5)).toMatch(/^#[0-9a-f]{6}$/);
  });

  it("produces discrete bins when steps is set", () => {
    const scale = createChoropleth({ domain: [0, 100], steps: 5 });
    expect(scale.discrete).toBe(true);
    expect(scale.bins).toHaveLength(5);
    expect(scale.bins[0]).toMatchObject({ from: 0, to: 20 });
    expect(scale.bins[4]).toMatchObject({ from: 80, to: 100 });
    // Values inside the same bucket get the same color.
    expect(scale(0)).toBe(scale(19));
    expect(scale(0)).not.toBe(scale(99));
  });

  it("still exposes 5 legend bins for a continuous scale", () => {
    const scale = createChoropleth({ domain: [0, 10] });
    expect(scale.discrete).toBe(false);
    expect(scale.bins).toHaveLength(5);
    expect(scale.gradientCss).toContain("linear-gradient");
  });

  it("falls back to the default palette", () => {
    const scale = createChoropleth({ domain: [0, 1] });
    expect(scale.gradientCss).toContain(DEFAULT_PALETTE[0]);
    expect(scale.gradientCss).toContain(DEFAULT_PALETTE[DEFAULT_PALETTE.length - 1]);
  });
});

describe("zoom/pan math", () => {
  it("clampScale keeps k within bounds", () => {
    expect(clampScale(0.2, 1, 8)).toBe(1);
    expect(clampScale(100, 1, 8)).toBe(8);
    expect(clampScale(3, 1, 8)).toBe(3);
  });

  it("panBy shifts translation, not scale", () => {
    expect(panBy({ x: 5, y: 5, k: 2 }, 3, -1)).toEqual({ x: 8, y: 4, k: 2 });
  });

  it("zoomAround keeps the pivot fixed on screen", () => {
    const t = { x: 10, y: -4, k: 1.5 };
    const [px, py] = [120, 80];
    const next = zoomAround(t, px, py, 2, 1, 8);
    // The content point under the pivot must map to the same screen pivot.
    const c = { x: (px - t.x) / t.k, y: (py - t.y) / t.k };
    expect(next.x + next.k * c.x).toBeCloseTo(px, 6);
    expect(next.y + next.k * c.y).toBeCloseTo(py, 6);
  });

  it("zoomAround respects scale bounds", () => {
    expect(zoomAround(IDENTITY_TRANSFORM, 0, 0, 100, 1, 8).k).toBe(8);
    expect(zoomAround({ x: 0, y: 0, k: 1 }, 0, 0, 0.01, 1, 8).k).toBe(1);
  });

  it("transformToMatrix rounds to a stable string", () => {
    expect(transformToMatrix({ x: 1.23456789, y: -2, k: 1.5 })).toBe(
      "translate(1.2346 -2) scale(1.5)",
    );
  });
});

describe("province data", () => {
  const provinceNames = Object.keys(AR).filter(
    (k) => k !== "MapaArgentina" && k !== "ProvinceBase",
  );

  it("covers exactly the 24 exported provinces (stays in sync)", () => {
    expect(provinceNames).toHaveLength(24);
    expect(new Set(Object.keys(PROVINCE_DATA))).toEqual(new Set(provinceNames));
  });

  it("has well-formed fields", () => {
    for (const d of Object.values(PROVINCE_DATA)) {
      expect(d.iso).toMatch(/^AR-[A-Z]$/);
      expect(d.indec).toMatch(/^\d{2}$/);
      expect(d.slug).toMatch(/^[a-z0-9-]+$/);
      expect(d.population).toBeGreaterThan(0);
      expect(d.capital.length).toBeGreaterThan(0);
    }
  });

  it("has unique INDEC and ISO codes", () => {
    const indec = Object.values(PROVINCE_DATA).map((d) => d.indec);
    const iso = Object.values(PROVINCE_DATA).map((d) => d.iso);
    expect(new Set(indec).size).toBe(24);
    expect(new Set(iso).size).toBe(24);
  });

  it("looks up by component name", () => {
    expect(getProvinceData("BuenosAires")?.capital).toBe("La Plata");
    expect(getProvinceData("TierraDelFuego")?.iso).toBe("AR-V");
    expect(getProvinceData("Nope")).toBeUndefined();
  });
});
