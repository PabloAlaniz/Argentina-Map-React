/**
 * Domain model for the component generator — pure data shapes, no I/O.
 *
 * `CountryConfig` is the Open/Closed seam: adding a country means adding one of
 * these (see `scripts/config/`), not editing the generator.
 */

/** First-level jurisdiction metadata (province / state / región). */
export interface JurisdictionMeta {
  /** React component name, stable across the project. */
  comp: string;
  /** Human-readable `name` prop. */
  name: string;
  /** Subpath / folder used for the second-level exports. */
  slug: string;
  /** ISO 3166-2 subdivision code, e.g. `"AR-X"`. */
  iso: string;
  /** Short label for small-scale maps (2–4 letters), e.g. `"CBA"`. */
  abbr: string;
  /**
   * Other names the jurisdiction goes by in real datasets (official long
   * name, acronyms). Accent / case / punctuation variants need no entry:
   * lookups fold those already.
   */
  aliases?: readonly string[];
}

/** Everything country-specific the generator needs to emit a full tree. */
export interface CountryConfig {
  /** Short key, e.g. `"AR"`. */
  code: string;
  /** Component name of the national map wrapper, e.g. `"MapaArgentina"`. */
  nationalMapName: string;
  /** First-level jurisdictions, keyed by their 2-digit admin code. */
  jurisdictions: Record<string, JurisdictionMeta>;
  /** Square viewBox size the country is projected into. */
  viewSize: number;
  /** Folder names for the two admin levels, kept in the country's language. */
  dirs: { firstLevel: string; secondLevel: string };
  /** Accessible names for the emitted maps, in the country's language. */
  labels: {
    /** `aria-label` of the national map, e.g. `"Mapa de Argentina"`. */
    nationalMap: string;
    /** Builds the `aria-label` of a second-level map from the province name. */
    secondLevelMap: (provinceName: string) => string;
  };
  /** Continental bbox `[minLon, minLat, maxLon, maxLat]` for fetch-data / docs. */
  bbox?: readonly [number, number, number, number];
  /** Areas worth magnifying in an inset (tiny, dense districts), keyed by id. */
  insets?: Record<string, InsetConfig>;
  /** Full-territory variant of the national map, in its own projection. */
  bicontinental?: BicontinentalConfig;
  /** Third admin level (barrios), available for some jurisdictions only. */
  neighborhoods?: NeighborhoodsConfig;
  /**
   * Jurisdictions too small to hold their own label at national scale, keyed
   * by admin code: the `[lon, lat]` (over open sea) where a callout puts it.
   */
  callouts?: Record<string, readonly [number, number]>;
  /** Equal-area variant of the national map, for choropleths. */
  equalArea?: EqualAreaConfig;
  /** Tile-grid variant: one equal cell per jurisdiction. */
  tileGrid?: TileGridConfig;
}

/** The national map in a conic equal-area projection. */
export interface EqualAreaConfig {
  /** Component name, e.g. `"MapaArgentinaEquiarea"`. */
  mapName: string;
  /** Output folder / subpath. */
  dir: string;
  /** `aria-label` of the map. */
  label: string;
  /** Standard parallels (degrees), ideally at 1/6 and 5/6 of the latitude span. */
  parallels: readonly [number, number];
  /** Central meridian (degrees east). */
  centralMeridian: number;
}

/** The national map as a grid of equal cells, roughly in place. */
export interface TileGridConfig {
  /** Component name, e.g. `"MapaArgentinaGrilla"`. */
  mapName: string;
  /** Output folder / subpath. */
  dir: string;
  /** `aria-label` of the map. */
  label: string;
  /** Cell pitch in map units. */
  cell: number;
  /** Gap between cells, in map units. */
  gap: number;
  /** `[column, row]` of each jurisdiction, keyed by admin code. */
  tiles: Record<string, readonly [number, number]>;
}

/** A geographic window to magnify, plus where its inset sits by default. */
export interface InsetConfig {
  /** Accessible / caption label. */
  label: string;
  /** Geographic window `[minLon, minLat, maxLon, maxLat]`. */
  bbox: readonly [number, number, number, number];
  /** Default inset placement in national-map units: `[x, y, width]`. */
  placement: readonly [number, number, number];
}

/** The national map including every territory, at one uniform scale. */
export interface BicontinentalConfig {
  /** Component name, e.g. `"MapaArgentinaBicontinental"`. */
  mapName: string;
  /** Output folder / subpath, e.g. `"bicontinental"`. */
  dir: string;
  /** `aria-label` of the map. */
  label: string;
  /** viewBox width; the height follows from the territory's aspect ratio. */
  viewWidth: number;
  /** Central meridian (degrees east) of the transverse Mercator projection. */
  centralMeridian: number;
  /** Extra features beyond `jurisdictions`, keyed by their boundary code. */
  extra: Record<string, { comp: string; name: string }>;
}

/** Third-level boundaries (barrios) of one jurisdiction. */
export interface NeighborhoodsConfig {
  /** Output folder / subpath prefix, e.g. `"barrios"`. */
  dir: string;
  /** Code of the jurisdiction the boundaries belong to. */
  jurisdiction: string;
  /** `aria-label` of the emitted map. */
  label: string;
  /** Display-name fixes keyed by the source name (accents, abbreviations). */
  names: Record<string, string>;
}

/** A first-level component to emit. */
export interface ProvinceComponent {
  comp: string;
  name: string;
  d: string;
}

/** A second-level component to emit. */
export interface DepartmentComponent {
  comp: string;
  name: string;
  id: string;
  d: string;
}

/** Second-level components grouped under their province, with a fitted viewBox. */
export interface ProvinceDepartments {
  slug: string;
  /** Province component name, used for the `Mapa<Province>` wrapper. */
  province: string;
  /** Human-readable province name, used for the map's accessible name. */
  name: string;
  viewBox: string;
  /** Border width for this map: thinner than the default on small provinces. */
  strokeWidth: number;
  departments: DepartmentComponent[];
}

/** A third-level component to emit. */
export interface NeighborhoodComponent {
  comp: string;
  name: string;
  id: string;
  /** Second-level unit it belongs to (comuna number in CABA). */
  parent: number;
  d: string;
}

/** Third-level components of one jurisdiction, with a fitted viewBox. */
export interface JurisdictionNeighborhoods {
  slug: string;
  province: string;
  viewBox: string;
  strokeWidth: number;
  neighborhoods: NeighborhoodComponent[];
}

/** A magnifiable window, already projected into national-map units. */
export interface InsetRegion {
  key: string;
  label: string;
  /** `[x, y, width, height]` of the window. */
  viewBox: [number, number, number, number];
  /** Default inset placement `[x, y, width]`. */
  placement: readonly [number, number, number];
}

/** The bicontinental map: its own viewBox and its own set of paths. */
export interface BicontinentalMap {
  viewBox: string;
  components: ProvinceComponent[];
}

/** Projected point `[x, y]` in map units. */
export type Point = readonly [number, number];

/** Where a region sits on the map: everything needed to place a marker or a label. */
export interface Placement {
  /** Area-weighted centroid. Can fall outside a concave or multi-part region. */
  centroid: Point;
  /** Pole of inaccessibility of the largest part: always inside, best for labels. */
  labelPoint: Point;
  /** Bounding box `[x0, y0, x1, y1]`. */
  bbox: readonly [number, number, number, number];
}

/** A first-level region in the geometry dataset. */
export interface ProvinceGeometry extends Placement {
  comp: string;
  d: string;
}

/** A second-level region in the geometry dataset (no path: those ship per province). */
export interface DepartmentGeometry extends Placement {
  /** INDEC department code. */
  id: string;
  name: string;
  /** Component name of its province. */
  province: string;
}

/** One upstream dataset the boundaries come from. */
export interface DataSourceInfo {
  readonly id: string;
  readonly name: string;
  readonly url: string;
  readonly layers: readonly string[];
}

/** `data/source/manifest.json`: written by `data:fetch`, committed with the data. */
export interface DataManifest {
  /** ISO date (`YYYY-MM-DD`) the sources were downloaded. */
  readonly date: string;
  readonly sources: readonly DataSourceInfo[];
}

/** The manifest plus a digest of the exact source bytes the generator read. */
export interface DataProvenance extends DataManifest {
  /** First 8 hex digits of a SHA-256 over the committed TopoJSON. */
  readonly digest: string;
}

/** Everything the `geo` subpath ships: projection constants plus per-region geometry. */
export interface GeoDataset {
  viewSize: number;
  /** Parameters of the shared Mercator fit: `x = tx + k·λ`, `y = ty − k·ln tan(π/4 + φ/2)`. */
  mercator: { scale: number; translate: readonly [number, number] };
  provinces: ProvinceGeometry[];
  departments: DepartmentGeometry[];
  /** Interior borders between provinces, drawn once (a mesh, not per region). */
  borders: string;
  /** Projected callout positions, keyed by component name. */
  callouts: Record<string, Point>;
}

/** Affine constants of a fitted conic equal-area projection (see `src/geo/conic.ts`). */
export interface ConicParams {
  parallels: readonly [number, number];
  /** Rotation added to the longitude (degrees), i.e. minus the central meridian. */
  rotate: number;
  scale: number;
  /** `x = dx + k·rawX`, `y = dy − k·rawY`. */
  dx: number;
  dy: number;
}

/** The equal-area national map: its own paths, label points and border mesh. */
export interface EqualAreaMap {
  viewBox: string;
  params: ConicParams;
  components: ProvinceComponent[];
  labelPoints: Record<string, Point>;
  callouts: Record<string, Point>;
  borders: string;
}

/** One cell of the tile grid. */
export interface Tile {
  comp: string;
  name: string;
  d: string;
  center: Point;
}

/** The tile-grid national map. */
export interface TileGridMap {
  viewBox: string;
  tiles: Tile[];
}

/** A file the emitter produced: path relative to the package `src/` dir + contents. */
export interface EmittedFile {
  path: string;
  contents: string;
}
