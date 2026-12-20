/**
 * Transformation: projected boundaries → component models. Pure given the
 * FeatureCollections; the d3-geo projection is deterministic math.
 *
 * Every level shares one projection fitted to the provinces, so the national
 * map, provinces and departments all align pixel-for-pixel.
 */
import {
  adaptivePathFor,
  bordersFor,
  boundsFor,
  buildConicProjection,
  buildProjection,
  buildTransverseProjection,
} from "../geometry/projection";
import { placementFor } from "../geometry/placement";
import { componentName, departmentCode, provinceOf } from "../domain/identifiers";
import type { GeoProjection } from "d3-geo";
import type { Feature } from "geojson";
import type { Boundaries, NeighborhoodBoundaries } from "../io/boundary-source";
import type {
  BicontinentalMap,
  CountryConfig,
  DepartmentComponent,
  DepartmentGeometry,
  EqualAreaMap,
  GeoDataset,
  Point,
  TileGridMap,
  InsetRegion,
  JurisdictionNeighborhoods,
  NeighborhoodComponent,
  ProvinceComponent,
  ProvinceDepartments,
} from "../domain/model";

/** Default border width of a region, in map units (see ProvinceBase). */
const BASE_STROKE = 0.5;

/**
 * viewBox fitted to projected bounds with a 2% margin, plus a border width in
 * proportion: a province a few units wide would drown under 0.5-unit borders.
 */
function fitView(bounds: [[number, number], [number, number]]): {
  viewBox: string;
  strokeWidth: number;
} {
  const [[x0, y0], [x1, y1]] = bounds;
  const size = Math.max(x1 - x0, y1 - y0);
  const pad = size * 0.02;
  // Small maps need more decimals or the frame itself gets coarse.
  const k = size >= 12 ? 10 : 1000;
  const r = (n: number) => Math.round(n * k) / k;
  return {
    viewBox: `${r(x0 - pad)} ${r(y0 - pad)} ${r(x1 - x0 + pad * 2)} ${r(y1 - y0 + pad * 2)}`,
    strokeWidth: Math.min(BASE_STROKE, Math.round((size / 400) * 1000) / 1000),
  };
}

/**
 * Regions that show up inside an inset get magnified many times over, so even
 * the big ones (Buenos Aires province around CABA) need a second decimal or a
 * visible gap opens along the shared border.
 */
function insetDigits(config: CountryConfig, projection: GeoProjection) {
  const windows = Object.values(config.insets ?? {}).map(({ bbox }) => {
    const [x0, y0] = projection([bbox[0], bbox[3]])!;
    const [x1, y1] = projection([bbox[2], bbox[1]])!;
    return [x0, y0, x1, y1] as const;
  });
  return (f: Feature): number => {
    const [[a0, b0], [a1, b1]] = boundsFor(projection, f);
    return windows.some(([x0, y0, x1, y1]) => a0 < x1 && a1 > x0 && b0 < y1 && b1 > y0) ? 2 : 1;
  };
}

const byComp = (a: { comp: string }, b: { comp: string }): number =>
  a.comp < b.comp ? -1 : a.comp > b.comp ? 1 : 0;

/** Project the provinces into a sorted, stable list of components to emit. */
export function buildProvinces(provinces: Boundaries, config: CountryConfig): ProvinceComponent[] {
  const projection = buildProjection(provinces, config.viewSize);
  const minDigits = insetDigits(config, projection);

  const out: ProvinceComponent[] = [];
  for (const f of provinces.features) {
    const meta = config.jurisdictions[f.properties.in1];
    if (!meta) {
      console.warn("⚠️  Sin mapeo para", f.properties.in1, f.properties.nam);
      continue;
    }
    const d = adaptivePathFor(projection, f, minDigits(f));
    if (!d) {
      console.warn("⚠️  Geometría vacía para", meta.comp);
      continue;
    }
    out.push({ comp: meta.comp.normalize("NFC"), name: meta.name.normalize("NFC"), d });
  }
  return out.sort(byComp);
}

/**
 * Group departments by province, projected with the SAME projection as the
 * provinces, each province carrying a viewBox fitted to its own bounds.
 */
export function buildDepartments(
  provinces: Boundaries,
  departments: Boundaries,
  config: CountryConfig,
): ProvinceDepartments[] {
  const projection = buildProjection(provinces, config.viewSize);
  const minDigits = insetDigits(config, projection);

  // Province bounds → per-province viewBox + border width.
  const viewByCode = new Map<string, ReturnType<typeof fitView>>();
  for (const f of provinces.features) {
    viewByCode.set(f.properties.in1, fitView(boundsFor(projection, f)));
  }

  const byCode = new Map<string, DepartmentComponent[]>();
  for (const f of departments.features) {
    // Branded codes make the province ↔ department slice type-safe (see identifiers.ts).
    const prov = provinceOf(departmentCode(f.properties.in1));
    if (!config.jurisdictions[prov]) continue;
    const d = adaptivePathFor(projection, f, minDigits(f));
    if (!d) continue;
    const list = byCode.get(prov) ?? [];
    list.push({
      comp: componentName(f.properties.nam),
      name: f.properties.nam.normalize("NFC"),
      id: f.properties.in1,
      d,
    });
    byCode.set(prov, list);
  }

  const result: ProvinceDepartments[] = [];
  for (const [code, meta] of Object.entries(config.jurisdictions)) {
    const deps = byCode.get(code);
    if (!deps || deps.length === 0) continue;
    result.push({
      slug: meta.slug,
      province: meta.comp.normalize("NFC"),
      name: meta.name.normalize("NFC"),
      viewBox: viewByCode.get(code)?.viewBox ?? `0 0 ${config.viewSize} ${config.viewSize}`,
      strokeWidth: viewByCode.get(code)?.strokeWidth ?? BASE_STROKE,
      departments: deps.sort(byComp),
    });
  }
  return result.sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
}

/**
 * Third level (barrios), projected with the SAME national projection so they
 * sit exactly over their jurisdiction on any map or inset.
 */
export function buildNeighborhoods(
  provinces: Boundaries,
  neighborhoods: NeighborhoodBoundaries,
  config: CountryConfig,
): JurisdictionNeighborhoods | null {
  const cfg = config.neighborhoods;
  if (!cfg) return null;
  const meta = config.jurisdictions[cfg.jurisdiction];
  if (!meta) return null;
  const projection = buildProjection(provinces, config.viewSize);

  const items: NeighborhoodComponent[] = [];
  for (const f of neighborhoods.features) {
    const d = adaptivePathFor(projection, f);
    if (!d) continue;
    const name = (cfg.names[f.properties.nam] ?? f.properties.nam).normalize("NFC");
    items.push({
      comp: componentName(name),
      name,
      id: slugify(name),
      parent: f.properties.comuna,
      d,
    });
  }
  if (items.length === 0) return null;

  return {
    slug: meta.slug,
    province: meta.comp.normalize("NFC"),
    ...fitView(boundsFor(projection, neighborhoods)),
    neighborhoods: items.sort(byComp),
  };
}

/** `"Villa General Mitre"` → `"villa-general-mitre"` (accents folded). */
function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Project each configured inset window into national-map units. */
export function buildInsets(provinces: Boundaries, config: CountryConfig): InsetRegion[] {
  const projection = buildProjection(provinces, config.viewSize);
  const r = (n: number) => Math.round(n * 100) / 100;
  return Object.entries(config.insets ?? {})
    .map(([key, { label, bbox, placement }]): InsetRegion => {
      // Mercator keeps a lon/lat box rectangular: two corners are enough.
      const [x0, y0] = projection([bbox[0], bbox[3]])!;
      const [x1, y1] = projection([bbox[2], bbox[1]])!;
      return { key, label, viewBox: [r(x0), r(y0), r(x1 - x0), r(y1 - y0)], placement };
    })
    .sort((a, b) => (a.key < b.key ? -1 : 1));
}

/**
 * The bicontinental map: every territory in one transverse Mercator at a
 * uniform scale, so Antártida keeps its true proportion to the mainland.
 */
export function buildBicontinental(
  boundaries: Boundaries,
  config: CountryConfig,
): BicontinentalMap | null {
  const cfg = config.bicontinental;
  if (!cfg) return null;
  const { projection, height } = buildTransverseProjection(
    boundaries,
    cfg.viewWidth,
    cfg.centralMeridian,
  );

  const components: ProvinceComponent[] = [];
  for (const f of boundaries.features) {
    const meta = config.jurisdictions[f.properties.in1] ?? cfg.extra[f.properties.in1];
    if (!meta) {
      console.warn("⚠️  Sin mapeo bicontinental para", f.properties.in1, f.properties.nam);
      continue;
    }
    const d = adaptivePathFor(projection, f);
    if (!d) continue;
    components.push({ comp: meta.comp.normalize("NFC"), name: meta.name.normalize("NFC"), d });
  }
  if (components.length === 0) return null;
  return { viewBox: `0 0 ${cfg.viewWidth} ${height}`, components: components.sort(byComp) };
}

const round6 = (n: number): number => Math.round(n * 1e6) / 1e6;

/**
 * The geometry dataset behind the `geo` subpath: the shared projection's
 * constants (so consumers can project lon/lat themselves) plus, per region,
 * the path, centroid, label point and bbox — in the same units as the
 * components, so markers and labels line up with the map.
 */
export function buildGeo(
  provinces: Boundaries,
  departments: Boundaries | null,
  config: CountryConfig,
): GeoDataset {
  const projection = buildProjection(provinces, config.viewSize);
  const [tx, ty] = projection.translate();

  const paths = new Map(buildProvinces(provinces, config).map((p) => [p.comp, p.d]));
  const provinceGeo = provinces.features
    .map((f) => ({ f, meta: config.jurisdictions[f.properties.in1] }))
    .filter(({ meta }) => meta && paths.has(meta.comp.normalize("NFC")))
    .map(({ f, meta }) => {
      const comp = meta.comp.normalize("NFC");
      return { comp, d: paths.get(comp)!, ...placementFor(projection, f) };
    })
    .sort(byComp);

  const departmentGeo: DepartmentGeometry[] = [];
  for (const f of departments?.features ?? []) {
    const meta = config.jurisdictions[provinceOf(departmentCode(f.properties.in1))];
    if (!meta) continue;
    const placement = placementFor(projection, f);
    if (!placement.bbox.every(Number.isFinite)) continue; // empty geometry
    departmentGeo.push({
      id: f.properties.in1,
      name: f.properties.nam.normalize("NFC"),
      province: meta.comp.normalize("NFC"),
      ...placement,
    });
  }
  departmentGeo.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

  return {
    viewSize: config.viewSize,
    borders: bordersFor(projection, provinces),
    callouts: projectCallouts(projection, config),
    // Rounded so the emitted constants don't flicker with last-ulp float
    // differences between runtimes (the CI drift check runs on several Nodes).
    mercator: { scale: round6(projection.scale()), translate: [round6(tx), round6(ty)] },
    provinces: provinceGeo,
    departments: departmentGeo,
  };
}

/** Callout positions (lon/lat in the config) projected, keyed by component name. */
function projectCallouts(projection: GeoProjection, config: CountryConfig): Record<string, Point> {
  const out: Record<string, Point> = {};
  for (const [code, lonLat] of Object.entries(config.callouts ?? {})) {
    const meta = config.jurisdictions[code];
    if (!meta) throw new Error(`callout para un código desconocido: ${code}`);
    const [x, y] = projection([lonLat[0], lonLat[1]])!;
    out[meta.comp.normalize("NFC")] = [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
  }
  return out;
}

/**
 * The national map again, in a conic equal-area projection: same frame
 * (continental sector + Islas Malvinas), same square viewBox, but every region
 * keeps its true relative area — what a choropleth should be read on.
 */
export function buildEqualArea(provinces: Boundaries, config: CountryConfig): EqualAreaMap | null {
  const cfg = config.equalArea;
  if (!cfg) return null;
  const { projection, params } = buildConicProjection(
    provinces,
    config.viewSize,
    cfg.parallels,
    cfg.centralMeridian,
  );

  const components: EqualAreaMap["components"] = [];
  const labelPoints: Record<string, Point> = {};
  for (const f of provinces.features) {
    const meta = config.jurisdictions[f.properties.in1];
    if (!meta) continue;
    const d = adaptivePathFor(projection, f);
    if (!d) continue;
    const comp = meta.comp.normalize("NFC");
    components.push({ comp, name: meta.name.normalize("NFC"), d });
    labelPoints[comp] = placementFor(projection, f).labelPoint;
  }
  return {
    viewBox: `0 0 ${config.viewSize} ${config.viewSize}`,
    params: {
      parallels: params.parallels,
      rotate: params.rotate,
      scale: round6(params.scale),
      dx: round6(params.dx),
      dy: round6(params.dy),
    },
    components: components.sort(byComp),
    labelPoints,
    callouts: projectCallouts(projection, config),
    borders: bordersFor(projection, provinces),
  };
}

/**
 * One equal square per jurisdiction, roughly where it is. No projection: the
 * layout is the config's \`[column, row]\` table, validated here (every
 * jurisdiction placed exactly once, no two in the same cell).
 */
export function buildTileGrid(config: CountryConfig): TileGridMap | null {
  const cfg = config.tileGrid;
  if (!cfg) return null;
  const codes = Object.keys(config.jurisdictions);
  const missing = codes.filter((c) => !cfg.tiles[c]);
  const unknown = Object.keys(cfg.tiles).filter((c) => !config.jurisdictions[c]);
  if (missing.length || unknown.length) {
    throw new Error(`grilla incompleta: faltan [${missing}] / sobran [${unknown}]`);
  }
  const seen = new Set<string>();
  let cols = 0;
  let rows = 0;
  const tiles = codes.map((code) => {
    const [c, r] = cfg.tiles[code];
    if (seen.has(`${c},${r}`)) throw new Error(`grilla: celda [${c}, ${r}] repetida`);
    seen.add(`${c},${r}`);
    cols = Math.max(cols, c + 1);
    rows = Math.max(rows, r + 1);
    const meta = config.jurisdictions[code];
    const x = c * cfg.cell + cfg.gap / 2;
    const y = r * cfg.cell + cfg.gap / 2;
    const side = cfg.cell - cfg.gap;
    return {
      comp: meta.comp.normalize("NFC"),
      name: meta.name.normalize("NFC"),
      d: `M${x} ${y}H${x + side}V${y + side}H${x}Z`,
      center: [x + side / 2, y + side / 2] as Point,
    };
  });
  return {
    viewBox: `0 0 ${cols * cfg.cell} ${rows * cfg.cell}`,
    tiles: tiles.sort(byComp),
  };
}
