#!/usr/bin/env node
/**
 * Download official boundaries and simplify them into the small TopoJSON that
 * lives in data/source/ (committed). Run with: npm run data:fetch
 *
 * Sources:
 *   - IGN (Instituto Geográfico Nacional) WFS: provincias + departamentos.
 *   - Buenos Aires Data (GCBA): the 48 barrios of the Ciudad de Buenos Aires.
 *
 * Heavy raw downloads are cached in .cache/ (gitignored). The generator only
 * ever reads the simplified output, so CI never needs to hit the network.
 */
import fs from "node:fs";
import path from "node:path";
import mapshaper from "mapshaper";
import { feature } from "topojson-client";
// Node ≥ 22.18 runs TypeScript directly (type stripping).
import { assertMalvinas } from "./geometry/malvinas.ts";

// National frame: the American continental sector and the Islas Malvinas (the
// check at the end enforces it). Keep in sync with `bbox` in
// scripts/config/argentina.ts.
const CONTINENTAL_BBOX = [-74, -56, -53, -21];
// Área Metropolitana de Buenos Aires — keep in sync with `insets.amba` in
// scripts/config/argentina.ts. Districts here are tiny at national scale, so
// they keep far more vertices than the rest (they get magnified in insets).
const AMBA_BBOX = [-59.1, -35.1, -57.95, -34.25];
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const CACHE = path.join(ROOT, ".cache");
const SOURCE = path.join(ROOT, "data", "source");
// Everything is written here first and only copied to data/source once it
// passes the checks below, so a bad run never leaves broken data behind.
const STAGING = path.join(CACHE, "staging");

const wfs = (layer) =>
  `https://wms.ign.gob.ar/geoserver/ows?service=WFS&version=2.0.0&request=GetFeature` +
  `&typeNames=ign:${layer}&outputFormat=application/json&srsName=EPSG:4326&count=100000`;
const BARRIOS_URL =
  "https://cdn.buenosaires.gob.ar/datosabiertos/datasets/ministerio-de-educacion/barrios/barrios.geojson";

async function download(url, dest) {
  if (fs.existsSync(dest)) {
    console.log("• cache hit:", path.basename(dest));
    return;
  }
  console.log("↓ downloading", url);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  console.log("✓ saved", path.basename(dest), `(${fs.statSync(dest).size} bytes)`);
}

async function run(cmd, output) {
  fs.mkdirSync(path.dirname(output), { recursive: true });
  await mapshaper.runCommands(cmd);
  console.log("✓ wrote", path.relative(ROOT, output), `(${fs.statSync(output).size} bytes)`);
}

/** Per-feature simplification: `detail` inside the AMBA, `base` elsewhere. */
const variable = (base, detail) => {
  const [x0, y0, x1, y1] = AMBA_BBOX;
  const inAmba = `this.centroidX > ${x0} && this.centroidX < ${x1} && this.centroidY > ${y0} && this.centroidY < ${y1}`;
  return `-simplify variable percentage='${inAmba} ? ${detail} : ${base}' keep-shapes`;
};

const cache = (f) => path.join(CACHE, f);
const source = (f) => path.join(STAGING, f);

await download(wfs("provincia"), cache("ign_provincia.geojson"));
await download(wfs("departamento"), cache("ign_departamento.geojson"));
await download(BARRIOS_URL, cache("gcba_barrios.geojson"));

// 1. Provinces, national frame: continental sector + Islas Malvinas (Georgias del
//    Sur, Sandwich del Sur and Antártida go to the bicontinental map).
await run(
  `-i "${cache("ign_provincia.geojson")}" snap -clean -clip bbox=${CONTINENTAL_BBOX.join(",")} ` +
    `-filter-fields in1,nam ${variable(0.02, 0.4)} ` +
    `-o format=topojson quantization=1e6 "${source("provincias.topojson")}"`,
  source("provincias.topojson"),
);

// 2. Departments / partidos / comunas, same frame.
await run(
  `-i "${cache("ign_departamento.geojson")}" snap -clean -clip bbox=${CONTINENTAL_BBOX.join(",")} ` +
    `-filter-fields in1,nam ${variable(0.04, 0.3)} ` +
    `-o format=topojson quantization=1e6 "${source("departamentos.topojson")}"`,
  source("departamentos.topojson"),
);

// 3. Bicontinental frame: nothing clipped. Tierra del Fuego is split into its
//    three parts (isla grande / Islas del Atlántico Sur / Antártida Argentina)
//    from the department layer so each can be styled on its own.
await run(
  `-i "${cache("ign_provincia.geojson")}" -filter 'in1 !== "94"' -filter-fields in1,nam ` +
    `-o format=geojson "${cache("bi_provincias.geojson")}"`,
  cache("bi_provincias.geojson"),
);
await run(
  `-i "${cache("ign_departamento.geojson")}" -filter 'in1.slice(0, 2) === "94"' ` +
    `-each 'in1 = in1 === "94021" || in1 === "94028" ? in1 : "94", ` +
    `nam = in1 === "94" ? "Tierra del Fuego" : nam' ` +
    `-dissolve in1 copy-fields=nam -o format=geojson "${cache("bi_tdf.geojson")}"`,
  cache("bi_tdf.geojson"),
);
await run(
  `-i "${cache("bi_provincias.geojson")}" "${cache("bi_tdf.geojson")}" combine-files snap ` +
    `-merge-layers force -clean -filter-fields in1,nam ` +
    `-filter-islands min-area=30km2 ${variable(0.006, 0.4)} ` +
    `-o format=topojson quantization=1e6 "${source("bicontinental.topojson")}"`,
  source("bicontinental.topojson"),
);

// 4. Barrios of the Ciudad de Buenos Aires (GCBA open data, CRS84).
await run(
  `-i "${cache("gcba_barrios.geojson")}" -each 'nam = nombre' -filter-fields id,nam,comuna ` +
    `-simplify 30% keep-shapes ` +
    `-o format=topojson quantization=1e6 "${source("barrios.topojson")}"`,
  source("barrios.topojson"),
);

// 5. Sovereignty invariant: every dataset keeps the Islas Malvinas (both main
//    islands, real area). Abort before touching data/source if one lost them.
const readFc = (f) => {
  const topo = JSON.parse(fs.readFileSync(source(f), "utf8"));
  return feature(topo, Object.values(topo.objects)[0]);
};
for (const [file, code] of [
  ["provincias.topojson", "94"],
  ["departamentos.topojson", "94021"],
  ["bicontinental.topojson", "94021"],
]) {
  const fp = assertMalvinas(readFc(file), code, file);
  console.log(`✓ Islas Malvinas en ${file}: ${fp.polygons} polígonos, ${fp.areaKm2} km²`);
}

fs.mkdirSync(SOURCE, { recursive: true });
for (const f of fs.readdirSync(STAGING).filter((f) => f.endsWith(".topojson"))) {
  fs.copyFileSync(source(f), path.join(SOURCE, f));
}
// Provenance for DATA_VERSION: the generator adds a digest of the files above.
// The date is today's: delete .cache/ first so it matches a fresh download.
const manifest = {
  date: new Date().toISOString().slice(0, 10),
  sources: [
    {
      id: "ign",
      name: "Instituto Geográfico Nacional de la República Argentina (IGN)",
      url: "https://www.ign.gob.ar/NuestrasActividades/InformacionGeoespacial/CapasSIG",
      layers: ["provincia", "departamento"],
    },
    {
      id: "gcba",
      name: "Buenos Aires Data — Gobierno de la Ciudad de Buenos Aires (GCBA)",
      url: "https://data.buenosaires.gob.ar",
      layers: ["barrios"],
    },
  ],
};
fs.writeFileSync(path.join(SOURCE, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log("✓ data/source/manifest.json — anotá el cambio en DATA_CHANGELOG.md");
console.log("\n✨ Datos listos en data/source/. Ahora corré: npm run generate");
