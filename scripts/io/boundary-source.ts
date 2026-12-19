/**
 * Input port for the generator: where boundary geometry comes from. The
 * filesystem adapter reads the committed TopoJSON; the in-memory adapter feeds
 * already-parsed FeatureCollections to the use case in tests.
 */
import fs from "node:fs";
import path from "node:path";
import type { Topology } from "topojson-specification";
import { topoToFeatures, type BoundaryProps } from "../geometry/projection";
import type { FeatureCollection, Geometry } from "geojson";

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
}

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
}

/** In-memory adapter for tests. */
export class InMemoryBoundarySource implements BoundarySource {
  constructor(
    private readonly prov: Boundaries,
    private readonly dept: Boundaries | null = null,
    private readonly extras: {
      bicontinental?: Boundaries;
      neighborhoods?: NeighborhoodBoundaries;
    } = {},
  ) {}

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
