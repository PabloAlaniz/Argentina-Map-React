import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Topology } from "topojson-specification";
import {
  topoToFeatures,
  buildProjection,
  pathFor,
  digitsForSize,
} from "../scripts/geometry/projection";
import {
  buildProvinces,
  buildDepartments,
  buildNeighborhoods,
  buildInsets,
  buildBicontinental,
} from "../scripts/application/build";
import { componentName, provinceCode, departmentCode, provinceOf } from "../scripts/domain/identifiers";
import { generateComponents } from "../scripts/application/generate";
import { InMemoryFileSink } from "../scripts/io/file-sink";
import {
  InMemoryBoundarySource,
  FileBoundarySource,
  type NeighborhoodBoundaries,
} from "../scripts/io/boundary-source";
import { generate } from "../scripts/generate";
import { ARGENTINA } from "../scripts/config/argentina";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(ROOT, "data", "source", "provincias.topojson");
const DEPTO_SOURCE = path.join(ROOT, "data", "source", "departamentos.topojson");
const topo = JSON.parse(fs.readFileSync(SOURCE, "utf-8")) as Topology;
const deptoTopo = JSON.parse(fs.readFileSync(DEPTO_SOURCE, "utf-8")) as Topology;
const provFc = topoToFeatures(topo);
const deptFc = topoToFeatures(deptoTopo);
const readTopo = (file: string) =>
  JSON.parse(fs.readFileSync(path.join(ROOT, "data", "source", file), "utf-8")) as Topology;
const biFc = topoToFeatures(readTopo("bicontinental.topojson"));
const hoodFc = topoToFeatures(readTopo("barrios.topojson")) as unknown as NeighborhoodBoundaries;

/** Every coordinate of a path `d`, as written (keeps the decimals). */
const coords = (d: string): string[] => d.match(/-?\d+(\.\d+)?/g) ?? [];
const maxDecimals = (d: string): number =>
  Math.max(...coords(d).map((n) => (n.split(".")[1] ?? "").length));

describe("geo pipeline", () => {
  it("loads all 24 jurisdictions from the IGN topojson", () => {
    expect(provFc.features).toHaveLength(24);
  });

  it("projects a feature into a rounded SVG path", () => {
    const projection = buildProjection(provFc, 1000);
    const d = pathFor(projection, provFc.features[0]);
    expect(d.startsWith("M")).toBe(true);
    // Coordinates live inside the 0..1000 viewBox.
    const nums = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
    expect(Math.min(...nums)).toBeGreaterThanOrEqual(-1);
    expect(Math.max(...nums)).toBeLessThanOrEqual(1001);
  });

  it("is deterministic", () => {
    expect(buildProvinces(provFc, ARGENTINA)).toEqual(buildProvinces(provFc, ARGENTINA));
  });
});

describe("buildProvinces", () => {
  const provinces = buildProvinces(provFc, ARGENTINA);

  it("emits 24 components, sorted and accent-correct", () => {
    expect(provinces).toHaveLength(24);
    const comps = provinces.map((p) => p.comp);
    expect([...comps]).toEqual([...comps].sort());
    expect(comps).toContain("EntreRíos");
    expect(comps).toContain("CiudadDeBuenosAires");
  });

  it("maps every jurisdiction in config and gives real geometry", () => {
    expect(provinces).toHaveLength(Object.keys(ARGENTINA.jurisdictions).length);
    for (const p of provinces) {
      expect(p.d.length).toBeGreaterThan(50);
      expect(p.d.startsWith("M")).toBe(true);
      expect(p.name).not.toContain("Antártida");
    }
  });
});

describe("buildDepartments", () => {
  const grouped = buildDepartments(provFc, deptFc, ARGENTINA);
  const bySlug = Object.fromEntries(grouped.map((g) => [g.slug, g]));

  it("groups all 24 provinces with the expected counts", () => {
    expect(grouped).toHaveLength(24);
    const total = grouped.reduce((n, g) => n + g.departments.length, 0);
    expect(total).toBe(528); // 529 minus Antártida (clipped)
    expect(bySlug["buenos-aires"].departments).toHaveLength(135);
    expect(bySlug["ciudad-de-buenos-aires"].departments).toHaveLength(15);
  });

  it("gives each province a fitted viewBox and unique, sorted departments", () => {
    for (const g of grouped) {
      expect(g.viewBox.split(" ")).toHaveLength(4);
      const comps = g.departments.map((d) => d.comp);
      expect(new Set(comps).size).toBe(comps.length);
      expect([...comps]).toEqual([...comps].sort());
      for (const d of g.departments) {
        expect(d.id).toMatch(/^\d{5}$/);
        expect(d.d.startsWith("M")).toBe(true);
      }
    }
  });
});

describe("adaptive precision", () => {
  it("spends decimals where the geometry is small", () => {
    expect(digitsForSize(200)).toBe(1);
    expect(digitsForSize(8)).toBe(2);
    expect(digitsForSize(1.5)).toBe(3);
  });

  it("keeps large provinces compact and gives CABA and its comunas sub-unit detail", () => {
    const byComp = Object.fromEntries(buildProvinces(provFc, ARGENTINA).map((p) => [p.comp, p]));
    expect(maxDecimals(byComp["Chubut"].d)).toBe(1);
    expect(maxDecimals(byComp["CiudadDeBuenosAires"].d)).toBe(2);
    const comunas = buildDepartments(provFc, deptFc, ARGENTINA).find(
      (g) => g.slug === "ciudad-de-buenos-aires",
    )!.departments;
    for (const comuna of comunas) expect(maxDecimals(comuna.d)).toBe(3);
    // Buenos Aires wraps CABA inside the insets, so it needs a second decimal
    // for the shared border to stay closed when magnified.
    expect(maxDecimals(byComp["BuenosAires"].d)).toBe(2);
    // The city is a real outline, not a handful of points.
    expect(coords(byComp["CiudadDeBuenosAires"].d).length).toBeGreaterThan(200);
  });

  it("scales the border width down on small province maps", () => {
    const bySlug = Object.fromEntries(
      buildDepartments(provFc, deptFc, ARGENTINA).map((g) => [g.slug, g]),
    );
    expect(bySlug["buenos-aires"].strokeWidth).toBe(0.5);
    expect(bySlug["ciudad-de-buenos-aires"].strokeWidth).toBeLessThan(0.05);
    expect(bySlug["tucuman"].strokeWidth).toBeLessThan(0.5);
  });
});

describe("buildNeighborhoods (barrios de CABA)", () => {
  const hoods = buildNeighborhoods(provFc, hoodFc, ARGENTINA)!;

  it("emits the 48 barrios with accent-correct names and their comuna", () => {
    expect(hoods.slug).toBe("ciudad-de-buenos-aires");
    expect(hoods.neighborhoods).toHaveLength(48);
    const byComp = Object.fromEntries(hoods.neighborhoods.map((n) => [n.comp, n]));
    expect(byComp["Núñez"]).toMatchObject({ name: "Núñez", id: "nunez", parent: 13 });
    expect(byComp["VillaGeneralMitre"]).toMatchObject({ id: "villa-general-mitre", parent: 11 });
    expect(byComp["Palermo"].parent).toBe(14);
    const ids = hoods.neighborhoods.map((n) => n.id);
    expect(new Set(ids).size).toBe(48);
    for (const n of hoods.neighborhoods) {
      expect(n.parent).toBeGreaterThanOrEqual(1);
      expect(n.parent).toBeLessThanOrEqual(15);
      expect(n.d.startsWith("M")).toBe(true);
    }
  });

  it("lands on top of CABA in the shared national projection", () => {
    const caba = buildDepartments(provFc, deptFc, ARGENTINA).find(
      (g) => g.slug === "ciudad-de-buenos-aires",
    )!;
    const a = hoods.viewBox.split(" ").map(Number);
    const b = caba.viewBox.split(" ").map(Number);
    // Two sources (GCBA vs IGN), same city: frames agree within 0.05 units (~200 m).
    a.forEach((n, i) => expect(Math.abs(n - b[i])).toBeLessThan(0.05));
  });
});

describe("buildInsets", () => {
  const insets = Object.fromEntries(buildInsets(provFc, ARGENTINA).map((r) => [r.key, r]));

  it("projects each window into national-map units around CABA", () => {
    expect(Object.keys(insets).sort()).toEqual(["amba", "caba"]);
    const [ax, ay, aw, ah] = insets.amba.viewBox;
    const [cx, cy, cw, ch] = insets.caba.viewBox;
    // CABA sits inside the AMBA window, which sits inside the map.
    expect(cx).toBeGreaterThan(ax);
    expect(cy).toBeGreaterThan(ay);
    expect(cx + cw).toBeLessThan(ax + aw);
    expect(cy + ch).toBeLessThan(ay + ah);
    expect(ax).toBeGreaterThan(0);
    expect(ax + aw).toBeLessThan(1000);
  });

  it("parks the default inset clear of the mainland", () => {
    const [x, y, w] = insets.amba.placement;
    const [, , aw, ah] = insets.amba.viewBox;
    expect(x + w).toBeLessThanOrEqual(1000);
    expect(y + (w * ah) / aw).toBeLessThanOrEqual(1000);
  });
});

describe("buildBicontinental", () => {
  const bi = buildBicontinental(biFc, ARGENTINA)!;
  const byComp = Object.fromEntries(bi.components.map((c) => [c.comp, c]));

  it("emits the 24 jurisdictions plus Antártida and the South Atlantic islands", () => {
    expect(bi.components).toHaveLength(26);
    expect(byComp["AntártidaArgentina"].name).toBe("Antártida Argentina");
    expect(byComp["IslasDelAtlánticoSur"].name).toBe("Islas del Atlántico Sur");
    expect(byComp["TierraDelFuego"]).toBeTruthy();
  });

  it("fits a tall viewBox that reaches the South Pole", () => {
    const [x, y, w, h] = bi.viewBox.split(" ").map(Number);
    expect([x, y, w]).toEqual([0, 0, 1000]);
    expect(h).toBeGreaterThan(2000);
    const ys = (comp: string) =>
      [...byComp[comp].d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map((m) => Number(m[2]));
    // Antártida lies below (south of) the island of Tierra del Fuego…
    expect(Math.min(...ys("AntártidaArgentina"))).toBeGreaterThan(Math.max(...ys("TierraDelFuego")));
    // …and runs to the bottom edge, where the sector's meridians meet.
    expect(Math.max(...ys("AntártidaArgentina"))).toBeGreaterThan(h - 2);
  });
});

describe("generateComponents (in-memory, no disk)", () => {
  it("writes barrios, insets and the bicontinental map when their data is provided", () => {
    const sink = new InMemoryFileSink();
    const source = new InMemoryBoundarySource(provFc, deptFc, {
      bicontinental: biFc,
      neighborhoods: hoodFc,
    });
    const res = generateComponents(ARGENTINA, source, sink);

    expect(res).toMatchObject({ code: 0, neighborhoods: 48, bicontinental: 26 });
    expect(sink.files.get("recuadros.ts")).toContain("amba:");
    expect(sink.files.get("jurisdicciones.ts")).toContain('Córdoba: { name: "Córdoba", iso: "AR-X", indec: "14"');
    const geo = sink.files.get("geo/data.ts")!;
    expect(geo).toContain("export const MERCATOR");
    expect(geo).toContain('"06035": { name: "Avellaneda", province: "BuenosAires"');
    const registry = sink.files.get("provincias/registry.ts")!;
    expect(registry).toContain("export const PROVINCE_COMPONENTS");
    expect(geo).toContain("export const PROVINCE_BORDERS");
    expect(sink.files.get("equiarea/index.ts")).toContain("export const EQUIAREA_SET");
    expect(sink.exists("equiarea/MapaArgentinaEquiarea.tsx")).toBe(true);
    expect(sink.files.get("grilla/index.ts")).toContain("export const GRILLA_SET");
    expect([...sink.files.keys()].filter((k) => /^grilla\/[^/]+\.tsx$/.test(k))).toHaveLength(25);
    // The registry is internal: the public provinces index must not expose it.
    expect(sink.files.get("provincias/index.ts")).not.toContain("registry");
    expect(sink.exists("barrios/ciudad-de-buenos-aires/Palermo.tsx")).toBe(true);
    expect(sink.files.get("barrios/ciudad-de-buenos-aires/data.ts")).toContain(
      'Palermo: { id: "palermo", name: "Palermo", comuna: 14 }',
    );
    const barriosIndex = sink.files.get("barrios/ciudad-de-buenos-aires/index.ts")!;
    expect(barriosIndex).toContain("MapaCiudadDeBuenosAiresBarrios");
    expect(barriosIndex).toContain("BARRIOS");
    expect(sink.files.get("bicontinental/MapaArgentinaBicontinental.tsx")).toContain(
      "<AntártidaArgentina />",
    );
    expect(sink.files.get("bicontinental/index.ts")).toContain("BICONTINENTAL_VIEWBOX");
  });

  it("still emits the inset windows, and nothing else optional, without the extra data", () => {
    const sink = new InMemoryFileSink();
    const res = generateComponents(ARGENTINA, new InMemoryBoundarySource(provFc, deptFc), sink);
    expect(res).toMatchObject({ code: 0, neighborhoods: 0, bicontinental: 0 });
    expect(sink.exists("recuadros.ts")).toBe(true);
    const keys = [...sink.files.keys()];
    expect(keys.some((k) => k.startsWith("barrios/") || k.startsWith("bicontinental/"))).toBe(false);
  });

  it("writes the full first- and second-level tree into the sink", () => {
    const sink = new InMemoryFileSink();
    const res = generateComponents(ARGENTINA, new InMemoryBoundarySource(provFc, deptFc), sink);

    expect(res).toMatchObject({ code: 0, provinces: 24, departments: 528 });
    expect(sink.exists("ProvinceBase.tsx")).toBe(true);
    expect(sink.exists("MapaArgentina.tsx")).toBe(true);
    expect(sink.exists("provincias/index.ts")).toBe(true);

    const mapa = sink.files.get("MapaArgentina.tsx")!;
    expect(mapa).toContain('viewBox="0 0 1000 1000"');
    expect(mapa).toContain("<BuenosAires />");

    const pba = [...sink.files.keys()].filter(
      (k) => k.startsWith("departamentos/buenos-aires/") && k.endsWith(".tsx") && !k.includes("/Mapa"),
    );
    expect(pba).toHaveLength(135);
    expect(sink.files.get("departamentos/buenos-aires/index.ts")).toContain("MapaBuenosAires");
  });

  it("skips the second level when no departments are provided", () => {
    const sink = new InMemoryFileSink();
    const res = generateComponents(ARGENTINA, new InMemoryBoundarySource(provFc, null), sink);
    expect(res).toMatchObject({ code: 0, provinces: 24, departments: 0 });
    expect([...sink.files.keys()].some((k) => k.startsWith("departamentos/"))).toBe(false);
  });

  it("returns 1 when first-level data is missing", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "amr-empty-"));
    try {
      const res = generateComponents(ARGENTINA, new FileBoundarySource(dir), new InMemoryFileSink());
      expect(res.code).toBe(1);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("generate (filesystem composition root)", () => {
  let dir: string;

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "amr-"));
    fs.mkdirSync(path.join(dir, "data", "source"), { recursive: true });
    fs.copyFileSync(SOURCE, path.join(dir, "data", "source", "provincias.topojson"));
    fs.copyFileSync(DEPTO_SOURCE, path.join(dir, "data", "source", "departamentos.topojson"));
    for (const f of ["bicontinental.topojson", "barrios.topojson"]) {
      fs.copyFileSync(path.join(ROOT, "data", "source", f), path.join(dir, "data", "source", f));
    }
  });

  it("writes the barrios and bicontinental trees from disk", () => {
    expect(generate(dir)).toBe(0);
    const barrios = fs.readdirSync(path.join(dir, "src/barrios/ciudad-de-buenos-aires"));
    // 48 barrios + map wrapper + data + index.
    expect(barrios).toHaveLength(51);
    expect(fs.readdirSync(path.join(dir, "src/bicontinental"))).toHaveLength(28);
    expect(fs.existsSync(path.join(dir, "src/recuadros.ts"))).toBe(true);
  });

  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

  it("writes the full component tree", () => {
    expect(generate(dir)).toBe(0);
    expect(fs.existsSync(path.join(dir, "src/ProvinceBase.tsx"))).toBe(true);
    expect(fs.existsSync(path.join(dir, "src/provincias/index.ts"))).toBe(true);
    expect(fs.readdirSync(path.join(dir, "src/provincias")).filter((f) => f.endsWith(".tsx")))
      .toHaveLength(24);

    const mapa = fs.readFileSync(path.join(dir, "src/MapaArgentina.tsx"), "utf-8");
    expect(mapa).toContain('viewBox="0 0 1000 1000"');
    expect(mapa).toContain("<BuenosAires />");
  });

  it("writes the departamentos tree (135 partidos for PBA)", () => {
    expect(generate(dir)).toBe(0);
    const pbaDir = path.join(dir, "src/departamentos/buenos-aires");
    expect(fs.readdirSync(pbaDir).filter((f) => f.endsWith(".tsx") && !f.startsWith("Mapa")))
      .toHaveLength(135);
    const idx = fs.readFileSync(path.join(pbaDir, "index.ts"), "utf-8");
    expect(idx).toContain("MapaBuenosAires");
  });

  it("returns 1 when the source data is missing", () => {
    fs.rmSync(path.join(dir, "data", "source", "provincias.topojson"));
    expect(generate(dir)).toBe(1);
  });
});

describe("package exports", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf-8"));

  it("exposes a subpath for every province slug", () => {
    for (const { slug } of Object.values(ARGENTINA.jurisdictions)) {
      expect(pkg.exports[`./departamentos/${slug}`]).toBeTruthy();
    }
    // No stray departamentos exports beyond the 24 provinces.
    const deptExports = Object.keys(pkg.exports).filter((k) => k.startsWith("./departamentos/"));
    expect(deptExports).toHaveLength(Object.keys(ARGENTINA.jurisdictions).length);
  });

  it("exposes the root, interactive and geo entry points", () => {
    expect(pkg.exports["."]).toBeTruthy();
    expect(pkg.exports["./interactive"]).toBeTruthy();
    expect(pkg.exports["./geo"]).toBeTruthy();
    expect(pkg.exports[`./${ARGENTINA.equalArea!.dir}`]).toBeTruthy();
    expect(pkg.exports[`./${ARGENTINA.tileGrid!.dir}`]).toBeTruthy();
  });

  it("exposes the bicontinental map and the barrios of the configured jurisdiction", () => {
    expect(pkg.exports[`./${ARGENTINA.bicontinental!.dir}`]).toBeTruthy();
    const { dir, jurisdiction } = ARGENTINA.neighborhoods!;
    const { slug } = ARGENTINA.jurisdictions[jurisdiction];
    expect(Object.keys(pkg.exports).filter((k) => k.startsWith(`./${dir}/`))).toEqual([
      `./${dir}/${slug}`,
    ]);
  });

  it("points every subpath at the matching dist files, dual-format with types", () => {
    for (const [key, entry] of Object.entries<Record<string, Record<string, string>>>(
      pkg.exports,
    )) {
      const base = key === "." ? "./dist" : `./dist/${key.slice(2)}`;
      expect(entry.import).toEqual({ types: `${base}/index.d.ts`, default: `${base}/index.js` });
      expect(entry.require).toEqual({
        types: `${base}/index.d.cts`,
        default: `${base}/index.cjs`,
      });
    }
  });

  it("ships a source entry for every exported subpath", () => {
    for (const key of Object.keys(pkg.exports)) {
      const rel = key === "." ? "src/index.ts" : `src/${key.slice(2)}/index.ts`;
      expect(fs.existsSync(path.join(ROOT, rel)), rel).toBe(true);
    }
  });
});

describe("identifiers (branded value objects)", () => {
  it("derives a province code from a department code via provinceOf", () => {
    expect(provinceOf(departmentCode("06035"))).toBe("06");
    expect(provinceOf(departmentCode("02007"))).toBe("02");
  });

  it("rejects malformed codes", () => {
    expect(() => provinceCode("6")).toThrow();
    expect(() => provinceCode("abc")).toThrow();
    expect(() => departmentCode("06")).toThrow();
  });

  it("componentName sanitizes punctuation and keeps accents", () => {
    expect(componentName("Cnel. Pringles")).toBe("CnelPringles");
    expect(componentName("General San Martín")).toBe("GeneralSanMartín");
    expect(componentName("O'Higgins")).toBe("OHiggins");
    expect(componentName("Comuna 6")).toBe("Comuna6");
  });

  it("componentName prefixes identifiers that would start with a digit", () => {
    expect(componentName("1 de Mayo")).toBe("_1DeMayo");
  });
});
