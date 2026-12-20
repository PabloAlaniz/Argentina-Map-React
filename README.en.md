# 🇦🇷 Argentina Map for React

`argentina-map-react`

[![npm version](https://img.shields.io/npm/v/argentina-map-react.svg)](https://www.npmjs.com/package/argentina-map-react)
[![license](https://img.shields.io/npm/l/argentina-map-react.svg)](./LICENSE)
[![CI](https://github.com/PabloAlaniz/Argentina-Map-React/actions/workflows/ci.yml/badge.svg)](https://github.com/PabloAlaniz/Argentina-Map-React/actions/workflows/ci.yml)
[![coverage](https://img.shields.io/endpoint?url=https%3A%2F%2Fpabloalaniz.github.io%2FArgentina-Map-React%2Fcoverage-badge.json)](https://github.com/PabloAlaniz/Argentina-Map-React/actions/workflows/ci.yml)

**🌐 Leer en [Español](./README.md).**

Interactive map of Argentina as modular **React / TypeScript** components. Each
province is its own component that can be styled, clicked, hovered or animated
independently — pure SVG, no heavy mapping libraries, no runtime dependencies.

**🔗 Live demo:** https://pabloalaniz.github.io/Argentina-Map-React/

## Install

```bash
npm install argentina-map-react
# peer deps: react >= 16.8, react-dom >= 16.8
```

## Usage

### Full map

```tsx
import { MapaArgentina } from "argentina-map-react";

<MapaArgentina style={{ color: "#2563eb" }} onClick={() => console.log("click")} />
```

`MapaArgentina` shows the 24 jurisdictions, with the **Islas Malvinas** as part
of Tierra del Fuego, Antártida e Islas del Atlántico Sur (for the whole territory
see [Bicontinental map](#bicontinental-map)). It accepts every standard `<svg>`
prop. Provinces fill with `currentColor`, so `color` (or `style={{ color }}`)
tints the whole map.

### Individual provinces

```tsx
import { BuenosAires, Córdoba, Mendoza } from "argentina-map-react";

<svg viewBox="0 0 1000 1000">
  <BuenosAires fill="#3b82f6" onClick={() => alert("Buenos Aires!")} />
  <Córdoba fill="#10b981" />
  <Mendoza fill="#f59e0b" stroke="#1e40af" strokeWidth={2} />
</svg>
```

Each province is a `forwardRef` `<path>` and accepts all `<path>` props
(`fill`, `stroke`, `className`, `onClick`, `onMouseEnter`, …).

### Accessibility

Generated maps (`<MapaArgentina>`, `<MapaCórdoba>`, …) are accessible images:
`role="img"` + `aria-label` (overridable via props). Each region exposes its
name and INDEC code as `data-name` / `data-id` — valid SVG, with no duplicate
IDs when several maps mount on one page.

Passing `onClick` makes a region keyboard-operable automatically: focusable
(`tabIndex` 0), `role="button"`, `aria-label` with its name, and Enter / Space
activate it. For a hand-composed interactive map, give the wrapping `<svg>`
`role="group"` (an `img` must not contain focusable descendants):

```tsx
<svg viewBox="0 0 1000 1000" role="group" aria-label="Interactive map">
  <BuenosAires onClick={() => select("BuenosAires")} />
</svg>
```

Opt out of the button semantics by passing your own `role` / `tabIndex`.

### Choropleth

```tsx
import * as AR from "argentina-map-react";

const { MapaArgentina, ProvinceBase, ...provinces } = AR;
const data: Record<string, string> = { BuenosAires: "#1e40af", Córdoba: "#3b82f6" };

<svg viewBox="0 0 1000 1000">
  {Object.entries(provinces).map(([name, Province]) => (
    <Province key={name} fill={data[name] ?? "#e2e8f0"} stroke="#fff" />
  ))}
</svg>
```

See [`examples/`](./examples) for runnable demos (basic, choropleth, data +
tooltip, AMBA inset, barrios, bicontinental, zoom/pan, drill-down, …):
`cd examples && npm install && npm run dev`.

### Choropleth in one element: `<ChoroplethMap>`

If your data comes from a CSV or an API, it is most likely keyed by ISO code,
INDEC code or a plain name without accents — not by component name.
`<ChoroplethMap>` accepts any of those keys and builds the map, scale, legend
and tooltip:

```tsx
import { ChoroplethMap } from "argentina-map-react/interactive";

<ChoroplethMap
  data={{ "AR-B": 17.6, Cordoba: 4.0, CABA: 3.1, "50": 2.0 }}
  steps={4}
  legend="Population (M)"
  tooltip={(r) => `${r.name}: ${r.value ?? "n/a"}`}
  onRegionClick={(r) => console.log(r.key, r.iso, r.indec)}
/>;
```

It takes the same options as `useChoropleth` (`colors`, `steps`, `domain`,
`unknownColor`, `format`) or a prebuilt `scale`, plus `borderColor`,
`regionProps` to customize each region and `onUnknownKey` to catch keys that
match no jurisdiction. Any other prop goes to the `<svg>` (`className`,
`aria-label`, …). With `onRegionClick` the regions are keyboard-operable
and announce their value. For full control, keep composing the provinces by
hand as above.

#### `<ChoroplethMap>` props

| Prop | Type | Default | What it does |
|---|---|---|---|
| `data` | `Record<string, number \| string \| null>` | — | One value per jurisdiction, keyed any way `resolveProvince` understands. Numbers → numeric scale; text → categorical. |
| `set` | `RegionSet` | `MERCATOR_SET` | Layout: `MERCATOR_SET`, `EQUIAREA_SET` or `GRILLA_SET`. |
| `colors` | `readonly string[]` | `PALETTES.blues` (numeric) / `PALETTES.okabeIto` (categorical) | Palette (see `PALETTES`). |
| `steps` | `number` | — | Number of classes; without `steps`, a continuous scale. |
| `method` | `"equal" \| "quantile"` | `"equal"` | Class breaks: equal intervals or quantiles. |
| `thresholds` | `readonly number[]` | — | Your own breaks; override `steps` / `method`. |
| `midpoint` | `number` | — | Diverging scale: this value gets the middle color. |
| `domain` | `[min, max]` | min / max of `data` | Fixed scale range. |
| `scale` | `ColorScale \| CategoryScale` | — | A prebuilt scale; ignores the options above. |
| `format` | `(n) => string` | — | Number format in the legend, tooltip, summary and table. |
| `unknownColor` | `string` | light gray | Fill without data. |
| `noDataPattern` | `boolean` | `false` | Hatch regions without data. |
| `noDataLabel` | `ReactNode` | `"Sin dato"` | Label of the no-data swatch and table cells. |
| `borders` | `string` | — | Border mesh (`PROVINCE_BORDERS`, `EQUIAREA_BORDERS`). |
| `borderColor` / `borderWidth` | `string` / `number` | `#fff` / — | Border color and width. |
| `legend` | `boolean \| ReactNode` | — | Legend under the map; a node is its title. |
| `tooltip` | `(region) => ReactNode` | — | Tooltip content. |
| `onRegionClick` | `(region, event) => void` | — | Click (and Enter / Space) on a region. |
| `selectionMode` | `"single" \| "multiple"` | — | Turns the map into a selector (radio / checkbox). |
| `selected` / `defaultSelected` | `readonly ProvinceKey[]` | — | Controlled / initial selection. |
| `onSelectionChange` | `(keys) => void` | — | New selection. |
| `selectedColor` | `string` | `#0f172a` | Outline of selected regions. |
| `name` | `string` | — | Form field: one `<input type="hidden">` per selected region (ISO value). |
| `summary` | `boolean \| string` | `true` | Hidden summary linked with `aria-describedby`. |
| `table` | `"visible" \| "hidden"` | — | The data as a table; `"hidden"` for screen readers only. |
| `regionProps` | `(region) => props` | — | Extra props per region. |
| `onUnknownKey` | `(key) => void` | — | `data` keys that match no jurisdiction. |
| `children` | `ReactNode` | — | Drawn on top: `<Labels>`, `<Bubbles>`, `<Marker>`. |

Everything else goes to the `<svg>` (`className`, `aria-label`, `style`…).

### Province selector and text alternative

With `selectionMode` the map is a form control: `"single"` works as a radio
group and `"multiple"` as checkboxes. There is a single Tab stop; arrow keys
move to the neighbouring province in that direction (in `"single"` they also
select it), Space or Enter selects (in `"multiple"`, also deselects), Home / End jump to the first / last by name. With
`name` the selection travels in the `<form>` as ISO codes:

```tsx
import { useState } from "react";
import { ChoroplethMap, Labels } from "argentina-map-react/interactive";
import type { ProvinceKey } from "argentina-map-react/geo";

function SearchForm() {
  const [picked, setPicked] = useState<ProvinceKey[]>([]);
  return (
    <form action="/search">
      <ChoroplethMap
        data={{}}
        selectionMode="multiple"
        selected={picked}
        onSelectionChange={setPicked}
        name="provincias"
      >
        <Labels />
      </ChoroplethMap>
      <button>Search</button>
    </form>
  );
}
```

Color alone is not enough to read a map. Every `<ChoroplethMap>` carries a
**summary**, hidden on screen and linked with `aria-describedby` ("Datos para
22 de 24 jurisdicciones. Máximo: Buenos Aires (17,6). Mínimo: …"); `summary`
replaces or removes it. `table` adds **the data as a table**, visible or
hidden (`"hidden"`), and `<DataTable data>` builds one on its own.

### Equal-area, grid and overlays

**Mercator inflates Patagonia.** In a choropleth the eye reads area: Santa Cruz
weighs far more than its true size. For data maps there are two alternatives,
each in its own subpath with the same component names:

- `argentina-map-react/equiarea` — the national map (continental American
  sector and Islas Malvinas) in a **conic equal-area projection**: every
  province keeps its true relative area. `MapaArgentinaEquiarea`,
  `projectEquiarea([lon, lat])` / `invertEquiarea`, `EQUIAREA_VIEWBOX`,
  `EQUIAREA_LABEL_POINTS`, `EQUIAREA_BORDERS`.
- `argentina-map-react/grilla` — **one equal cell per jurisdiction**, roughly
  in place: all weigh the same, CABA included. `MapaArgentinaGrilla`,
  `GRILLA_VIEWBOX`, `GRILLA_CENTERS`.

Each exports a *set* (`EQUIAREA_SET`, `GRILLA_SET`; Mercator's is
`MERCATOR_SET`) that `<ChoroplethMap>` and the overlays accept, so switching
layout is one prop:

```tsx
import { ChoroplethMap, Labels, Bubbles, Marker } from "argentina-map-react/interactive";
import { EQUIAREA_SET, EQUIAREA_BORDERS } from "argentina-map-react/equiarea";

<ChoroplethMap
  set={EQUIAREA_SET}
  borders={EQUIAREA_BORDERS}
  data={{ "AR-B": 17.6, Cordoba: 4.0, CABA: 3.1 }}
  steps={5}
  method="quantile"
  noDataPattern
  legend="Population (M)"
>
  <Labels />
  <Bubbles data={{ "AR-B": 17.6, Cordoba: 4.0 }} />
  <Marker at={[-64.18, -31.42]} label="Córdoba" />
</ChoroplethMap>;
```

- **`<Labels>`** puts the abbreviation (`CBA`, `NQN`…), the name or the ISO
  code at each province's label point, with a halo so it reads over any
  color, and takes CABA outside with a leader line.
- **`<Bubbles>`** draws proportional symbols: each circle's **area** is
  proportional to the value (better than a fill for counts).
- **`<Marker>`** places a point by longitude / latitude with the map's own
  projection (on the grid it draws nothing and warns in the console: the grid is not a
  projection).
- Inside a `<ChoroplethMap>` they take its layout; on their own they use
  Mercator, or whatever you pass as `set`.
- **`borders`** draws interior boundaries as **one mesh** (`PROVINCE_BORDERS`
  from `geo`, `EQUIAREA_BORDERS`): each boundary once, at a constant screen
  width. When you compose the provinces by hand inside
  `<MapContainer nonScalingStroke>`, borders stay thin as you zoom
  (`<ChoroplethMap>` doesn't zoom: it renders its own `<svg>` plus the legend).

#### Scales and palettes

```tsx
import { ChoroplethMap, PALETTES } from "argentina-map-react/interactive";

// quantiles: each class holds ~the same number of provinces (skewed data)
<ChoroplethMap data={data} steps={5} method="quantile" />;
// your own breaks: < 1, 1 – 3, ≥ 3
<ChoroplethMap data={data} thresholds={[1, 3]} />;
// diverging: 0 gets the neutral color, each side half the palette
<ChoroplethMap data={change} midpoint={0} colors={PALETTES.purpleOrange} />;
// categorical: text values → one color per category
<ChoroplethMap data={{ Mendoza: "Cuyo", Salta: "NOA" }} legend />;
```

`PALETTES` holds colorblind-safe palettes: `blues` (default), `viridis`,
`purpleOrange` and `redBlue` (diverging) and `okabeIto` (categorical).
`noDataPattern` hatches regions without data so they can't be mistaken for the
lowest class, and the legend's "Sin dato" (no data) swatch is hatched to match
(rename it with `noDataLabel`).

### Interactive helpers: data + tooltip + legend (opt-in)

So you don't hand-write the boilerplate, the `argentina-map-react/interactive`
subpath ships lightweight helpers (no runtime dependencies, tree-shakeable).
They stay **out** of the base bundle — only included if you import them.

```tsx
import * as AR from "argentina-map-react";
import { useChoropleth, useTooltip, Tooltip, Legend } from "argentina-map-react/interactive";

const { MapaArgentina, ProvinceBase, ...provinces } = AR;
const data: Record<string, number> = { BuenosAires: 17.5, Córdoba: 3.8, /* … */ };

function Map() {
  // 1. value → color scale (continuous, or discrete via `steps`)
  const scale = useChoropleth({ data, colors: ["#dbeafe", "#1e3a8a"], steps: 5 });
  // 2. cursor-following tooltip
  const tip = useTooltip<{ name: string; value?: number }>();

  return (
    <>
      <svg viewBox="0 0 1000 1000">
        {Object.entries(provinces).map(([name, Province]) => (
          <Province
            key={name}
            fill={scale(data[name])}              // color from data (gray if missing)
            {...tip.bind({ name, value: data[name] })}  // hover → tooltip
          />
        ))}
      </svg>
      <Legend scale={scale} title="Population (M)" />  {/* automatic legend */}
      <Tooltip state={tip.state}>
        {({ name, value }) => <><strong>{name}</strong>: {value ?? "n/a"}</>}
      </Tooltip>
    </>
  );
}
```

- **`useChoropleth(options)`** → a `(value) => color` function carrying
  `domain`, `bins` and `gradientCss` for the legend. Domain auto-derived from
  `data`, `colors` for the palette, `steps` to quantize into discrete buckets.
- **`useTooltip()` + `<Tooltip>`** → portal tooltip that follows the cursor;
  `tip.bind(content)` wires `onMouseEnter/Move/Leave` in a single spread.
- **`<Legend scale={scale} />`** → swatches (discrete) or a gradient bar
  (continuous), picked automatically.

#### Zoom & pan

`<MapContainer>` wraps your `<path>` components in an SVG you can drag (pan),
wheel-zoom (toward the cursor) and double-click to reset — pure SVG, no
dependencies:

```tsx
import { MapContainer } from "argentina-map-react/interactive";

<MapContainer maxScale={12}>
  {Object.entries(provinces).map(([name, Province]) => (
    <Province key={name} fill={scale(data[name])} stroke="#fff" />
  ))}
</MapContainer>;
```

For custom controls (+/− buttons, your own `<svg>`) use the headless
**`useZoomPan()`** hook, returning `{ transform, matrix, reset, zoomIn, zoomOut,
ref, bind }`.

#### Per-jurisdiction data (opt-in)

`useProvinceData(name)` / `getProvinceData(name)` and the `PROVINCE_DATA` record
provide basic facts for the 24 jurisdictions (capital, 2022 census population,
INDEC and ISO 3166-2 codes), keyed by the same component name:

```tsx
import { getProvinceData, PROVINCE_DATA } from "argentina-map-react/interactive";

getProvinceData("BuenosAires"); // { name, capital: "La Plata", iso: "AR-B", indec: "06", population }

// choropleth straight from population, no hand-built dataset:
const byPopulation = Object.fromEntries(
  Object.entries(PROVINCE_DATA).map(([k, d]) => [k, d.population]),
);
const scale = useChoropleth({ data: byPopulation });
```

#### Drill-down to departments (lazy)

`<DrillDownMap>` handles overview → detail navigation, loading each province's
departments **on demand**. You supply the loaders (dynamic imports), so your
bundler controls code-splitting and the package stays tree-shakeable:

```tsx
import { DrillDownMap, getProvinceData } from "argentina-map-react/interactive";

const loaders = {
  "buenos-aires": () =>
    import("argentina-map-react/departamentos/buenos-aires").then((m) => ({
      default: () => <m.MapaBuenosAires />,
    })),
  // …one entry per province you want to be drillable
};

<DrillDownMap loaders={loaders} fallback={<p>Loading…</p>}>
  {(drill) =>
    Object.entries(provinces).map(([name, Province]) => (
      <Province key={name} onClick={() => drill(getProvinceData(name)!.slug)} />
    ))
  }
</DrillDownMap>;
```

`useDrillDown()` is the headless primitive (`{ current, isDrilled, drill, back }`)
if you'd rather build your own UX.

#### Reference — `argentina-map-react/interactive`

The whole subpath is **zero-dependency** and opt-in (tree-shakeable): if you
don't import it, it adds nothing to the base bundle.

| Export | Kind | What it does |
|---|---|---|
| `<ChoroplethMap data …>` | component | National choropleth in one element; `data` keyed any way (ISO, INDEC, name). |
| `useChoropleth(opts)` | hook | Memoized `value → color` scale; exposes `domain`, `bins`, `gradientCss`. |
| `createChoropleth(opts)` | pure fn | Same without React (SSR / tests). `DEFAULT_PALETTE` is the default palette. |
| `<Legend scale title variant />` | component | Discrete swatches or a gradient bar, automatic. |
| `useTooltip<T>()` | hook | `{ state, bind(content), show, move, hide }` — follows the cursor. |
| `<Tooltip state>` | component | Portal tooltip; accepts a node or a render-prop. |
| `<MapContainer viewBox minScale maxScale nonScalingStroke>` | component | SVG with drag-pan, wheel-zoom and double-click reset; `nonScalingStroke` keeps border width as you zoom. |
| `<DataTable data>`, `describeData(keyed)` | a11y | The data as an accessible table and as a text summary. |
| `useRegionSelection(opts)`, `neighborInDirection(points, from, dir)` | selection | The selection state behind `<ChoroplethMap selectionMode>` and its arrow-key navigation, for hand-composed maps. |
| `<Labels set text>`, `<Bubbles data>`, `<Marker at>` | components | Labels (with callouts), proportional symbols and lon/lat points; they take the enclosing map's layout. |
| `MERCATOR_SET`, `MERCATOR_LAYOUT`, `useRegionSet`, `useRegionLayout`, `RegionSetContext` | sets | The Mercator layout (with and without components) and how to read the current map's. |
| `createCategoryScale(opts)`, `useCategoryScale(opts)` | scale | `category → color`, with `entries` for the legend. |
| `PALETTES`, `quantile` | utils | Colorblind-safe palettes and the quantile the classes use. |
| `<NoDataPattern id>`, `hatchCss()` | style | Hatching for regions without data (SVG, and its CSS twin for legends). |
| `useZoomPan(opts)` | hook | Headless: `{ transform, matrix, reset, zoomIn, zoomOut, ref, bind }`. |
| `<DrillDownMap loaders fallback transitionMs>` | component | Overview → detail with lazy department maps (`React.lazy` + `Suspense`); optional fade. |
| `useDrillDown<T>()` | hook | Navigation: `{ current, isDrilled, drill, back }`. |
| `PROVINCE_DATA`, `getProvinceData(name)`, `useProvinceData(name)` | data | Capital, population (2022 census), INDEC, ISO 3166-2 and slug for the 24. |
| `<Recuadro region>` | component | Inset that magnifies the AMBA / CABA (or a custom window) inside the map. `RECUADROS` holds the windows and `MAP_SIZE` the map size. |
| `fillTransition(ms)`, `FILL_TRANSITION` | style | `fill` transition so choropleth updates cross-fade. |
| `usePrefersReducedMotion()` | hook | `true` when the OS asks for reduced motion (the package's own animations honor it). |
| `parseHex`, `toHex`, `mix`, `samplePalette` | color utils | Pure helpers used by the choropleth. |
| `transformToMatrix`, `zoomAround`, `panBy`, `clampScale`, `IDENTITY_TRANSFORM` | zoom utils | Pure pan/zoom math (testable without the DOM). |

### Geometry and standard keys (`argentina-map-react/geo`)

Plain data, no React, no dependencies: it works in Server Components, in Node
and for drawing with canvas or another framework.

**Standard keys.** `resolveProvince` maps any common way of naming a
jurisdiction to its component name: `"Córdoba"`, `"Cordoba"`, `"CÓRDOBA"`,
`"cordoba"` (slug), `"AR-X"` (ISO 3166-2), `"14"` or `14` (INDEC) and aliases
such as `"CABA"` or `"Capital Federal"`. `keyData` / `keyRows` re-key a whole
dataset:

```tsx
import { keyRows, resolveProvince, JURISDICCIONES } from "argentina-map-react/geo";

resolveProvince("AR-X"); // "Córdoba"
JURISDICCIONES.Córdoba; // { name, iso: "AR-X", indec: "14", slug: "cordoba", aliases }

// CSV rows → { BuenosAires: 17.6, Mendoza: 2 }
const rows = [{ iso: "AR-B", value: "17.6" }, { iso: "AR-M", value: "2" }];
const data = keyRows(rows, (r) => r.iso, (r) => Number(r.value));
```

**Markers and labels.** `project([lon, lat])` uses the same projection as the
components, so whatever you draw lands in place (departments and barrios share
it too; the bicontinental map has its own). `PROVINCE_GEOMETRY` holds, per
province, the path `d`, the `centroid`, a `labelPoint` that always falls inside
its largest part, and the `bbox`, as drawn on the national map (the continental
American sector and the Islas Malvinas). For example, Tierra del Fuego,
Antártida e Islas del Atlántico Sur covers Isla Grande and the Islas Malvinas
here: its centroid falls in the sea between them, and its `labelPoint` lands on
Isla Grande. Georgias del Sur, Sandwich del Sur and the Antártida Argentina are
in the bicontinental map. `DEPARTMENT_PLACEMENT` holds the same, without paths, for the 528
departments (by INDEC code).

```tsx
import * as AR from "argentina-map-react";
import { project, JURISDICCIONES, PROVINCE_GEOMETRY, PROVINCE_KEYS } from "argentina-map-react/geo";

const { MapaArgentina, ProvinceBase, ...provinces } = AR;
const [x, y] = project([-64.18, -31.42]); // Córdoba city

<svg viewBox="0 0 1000 1000">
  {Object.entries(provinces).map(([name, Province]) => (
    <Province key={name} fill="#e2e8f0" stroke="#fff" />
  ))}
  {PROVINCE_KEYS.map((k) => (
    <text
      key={k}
      x={PROVINCE_GEOMETRY[k].labelPoint[0]}
      y={PROVINCE_GEOMETRY[k].labelPoint[1]}
      textAnchor="middle"
    >
      {JURISDICCIONES[k].name}
    </text>
  ))}
  <circle cx={x} cy={y} r={6} fill="crimson" />
</svg>;
```

| Export | What it does |
|---|---|
| `project([lon, lat])`, `invert([x, y])` | Lon/lat ↔ national-map units (`0 0 1000 1000`). |
| `viewBoxOf(keys, padding?)` | A `viewBox` framing a set of provinces. |
| `resolveProvince(key)`, `getJurisdiction(key)` | Any key → component name / identifiers. |
| `keyData(record, opts?)`, `keyRows(rows, getKey, getValue, opts?)` | Re-key a dataset; `onUnknown` reports keys that match nothing. |
| `foldKey(s)` | Accent-, case- and punctuation-free form of a name, as `resolveProvince` uses it. |
| `JURISDICCIONES`, `PROVINCE_KEYS` | Name, ISO, INDEC, slug and aliases of the 24. |
| types `ProvinceKey`, `JurisdictionInfo`, `RegionPlacement`, `ProvinceGeometry`, `DepartmentPlacement`, `KeyDataOptions` | Types of the above. |
| `PROVINCE_GEOMETRY`, `DEPARTMENT_PLACEMENT` | Path, centroid, label point and bbox per region. |
| `MERCATOR`, `VIEW_SIZE` | Parameters of the shared projection. |
| `PROVINCE_LABEL_POINTS`, `PROVINCE_CALLOUTS` | Label and callout points, without the paths. |
| `PROVINCE_BORDERS` | Interior boundaries as one mesh (~75 KB, ~30 KB gzip). |
| `conicProject`, `conicInvert`, type `ConicParams` | The conic equal-area projection, dependency-free. |
| `findRegion([lon, lat])`, `findRegionAt([x, y])` | The jurisdiction at a point: geolocation, canvas clicks. Covers the national map's frame (the continental American sector and the Islas Malvinas); outside it (Georgias del Sur, Sandwich del Sur, Antártida Argentina) it returns `null` because those points are off this map, not because they are outside Tierra del Fuego, Antártida e Islas del Atlántico Sur. The paths are parsed on the first call only. |
| `DATA_VERSION`, `DATA_SOURCES` | Version of the boundaries (`<date>+<digest>`) and their sources; changes in [`DATA_CHANGELOG.md`](./DATA_CHANGELOG.md). |

`PROVINCE_GEOMETRY` includes the paths: ~285 KB uncompressed (~90 KB gzip).
`DEPARTMENT_PLACEMENT` is ~70 KB (~20 KB gzip), and the rest (`project`,
`resolveProvince`, `keyData`, …) a few KB. The subpath is tree-shakeable
(`sideEffects: false`), so with a bundler you only pay for what you import.
Note that `viewBoxOf` reads the bboxes from `PROVINCE_GEOMETRY` and pulls all
of it in.

### Departments & partidos (subpath imports)

Second-level boundaries (528 departamentos / partidos / comunas) ship under a
**per-province subpath**, so you only download the one you use:

```tsx
// 135 partidos of Buenos Aires + a fitted <MapaBuenosAires> wrapper
import { MapaBuenosAires, LaPlata, Avellaneda } from "argentina-map-react/departamentos/buenos-aires";

<MapaBuenosAires style={{ color: "#2563eb" }} />;   // zoomed to the province
```

Each department is keyed by its **INDEC code** (`id`) and accepts the same
`<path>` props as a province. Subpaths follow the province slug:
`argentina-map-react/departamentos/{buenos-aires,cordoba,santa-fe,…}`.

**Import only what you need.** The package is side-effect free, so a modern
bundler tree-shakes the rest away — importing a single partido ships ~0.8 KB,
not the whole province:

```tsx
// your app bundle keeps only Florencio Varela (~0.8 KB), not the other 134
import { FlorencioVarela } from "argentina-map-react/departamentos/buenos-aires";
```

Note: `Mapa<Province>` references every department in the province, so import it
only when you want the full set; for a subset, compose the few components you
need inside your own `<svg>`.

Lazy-load a province's departments so they stay out of the main bundle:

```tsx
const PBA = React.lazy(() =>
  import("argentina-map-react/departamentos/buenos-aires").then((m) => ({
    default: m.MapaBuenosAires,
  })),
);
```

### Barrios of the City of Buenos Aires

The city's **48 barrios** (third level) ship in their own subpath, with a
pre-framed map and each barrio's comuna:

```tsx
import {
  MapaCiudadDeBuenosAiresBarrios, // all 48
  Palermo, Núñez, VillaGeneralMitre, // …or one at a time
  BARRIOS,                        // { Palermo: { id, name, comuna: 14 }, … }
} from "argentina-map-react/barrios/ciudad-de-buenos-aires";

<MapaCiudadDeBuenosAiresBarrios style={{ color: "#2563eb" }} />;
```

Each barrio is a `<path>` like any province (same props, same keyboard
behaviour) with a stable slug in `data-id` (`"palermo"`,
`"villa-general-mitre"`). `BARRIOS` is keyed by component name, so grouping by
comuna or building a choropleth is direct:

```tsx
import * as B from "argentina-map-react/barrios/ciudad-de-buenos-aires";

const { MapaCiudadDeBuenosAiresBarrios, BARRIOS, ...barrios } = B;

<svg viewBox="615.418 330.208 4.67 5.146">
  {Object.entries(barrios).map(([name, Barrio]) => (
    <Barrio key={name} fill={comunaColor(BARRIOS[name as keyof typeof BARRIOS].comuna)} strokeWidth={0.012} />
  ))}
</svg>;
```

Barrios use the **same projection** as the rest of the package: they land
exactly over CABA on the national map and inside a `<Recuadro>`. The city is
~5 map units wide, so when composing by hand pass a small `strokeWidth` (the
0.5 default is sized for the national map); the `Mapa…` wrappers adjust it for
you. Source: Buenos Aires Data (GCBA).

### Insets: AMBA and CABA magnified

At national scale CABA is ~4 units out of 1000 and Greater Buenos Aires is
unreadable — exactly where most of the population lives. `<Recuadro>` magnifies
that window in an inset over the sea, inside the same `<svg>`:

```tsx
import { Recuadro } from "argentina-map-react/interactive";

<svg viewBox="0 0 1000 1000">
  {provinceShapes}
  <Recuadro region="caba">{provinceShapes}</Recuadro>
</svg>;
```

The children are **the same components** you already draw on the map: since
everything shares one projection, the inset only changes the window. For Greater
Buenos Aires pass partidos and comunas:

```tsx
<Recuadro region="amba">
  {buenosAiresPartidos}
  {cabaComunas}
</Recuadro>
```

| Prop | Default | What it does |
|---|---|---|
| `region` | — | `"amba"`, `"caba"` or a custom window `[x, y, width, height]` in map units. |
| `x`, `y`, `width` | per region | Inset position and width; the height follows the window's aspect ratio. |
| `label` | region name | Caption above the frame; `false` hides it. |
| `connector` | `true` | Outlines the magnified area on the map and links it to the inset. |
| `background`, `frameColor` | `#ffffff`, `#64748b` | Background and frame / caption color. |

Inside the inset, borders are drawn in screen pixels
(`vector-effect: non-scaling-stroke`) so they don't thicken with the zoom.
`RECUADROS` exposes the windows (`viewBox`, `placement`) if you want to build
your own.

### Bicontinental map

`MapaArgentina` shows the American continental sector **and the Islas Malvinas**
(inside `TierraDelFuego`); Georgias del Sur, Sandwich del Sur and Antártida
Argentina fall outside its frame. For the **bicontinental map** — the whole
territory, with Antártida Argentina and the Islas del Atlántico Sur (Malvinas,
Georgias del Sur and Sandwich del Sur) in their true proportion to the continental
sector, as in the map that Ley 26.651 makes mandatory in education and public
bodies — use the `bicontinental` subpath:

```tsx
import { MapaArgentinaBicontinental } from "argentina-map-react/bicontinental";

<MapaArgentinaBicontinental style={{ color: "#2563eb" }} />;
```

It uses its own projection (transverse Mercator centred on 60° W, which reaches
the pole with a near-uniform scale across the territory), so it ships its own
set of components: the 24 jurisdictions, with the province of Tierra del Fuego,
Antártida e Islas del Atlántico Sur split into three components you can style
apart: `TierraDelFuego` (the Isla Grande and the rest of the continental sector),
`IslasDelAtlánticoSur` (the Islas Malvinas, Georgias del Sur and Sandwich del
Sur) and `AntártidaArgentina` (e.g. grey when the data only covers the Isla
Grande):

```tsx
import * as BI from "argentina-map-react/bicontinental";

const { MapaArgentinaBicontinental, BICONTINENTAL_VIEWBOX, ...regions } = BI;

<svg viewBox={BICONTINENTAL_VIEWBOX}>
  {Object.entries(regions).map(([name, Region]) => (
    <Region key={name} fill={name === "AntártidaArgentina" ? "#e2e8f0" : color(name)} />
  ))}
</svg>;
```

Don't mix these components with the main entry's or with `<Recuadro>`: they are
two different projections and do not line up.

## Recipes

**Templates ready to open online** in [`templates/`](./templates): Vite and
Next.js, with StackBlitz and CodeSandbox (they require `argentina-map-react` ≥ 2.1.0).

- **Next.js (App Router).** The generated maps and `geo` render in Server
  Components without shipping JavaScript. `interactive` carries `"use client"`:
  it can be used from a Server Component as long as every prop is serializable:
  no `format`, `tooltip`, `regionProps`, `scale`, `set` (sets carry
  components) or handlers (`onRegionClick`, `onSelectionChange`,
  `onUnknownKey`). For `EQUIAREA_SET` / `GRILLA_SET`, a custom scale or
  controlled selection, write your own component with `"use client"` on top.
- **Vite / Create React App / any bundler.** Nothing to configure: the package
  is ESM + CJS with `sideEffects: false`.
- **React Router (framework mode) / Remix.** Same as Next: the components SSR
  as-is; handlers go in client components.
- **Without React.** `argentina-map-react/geo` has the paths
  (`PROVINCE_GEOMETRY`), the projection and `findRegion`: use it for canvas,
  another framework or Node.

## Migrating v1 → v2

v2 fixes the generated markup; if you relied on the old attributes as
selectors, update:

| v1 | v2 |
|---|---|
| `path[id="BuenosAires"]` / `#BuenosAires` | `path[data-id="BuenosAires"]` |
| `path[name="Buenos Aires"]` (invalid SVG attribute) | `path[data-name="Buenos Aires"]` |
| `g#features` | `g[data-id="features"]` |

Also: generated components are now memoized (`React.memo`) — keep `style={{…}}`
and handler references stable if you need them to re-render — and `<Tooltip>`
manages `left`/`top` itself (use `offset`, not `style.left`).

## What's included

- **24 jurisdictions** (23 provinces + CABA) — `BuenosAires`, `CiudadDeBuenosAires`,
  `Córdoba`, `EntreRíos`, `Neuquén`, `RíoNegro`, `SantiagoDelEstero`, `Tucumán`, …
- **528 departments / partidos / comunas** under `departamentos/<province-slug>`
  (e.g. Buenos Aires → 135 partidos, CABA → 15 comunas).
- **48 CABA barrios** under `barrios/ciudad-de-buenos-aires`, with their comuna.
- The **Islas Malvinas** in every map of Argentina and of Tierra del Fuego.
- **Bicontinental map** under `bicontinental`: the whole territory — the 24
  jurisdictions, with Tierra del Fuego split into the Isla Grande, the Islas del
  Atlántico Sur (Malvinas, Georgias del Sur and Sandwich del Sur) and Antártida
  Argentina — at a uniform scale.
- `ProvinceBase` (the shared `<path>` wrapper) and the `ProvinceProps` type.
- **`argentina-map-react/interactive`** (opt-in, zero-dependency): choropleth +
  legend, tooltip, zoom/pan, lazy drill-down to departments, AMBA / CABA insets
  and per-jurisdiction data. See the [reference](#reference--argentina-map-reactinteractive).
- **`argentina-map-react/equiarea`**: the national map in a conic equal-area
  projection (true areas), with its projection, labels and border mesh.
- **`argentina-map-react/grilla`**: the national map as a grid, one equal
  cell per jurisdiction.
- **Truly tree-shakeable**: importing one province brings that one (~5 KB to
  ~43 KB minified depending on the province; Salta ~15 KB), not all 24
  (~290 KB); the helpers don't drag in paths they don't use.
- **`argentina-map-react/geo`** (plain data, no React): projection
  (`project` / `invert`), centroids, label points and bboxes, and ISO / INDEC /
  name key resolution. See [Geometry and standard keys](#geometry-and-standard-keys-argentina-map-reactgeo).
- **Accessible selector**: `<ChoroplethMap selectionMode>` works as radios or
  checkboxes, by keyboard and inside a `<form>`; every map carries a text
  summary and, if you want, the data as a table.
- **Versioned data**: `DATA_VERSION` identifies each build's boundaries and
  [`DATA_CHANGELOG.md`](./DATA_CHANGELOG.md) says what changed.
- **Server Components:** the generated components (provinces, departments,
  barrios, bicontinental) can render as Server Components (without handlers
  such as `onClick`), and `geo` can be imported from server code;
  `interactive` (hooks and handlers) ships marked `"use client"`.

Every level is projected with the same `d3-geo` projection, so barrios and
departments align pixel-for-pixel with the provinces and the national map.
Small regions (CABA, Greater Buenos Aires) are emitted with more decimals and
more vertices than the rest, so they hold up when magnified in an inset.

## Development

Single toolchain — everything runs on Node, no Python required. The generator's
structure and layering rules live in [`ARCHITECTURE.md`](./ARCHITECTURE.md).

```bash
npm install
npm run data:fetch  # (optional) re-download + simplify IGN and GCBA data into data/source/
npm run generate    # regenerate src/ from data/source (scripts/generate.ts)
npm run size        # (after build) size of each entry point vs. size-budget.json
npm test            # vitest
npm run build       # bundle ESM + CJS + types into dist/
```

Pipeline:

- `data/source/provincias.topojson` and `departamentos.topojson` — official IGN
  boundaries, simplified with `mapshaper` (keeping more detail in the AMBA) and
  framed on the American continental sector with the Islas Malvinas (Georgias
  del Sur, Sandwich del Sur and Antártida are left to the bicontinental map)
  (committed, small). `data:fetch` refuses to write data that lost the Malvinas.
- `data/source/bicontinental.topojson` — the whole territory, with Tierra del
  Fuego split into the Isla Grande, the Islas del Atlántico Sur (Malvinas, Georgias
  del Sur and Sandwich del Sur) and Antártida Argentina.
- `data/source/barrios.topojson` — the 48 barrios of CABA (Buenos Aires Data).
- `scripts/generate.ts` reads the TopoJSON, projects every jurisdiction with a
  single shared `d3-geo` projection (so provinces and the full map align), and
  emits `src/provincias/`, `src/departamentos/`, `src/barrios/`,
  `src/bicontinental/`, `src/recuadros.ts`, `src/ProvinceBase.tsx` and
  `src/MapaArgentina.tsx`.
- `scripts/fetch-data.mjs` (`npm run data:fetch`) refreshes the simplified source
  from the IGN WFS and the GCBA open-data portal; raw downloads are cached in `.cache/` (gitignored).
- `tsup` bundles `src/index.ts` into the published `dist/`.

CI regenerates the components and fails if `src/` drifts from `data/source`, so
the generated code always matches the boundary data.

## Attribution

Boundaries come from the **Instituto Geográfico Nacional (IGN)** of Argentina
([Capas SIG](https://www.ign.gob.ar/NuestrasActividades/InformacionGeoespacial/CapasSIG)),
simplified and projected to SVG. The barrios of the City of Buenos Aires come
from [Buenos Aires Data](https://data.buenosaires.gob.ar)
(Gobierno de la Ciudad de Buenos Aires). INDEC codes and names follow the official
[Georef](https://datos.gob.ar/georef) nomenclature. See [`NOTICE`](./NOTICE).

## License

[MIT](./LICENSE) © Pablo Alaniz / Cultura Interactiva
