# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.1.0](https://github.com/PabloAlaniz/Argentina-Map-React/compare/v2.0.0...v2.1.0) (2026-12-20)


### Features

* geo subpath, equal-area and grid layouts, statistical scales, accessible selector and data versioning ([#2](https://github.com/PabloAlaniz/Argentina-Map-React/issues/2)) ([045a8c6](https://github.com/PabloAlaniz/Argentina-Map-React/commit/045a8c6d7a31704acce0a6c6b85ba64b36934af9))

## [2.0.0] - 2026-11-24

### Breaking (v2)
- **Generated paths render valid, page-safe markup.** `id={comp}` and the
  invalid SVG attribute `name` are gone; regions now expose `data-id` /
  `data-name`, and the maps' `<g id="features">` became
  `<g data-id="features">`. Mounting two maps on one page no longer produces
  duplicate DOM ids. CSS/JS selectors must migrate (see README).
- **Generated maps are accessible images**: `role="img"` +
  `aria-label` (`"Mapa de Argentina"`, `"Mapa de Mendoza"`, …), overridable via
  props. The accessible names come from the country config
  (`CountryConfig.labels`, a new required field).
- **Clickable regions are keyboard-operable.** When `onClick` is passed,
  `ProvinceBase` adds `role="button"`, `tabIndex={0}`, `aria-label` and
  Enter/Space activation; pass your own `role`/`tabIndex` to opt out. Inert
  paths stay presentational (no role, no aria-label — axe-clean).
- `CountryConfig.labels` and `ProvinceDepartments.name` were added to the
  generator's domain model (internal API, only relevant if you import the
  generator).

### Changed
- **Small regions are finally legible.** Paths now carry as many decimals as
  their size needs (1 for large provinces, up to 3 for comunas and conurbano
  partidos) and the AMBA keeps far more vertices when the IGN data is
  simplified. Previously CABA's comunas were 7–27 points snapped to a 0.1-unit
  grid on a map 4.6 units wide.
- **Province maps scale their borders.** `Mapa<Provincia>` wrappers pass a
  `strokeWidth` proportional to the province's size (unchanged at 0.5 for the
  large ones), so `<MapaCiudadDeBuenosAires>` is no longer buried under its own
  borders.
- **Boundary data refreshed from the IGN** (November 2026). Province and
  department paths changed slightly across the board (no units added, removed
  or renamed). `data:fetch` now also cleans the topology so shared borders
  match.
- The demo footer credited the wrong data source; it now credits IGN and GCBA.

### Performance
- **Generated components are memoized** (`React.memo` around the forwarded
  ref): hovering or selecting in a parent no longer reconciles every sibling
  path — with the 135 PBA partidos mounted, a `setState` in the host re-renders
  only the paths whose props changed. Note: inline `style={{…}}` objects defeat
  the memo; hoist them or use stable handlers (the `interactive` hooks already
  return stable functions).
- **`useTooltip.move` no longer re-renders.** Cursor-follow now writes
  `left`/`top` imperatively to the portal element; only `show`/`hide` touch
  React state. `<Tooltip>` wires this automatically; the `bind`/`state` API is
  unchanged. (`TooltipState` gained an internal `attach` field; `left`/`top`
  are now managed by the hook — use `offset` instead of styling them.)

### Added
- **Barrios de CABA (third level)** — the 48 barrios ship under
  `argentina-map-react/barrios/ciudad-de-buenos-aires`: one component each,
  `<MapaCiudadDeBuenosAiresBarrios>` and a `BARRIOS` record with each barrio's
  slug, name and comuna. Same shared projection as every other level. Source:
  Buenos Aires Data (GCBA).
- **`<Recuadro>` insets (`argentina-map-react/interactive`)** — magnify the
  AMBA or CABA (or a custom window) inside the national map, with a frame,
  caption and connector. Children are the regular components; borders stay
  hairline inside the inset. `RECUADROS` / `MAP_SIZE` expose the windows.
- **Bicontinental map** — `argentina-map-react/bicontinental` exports
  `<MapaArgentinaBicontinental>` (transverse Mercator, uniform scale) and its
  own 26 components: the 24 jurisdictions plus `AntártidaArgentina` and
  `IslasDelAtlánticoSur`, split from `TierraDelFuego`.
- **Transition helpers (`argentina-map-react/interactive`)** —
  `fillTransition(ms)` / `FILL_TRANSITION` cross-fade choropleth color changes,
  `usePrefersReducedMotion()` exposes the OS preference, and
  `<DrillDownMap transitionMs>` fades the overview ⇆ detail swap (automatically
  disabled under `prefers-reduced-motion`). Still zero dependencies.
- **Visual regression gate (Playwright)** — `npm run test:visual` screenshots
  the demo (which renders the library from `src/`): national map, population
  choropleth, PBA partidos, drill-down to Córdoba and the data tooltip.
  Linux baselines live in `e2e/__screenshots__`; a new `visual.yml` workflow
  runs it on every PR and uploads the diff report on failure. This is the gate
  that catches a deformed projection or broken styling when every unit test
  stays green (e.g. on IGN data refreshes or mapshaper bumps).
- **Packaging gate in CI** — `npm run lint:pkg` runs `publint --strict` and
  `@arethetypeswrong/cli` (node16 profile) against the packed tarball, so a
  broken `exports` map or mismatched type resolution can no longer ship.
- **Exports-map tests** — `package.json#exports` is now verified against the
  generator config: every province slug, the root and `./interactive` entries,
  the dual-format dist paths, and a matching `src/` entry per subpath.
- **Filename hygiene tests** — every path under `src/` must be NFC-normalized
  (accented component files broke twice before on NFD checkouts) and free of
  case-insensitive collisions.
- **Coverage badge** — the Pages deploy now publishes a shields.io endpoint
  (`coverage-badge.json`) from the Vitest summary; both READMEs show it.
- **Pointer/wheel interaction tests for `useZoomPan`** — drag-pan deltas,
  pivot-anchored wheel zoom, scale clamping, double-click reset, pointer
  capture/release and the `disabled` flag, with jsdom shims for `PointerEvent`,
  `DOMPoint` and the screen CTM (zoom.ts coverage 68% → 94%).
- **Accessibility gate (`vitest-axe`)** — axe-core runs against the national
  map, a province map and a hand-composed clickable map; plus unit tests for
  the keyboard/button semantics of interactive regions.
- **`argentina-map-react/interactive` subpath** — opt-in, zero-dependency,
  tree-shakeable helpers that stay out of the base bundle:
  - `useChoropleth` / `createChoropleth` + `<Legend>` — a memoized
    value→color scale (continuous or discrete via `steps`) with an automatic
    legend (swatches or gradient bar).
  - `useTooltip` + `<Tooltip>` — a portal tooltip that follows the cursor;
    `bind(content)` wires the hover handlers in one spread.
  - `<MapContainer>` / `useZoomPan` — drag to pan, wheel to zoom toward the
    cursor, double-click to reset. Pure SVG; coordinate conversion via
    `getScreenCTM` so it respects `preserveAspectRatio`.
  - `<DrillDownMap>` / `useDrillDown` — overview → detail navigation that
    lazy-loads each province's departments (`React.lazy` + `Suspense`). The
    dynamic imports stay app-side, so the bundler code-splits and the package
    remains tree-shakeable.
  - `PROVINCE_DATA` / `getProvinceData` / `useProvinceData` — capital, 2022
    census population (INDEC), INDEC and ISO 3166-2 codes and department slug
    for the 24 jurisdictions, keyed by component name.
  - Pure color helpers (`parseHex`, `toHex`, `mix`, `samplePalette`) and zoom
    math (`zoomAround`, `panBy`, `clampScale`, `transformToMatrix`).
- **`ARCHITECTURE.md`** — the two bounded contexts (generation vs. runtime),
  the generator's layer dependency rule with a diagram, how to add a country,
  the CI quality gates, and a glossary (ubiquitous language).
- **Component render tests** (React Testing Library + jsdom) covering the
  generated components (mount, props, ref-forwarding, full national map) and
  the interactive helpers.
- **ESLint** flat config — no `any`, type-only imports, react-hooks rules, and
  a dependency-rule guard (the generator's domain layer may not import outward).
  Added a `lint` script and wired it into CI.

### Changed
- **Generator restructured into clean layers** (`domain` / `geometry` / `emit` /
  `io` ports / `application` use case / `config`), with the filesystem and the
  boundary source behind inverted ports (`FileSink`, `BoundarySource`) so the
  use case runs against memory or disk. Emitted `src/` output is byte-identical.
- **Open for extension by country:** Argentina-specific data now lives in a
  single `CountryConfig` (`scripts/config/argentina.ts`); adding a country is a
  new config file, not a generator change.
- **`typecheck` now covers `scripts/` and `tests/`** in addition to `src/`.

### Fixed
- **`ProvinceBase.tsx` is now rewritten on every `generate` run.** It was only
  written when missing, so edits to the emitter template silently diverged from
  the committed file and the CI drift check never noticed (the committed copy
  had in fact drifted in formatting — now regenerated). The now-unused
  `exists()` was dropped from the `FileSink` port.
- Province and department components now use `React.forwardRef` (with
  `displayName`), so a `ref` reaches the underlying `<path>` — matching the
  documented behavior (previously the ref was silently dropped). Generated
  output was regenerated accordingly; the component API is otherwise unchanged.

## [1.0.0] - 2026-06-07

First stable, npm-published release: 24 jurisdictions + 528 departamentos, built
on official IGN data with a single shared `d3-geo` projection.

### Added
- **24 jurisdiction components** (23 provinces + CABA) plus `MapaArgentina`,
  exported from the root barrel `src/index.ts` together with `ProvinceBase` and
  the `ProvinceProps` type.
- **Departamentos / partidos / comunas (second administrative level).** 528
  units across all 24 jurisdictions (Buenos Aires → 135 partidos, CABA → 15
  comunas), generated from the IGN `departamento` layer and keyed by INDEC code.
  Shipped under per-province subpath exports
  (`argentina-map-react/departamentos/<province-slug>`) so consumers only load
  the province they need; each exposes a fitted `Mapa<Province>` wrapper.
  Projected with the same shared `d3-geo` projection, so every level aligns.
- npm packaging: `package.json`, dual ESM/CJS build with type declarations via `tsup`,
  side-effect free for tree-shaking.
- `LICENSE` (MIT) and `NOTICE` with attribution to the **Instituto Geográfico
  Nacional (IGN)** of Argentina for the boundary data.
- Live demo under `examples/` (basic, choropleth, interactive, styled), including
  a "PBA por partido" card.
- GitHub Actions workflows: CI, npm publish on tags, and GitHub Pages demo deploy.

### Engine
- **Geometry engine built on official IGN data.** Boundaries are downloaded via
  the IGN WFS, simplified and clipped to continental Argentina with `mapshaper`
  into a small committed `data/source/provincias.topojson`, then projected to SVG
  with a single shared `d3-geo` projection. Provinces, departamentos and the full
  map align pixel-for-pixel. Generator keyed by INDEC code.
- TypeScript generator (`scripts/generate.ts`, run with `tsx`) — single Node
  toolchain, no Python. Tests run on Vitest; CI fails if generated `src/` drifts
  from `data/source`.
