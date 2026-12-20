/**
 * React/TSX emitter — turns component models into source files. Pure string
 * templating, no I/O. Parameterised by `CountryConfig` so the same emitter
 * serves every country (national map name, folder names, viewBox size).
 */
import type {
  BicontinentalMap,
  DataProvenance,
  CountryConfig,
  DepartmentComponent,
  EmittedFile,
  EqualAreaMap,
  GeoDataset,
  InsetRegion,
  Point,
  JurisdictionNeighborhoods,
  NeighborhoodComponent,
  ProvinceComponent,
  ProvinceDepartments,
  TileGridMap,
} from "../domain/model";

/**
 * One memoized `<path>` component file; `base` is the import path of ProvinceBase.
 * Pure annotations, and displayName set inside the expression rather than as a
 * separate statement, let bundlers drop every region the app does not import.
 */
function regionFile(base: string, comp: string, id: string, name: string, d: string): string {
  return `import React from "react";
import ProvinceBase from "${base}";

const d = \`${d}\`;

const ${comp} = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="${id}" name="${name}" d={d} {...props} />,
    ),
  ),
  { displayName: "${comp}" },
);

export default ${comp};
`;
}

/** `<Comp />`, with an explicit border width when the map needs a thinner one. */
const element = (comp: string, strokeWidth: number): string =>
  strokeWidth < 0.5 ? `      <${comp} strokeWidth={${strokeWidth}} />` : `      <${comp} />`;

const PROVINCE_BASE = `import React from "react";

export interface ProvinceProps extends React.SVGProps<SVGPathElement> {
  id: string;
  name: string;
  d: string;
}

/**
 * Shared <path> for every generated province/department.
 *
 * The stable identifiers render as data attributes (\`data-id\` /
 * \`data-name\`) — valid SVG, and safe when several maps mount on one page.
 * Passing \`onClick\` makes the region keyboard-operable: it becomes
 * focusable (\`tabIndex\` 0), exposes \`role="button"\` and activates on
 * Enter / Space. Override \`role\` / \`tabIndex\` to opt out.
 */
const ProvinceBase = /*#__PURE__*/ React.forwardRef<SVGPathElement, ProvinceProps>(
  ({ id, name, d, onClick, onKeyDown, role, tabIndex, ...rest }, ref) => {
    const interactive = onClick != null;
    // aria-label is only permitted on elements with a role; inert paths inside
    // a role="img" svg are presentational and carry the name as data-name.
    const effectiveRole = role ?? (interactive ? "button" : undefined);
    const handleKeyDown = (e: React.KeyboardEvent<SVGPathElement>) => {
      onKeyDown?.(e);
      if (interactive && !e.defaultPrevented && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        onClick(e as unknown as React.MouseEvent<SVGPathElement>);
      }
    };
    return (
      <path
        ref={ref}
        data-id={id}
        data-name={name}
        aria-label={effectiveRole ? name : undefined}
        d={d}
        fill="currentColor"
        stroke="#ffffff"
        strokeWidth={0.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        role={effectiveRole}
        tabIndex={tabIndex ?? (interactive ? 0 : undefined)}
        onClick={onClick}
        onKeyDown={interactive || onKeyDown ? handleKeyDown : undefined}
        {...rest}
      />
    );
  },
);

ProvinceBase.displayName = "ProvinceBase";
export default ProvinceBase;
`;

export interface ReactEmitter {
  provinceBase(): EmittedFile;
  province(c: ProvinceComponent): EmittedFile;
  provincesIndex(cs: ProvinceComponent[]): EmittedFile;
  provincesRegistry(cs: ProvinceComponent[]): EmittedFile;
  nationalMap(cs: ProvinceComponent[]): EmittedFile;
  department(slug: string, c: DepartmentComponent): EmittedFile;
  mapaProvincia(p: ProvinceDepartments): EmittedFile;
  departmentsIndex(p: ProvinceDepartments): EmittedFile;
  insets(regions: InsetRegion[]): EmittedFile;
  neighborhood(slug: string, c: NeighborhoodComponent): EmittedFile;
  neighborhoodsMap(n: JurisdictionNeighborhoods): EmittedFile;
  neighborhoodsData(n: JurisdictionNeighborhoods): EmittedFile;
  neighborhoodsIndex(n: JurisdictionNeighborhoods): EmittedFile;
  bicontinentalRegion(c: ProvinceComponent): EmittedFile;
  bicontinentalMap(m: BicontinentalMap): EmittedFile;
  bicontinentalIndex(m: BicontinentalMap): EmittedFile;
  jurisdictions(): EmittedFile;
  dataVersion(p: DataProvenance): EmittedFile;
  geoData(g: GeoDataset): EmittedFile;
  equalArea(m: EqualAreaMap): EmittedFile[];
  tileGrid(m: TileGridMap): EmittedFile[];
}

/** A national map wrapper: an \`<svg role="img">\` rendering every component. */
function mapFile(mapName: string, viewBox: string, label: string, comps: string[]): string {
  return `import React from "react";
${comps.map((c) => `import ${c} from "./${c}";`).join("\n")}

const ${mapName}: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="${viewBox}" role="img" aria-label="${label}" {...props}>
    <g data-id="features">
${comps.map((c) => `      <${c} />`).join("\n")}
    </g>
  </svg>
);

export default ${mapName};
`;
}

/** \`{ Comp: [x, y], … }\` literal. */
const pointRecord = (r: Record<string, Point>): string =>
  `{\n${Object.keys(r)
    .sort()
    .map((k) => `  ${k}: ${pt(r[k])},`)
    .join("\n")}\n}`;

/** Path of the generated identifier table, relative to \`src/\`. */
export const JURISDICTIONS_FILE = "jurisdicciones.ts";
export const DATA_VERSION_FILE = "data-version.ts";
/** Path of the generated geometry dataset, relative to \`src/\`. */
export const GEO_DATA_FILE = "geo/data.ts";

const q = (s: string): string => JSON.stringify(s);
const pt = (p: Point): string => `[${p[0]}, ${p[1]}]`;

export function createReactEmitter(config: CountryConfig): ReactEmitter {
  const { firstLevel, secondLevel } = config.dirs;
  const { nationalMapName, viewSize, labels } = config;
  const thirdLevel = config.neighborhoods?.dir ?? "barrios";
  const bi = config.bicontinental;

  return {
    provinceBase: () => ({ path: "ProvinceBase.tsx", contents: PROVINCE_BASE }),

    province: ({ comp, name, d }) => ({
      path: `${firstLevel}/${comp}.tsx`,
      contents: regionFile("../ProvinceBase", comp, comp, name, d),
    }),

    provincesIndex: (cs) => ({
      path: `${firstLevel}/index.ts`,
      contents:
        cs.map((p) => `export { default as ${p.comp} } from "./${p.comp}";`).join("\n") + "\n",
    }),

    // Not re-exported from the index: a lookup table for the interactive
    // helpers. Named imports in a plain object literal keep it tree-shakeable
    // (a namespace import would pin every province into the shared chunk).
    provincesRegistry: (cs) => ({
      path: `${firstLevel}/registry.ts`,
      contents: `import type React from "react";
${cs.map((p) => `import ${p.comp} from "./${p.comp}";`).join("\n")}

/** Every first-level component, keyed by its name. */
export const PROVINCE_COMPONENTS = {
${cs.map((p) => `  ${p.comp},`).join("\n")}
} as const satisfies Record<
  string,
  React.MemoExoticComponent<
    React.ForwardRefExoticComponent<React.SVGProps<SVGPathElement> & React.RefAttributes<SVGPathElement>>
  >
>;
`,
    }),

    nationalMap: (cs) => {
      const imports = cs.map((p) => `  ${p.comp},`).join("\n");
      const elements = cs.map((p) => `      <${p.comp} />`).join("\n");
      return {
        path: `${nationalMapName}.tsx`,
        contents: `import React from "react";
import {
${imports}
} from "./${firstLevel}";

const ${nationalMapName}: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 ${viewSize} ${viewSize}" role="img" aria-label="${labels.nationalMap}" {...props}>
    <g data-id="features">
${elements}
    </g>
  </svg>
);

export default ${nationalMapName};
`,
      };
    },

    department: (slug, { comp, name, id, d }) => ({
      path: `${secondLevel}/${slug}/${comp}.tsx`,
      contents: regionFile("../../ProvinceBase", comp, id, name, d),
    }),

    mapaProvincia: ({ slug, province, name, viewBox, strokeWidth, departments }) => {
      const imports = departments.map((dp) => `import ${dp.comp} from "./${dp.comp}";`).join("\n");
      const elements = departments.map((dp) => element(dp.comp, strokeWidth)).join("\n");
      return {
        path: `${secondLevel}/${slug}/Mapa${province}.tsx`,
        contents: `import React from "react";
${imports}

const Mapa${province}: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="${viewBox}" role="img" aria-label="${labels.secondLevelMap(name)}" {...props}>
    <g data-id="features">
${elements}
    </g>
  </svg>
);

export default Mapa${province};
`,
      };
    },

    departmentsIndex: ({ slug, province, departments }) => {
      const deps = departments
        .map((dp) => `export { default as ${dp.comp} } from "./${dp.comp}";`)
        .join("\n");
      return {
        path: `${secondLevel}/${slug}/index.ts`,
        contents: `${deps}\nexport { default as Mapa${province} } from "./Mapa${province}";\n`,
      };
    },
    insets: (regions) => {
      const entries = regions
        .map(
          (r) =>
            `  ${r.key}: {\n    label: "${r.label}",\n    viewBox: [${r.viewBox.join(", ")}],\n` +
            `    placement: [${r.placement.join(", ")}],\n  },`,
        )
        .join("\n");
      return {
        path: "recuadros.ts",
        contents: `/** Size of the square national viewBox every region is projected into. */
export const MAP_SIZE = ${viewSize};

/** A window of the national map worth magnifying in an inset. */
export interface RecuadroRegion {
  /** Caption / accessible name. */
  readonly label: string;
  /** \`[x, y, width, height]\` of the window, in national-map units. */
  readonly viewBox: readonly [number, number, number, number];
  /** Default inset placement \`[x, y, width]\`, over open sea. */
  readonly placement: readonly [number, number, number];
}

/** Built-in inset windows, projected with the shared national projection. */
export const RECUADROS = {
${entries}
} as const satisfies Record<string, RecuadroRegion>;

export type RecuadroKey = keyof typeof RECUADROS;
`,
      };
    },

    neighborhood: (slug, { comp, name, id, d }) => ({
      path: `${thirdLevel}/${slug}/${comp}.tsx`,
      contents: regionFile("../../ProvinceBase", comp, id, name, d),
    }),

    neighborhoodsMap: ({ slug, province, viewBox, strokeWidth, neighborhoods }) => {
      const mapName = `Mapa${province}Barrios`;
      const imports = neighborhoods.map((n) => `import ${n.comp} from "./${n.comp}";`).join("\n");
      const elements = neighborhoods.map((n) => element(n.comp, strokeWidth)).join("\n");
      return {
        path: `${thirdLevel}/${slug}/${mapName}.tsx`,
        contents: `import React from "react";
${imports}

const ${mapName}: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="${viewBox}" role="img" aria-label="${config.neighborhoods?.label ?? ""}" {...props}>
    <g data-id="features">
${elements}
    </g>
  </svg>
);

export default ${mapName};
`,
      };
    },

    neighborhoodsData: ({ slug, neighborhoods }) => {
      const rows = neighborhoods
        .map((n) => `  ${n.comp}: { id: "${n.id}", name: "${n.name}", comuna: ${n.parent} },`)
        .join("\n");
      return {
        path: `${thirdLevel}/${slug}/data.ts`,
        contents: `/** Metadata of a barrio, keyed by its component name. */
export interface BarrioData {
  /** Stable slug, also rendered as \`data-id\`. */
  readonly id: string;
  /** Display name. */
  readonly name: string;
  /** Comuna the barrio belongs to. */
  readonly comuna: number;
}

export const BARRIOS = {
${rows}
} as const satisfies Record<string, BarrioData>;

export type BarrioName = keyof typeof BARRIOS;
`,
      };
    },

    neighborhoodsIndex: ({ slug, province, neighborhoods }) => {
      const comps = neighborhoods
        .map((n) => `export { default as ${n.comp} } from "./${n.comp}";`)
        .join("\n");
      return {
        path: `${thirdLevel}/${slug}/index.ts`,
        contents:
          `${comps}\nexport { default as Mapa${province}Barrios } from "./Mapa${province}Barrios";\n` +
          `export { BARRIOS } from "./data";\nexport type { BarrioData, BarrioName } from "./data";\n`,
      };
    },

    bicontinentalRegion: ({ comp, name, d }) => ({
      path: `${bi?.dir}/${comp}.tsx`,
      contents: regionFile("../ProvinceBase", comp, comp, name, d),
    }),

    bicontinentalMap: ({ viewBox, components }) => {
      const imports = components.map((c) => `import ${c.comp} from "./${c.comp}";`).join("\n");
      const elements = components.map((c) => `      <${c.comp} />`).join("\n");
      return {
        path: `${bi?.dir}/${bi?.mapName}.tsx`,
        contents: `import React from "react";
${imports}

const ${bi?.mapName}: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="${viewBox}" role="img" aria-label="${bi?.label}" {...props}>
    <g data-id="features">
${elements}
    </g>
  </svg>
);

export default ${bi?.mapName};
`,
      };
    },

    bicontinentalIndex: ({ viewBox, components }) => ({
      path: `${bi?.dir}/index.ts`,
      contents:
        components.map((c) => `export { default as ${c.comp} } from "./${c.comp}";`).join("\n") +
        `\nexport { default as ${bi?.mapName} } from "./${bi?.mapName}";\n` +
        `\n/** viewBox of the bicontinental map; use it for hand-composed \`<svg>\`s. */\n` +
        `export const BICONTINENTAL_VIEWBOX = "${viewBox}";\n`,
    }),

    equalArea: ({ viewBox, params, components, labelPoints, callouts, borders }) => {
      const ea = config.equalArea!;
      const comps = components.map((c) => c.comp);
      const files: EmittedFile[] = components.map((c) => ({
        path: `${ea.dir}/${c.comp}.tsx`,
        contents: regionFile("../ProvinceBase", c.comp, c.comp, c.name, c.d),
      }));
      files.push({ path: `${ea.dir}/${ea.mapName}.tsx`, contents: mapFile(ea.mapName, viewBox, ea.label, comps) });
      files.push({
        path: `${ea.dir}/data.ts`,
        contents: `import type { ConicParams } from "../geo/conic";
import type { ProvinceKey } from "../${JURISDICTIONS_FILE.replace(/\.ts$/, "")}";

/** The fitted conic equal-area projection of the \`${ea.dir}\` maps. */
export const EQUIAREA_PARAMS: ConicParams = {
  parallels: [${params.parallels.join(", ")}],
  rotate: ${params.rotate},
  scale: ${params.scale},
  dx: ${params.dx},
  dy: ${params.dy},
};

export const EQUIAREA_LABEL_POINTS: { readonly [K in ProvinceKey]: readonly [number, number] } = ${pointRecord(labelPoints)};

export const EQUIAREA_CALLOUTS: { readonly [K in ProvinceKey]?: readonly [number, number] } = ${pointRecord(callouts)};

/** Interior borders of the equal-area map as one path (see \`PROVINCE_BORDERS\`). */
export const EQUIAREA_BORDERS = \`${borders}\`;
`,
      });
      files.push({
        path: `${ea.dir}/index.ts`,
        contents: `import { conicInvert, conicProject } from "../geo/conic";
import type { RegionSet } from "../region-set";
import { EQUIAREA_CALLOUTS, EQUIAREA_LABEL_POINTS, EQUIAREA_PARAMS } from "./data";
${comps.map((c) => `import ${c} from "./${c}";`).join("\n")}

${comps.map((c) => `export { default as ${c} } from "./${c}";`).join("\n")}
export { default as ${ea.mapName} } from "./${ea.mapName}";
export { EQUIAREA_PARAMS, EQUIAREA_BORDERS, EQUIAREA_LABEL_POINTS } from "./data";

/** viewBox of the equal-area map. */
export const EQUIAREA_VIEWBOX = "${viewBox}";

/** \`[lon, lat]\` → units of the equal-area map. */
export function projectEquiarea(lonLat: readonly [number, number]): [number, number] {
  return conicProject(EQUIAREA_PARAMS, lonLat);
}

/** Units of the equal-area map → \`[lon, lat]\`. */
export function invertEquiarea(point: readonly [number, number]): [number, number] {
  return conicInvert(EQUIAREA_PARAMS, point);
}

/** The equal-area regions as a set for \`<ChoroplethMap set>\`, \`<Labels>\`, \`<Bubbles>\`… */
export const EQUIAREA_SET: RegionSet = {
  id: "equiarea",
  viewBox: EQUIAREA_VIEWBOX,
  label: "${ea.label}",
  components: {
${comps.map((c) => `    ${c},`).join("\n")}
  },
  labelPoints: EQUIAREA_LABEL_POINTS,
  callouts: EQUIAREA_CALLOUTS,
  labelSize: ${Math.round(viewSize * 0.02)},
  project: projectEquiarea,
};
`,
      });
      return files;
    },

    tileGrid: ({ viewBox, tiles }) => {
      const tg = config.tileGrid!;
      const comps = tiles.map((t) => t.comp);
      const files: EmittedFile[] = tiles.map((t) => ({
        path: `${tg.dir}/${t.comp}.tsx`,
        contents: regionFile("../ProvinceBase", t.comp, t.comp, t.name, t.d),
      }));
      files.push({ path: `${tg.dir}/${tg.mapName}.tsx`, contents: mapFile(tg.mapName, viewBox, tg.label, comps) });
      files.push({
        path: `${tg.dir}/index.ts`,
        contents: `import type { RegionSet } from "../region-set";
${comps.map((c) => `import ${c} from "./${c}";`).join("\n")}

${comps.map((c) => `export { default as ${c} } from "./${c}";`).join("\n")}
export { default as ${tg.mapName} } from "./${tg.mapName}";

/** viewBox of the tile-grid map. */
export const GRILLA_VIEWBOX = "${viewBox}";

/** Centre of each cell, where its label goes. */
export const GRILLA_CENTERS = ${pointRecord(Object.fromEntries(tiles.map((t) => [t.comp, t.center])))} as const;

/** The tile grid as a set for \`<ChoroplethMap set>\`, \`<Labels>\`, \`<Bubbles>\`… (no \`project\`: it is not a projection). */
export const GRILLA_SET: RegionSet = {
  id: "grilla",
  viewBox: GRILLA_VIEWBOX,
  label: "${tg.label}",
  components: {
${comps.map((c) => `    ${c},`).join("\n")}
  },
  labelPoints: GRILLA_CENTERS,
  callouts: {},
  labelSize: ${Math.round(tg.cell * 0.24)},
};
`,
      });
      return files;
    },

    dataVersion: (p) => ({
      path: DATA_VERSION_FILE,
      contents: `/**
 * Version of the boundary data this build was generated from:
 * \`<download date>+<digest of the source files>\`. Two builds with the same
 * DATA_VERSION draw the same boundaries; see DATA_CHANGELOG.md for what
 * changed between versions.
 */
export const DATA_VERSION = ${q(`${p.date}+${p.digest}`)};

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
  date: ${q(p.date)},
  sources: [
${p.sources
  .map(
    (s) =>
      `    { id: ${q(s.id)}, name: ${q(s.name)}, url: ${q(s.url)}, layers: [${s.layers.map(q).join(", ")}] },`,
  )
  .join("\n")}
  ],
};
`,
    }),
    jurisdictions: () => {
      const rows = Object.entries(config.jurisdictions)
        .map(([code, j]) => ({ code, ...j, comp: j.comp.normalize("NFC") }))
        .sort((a, b) => (a.comp < b.comp ? -1 : a.comp > b.comp ? 1 : 0))
        .map(
          (j) =>
            `  ${j.comp}: { name: ${q(j.name)}, iso: ${q(j.iso)}, indec: ${q(j.code)}, ` +
            `slug: ${q(j.slug)}, abbr: ${q(j.abbr)}, aliases: [${(j.aliases ?? []).map(q).join(", ")}] },`,
        )
        .join("\n");
      return {
        path: JURISDICTIONS_FILE,
        contents: `/** Identifiers of a first-level jurisdiction, keyed by its component name. */
export interface JurisdictionInfo {
  /**
   * Short display name, as the components use it ("Tierra del Fuego",
   * "Ciudad de Buenos Aires"). The full official name, when different, is in
   * \`aliases\`.
   */
  readonly name: string;
  /** ISO 3166-2 code. */
  readonly iso: string;
  /** Official statistical code (INDEC), as a 2-digit string. */
  readonly indec: string;
  /** Slug of its second-level subpath (\`${secondLevel}/<slug>\`). */
  readonly slug: string;
  /** Short label for small-scale maps (2–4 letters). */
  readonly abbr: string;
  /** Other names it goes by in real datasets. */
  readonly aliases: readonly string[];
}

/** Every first-level jurisdiction, keyed by the component name the package exports. */
export const JURISDICCIONES = {
${rows}
} as const satisfies Record<string, JurisdictionInfo>;

/** Component name of a first-level jurisdiction (\`"BuenosAires"\`, \`"Córdoba"\`, …). */
export type ProvinceKey = keyof typeof JURISDICCIONES;
`,
      };
    },

    geoData: ({ viewSize: size, mercator, provinces, departments, borders, callouts }) => {
      const placement = (p: { centroid: Point; labelPoint: Point; bbox: readonly number[] }) =>
        `centroid: ${pt(p.centroid)}, labelPoint: ${pt(p.labelPoint)}, bbox: [${p.bbox.join(", ")}]`;
      const provs = provinces
        .map((p) => `  ${p.comp}: {\n    ${placement(p)},\n    d: \`${p.d}\`,\n  },`)
        .join("\n");
      const deps = departments
        .map(
          (d) =>
            `  ${q(d.id)}: { name: ${q(d.name)}, province: ${q(d.province)}, ${placement(d)} },`,
        )
        .join("\n");
      return {
        path: GEO_DATA_FILE,
        contents: `import type { ProvinceKey } from "../${JURISDICTIONS_FILE.replace(/\.ts$/, "")}";

/** Side of the square viewBox every first-level region is projected into. */
export const VIEW_SIZE = ${size};

/** The national viewBox, as a string (a literal, so bundlers can tree-shake what uses it). */
export const VIEW_BOX = "0 0 ${size} ${size}";

/** A label font size that reads well on the national map. */
export const LABEL_SIZE = ${Math.round(size * 0.02)};

/**
 * The shared Mercator fit: \`x = tx + k·λ\`, \`y = ty − k·ln tan(π/4 + φ/2)\`
 * (λ, φ in radians). Use \`project\` / \`invert\` rather than these directly.
 */
export const MERCATOR = {
  scale: ${mercator.scale},
  translate: [${mercator.translate[0]}, ${mercator.translate[1]}],
} as const;

/** Where a region sits on the map, in viewBox units. */
export interface RegionPlacement {
  /** Area-weighted centroid. Can fall outside a concave or multi-part region. */
  readonly centroid: readonly [number, number];
  /** Interior point farthest from the edges of the largest part: use it for labels. */
  readonly labelPoint: readonly [number, number];
  /** Bounding box \`[x0, y0, x1, y1]\`. */
  readonly bbox: readonly [number, number, number, number];
}

/** Geometry of a first-level region: its placement plus the SVG path. */
export interface ProvinceGeometry extends RegionPlacement {
  /** SVG path data, the same the component renders. */
  readonly d: string;
}

/**
 * Placement of a second-level region on the national map (paths ship in each
 * province's subpath). In this frame, department 94021 (Islas del Atlántico
 * Sur) covers the Islas Malvinas; Georgias del Sur and Sandwich del Sur, like
 * the Antártida Argentina, are drawn only by the bicontinental map.
 */
export interface DepartmentPlacement extends RegionPlacement {
  readonly name: string;
  /** Component name of the province it belongs to. */
  readonly province: ProvinceKey;
}

/** Geometry of every first-level region, keyed by component name. */
export const PROVINCE_GEOMETRY: Readonly<Record<ProvinceKey, ProvinceGeometry>> = {
${provs}
};

/** Placement of every second-level region, keyed by its official code. */
export const DEPARTMENT_PLACEMENT: Readonly<Record<string, DepartmentPlacement>> = {
${deps}
};

/**
 * Label point of every first-level region — the same as in
 * \`PROVINCE_GEOMETRY\`, without the paths, so labels don't pull them in.
 */
export const PROVINCE_LABEL_POINTS: { readonly [K in ProvinceKey]: readonly [number, number] } = ${pointRecord(
        Object.fromEntries(provinces.map((p) => [p.comp, p.labelPoint])),
      )};

/** Where the label of a region too small to hold it goes (with a leader line). */
export const PROVINCE_CALLOUTS: { readonly [K in ProvinceKey]?: readonly [number, number] } = ${pointRecord(callouts)};

/**
 * Interior borders between first-level regions as ONE path, each shared
 * border drawn once. Pass it to \`<ChoroplethMap borders>\` or stroke it yourself
 * over regions drawn with \`stroke="none"\`.
 */
export const PROVINCE_BORDERS = \`${borders}\`;
`,
      };
    },
  };
}
