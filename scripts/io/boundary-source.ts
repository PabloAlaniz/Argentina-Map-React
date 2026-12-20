/**
 * Input port for the generator: where boundary geometry comes from. The
 * filesystem adapter reads the committed TopoJSON; the in-memory adapter feeds
 * already-parsed FeatureCollections to the use case in tests.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { Topology } from "topojson-specification";
import { topoToFeatures, type BoundaryProps } from "../geometry/projection";
import type { FeatureCollection, Geometry } from "geojson";
import type { DataManifest, DataProvenance } from "../domain/model";

export type Boundaries = FeatureCollection<Geometry, BoundaryProps>;

/** Properties of a third-level (barrio) feature. */
export interface NeighborhoodProps {
  id: number;
  nam: string;
  comuna: number;
}
export type NeighborhoodBoundaries = FeatureCollection<Geometry, NeighborhoodProps>;

/** Thrown when a required boundary file is absent (the generator turns it into exit 1). */
export class MissingBoundaryData extends Error {
  constructor(public readonly file: string) {
    super(`Falta ${file}`);
    this.name = "MissingBoundaryData";
  }
}

export interface BoundarySource {
  /** First-level boundaries. Throws {@link MissingBoundaryData} if unavailable. */
  provinces(): Boundaries;
  /** Second-level boundaries, or `null` when not provided. */
  departments(): Boundaries | null;
  /** Full-territory first-level boundaries (unclipped), or `null`. */
  bicontinental(): Boundaries | null;
  /** Third-level boundaries (barrios), or `null`. */
  neighborhoods(): NeighborhoodBoundaries | null;
  /**
   * Where the data came from, when, and a digest of its exact bytes — or
   * `null` when the source has no manifest (then no data version is emitted).
   */
  provenance(): DataProvenance | null;
}

const SOURCE_FILES = [
  "provincias.topojson",
  "departamentos.topojson",
  "bicontinental.topojson",
  "barrios.topojson",
];

/** Adapter that loads simplified IGN TopoJSON from `data/source/`. */
export class FileBoundarySource implements BoundarySource {
  constructor(private readonly dir: string) {}

  private load(file: string): Boundaries {
    const p = path.join(this.dir, file);
    if (!fs.existsSync(p)) throw new MissingBoundaryData(`data/source/${file}`);
    const topo = JSON.parse(fs.readFileSync(p, "utf-8")) as Topology;
    return topoToFeatures(topo);
  }

  private optional(file: string): Boundaries | null {
    return fs.existsSync(path.join(this.dir, file)) ? this.load(file) : null;
  }

  provinces(): Boundaries {
    return this.load("provincias.topojson");
  }

  departments(): Boundaries | null {
    return this.optional("departamentos.topojson");
  }

  bicontinental(): Boundaries | null {
    return this.optional("bicontinental.topojson");
  }

  neighborhoods(): NeighborhoodBoundaries | null {
    return this.optional("barrios.topojson") as unknown as NeighborhoodBoundaries | null;
  }

  provenance(): DataProvenance | null {
    const manifestPath = path.join(this.dir, "manifest.json");
    if (!fs.existsSync(manifestPath)) return null;
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8")) as DataManifest;
    // Line endings normalised, so a checkout with CRLF yields the same digest.
    const hash = createHash("sha256");
    for (const f of SOURCE_FILES) {
      const p = path.join(this.dir, f);
      if (!fs.existsSync(p)) continue;
      hash.update(f);
      hash.update(fs.readFileSync(p, "utf-8").replace(/\r\n/g, "\n"));
    }
    return { ...manifest, digest: hash.digest("hex").slice(0, 8) };
  }
}

/** In-memory adapter for tests. */
export class InMemoryBoundarySource implements BoundarySource {
  constructor(
    private readonly prov: Boundaries,
    private readonly dept: Boundaries | null = null,
    private readonly extras: {
      bicontinental?: Boundaries;
      neighborhoods?: NeighborhoodBoundaries;
      provenance?: DataProvenance;
    } = {},
  ) {}

  provenance(): DataProvenance | null {
    return this.extras.provenance ?? null;
  }

  bicontinental(): Boundaries | null {
    return this.extras.bicontinental ?? null;
  }

  neighborhoods(): NeighborhoodBoundaries | null {
    return this.extras.neighborhoods ?? null;
  }

  provinces(): Boundaries {
    return this.prov;
  }

  departments(): Boundaries | null {
    return this.dept;
  }
}
