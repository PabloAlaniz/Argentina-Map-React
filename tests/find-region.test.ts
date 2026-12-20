/**
 * `findRegion` (point-in-polygon over the published paths) and the data
 * version that pins which boundaries a build draws.
 */
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  findRegion,
  findRegionAt,
  PROVINCE_GEOMETRY,
  PROVINCE_KEYS,
  DATA_VERSION,
  DATA_SOURCES,
} from "../src/geo";
import { FileBoundarySource } from "../scripts/io/boundary-source";
import { MALVINAS_REFERENCE_POINTS } from "../scripts/geometry/malvinas";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

describe("findRegion", () => {
  it.each([
    [[-64.18, -31.42], "Córdoba"], // Córdoba capital
    [[-58.3816, -34.6037], "CiudadDeBuenosAires"], // Obelisco
    [[-57.95, -34.92], "BuenosAires"], // La Plata
    [[-65.2, -26.82], "Tucumán"],
    [[-68.3, -54.8], "TierraDelFuego"], // Ushuaia
    [[-69.22, -51.62], "SantaCruz"], // Río Gallegos
    [[-68.84, -32.89], "Mendoza"],
  ] as const)("%j → %s", (lonLat, key) => {
    expect(findRegion(lonLat)).toBe(key);
  });

  it.each(Object.entries(MALVINAS_REFERENCE_POINTS))(
    "%s (Islas Malvinas) is in Tierra del Fuego",
    (_island, lonLat) => {
      expect(findRegion([lonLat[0], lonLat[1]])).toBe("TierraDelFuego");
    },
  );

  it.each([
    [[-56.16, -34.9]], // Montevideo
    [[-70.65, -33.45]], // Santiago de Chile
    [[-57.6, -25.3]], // Asunción
    [[-55, -40]], // Mar Argentino
  ] as const)("%j is outside every jurisdiction", (lonLat) => {
    expect(findRegion(lonLat)).toBeNull();
  });

  it("finds every region at its own label point", () => {
    for (const key of PROVINCE_KEYS) {
      expect(findRegionAt(PROVINCE_GEOMETRY[key].labelPoint)).toBe(key);
    }
  });

  it("is null outside the viewBox", () => {
    expect(findRegionAt([-10, -10])).toBeNull();
    expect(findRegionAt([2000, 500])).toBeNull();
  });
});

describe("DATA_VERSION", () => {
  it("is <date>+<8 hex digest>", () => {
    expect(DATA_VERSION).toMatch(/^\d{4}-\d{2}-\d{2}\+[0-9a-f]{8}$/);
    expect(DATA_VERSION.startsWith(DATA_SOURCES.date)).toBe(true);
  });

  it("matches the digest of the committed source data", () => {
    const p = new FileBoundarySource(path.join(ROOT, "data", "source")).provenance();
    expect(p).not.toBeNull();
    expect(DATA_VERSION).toBe(`${p!.date}+${p!.digest}`);
  });

  it("names its sources", () => {
    expect(DATA_SOURCES.sources.map((s) => s.id)).toEqual(["ign", "gcba"]);
    for (const s of DATA_SOURCES.sources) expect(s.url).toMatch(/^https:\/\//);
  });

  it("has an entry at the top of DATA_CHANGELOG.md", () => {
    const log = fs.readFileSync(path.join(ROOT, "DATA_CHANGELOG.md"), "utf-8");
    const first = /^## (.+)$/m.exec(log)?.[1];
    expect(first, "add the new data version to DATA_CHANGELOG.md").toBe(DATA_VERSION);
  });
});
