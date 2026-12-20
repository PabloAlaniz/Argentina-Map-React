/**
 * The generator use case. Depends only on ports (`BoundarySource`, `FileSink`)
 * and pure collaborators (build, emitter) — never on the filesystem directly,
 * so it runs identically against disk or an in-memory sink.
 */
import {
  buildBicontinental,
  buildDepartments,
  buildEqualArea,
  buildGeo,
  buildTileGrid,
  buildInsets,
  buildNeighborhoods,
  buildProvinces,
} from "./build";
import { createReactEmitter } from "../emit/react";
import { MissingBoundaryData, type BoundarySource, type Boundaries } from "../io/boundary-source";
import type { FileSink } from "../io/file-sink";
import type { CountryConfig } from "../domain/model";

export interface GenerateResult {
  /** Process exit code: 0 = success, 1 = bad input. */
  code: number;
  provinces: number;
  departments: number;
  /** Third-level components (barrios) emitted. */
  neighborhoods: number;
  /** Regions of the bicontinental map emitted (0 when not generated). */
  bicontinental: number;
}

export interface Logger {
  warn(...args: unknown[]): void;
  error(...args: unknown[]): void;
}

const EMPTY = { provinces: 0, departments: 0, neighborhoods: 0, bicontinental: 0 };

export function generateComponents(
  config: CountryConfig,
  source: BoundarySource,
  sink: FileSink,
  log: Logger = console,
): GenerateResult {
  let provFc: Boundaries;
  try {
    provFc = source.provinces();
  } catch (err) {
    if (err instanceof MissingBoundaryData) {
      log.error(`❌ ${err.message} — corré \`npm run data:fetch\`.`);
      return { ...EMPTY, code: 1 };
    }
    throw err;
  }

  const provinces = buildProvinces(provFc, config);
  if (provinces.length === 0) {
    log.error("❌ No se generó ninguna provincia.");
    return { ...EMPTY, code: 1 };
  }

  const emit = createReactEmitter(config);

  // First level: refresh the provinces folder (handles renames) and the wrappers.
  // ProvinceBase is rewritten unconditionally: the emitter template is its only
  // source of truth, and the CI drift check must cover it like any other output.
  sink.cleanDir(config.dirs.firstLevel);
  sink.write(emit.provinceBase());
  for (const p of provinces) sink.write(emit.province(p));
  sink.write(emit.provincesIndex(provinces));
  sink.write(emit.provincesRegistry(provinces));
  sink.write(emit.nationalMap(provinces));

  // Second level: one folder per province (only when departments are provided).
  let departments = 0;
  const deptFc = source.departments();
  if (deptFc) {
    const grouped = buildDepartments(provFc, deptFc, config);
    sink.removeDir(config.dirs.secondLevel);
    for (const prov of grouped) {
      for (const dp of prov.departments) sink.write(emit.department(prov.slug, dp));
      sink.write(emit.mapaProvincia(prov));
      sink.write(emit.departmentsIndex(prov));
      departments += prov.departments.length;
    }
  }

  // Identifier table (ISO / INDEC / slug / aliases) and the geometry dataset
  // behind the \`geo\` subpath: projection constants + per-region placement.
  sink.write(emit.jurisdictions());
  const provenance = source.provenance();
  if (provenance) sink.write(emit.dataVersion(provenance));
  sink.write(emit.geoData(buildGeo(provFc, deptFc, config)));

  // Alternative layouts of the same 24 jurisdictions: equal-area projection
  // and tile grid, each in its own folder / subpath.
  if (config.equalArea) {
    sink.removeDir(config.equalArea.dir);
    const ea = buildEqualArea(provFc, config);
    if (ea) for (const f of emit.equalArea(ea)) sink.write(f);
  }
  if (config.tileGrid) {
    sink.removeDir(config.tileGrid.dir);
    const tg = buildTileGrid(config);
    if (tg) for (const f of emit.tileGrid(tg)) sink.write(f);
  }

  // Inset windows (AMBA, CABA) in the shared national projection.
  sink.write(emit.insets(buildInsets(provFc, config)));

  // Third level: barrios, for the jurisdictions that have them.
  let neighborhoods = 0;
  const hoodFc = source.neighborhoods();
  if (config.neighborhoods) sink.removeDir(config.neighborhoods.dir);
  const hoods = hoodFc && buildNeighborhoods(provFc, hoodFc, config);
  if (hoods) {
    for (const n of hoods.neighborhoods) sink.write(emit.neighborhood(hoods.slug, n));
    sink.write(emit.neighborhoodsMap(hoods));
    sink.write(emit.neighborhoodsData(hoods));
    sink.write(emit.neighborhoodsIndex(hoods));
    neighborhoods = hoods.neighborhoods.length;
  }

  // Bicontinental map: its own projection, so its own set of paths.
  let bicontinental = 0;
  const biFc = source.bicontinental();
  if (config.bicontinental) sink.removeDir(config.bicontinental.dir);
  const bi = biFc && buildBicontinental(biFc, config);
  if (bi) {
    for (const c of bi.components) sink.write(emit.bicontinentalRegion(c));
    sink.write(emit.bicontinentalMap(bi));
    sink.write(emit.bicontinentalIndex(bi));
    bicontinental = bi.components.length;
  }

  return { code: 0, provinces: provinces.length, departments, neighborhoods, bicontinental };
}
