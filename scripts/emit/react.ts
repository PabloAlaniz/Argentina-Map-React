/**
 * React/TSX emitter — turns component models into source files. Pure string
 * templating, no I/O. Parameterised by `CountryConfig` so the same emitter
 * serves every country (national map name, folder names, viewBox size).
 */
import type {
  BicontinentalMap,
  CountryConfig,
  DepartmentComponent,
  EmittedFile,
  InsetRegion,
  JurisdictionNeighborhoods,
  NeighborhoodComponent,
  ProvinceComponent,
  ProvinceDepartments,
} from "../domain/model";

/** One memoized `<path>` component file; `base` is the import path of ProvinceBase. */
function regionFile(base: string, comp: string, id: string, name: string, d: string): string {
  return `import React from "react";
import ProvinceBase from "${base}";

const d = \`${d}\`;

const ${comp} = React.memo(
  React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
    (props, ref) => <ProvinceBase ref={ref} id="${id}" name="${name}" d={d} {...props} />,
  ),
);

${comp}.displayName = "${comp}";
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
const ProvinceBase = React.forwardRef<SVGPathElement, ProvinceProps>(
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
}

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
  };
}
