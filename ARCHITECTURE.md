# Architecture

How this package is organised and why. The goal is that complexity grows
*linearly* as we add countries, admin levels and interactive features — without
the core getting harder to change. Two ideas carry most of the weight: keeping
the **two bounded contexts** apart, and enforcing a **dependency rule** in the
generator.

## Two bounded contexts

The repo is really two projects that share a git history but no runtime code:

| Context | Lives in | Nature | Ships to npm? |
|---|---|---|---|
| **Generation / Cartography** | `scripts/` | Loads boundary data, projects it, emits `.tsx`. This is where logic and I/O live. | No (dev-only) |
| **Runtime / Presentation** | `src/` | The published React components + opt-in interactive helpers. | Yes |

They must not bleed into each other. `src/` never imports from `scripts/`, and
the generator never imports React at runtime — it only *emits* React source as
strings.

## Generation context — Clean layering

`scripts/` follows the dependency rule: **dependencies point inward**. The
domain knows nothing about the filesystem, d3, or React; the outer layers depend
on the inner ones, never the reverse.

```
                 ┌───────────────────────────────────────────┐
                 │ generate.ts  (composition root / CLI)       │  wires adapters + config
                 └───────────────┬─────────────────────────────┘
                                 │ depends on
        ┌────────────────────────▼───────────────────────────┐
        │ application/   build.ts · generate.ts (use case)     │  orchestrates ports
        └───┬─────────────────┬──────────────────┬────────────┘
            │                 │                  │ depends on
   ┌────────▼──────┐  ┌───────▼────────┐  ┌──────▼─────────┐
   │ io/  (ports)  │  │ emit/ (pure)   │  │ geometry/(pure)│   adapters / detail
   │ BoundarySource│  │ react.ts       │  │ projection.ts  │
   │ FileSink      │  └────────────────┘  └────────────────┘
   └───────────────┘
            │ all of the above depend on ▼
        ┌───────────────────────────────────────────┐
        │ domain/   identifiers.ts · model.ts         │  pure VOs + shapes, zero deps
        └───────────────────────────────────────────┘
```

What each layer is allowed to know:

- **`domain/`** — pure value objects and data shapes. Depends on *nothing*
  internal. This is enforced by ESLint (`no-restricted-imports` in
  `eslint.config.js`): a domain file importing from `application/`, `io/`,
  `emit/`, `geometry/` or `config/` is a lint error.
- **`geometry/`**, **`emit/`** — pure functions (d3-geo as deterministic math,
  string templating). No I/O, directly importable.
- **`io/`** — the **ports** (`BoundarySource`, `FileSink`) and their adapters.
  This is the only layer that touches the filesystem. `BoundarySource` also
  answers `provenance()`: `data/source/manifest.json` (date and sources,
  written by `data:fetch`) plus a SHA-256 digest of the committed TopoJSON,
  which the emitter turns into `src/data-version.ts` (`DATA_VERSION`).
- **`application/`** — the use case. Depends on **ports**, never on concrete
  adapters, so it runs identically against disk or memory.
- **`config/`** — per-country data (`CountryConfig`). See OCP below.
- **`generate.ts`** — the composition root: the one place that wires the
  concrete `FsFileSink` / `FileBoundarySource` with `ARGENTINA` and runs the
  use case.

### Why the inversion pays off

- **Testable without disk.** Tests drive `generateComponents(config, source,
  sink)` with an `InMemoryBoundarySource` and `InMemoryFileSink` — no tmpdir,
  no fixtures on disk.
- **Open for extension (OCP).** Adding a country is a new file in `config/`
  exporting another `CountryConfig` — the generator never changes. The Argentina
  knowledge lives in exactly one place (`config/argentina.ts`).
- **Single reason to change per module.** When the IGN WFS service changes, only
  `io/boundary-source.ts` (and `scripts/fetch-data.mjs`) move.

### Value objects

`domain/identifiers.ts` brands the two flavours of INDEC code so they can't be
confused:

```ts
provinceOf(departmentCode("06035")) // → ProvinceCode "06", type-checked
provinceCode("06") // a DepartmentCode won't type-check here
```

The `in1.slice(0, 2)` that derives a province from a department now lives behind
`provinceOf`, validated once.

## Runtime context — hooks vs. views

`src/` deliberately has *no* architecture beyond the React-native split:

- **Generated components** (`src/provincias/`, `src/departamentos/`,
  `src/barrios/`, `src/bicontinental/`, `recuadros.ts`, `MapaArgentina.tsx`,
  `ProvinceBase.tsx`, `src/equiarea/`, `src/grilla/`) are memoized `<path>` wrappers. They
  are owned by the generator and are git-tracked but never hand-edited (ESLint
  and the CI drift check both ignore / guard them; every file — including
  `ProvinceBase.tsx` — is rewritten on each `generate` run, so the emitter
  template is the single source of truth). Maps are `role="img"` with
  config-provided labels; regions render `data-id`/`data-name` and become
  keyboard-operable buttons when given an `onClick`.
  `src/provincias/registry.ts` (also generated) maps every province name to its
  component for `<ChoroplethMap>`; it uses static per-file imports in a plain
  object (never a namespace import), so the registry, and with it every
  province, is dropped when `<ChoroplethMap>` is not used.
- **Interactive helpers** (`src/interactive/`) follow logic-in-hooks,
  view-in-components: `useChoropleth` / `useTooltip` hold the logic, `<Legend>` /
  `<Tooltip>` are the views. Zero runtime dependencies, shipped under a subpath
  so the base package stays dependency-free. The built entry starts with
  `"use client"` (prepended by `tsup.config.ts`; esbuild drops module
  directives), so React Server Components treat the subpath as a client
  boundary while the province components keep rendering on the server.
- **Geometry as data** (`src/geo/`, the `geo` subpath) has no React at all.
  The generator emits two data modules: `src/jurisdicciones.ts` (component
  name → name, ISO 3166-2, INDEC code, slug, aliases) and `src/geo/data.ts`
  (the Mercator fit's constants plus each region's path, centroid, label point
  and bbox). Hand-written code beside them turns that into `project` /
  `invert` and the key resolver (`resolveProvince`, `keyData`) that lets a
  dataset keyed by ISO code or by plain names drive the components.

- **Layouts are interchangeable** (`src/region-set.ts`). A `RegionLayout` is
  what an overlay needs to draw on a map: `viewBox`, label points, callouts,
  label size and, when the layout is a projection, `project([lon, lat])`. A
  `RegionSet` adds the province components. There is one set per layout:
  Mercator (`MERCATOR_SET`, hand-written in `src/interactive/sets.ts` from the
  generated `geo/data` and `provincias/registry`), and the generated conic
  equal-area (`EQUIAREA_SET`) and tile grid (`GRILLA_SET`, no `project`). `<ChoroplethMap set>` puts its set in a React context, so
  `<Labels>`, `<Bubbles>` and `<Marker>` follow the enclosing map.
- **Tree-shaking rules.** Every generated region component is
  `/*#__PURE__*/ Object.assign(React.memo(React.forwardRef(…)), { displayName })`
  (a bare `X.displayName = …` assignment is a side effect that keeps the file
  alive; `ProvinceBase.tsx` still uses one, which is harmless because every
  region imports it), and exported constants that a shared module reads are plain
  literals or references (a template string or arithmetic over an import makes
  bundlers keep the import). The overlays default to `MERCATOR_LAYOUT`, which
  carries no components. `scripts/smoke-test-package.mjs` bundles single
  imports with esbuild and fails if they exceed a size budget.

- **Selection and text alternatives** live in `interactive/` next to the
  map: `useRegionSelection` (controlled / uncontrolled state),
  `neighborInDirection` (spatial arrow keys over a layout's label points, so
  they work the same on every set) and `DataTable` / `describeData`.
  `<ChoroplethMap selectionMode>` maps them onto WAI-ARIA radio / checkbox
  semantics with a roving tabindex; `findRegion` (in `geo`) parses the paths
  lazily, on its first call.

We intentionally do **not** apply ports/adapters, repositories or aggregates to
the runtime — those would be ceremony over pure functions.

## Adding a country

1. Add `scripts/config/<country>.ts` exporting a `CountryConfig`
   (jurisdictions keyed by admin code, `nationalMapName`, `dirs`, `viewSize`).
2. Drop the simplified TopoJSON under `data/source/` (via `fetch-data`).
3. Run the generator with that config. No generator code changes.

## Invariants

- **Islas Malvinas.** Every map of Argentina and of Tierra del Fuego includes them (see CONTRIBUTING, *Soberanía*).
  `scripts/geometry/malvinas.ts` defines the check (both main islands covered,
  at least 10,000 km² of land); it runs in `data:fetch` before anything is
  written to `data/source/`, and `tests/malvinas.test.ts` applies it to the
  data and, by point-in-path, to the rendered `MapaArgentina`,
  `MapaTierraDelFuego` and `MapaArgentinaBicontinental`.

## Quality gates (CI)

Every gate runs in `.github/workflows/checks.yml`, which CI calls on each PR
and the npm publish workflow calls before releasing:

- `npm run lint` — ESLint: no `any`, type-only imports, hooks rules, and the
  domain dependency rule.
- `npm run typecheck` — `tsc --noEmit` over `src`, `scripts` **and** `tests`.
- `npm test` — Vitest: per-layer unit tests + in-memory use-case test + React
  render tests + axe accessibility checks + exports-map and filename hygiene.
- `npm run build` — tsup (ESM + CJS + types).
- `npm run lint:pkg` — `publint --strict` + `arethetypeswrong` over the packed
  tarball: the `exports` map must resolve for ESM, CJS and bundlers.
- **Drift check** — re-runs `generate` and fails if `src/` differs from the
  committed output, so generated code can never silently diverge from the data.
- **Package smoke test** — installs the packed tarball in a throwaway project
  and loads every entry point in ESM and CJS (`scripts/smoke-test-package.mjs`);
  it also checks the `"use client"` directive and per-import size budgets.
- `npm run size` — every entry point bundled whole (minified, React external)
  and gzipped against `size-budget.json`; the table goes to the CI job summary.
- `npm audit` — known advisories in the root and the demo.

## Glossary (ubiquitous language)

Aligning names across data, code and docs:

| Term | Meaning |
|---|---|
| **Jurisdiction** | First-level division. In Argentina: a province or CABA (24 total). Country-agnostic term used in the model. |
| **Province** | The Argentine first-level unit; the component naming (`MapaArgentina`, `provincias/`) keeps the Spanish word. |
| **Department / Partido / Comuna** | Second-level division. "Departamento" generally, "partido" in Buenos Aires, "comuna" in CABA. All modelled as `DepartmentComponent`. |
| **INDEC code** | Official numeric id. 2 digits = province (`ProvinceCode`); 5 digits = department (`DepartmentCode`). |
| **Slug** | Lowercase-hyphen id for a province's subpath/folder (`buenos-aires`). |
| **Boundary** | A geographic feature (province or department) with `in1` (code) + `nam` (name) properties. |
| **Barrio** | Third-level division, currently CABA only (`NeighborhoodComponent`). Sourced from GCBA, not IGN; identified by slug. |
| **Projection** | The single shared d3-geo Mercator fit, so every level aligns pixel-for-pixel. |
| **Recuadro (inset)** | A window of the national map magnified in place. Windows are configured as lon/lat boxes (`CountryConfig.insets`) and emitted projected in `src/recuadros.ts`. |
| **Bicontinental** | The full-territory map. Its own transverse Mercator (it must reach the pole at a uniform scale), hence its own set of paths under `src/bicontinental/`; it does not align with the shared projection. |
| **Equal-area projection** | A projection that keeps relative areas (`equiarea/`: conic, standard parallels from config). The right base for a choropleth; Mercator stays the default. |
| **Tile grid** | One equal cell per jurisdiction, roughly in place (`grilla/`, cells from `CountryConfig.tileGrid`). Not a projection: no `project`. |
| **Border mesh** | Interior boundaries as one path, each shared edge once and no coastline (`PROVINCE_BORDERS`, `EQUIAREA_BORDERS`), so strokes don't double. |
| **Data version** | `DATA_VERSION` = `<download date>+<digest of data/source/>`. Same version, same boundaries; changes are logged in `DATA_CHANGELOG.md` (a test keeps its top entry in sync). |
| **Roving tabindex** | One region of a selector map is in the tab order; arrow keys move focus (and that single tab stop) between regions. |
| **Callout** | A label drawn outside a region too small to hold it, joined by a leader line (`CountryConfig.callouts`; CABA). |
| **Adaptive precision** | Path decimals chosen per feature from its projected size, raised for anything an inset can magnify. |
| **Choropleth** | A map shaded by a data value per region (`useChoropleth`, `<ChoroplethMap>`). |
| **Placement** | Where a region sits once projected: `centroid` (area-weighted, can fall outside), `labelPoint` (pole of inaccessibility of the largest part, always inside) and `bbox`. Computed by `scripts/geometry/placement.ts`. |
| **Key resolution** | Mapping any common name or code of a jurisdiction (ISO 3166-2, INDEC, name with or without accents, alias) to its component name (`resolveProvince`). |
