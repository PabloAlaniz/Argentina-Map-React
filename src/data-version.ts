/**
 * Version of the boundary data this build was generated from:
 * `<download date>+<digest of the source files>`. Two builds with the same
 * DATA_VERSION draw the same boundaries; see DATA_CHANGELOG.md for what
 * changed between versions.
 */
export const DATA_VERSION = "2026-12-19+e156671d";

/** One upstream dataset the boundaries come from. */
export interface DataSource {
  readonly id: string;
  readonly name: string;
  readonly url: string;
  readonly layers: readonly string[];
}

/** Where the boundaries come from, and when they were downloaded. */
export const DATA_SOURCES: {
  readonly date: string;
  readonly sources: readonly DataSource[];
} = {
  date: "2026-12-19",
  sources: [
    { id: "ign", name: "Instituto Geográfico Nacional de la República Argentina (IGN)", url: "https://www.ign.gob.ar/NuestrasActividades/InformacionGeoespacial/CapasSIG", layers: ["provincia", "departamento"] },
    { id: "gcba", name: "Buenos Aires Data — Gobierno de la Ciudad de Buenos Aires (GCBA)", url: "https://data.buenosaires.gob.ar", layers: ["barrios"] },
  ],
};
