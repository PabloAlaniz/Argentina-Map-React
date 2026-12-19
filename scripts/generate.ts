#!/usr/bin/env tsx
/**
 * Composition root for the component generator.
 *
 * Wires the concrete adapters (filesystem boundary source + sink) with a
 * country config and runs the use case. This is the only place that knows
 * about both the filesystem and Argentina; everything below depends on ports.
 *
 *   data/source/*.topojson ──▶ FileBoundarySource ─┐
 *                                                   ├─▶ generateComponents ─▶ FsFileSink ─▶ src/
 *                             ARGENTINA (config) ───┘
 */
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ARGENTINA } from "./config/argentina";
import { FileBoundarySource } from "./io/boundary-source";
import { FsFileSink } from "./io/file-sink";
import { generateComponents } from "./application/generate";
import type { CountryConfig } from "./domain/model";

/** Run the generator for `cwd`, returning a process exit code. */
export function generate(cwd: string = process.cwd(), config: CountryConfig = ARGENTINA): number {
  const source = new FileBoundarySource(path.join(cwd, "data", "source"));
  const sink = new FsFileSink(path.join(cwd, "src"));

  const res = generateComponents(config, source, sink);
  if (res.code === 0) {
    if (res.departments > 0) {
      console.log(
        `\n✨ ${res.provinces} provincias y ${res.departments} departamentos generados desde datos del IGN.`,
      );
      if (res.neighborhoods > 0) console.log(`   + ${res.neighborhoods} barrios (GCBA).`);
      if (res.bicontinental > 0) {
        console.log(`   + mapa bicontinental (${res.bicontinental} regiones).`);
      }
    } else {
      console.log(`\n✨ ${res.provinces} provincias generadas desde datos del IGN.`);
      console.warn("ℹ️  Sin data/source/departamentos.topojson — se omitieron los departamentos.");
    }
  }
  return res.code;
}

const invokedDirectly =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invokedDirectly) {
  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  process.exit(generate(repoRoot));
}
