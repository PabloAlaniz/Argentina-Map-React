# 🇦🇷 Mapa de Argentina para React

`argentina-map-react`

[![npm version](https://img.shields.io/npm/v/argentina-map-react.svg)](https://www.npmjs.com/package/argentina-map-react)
[![license](https://img.shields.io/npm/l/argentina-map-react.svg)](./LICENSE)
[![CI](https://github.com/PabloAlaniz/Argentina-Map-React/actions/workflows/ci.yml/badge.svg)](https://github.com/PabloAlaniz/Argentina-Map-React/actions/workflows/ci.yml)
[![coverage](https://img.shields.io/endpoint?url=https%3A%2F%2Fpabloalaniz.github.io%2FArgentina-Map-React%2Fcoverage-badge.json)](https://github.com/PabloAlaniz/Argentina-Map-React/actions/workflows/ci.yml)

**🌐 Read this in [English](./README.en.md).**

Mapa interactivo de Argentina como componentes modulares de **React / TypeScript**.
Cada provincia es su propio componente, que se puede estilar, clickear, hacer hover
o animar de forma independiente — SVG puro, sin librerías de mapas pesadas, sin
dependencias en runtime.

**🔗 Demo en vivo:** https://pabloalaniz.github.io/Argentina-Map-React/

## Instalación

```bash
npm install argentina-map-react
# peer deps: react >= 16.8, react-dom >= 16.8
```

## Uso

### Mapa completo

```tsx
import { MapaArgentina } from "argentina-map-react";

<MapaArgentina style={{ color: "#2563eb" }} onClick={() => console.log("click")} />
```

`MapaArgentina` muestra las 24 jurisdicciones, con las **Islas Malvinas** como
parte de Tierra del Fuego, Antártida e Islas del Atlántico Sur (para el territorio
completo, ver [Mapa bicontinental](#mapa-bicontinental)). Acepta todas las props
estándar de un `<svg>`. Las provincias se rellenan con `currentColor`, así que
`color` (o `style={{ color }}`) tiñe todo el mapa.

### Provincias individuales

```tsx
import { BuenosAires, Córdoba, Mendoza } from "argentina-map-react";

<svg viewBox="0 0 1000 1000">
  <BuenosAires fill="#3b82f6" onClick={() => alert("Buenos Aires!")} />
  <Córdoba fill="#10b981" />
  <Mendoza fill="#f59e0b" stroke="#1e40af" strokeWidth={2} />
</svg>
```

Cada provincia es un `<path>` con `forwardRef` y acepta todas las props de `<path>`
(`fill`, `stroke`, `className`, `onClick`, `onMouseEnter`, …).

### Accesibilidad

Los mapas generados (`<MapaArgentina>`, `<MapaCórdoba>`, …) son imágenes
accesibles: `role="img"` + `aria-label` (sobreescribible vía props). Cada región
expone su nombre e identificador INDEC como `data-name` / `data-id` — SVG
válido, sin IDs duplicados al montar varios mapas.

Al pasar `onClick`, la región se vuelve operable por teclado automáticamente:
focusable (`tabIndex` 0), `role="button"`, `aria-label` con el nombre, y se
activa con Enter / Espacio. Para un mapa interactivo compuesto a mano, usá
`role="group"` en el `<svg>` contenedor (un `role="img"` no admite descendientes
focusables):

```tsx
<svg viewBox="0 0 1000 1000" role="group" aria-label="Mapa interactivo">
  <BuenosAires onClick={() => seleccionar("BuenosAires")} />
</svg>
```

Podés desactivar la semántica de botón pasando `role` / `tabIndex` propios.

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

Mirá [`examples/`](./examples) para demos ejecutables (básico, choropleth, datos +
tooltip, recuadro AMBA, barrios, bicontinental, zoom/pan, drill-down, …):
`cd examples && npm install && npm run dev`.

### Choropleth en un elemento: `<ChoroplethMap>`

Si tus datos vienen de un CSV o una API, lo más probable es que estén indexados por
código ISO, por código INDEC o por nombre sin tildes — no por nombre de
componente. `<ChoroplethMap>` acepta cualquiera de esas claves y arma el mapa,
la escala, la leyenda y el tooltip:

```tsx
import { ChoroplethMap } from "argentina-map-react/interactive";

<ChoroplethMap
  data={{ "AR-B": 17.6, Cordoba: 4.0, CABA: 3.1, "50": 2.0 }}
  steps={4}
  legend="Población (M)"
  tooltip={(r) => `${r.name}: ${r.value ?? "s/d"}`}
  onRegionClick={(r) => console.log(r.key, r.iso, r.indec)}
/>;
```

Acepta las mismas opciones que `useChoropleth` (`colors`, `steps`, `domain`,
`unknownColor`, `format`) o una `scale` ya armada, más `borderColor`,
`regionProps` para personalizar cada región y `onUnknownKey` para detectar
claves que no corresponden a ninguna jurisdicción. El resto de las props va al
`<svg>` (`className`, `aria-label`, …). Con `onRegionClick` las regiones se operan con teclado
y anuncian su valor. Para control total, seguí componiendo las provincias a mano
como arriba.

#### Props de `<ChoroplethMap>`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `data` | `Record<string, number \| string \| null>` | — | Un valor por jurisdicción, con cualquier clave que entienda `resolveProvince`. Números → escala numérica; texto → categórica. |
| `set` | `RegionSet` | `MERCATOR_SET` | Disposición: `MERCATOR_SET`, `EQUIAREA_SET` o `GRILLA_SET`. |
| `colors` | `readonly string[]` | `PALETTES.blues` (numérico) / `PALETTES.okabeIto` (categórico) | Paleta (ver `PALETTES`). |
| `steps` | `number` | — | Cantidad de clases; sin `steps`, escala continua. |
| `method` | `"equal" \| "quantile"` | `"equal"` | Cortes de las clases: intervalos iguales o cuantiles. |
| `thresholds` | `readonly number[]` | — | Cortes propios; reemplazan a `steps` / `method`. |
| `midpoint` | `number` | — | Escala divergente: este valor toma el color del medio. |
| `domain` | `[min, max]` | min / max de `data` | Rango fijo de la escala. |
| `scale` | `ColorScale \| CategoryScale` | — | Una escala armada; ignora las opciones anteriores. |
| `format` | `(n) => string` | — | Formato de números en leyenda, tooltip, resumen y tabla. |
| `unknownColor` | `string` | gris claro | Relleno sin dato. |
| `noDataPattern` | `boolean` | `false` | Raya las regiones sin dato. |
| `noDataLabel` | `ReactNode` | `"Sin dato"` | Texto de la casilla sin dato y de la tabla. |
| `borders` | `string` | — | Malla de bordes (`PROVINCE_BORDERS`, `EQUIAREA_BORDERS`). |
| `borderColor` / `borderWidth` | `string` / `number` | `#fff` / — | Color y ancho de los bordes. |
| `legend` | `boolean \| ReactNode` | — | Leyenda abajo del mapa; un nodo es su título. |
| `tooltip` | `(region) => ReactNode` | — | Contenido del tooltip. |
| `onRegionClick` | `(region, event) => void` | — | Clic (y Enter / Espacio) en una región. |
| `selectionMode` | `"single" \| "multiple"` | — | Convierte el mapa en selector (radio / checkbox). |
| `selected` / `defaultSelected` | `readonly ProvinceKey[]` | — | Selección controlada / inicial. |
| `onSelectionChange` | `(keys) => void` | — | Nueva selección. |
| `selectedColor` | `string` | `#0f172a` | Contorno de lo seleccionado. |
| `name` | `string` | — | Campo de formulario: un `<input type="hidden">` por región elegida (valor ISO). |
| `summary` | `boolean \| string` | `true` | Resumen oculto enlazado con `aria-describedby`. |
| `table` | `"visible" \| "hidden"` | — | Tabla con los datos; `"hidden"`, solo para lectores de pantalla. |
| `regionProps` | `(region) => props` | — | Props extra por región. |
| `onUnknownKey` | `(key) => void` | — | Claves de `data` que no son ninguna jurisdicción. |
| `children` | `ReactNode` | — | Dibujado arriba: `<Labels>`, `<Bubbles>`, `<Marker>`. |

El resto va al `<svg>` (`className`, `aria-label`, `style`…).

### Selector de provincias y alternativa textual

Con `selectionMode` el mapa es un control de formulario: `"single"` funciona
como un grupo de radios y `"multiple"` como casillas. Hay una sola parada de
Tab; las flechas van a la provincia vecina en esa dirección (en `"single"`,
además la eligen), Espacio o Enter eligen (en `"multiple"`, también
deseleccionan), Inicio / Fin saltan a la primera / última
por nombre. Con `name` la selección viaja en el `<form>` como códigos ISO:

```tsx
import { useState } from "react";
import { ChoroplethMap, Labels } from "argentina-map-react/interactive";
import type { ProvinceKey } from "argentina-map-react/geo";

function Formulario() {
  const [elegidas, setElegidas] = useState<ProvinceKey[]>([]);
  return (
    <form action="/buscar">
      <ChoroplethMap
        data={{}}
        selectionMode="multiple"
        selected={elegidas}
        onSelectionChange={setElegidas}
        name="provincias"
      >
        <Labels />
      </ChoroplethMap>
      <button>Buscar</button>
    </form>
  );
}
```

El color solo no alcanza para leer un mapa. Cada `<ChoroplethMap>` trae un
**resumen** oculto en pantalla y enlazado con `aria-describedby` ("Datos para
22 de 24 jurisdicciones. Máximo: Buenos Aires (17,6). Mínimo: …"); `summary`
lo reemplaza o lo saca. `table` agrega **la tabla con los datos**, visible u
oculta (`"hidden"`), y `<DataTable data>` la arma suelta.

### Equiárea, grilla y overlays

**Mercator agranda la Patagonia.** En un choropleth, el ojo lee superficie:
Santa Cruz pesa visualmente mucho más que su área real. Para mapas de datos hay
dos alternativas, cada una en su subpath y con los mismos nombres de componente:

- `argentina-map-react/equiarea` — el mapa nacional (sector continental
  americano e Islas Malvinas) en una **proyección cónica equivalente**: cada
  provincia conserva su área relativa real. `MapaArgentinaEquiarea`,
  `projectEquiarea([lon, lat])` / `invertEquiarea`, `EQUIAREA_VIEWBOX`,
  `EQUIAREA_LABEL_POINTS`, `EQUIAREA_BORDERS`.
- `argentina-map-react/grilla` — una **celda igual por jurisdicción**,
  aproximadamente en su lugar: todas pesan lo mismo, CABA incluida.
  `MapaArgentinaGrilla`, `GRILLA_VIEWBOX`, `GRILLA_CENTERS`.

Cada uno exporta un *set* (`EQUIAREA_SET`, `GRILLA_SET`; el Mercator es
`MERCATOR_SET`) que `<ChoroplethMap>` y los overlays aceptan, así que cambiar
de disposición es una prop:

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
  legend="Población (M)"
>
  <Labels />
  <Bubbles data={{ "AR-B": 17.6, Cordoba: 4.0 }} />
  <Marker at={[-64.18, -31.42]} label="Córdoba" />
</ChoroplethMap>;
```

- **`<Labels>`** pone la abreviatura (`CBA`, `NQN`…), el nombre o el código ISO
  en el punto de etiqueta de cada provincia, con halo para leerse sobre
  cualquier color, y saca CABA afuera con una línea guía.
- **`<Bubbles>`** dibuja símbolos proporcionales: el **área** de cada círculo
  es proporcional al valor (para conteos, mejor que un relleno).
- **`<Marker>`** ubica un punto por longitud / latitud con la proyección del
  mapa (en la grilla no dibuja nada y avisa por consola: no es una proyección).
- Dentro de un `<ChoroplethMap>` toman su disposición; sueltos usan Mercator, o
  la que les pases con `set`.
- **`borders`** dibuja los límites interiores como **una sola malla**
  (`PROVINCE_BORDERS` de `geo`, `EQUIAREA_BORDERS`): cada límite una vez, con
  ancho constante en pantalla. Si componés las provincias a mano dentro de
  `<MapContainer nonScalingStroke>`, los bordes quedan finos al ampliar
  (`<ChoroplethMap>` no hace zoom: dibuja su propio `<svg>` y la leyenda).

#### Escalas y paletas

```tsx
import { ChoroplethMap, PALETTES } from "argentina-map-react/interactive";

// cuantiles: cada clase con ~la misma cantidad de provincias (datos sesgados)
<ChoroplethMap data={data} steps={5} method="quantile" />;
// cortes propios: < 1, 1 – 3, ≥ 3
<ChoroplethMap data={data} thresholds={[1, 3]} />;
// divergente: el 0 toma el color neutro, cada lado su mitad de la paleta
<ChoroplethMap data={variacion} midpoint={0} colors={PALETTES.purpleOrange} />;
// categórica: valores de texto → un color por categoría
<ChoroplethMap data={{ Mendoza: "Cuyo", Salta: "NOA" }} legend />;
```

`PALETTES` trae paletas aptas para daltonismo: `blues` (default), `viridis`,
`purpleOrange` y `redBlue` (divergentes) y `okabeIto` (categórica).
`noDataPattern` raya las regiones sin dato para que no se confundan con la
clase más baja, y la leyenda muestra la casilla "Sin dato" rayada (el texto
se cambia con `noDataLabel`).

### Helpers interactivos: datos + tooltip + leyenda (opt-in)

Para no escribir el boilerplate a mano, el subpath
`argentina-map-react/interactive` trae helpers livianos (sin dependencias en
runtime, tree-shakeable). Quedan **fuera** del bundle base: solo se incluyen si
los importás.

```tsx
import * as AR from "argentina-map-react";
import { useChoropleth, useTooltip, Tooltip, Legend } from "argentina-map-react/interactive";

const { MapaArgentina, ProvinceBase, ...provinces } = AR;
const data: Record<string, number> = { BuenosAires: 17.5, Córdoba: 3.8, /* … */ };

function Mapa() {
  // 1. escala valor → color (continua, o discreta con `steps`)
  const scale = useChoropleth({ data, colors: ["#dbeafe", "#1e3a8a"], steps: 5 });
  // 2. tooltip que sigue al cursor
  const tip = useTooltip<{ name: string; value?: number }>();

  return (
    <>
      <svg viewBox="0 0 1000 1000">
        {Object.entries(provinces).map(([name, Province]) => (
          <Province
            key={name}
            fill={scale(data[name])}              // color por dato (gris si falta)
            {...tip.bind({ name, value: data[name] })}  // hover → tooltip
          />
        ))}
      </svg>
      <Legend scale={scale} title="Población (M)" />  {/* leyenda automática */}
      <Tooltip state={tip.state}>
        {({ name, value }) => <><strong>{name}</strong>: {value ?? "s/d"}</>}
      </Tooltip>
    </>
  );
}
```

- **`useChoropleth(options)`** → función `(valor) => color` con `domain`,
  `bins` y `gradientCss` listos para la leyenda. Dominio auto desde `data`,
  `colors` para la paleta, `steps` para cortar en buckets discretos.
- **`useTooltip()` + `<Tooltip>`** → tooltip por portal que sigue al cursor;
  `tip.bind(contenido)` cablea `onMouseEnter/Move/Leave` en un solo spread.
- **`<Legend scale={scale} />`** → swatches (discreta) o barra de gradiente
  (continua), elegido automáticamente.

#### Zoom y pan

`<MapContainer>` envuelve los `<path>` en un SVG que se puede arrastrar (pan),
hacer zoom con la rueda (hacia el cursor) y resetear con doble click — SVG puro,
sin dependencias:

```tsx
import { MapContainer } from "argentina-map-react/interactive";

<MapContainer maxScale={12}>
  {Object.entries(provinces).map(([name, Province]) => (
    <Province key={name} fill={scale(data[name])} stroke="#fff" />
  ))}
</MapContainer>;
```

Para controles propios (botones +/−, tu propio `<svg>`) usá el hook headless
**`useZoomPan()`**, que devuelve `{ transform, matrix, reset, zoomIn, zoomOut,
ref, bind }`.

#### Datos por jurisdicción (opt-in)

`useProvinceData(name)` / `getProvinceData(name)` y el record `PROVINCE_DATA`
traen datos básicos de las 24 jurisdicciones (capital, población del Censo 2022,
código INDEC e ISO 3166-2), keyed por el mismo nombre de componente:

```tsx
import { getProvinceData, PROVINCE_DATA } from "argentina-map-react/interactive";

getProvinceData("BuenosAires"); // { name, capital: "La Plata", iso: "AR-B", indec: "06", population }

// choropleth directo por población, sin armar el dataset a mano:
const porPoblacion = Object.fromEntries(
  Object.entries(PROVINCE_DATA).map(([k, d]) => [k, d.population]),
);
const scale = useChoropleth({ data: porPoblacion });
```

#### Drill-down a departamentos (lazy)

`<DrillDownMap>` maneja la navegación overview → detalle cargando los
departamentos de cada provincia **bajo demanda**. Vos pasás los loaders (imports
dinámicos), así tu bundler decide el code-splitting y el paquete sigue
tree-shakeable:

```tsx
import { DrillDownMap, getProvinceData } from "argentina-map-react/interactive";

const loaders = {
  "buenos-aires": () =>
    import("argentina-map-react/departamentos/buenos-aires").then((m) => ({
      default: () => <m.MapaBuenosAires />,
    })),
  // …una entrada por provincia que quieras hacer drillable
};

<DrillDownMap loaders={loaders} fallback={<p>Cargando…</p>}>
  {(drill) =>
    Object.entries(provinces).map(([name, Province]) => (
      <Province key={name} onClick={() => drill(getProvinceData(name)!.slug)} />
    ))
  }
</DrillDownMap>;
```

`useDrillDown()` es el primitivo headless (`{ current, isDrilled, drill, back }`)
si querés armar tu propia UX.

#### Referencia — `argentina-map-react/interactive`

Todo el subpath es **cero-dependencias** y opt-in (tree-shakeable): si no lo
importás, no pesa en el bundle base.

| Export | Tipo | Qué hace |
|---|---|---|
| `<ChoroplethMap data …>` | componente | Choropleth nacional en un elemento; `data` con cualquier clave (ISO, INDEC, nombre). |
| `useChoropleth(opts)` | hook | Escala memoizada `valor → color`; expone `domain`, `bins`, `gradientCss`. |
| `createChoropleth(opts)` | función pura | Igual sin React (SSR / tests). `DEFAULT_PALETTE` es la paleta por defecto. |
| `<Legend scale title variant />` | componente | Swatches (discreta) o barra de gradiente (continua), automático. |
| `useTooltip<T>()` | hook | `{ state, bind(content), show, move, hide }` — sigue al cursor. |
| `<Tooltip state>` | componente | Tooltip por portal; acepta nodo o render-prop. |
| `<MapContainer viewBox minScale maxScale nonScalingStroke>` | componente | SVG con pan (drag), zoom a la rueda y reset (doble click); `nonScalingStroke` mantiene el ancho de los bordes al ampliar. |
| `<DataTable data>`, `describeData(keyed)` | a11y | Los datos como tabla accesible y como resumen en texto. |
| `useRegionSelection(opts)`, `neighborInDirection(points, from, dir)` | selección | El estado de selección de `<ChoroplethMap selectionMode>` y su navegación con flechas, para mapas compuestos a mano. |
| `<Labels set text>`, `<Bubbles data>`, `<Marker at>` | componentes | Etiquetas (con callouts), símbolos proporcionales y puntos por lon/lat; toman la disposición del mapa que los contiene. |
| `MERCATOR_SET`, `MERCATOR_LAYOUT`, `useRegionSet`, `useRegionLayout`, `RegionSetContext` | sets | La disposición Mercator (con y sin componentes) y cómo leer la del mapa actual. |
| `createCategoryScale(opts)`, `useCategoryScale(opts)` | escala | `categoría → color`, con `entries` para la leyenda. |
| `PALETTES`, `quantile` | utils | Paletas aptas para daltonismo y el cuantil que usan las clases. |
| `<NoDataPattern id>`, `hatchCss()` | estilo | Rayado para regiones sin dato (SVG y su versión CSS para leyendas). |
| `useZoomPan(opts)` | hook | Headless: `{ transform, matrix, reset, zoomIn, zoomOut, ref, bind }`. |
| `<DrillDownMap loaders fallback transitionMs>` | componente | Overview → detalle con departamentos lazy (`React.lazy` + `Suspense`); fade opcional. |
| `useDrillDown<T>()` | hook | Navegación: `{ current, isDrilled, drill, back }`. |
| `PROVINCE_DATA`, `getProvinceData(name)`, `useProvinceData(name)` | datos | Capital, población (Censo 2022), INDEC, ISO 3166-2 y slug de las 24. |
| `<Recuadro region>` | componente | Recuadro que amplía el AMBA / CABA (o una ventana propia) dentro del mapa. `RECUADROS` trae las ventanas y `MAP_SIZE` el tamaño del mapa. |
| `fillTransition(ms)`, `FILL_TRANSITION` | estilo | `transition` de `fill` para que el choropleth cambie con cross-fade. |
| `usePrefersReducedMotion()` | hook | `true` si el SO pide menos animaciones (las del paquete ya lo respetan). |
| `parseHex`, `toHex`, `mix`, `samplePalette` | utils de color | Helpers puros que usa el choropleth. |
| `transformToMatrix`, `zoomAround`, `panBy`, `clampScale`, `IDENTITY_TRANSFORM` | utils de zoom | Math pura del pan/zoom (testeable sin DOM). |

### Geometría y claves estándar (`argentina-map-react/geo`)

Datos puros, sin React ni dependencias: sirve en Server Components, en Node y
para dibujar con canvas u otro framework.

**Claves estándar.** `resolveProvince` lleva cualquier forma habitual de nombrar
una jurisdicción al nombre de componente: `"Córdoba"`, `"Cordoba"`,
`"CÓRDOBA"`, `"cordoba"` (slug), `"AR-X"` (ISO 3166-2), `"14"` o `14` (INDEC) y
alias como `"CABA"` o `"Capital Federal"`. `keyData` / `keyRows` reindexan un
dataset entero:

```tsx
import { keyRows, resolveProvince, JURISDICCIONES } from "argentina-map-react/geo";

resolveProvince("AR-X"); // "Córdoba"
JURISDICCIONES.Córdoba; // { name, iso: "AR-X", indec: "14", slug: "cordoba", aliases }

// filas de un CSV → { BuenosAires: 17.6, Mendoza: 2 }
const rows = [{ iso: "AR-B", valor: "17.6" }, { iso: "AR-M", valor: "2" }];
const data = keyRows(rows, (r) => r.iso, (r) => Number(r.valor));
```

**Marcadores y etiquetas.** `project([lon, lat])` usa la misma proyección que
los componentes, así que lo que dibujes cae en su lugar (también en
departamentos y barrios, que comparten proyección; el mapa bicontinental tiene
la suya). `PROVINCE_GEOMETRY` trae por provincia el `d` del path, el
`centroid`, un `labelPoint` que siempre cae adentro de su parte más grande y el
`bbox`, tal como se dibujan en el mapa nacional (sector continental americano e
Islas Malvinas). Por ejemplo, Tierra del Fuego, Antártida e Islas del Atlántico
Sur incluye acá la Isla Grande y las Islas Malvinas: su centroide cae en el mar,
entre ambas, y su `labelPoint`, sobre la Isla Grande. Georgias del Sur,
Sandwich del Sur y la Antártida Argentina están en el mapa bicontinental.
`DEPARTMENT_PLACEMENT` trae lo mismo, sin path, para los 528 departamentos
(por código INDEC).

```tsx
import * as AR from "argentina-map-react";
import { project, JURISDICCIONES, PROVINCE_GEOMETRY, PROVINCE_KEYS } from "argentina-map-react/geo";

const { MapaArgentina, ProvinceBase, ...provinces } = AR;
const [x, y] = project([-64.18, -31.42]); // Córdoba capital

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

| Export | Qué hace |
|---|---|
| `project([lon, lat])`, `invert([x, y])` | Lon/lat ↔ unidades del mapa nacional (`0 0 1000 1000`). |
| `viewBoxOf(keys, padding?)` | `viewBox` que encuadra un conjunto de provincias. |
| `resolveProvince(key)`, `getJurisdiction(key)` | Cualquier clave → nombre de componente / identificadores. |
| `keyData(record, opts?)`, `keyRows(rows, getKey, getValue, opts?)` | Reindexa un dataset; `onUnknown` reporta las claves que no corresponden a ninguna jurisdicción. |
| `foldKey(s)` | Forma normalizada de un nombre (sin tildes, mayúsculas ni puntuación), la que usa `resolveProvince`. |
| `JURISDICCIONES`, `PROVINCE_KEYS` | Nombre, ISO, INDEC, slug y alias de las 24. |
| types `ProvinceKey`, `JurisdictionInfo`, `RegionPlacement`, `ProvinceGeometry`, `DepartmentPlacement`, `KeyDataOptions` | Tipos de lo anterior. |
| `PROVINCE_GEOMETRY`, `DEPARTMENT_PLACEMENT` | Path, centroide, punto de etiqueta y bbox por región. |
| `MERCATOR`, `VIEW_SIZE` | Parámetros de la proyección compartida. |
| `PROVINCE_LABEL_POINTS`, `PROVINCE_CALLOUTS` | Puntos de etiqueta y de callout, sin los paths. |
| `PROVINCE_BORDERS` | Límites interiores como una sola malla (~75 KB, ~30 KB gzip). |
| `conicProject`, `conicInvert`, type `ConicParams` | La proyección cónica equivalente, sin dependencias. |
| `findRegion([lon, lat])`, `findRegionAt([x, y])` | La jurisdicción en un punto: geolocalización, clics en canvas. Cubre el marco del mapa nacional (sector continental americano e Islas Malvinas); fuera de él (Georgias del Sur, Sandwich del Sur, Antártida Argentina) devuelve `null` por estar fuera del mapa, no porque no sean parte de Tierra del Fuego, Antártida e Islas del Atlántico Sur. Los paths se procesan recién en la primera llamada. |
| `DATA_VERSION`, `DATA_SOURCES` | Versión de los límites (`<fecha>+<digest>`) y sus fuentes; los cambios, en [`DATA_CHANGELOG.md`](./DATA_CHANGELOG.md). |

`PROVINCE_GEOMETRY` incluye los paths: ~285 KB sin comprimir (~90 KB gzip).
`DEPARTMENT_PLACEMENT` pesa ~70 KB (~20 KB gzip), y el resto (`project`,
`resolveProvince`, `keyData`, …) unos pocos KB. El subpath es tree-shakeable
(`sideEffects: false`): con un bundler pagás solo lo que importás. Ojo:
`viewBoxOf` lee los bbox de `PROVINCE_GEOMETRY` y lo arrastra entero.

### Departamentos y partidos (imports por subpath)

Los límites de segundo nivel (528 departamentos / partidos / comunas) se publican
bajo un **subpath por provincia**, así solo descargás el que usás:

```tsx
// 135 partidos de Buenos Aires + un wrapper <MapaBuenosAires> ya encuadrado
import { MapaBuenosAires, LaPlata, Avellaneda } from "argentina-map-react/departamentos/buenos-aires";

<MapaBuenosAires style={{ color: "#2563eb" }} />;   // zoom a la provincia
```

Cada departamento se identifica por su **código INDEC** (`id`) y acepta las mismas
props de `<path>` que una provincia. Los subpaths siguen el slug de la provincia:
`argentina-map-react/departamentos/{buenos-aires,cordoba,santa-fe,…}`.

**Importá solo lo que necesitás.** El paquete es side-effect free, así que un
bundler moderno tree-shakea el resto — importar un solo partido pesa ~0.8 KB, no
toda la provincia:

```tsx
// tu bundle queda solo con Florencio Varela (~0.8 KB), no los otros 134
import { FlorencioVarela } from "argentina-map-react/departamentos/buenos-aires";
```

Nota: `Mapa<Provincia>` referencia todos los departamentos de la provincia, así que
importalo solo cuando quieras el set completo; para un subconjunto, componé los
pocos componentes que necesités dentro de tu propio `<svg>`.

Cargá los departamentos de una provincia de forma lazy para que queden fuera del
bundle principal:

```tsx
const PBA = React.lazy(() =>
  import("argentina-map-react/departamentos/buenos-aires").then((m) => ({
    default: m.MapaBuenosAires,
  })),
);
```

### Barrios de la Ciudad de Buenos Aires

Los **48 barrios porteños** (tercer nivel) viven en su propio subpath, con un
mapa ya encuadrado y la comuna de cada uno:

```tsx
import {
  MapaCiudadDeBuenosAiresBarrios, // los 48 juntos
  Palermo, Núñez, VillaGeneralMitre, // …o de a uno
  BARRIOS,                        // { Palermo: { id, name, comuna: 14 }, … }
} from "argentina-map-react/barrios/ciudad-de-buenos-aires";

<MapaCiudadDeBuenosAiresBarrios style={{ color: "#2563eb" }} />;
```

Cada barrio es un `<path>` como cualquier provincia (mismas props, mismo
comportamiento de teclado) con un slug estable en `data-id` (`"palermo"`,
`"villa-general-mitre"`). `BARRIOS` está keyed por nombre de componente, así que
agrupar por comuna o armar un choropleth es directo:

```tsx
import * as B from "argentina-map-react/barrios/ciudad-de-buenos-aires";

const { MapaCiudadDeBuenosAiresBarrios, BARRIOS, ...barrios } = B;

<svg viewBox="615.418 330.208 4.67 5.146">
  {Object.entries(barrios).map(([name, Barrio]) => (
    <Barrio key={name} fill={colorDeComuna(BARRIOS[name as keyof typeof BARRIOS].comuna)} strokeWidth={0.012} />
  ))}
</svg>;
```

Los barrios usan la **misma proyección** que el resto del paquete: caen exactos
sobre CABA en el mapa nacional y dentro de un `<Recuadro>`. Como la ciudad mide
~5 unidades del mapa, al componerlos a mano pasá un `strokeWidth` chico (el
default de 0.5 está pensado para el mapa nacional); los wrappers `Mapa…` ya lo
ajustan solos. Fuente: Buenos Aires Data (GCBA).

### Recuadros: AMBA y CABA ampliados

A escala nacional CABA mide ~4 unidades de 1000 y el conurbano es ilegible —
justo donde vive la mayor parte de la población. `<Recuadro>` amplía esa
ventana en un recuadro sobre el mar, dentro del mismo `<svg>`:

```tsx
import { Recuadro } from "argentina-map-react/interactive";

<svg viewBox="0 0 1000 1000">
  {provincias}
  <Recuadro region="caba">{provincias}</Recuadro>
</svg>;
```

Los hijos son **los mismos componentes** que ya dibujás en el mapa: como todo
comparte proyección, el recuadro solo cambia la ventana. Para el conurbano pasá
partidos y comunas:

```tsx
<Recuadro region="amba">
  {partidosDeBuenosAires}
  {comunasDeCABA}
</Recuadro>
```

| Prop | Default | Qué hace |
|---|---|---|
| `region` | — | `"amba"`, `"caba"` o una ventana propia `[x, y, ancho, alto]` en unidades del mapa. |
| `x`, `y`, `width` | por región | Posición y ancho del recuadro; el alto sale de la proporción de la ventana. |
| `label` | nombre de la región | Título sobre el marco; `false` lo oculta. |
| `connector` | `true` | Marca la zona ampliada en el mapa y la une al recuadro. |
| `background`, `frameColor` | `#ffffff`, `#64748b` | Fondo y color del marco / título. |

Dentro del recuadro los bordes se dibujan en píxeles de pantalla
(`vector-effect: non-scaling-stroke`), así no se engrosan con la ampliación.
`RECUADROS` expone las ventanas (`viewBox`, `placement`) por si querés armar el
tuyo.

### Mapa bicontinental

`MapaArgentina` muestra el sector continental americano **y las Islas Malvinas**
(dentro de `TierraDelFuego`); las Georgias del Sur, las Sandwich del Sur y la
Antártida Argentina quedan fuera de su encuadre. Para el **mapa bicontinental**
—el territorio completo, con la Antártida Argentina y las Islas del Atlántico Sur
(Malvinas, Georgias del Sur y Sandwich del Sur) en su real proporción respecto del
sector continental, como en el mapa que la Ley 26.651 establece para la educación
y los organismos públicos— usá el subpath `bicontinental`:

```tsx
import { MapaArgentinaBicontinental } from "argentina-map-react/bicontinental";

<MapaArgentinaBicontinental style={{ color: "#2563eb" }} />;
```

Usa una proyección propia (Mercator transversa centrada en 60° O, que llega al
polo con una escala casi uniforme a lo largo del territorio), así que trae su
propio juego de componentes: las 24 jurisdicciones, con la provincia de Tierra
del Fuego, Antártida e Islas del Atlántico Sur dividida en tres componentes para
poder pintarlos aparte: `TierraDelFuego` (la Isla Grande y el resto del sector
continental), `IslasDelAtlánticoSur` (Islas Malvinas, Georgias del Sur y Sandwich
del Sur) y `AntártidaArgentina` (por ejemplo, en gris cuando el dato es solo de
la Isla Grande):

```tsx
import * as BI from "argentina-map-react/bicontinental";

const { MapaArgentinaBicontinental, BICONTINENTAL_VIEWBOX, ...regiones } = BI;

<svg viewBox={BICONTINENTAL_VIEWBOX}>
  {Object.entries(regiones).map(([name, Region]) => (
    <Region key={name} fill={name === "AntártidaArgentina" ? "#e2e8f0" : color(name)} />
  ))}
</svg>;
```

No mezcles estos componentes con los del entry principal ni con `<Recuadro>`:
son dos proyecciones distintas y no alinean entre sí.

## Recetas

**Plantillas listas para abrir online** en [`templates/`](./templates): Vite y
Next.js, con StackBlitz y CodeSandbox (requieren `argentina-map-react` ≥ 2.1.0).

- **Next.js (App Router).** Los mapas generados y `geo` se renderizan en Server
  Components sin enviar JavaScript. `interactive` trae `"use client"`: se puede
  usar desde un Server Component si todas las props son serializables: sin
  `format`, `tooltip`, `regionProps`, `scale`, `set` (los sets llevan
  componentes) ni handlers (`onRegionClick`, `onSelectionChange`,
  `onUnknownKey`). Para `EQUIAREA_SET` / `GRILLA_SET`, una escala propia o
  selección controlada, armá tu propio componente con `"use client"` arriba.
- **Vite / Create React App / cualquier bundler.** Nada que configurar: el
  paquete es ESM + CJS con `sideEffects: false`.
- **React Router (modo framework) / Remix.** Igual que Next: SSR de los
  componentes sin cambios; los handlers van en componentes de cliente.
- **Sin React.** `argentina-map-react/geo` tiene los paths (`PROVINCE_GEOMETRY`),
  la proyección y `findRegion`: sirve para canvas, otro framework o Node.

## Migración v1 → v2

v2 corrige el markup generado; si usabas los atributos viejos como selectores,
actualizá:

| v1 | v2 |
|---|---|
| `path[id="BuenosAires"]` / `#BuenosAires` | `path[data-id="BuenosAires"]` |
| `path[name="Buenos Aires"]` (atributo inválido en SVG) | `path[data-name="Buenos Aires"]` |
| `g#features` | `g[data-id="features"]` |

Además: los componentes generados ahora están memoizados (`React.memo`) — si
pasás `style={{…}}` u handlers inline y necesitás que re-rendericen, mantené las
referencias estables — y `<Tooltip>` posiciona con `left`/`top` manejados por el
hook (usá `offset`, no `style.left`).

## Qué incluye

- **24 jurisdicciones** (23 provincias + CABA) — `BuenosAires`, `CiudadDeBuenosAires`,
  `Córdoba`, `EntreRíos`, `Neuquén`, `RíoNegro`, `SantiagoDelEstero`, `Tucumán`, …
- **528 departamentos / partidos / comunas** bajo `departamentos/<slug-provincia>`
  (ej. Buenos Aires → 135 partidos, CABA → 15 comunas).
- **48 barrios de CABA** bajo `barrios/ciudad-de-buenos-aires`, con su comuna.
- Las **Islas Malvinas** en todos los mapas de Argentina y de Tierra del Fuego.
- **Mapa bicontinental** bajo `bicontinental`: el territorio completo — las 24
  jurisdicciones, con Tierra del Fuego separada en Isla Grande, Islas del
  Atlántico Sur (Malvinas, Georgias del Sur y Sandwich del Sur) y Antártida
  Argentina — a escala uniforme.
- `ProvinceBase` (el wrapper `<path>` compartido) y el type `ProvinceProps`.
- **`argentina-map-react/interactive`** (opt-in, sin dependencias): choropleth +
  leyenda, tooltip, zoom/pan, drill-down lazy a departamentos, recuadros del
  AMBA / CABA y datos por jurisdicción. Ver la [referencia](#referencia--argentina-map-reactinteractive).
- **`argentina-map-react/equiarea`**: el mapa nacional en proyección cónica
  equivalente (áreas reales), con su proyección, etiquetas y malla de bordes.
- **`argentina-map-react/grilla`**: el mapa nacional como grilla, una celda
  igual por jurisdicción.
- **Tree-shakeable de verdad**: importar una provincia trae esa sola (de ~5 KB
  a ~43 KB minificado según la provincia; Salta ~15 KB), no las 24 (~290 KB); los helpers no arrastran paths que no usan.
- **`argentina-map-react/geo`** (datos puros, sin React): proyección
  (`project` / `invert`), centroides, puntos de etiqueta y bbox, y resolución de
  claves ISO / INDEC / nombres. Ver [Geometría y claves estándar](#geometría-y-claves-estándar-argentina-map-reactgeo).
- **Selector accesible**: `<ChoroplethMap selectionMode>` funciona como radio o
  casillas, con teclado y dentro de un `<form>`; cada mapa trae un resumen en
  texto y, si querés, la tabla con los datos.
- **Datos versionados**: `DATA_VERSION` identifica los límites de cada build y
  [`DATA_CHANGELOG.md`](./DATA_CHANGELOG.md) cuenta qué cambió.
- **Server Components:** los componentes generados (provincias, departamentos,
  barrios, bicontinental) se pueden renderizar como Server Components (sin
  handlers como `onClick`), y `geo` se puede importar desde código de servidor;
  `interactive` (hooks y handlers) viene marcado con `"use client"`.

Cada nivel se proyecta con la misma proyección `d3-geo`, así que barrios y
departamentos alinean pixel a pixel con las provincias y el mapa nacional. Las
regiones chicas (CABA, el conurbano) se emiten con más decimales y más vértices
que el resto, para que aguanten la ampliación de un recuadro.

## Desarrollo

Un solo toolchain — todo corre en Node, sin Python. La estructura del generador
y las reglas de capas están en [`ARCHITECTURE.md`](./ARCHITECTURE.md).

```bash
npm install
npm run data:fetch  # (opcional) re-descarga + simplifica data del IGN y GCBA en data/source/
npm run generate    # regenera src/ desde data/source (scripts/generate.ts)
npm run size        # (tras build) tamaño de cada entry point contra size-budget.json
npm test            # vitest
npm run build       # bundlea ESM + CJS + types en dist/
```

Pipeline:

- `data/source/provincias.topojson` y `departamentos.topojson` — límites
  oficiales del IGN, simplificados con `mapshaper` (con más detalle en el AMBA)
  y encuadrados en el sector continental americano con las Islas Malvinas
  (sin Georgias del Sur, Sandwich del Sur ni Antártida, que van en el
  bicontinental) (committeados, chicos). `data:fetch` no escribe datos que
  hayan perdido las Malvinas.
- `data/source/bicontinental.topojson` — el territorio completo, con Tierra del
  Fuego separada en Isla Grande, Islas del Atlántico Sur (Malvinas, Georgias del
  Sur y Sandwich del Sur) y Antártida Argentina.
- `data/source/barrios.topojson` — los 48 barrios de CABA (Buenos Aires Data).
- `scripts/generate.ts` lee el TopoJSON, proyecta cada jurisdicción con una única
  proyección `d3-geo` compartida (para que provincias y mapa completo alineen), y
  emite `src/provincias/`, `src/departamentos/`, `src/barrios/`,
  `src/bicontinental/`, `src/recuadros.ts`, `src/ProvinceBase.tsx` y
  `src/MapaArgentina.tsx`.
- `scripts/fetch-data.mjs` (`npm run data:fetch`) refresca la fuente simplificada
  desde el WFS del IGN y el portal de datos del GCBA; las descargas crudas se cachean en `.cache/` (gitignored).
- `tsup` bundlea `src/index.ts` en el `dist/` publicado.

El CI regenera los componentes y falla si `src/` se desvía de `data/source`, así que
el código generado siempre coincide con la data de límites.

## Atribución

Los límites provienen del **Instituto Geográfico Nacional (IGN)** de la Argentina
([Capas SIG](https://www.ign.gob.ar/NuestrasActividades/InformacionGeoespacial/CapasSIG)),
simplificados y proyectados a SVG. Los barrios de la Ciudad de Buenos Aires
provienen de [Buenos Aires Data](https://data.buenosaires.gob.ar)
(Gobierno de la Ciudad de Buenos Aires). Los códigos y nombres INDEC siguen la
nomenclatura oficial de [Georef](https://datos.gob.ar/georef). Ver [`NOTICE`](./NOTICE).

## Licencia

[MIT](./LICENSE) © Pablo Alaniz / Cultura Interactiva
