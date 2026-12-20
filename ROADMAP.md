# ROADMAP - Argentina Map React

Prioridades y próximos pasos. Última actualización: 2026-12-20.

---

## ✅ Completado

- [x] Migración del generador de Python a TypeScript (`scripts/generate.ts`).
- [x] Motor de geometría sobre datos oficiales del IGN (WFS → `mapshaper` →
      TopoJSON → proyección `d3-geo` compartida).
- [x] 24 jurisdicciones (23 provincias + CABA) como componentes React.
- [x] 528 departamentos / partidos / comunas con exports por subpath.
- [x] Empaquetado npm: dual ESM/CJS, tipos, side-effect free.
- [x] CI/CD: typecheck + test + build + verificación de drift; publish en tags;
      deploy del demo a GitHub Pages.
- [x] Ejemplos (`examples/`): básico, choropleth, interactivo, styled.
- [x] **Publicación de `argentina-map-react@1.0.0` en npm.**
- [x] README español-first + `README.en.md`.

---

## 🟡 Sprint actual — Salud del repo público

### 1. Docs estratégicos al día
- [x] Reescribir el ROADMAP para reflejar el estado real (TS, IGN, v1.0.0).
- **Criterio:** los docs describen el proyecto publicado, no el prototipo Python.

### 2. Plantillas de comunidad
- [x] `CONTRIBUTING.md` (cómo correr el pipeline de generación y aportar).
- [x] `CODE_OF_CONDUCT.md`.
- [x] Issue templates (bug / feature) y PR template.
- [x] `SECURITY.md`.
- **Criterio:** GitHub marca los community standards como completos. ✅

### 3. Coverage de componentes
- [x] Tests de render de los componentes generados (React Testing Library):
      montan, aceptan props, forwardean `ref` al `<path>`, mapa nacional completo.
- [x] Tests de render de los helpers interactivos (Legend, Tooltip, MapContainer,
      DrillDownMap) + math pura de zoom/choropleth.
- [x] Badge de coverage real (endpoint shields.io publicado junto al demo en Pages).
- **Criterio:** componentes cubiertos además del generador. ✅

---

## 🟢 Próximo — Crecimiento

### 4. Features interactivos (`argentina-map-react/interactive`, opt-in, sin deps)
- [x] `useChoropleth` / `<Legend>` — escala valor→color + leyenda.
- [x] Tooltips on hover (`useTooltip` + `<Tooltip>`).
- [x] `<MapContainer>` con zoom / pan (`useZoomPan`).
- [x] Drill-down provincia → departamentos lazy (`<DrillDownMap>` / `useDrillDown`).
- [x] Animaciones de transición (`fillTransition`, `<DrillDownMap transitionMs>`,
      `usePrefersReducedMotion`).
- **Criterio:** demo interactivo funcionando. ✅

### 5. Datos integrados (opt-in)
- [x] Datos básicos por jurisdicción (capital, población Censo 2022, INDEC, ISO 3166-2, slug).
- [x] Hook `useProvinceData(name)` + `PROVINCE_DATA` / `getProvinceData`.
- **Criterio:** datos de las 24 jurisdicciones disponibles sin inflar el bundle base. ✅

### 5b. Territorio completo y zonas densas
- [x] Barrios de CABA (48) como tercer nivel (`barrios/ciudad-de-buenos-aires`).
- [x] `<Recuadro>`: recuadros del AMBA / CABA dentro del mapa nacional.
- [x] Mapa bicontinental (`bicontinental`) con Antártida e Islas del Atlántico Sur.
- [x] Precisión adaptativa: más decimales y vértices en regiones chicas.
- [x] Exportar la proyección (`project([lon, lat])`) y centroides para
      marcadores, burbujas y etiquetas (`argentina-map-react/geo`).
- [ ] Barrios / localidades de otras ciudades (Rosario, Córdoba, GBA).
- **Criterio:** CABA y el conurbano legibles en un choropleth nacional. ✅

### 6. Expandir a otros países
- [x] Refactor del generador para ser configurable por país (`CountryConfig`, ver `ARCHITECTURE.md`).
- [ ] Brasil (27 estados), Chile (16 regiones), México (32 estados), Uruguay (19 departamentos).
- **Criterio:** al menos 1 país adicional publicado reutilizando el motor.

### 7. Calidad / arquitectura
- [x] Generador en capas (domain / application / infra + ports), DIP + OCP.
- [x] Tests de render de componentes (RTL) + fix de `forwardRef`.
- [x] Guardrails: ESLint con dependency-rule, typecheck de scripts/tests, `ARCHITECTURE.md`.
- [x] Gate de empaquetado (`publint` + `arethetypeswrong`) y verificación del
      mapa de `exports` contra el config.
- [x] Accesibilidad: mapas `role="img"` etiquetados, regiones clickeables
      operables por teclado, gate de axe (`vitest-axe`). **v2.0.0** (breaking:
      `id`/`name` → `data-id`/`data-name`).
- [x] Performance: componentes generados memoizados; tooltip sin re-render por
      mousemove; tests de interacción de zoom/pan.
- [x] Regresión visual con Playwright sobre el demo (baselines committeadas,
      workflow propio en CI).

---

## 🔭 Próximos 3 sprints — Lo que el ecosistema ya resolvió

Revisamos librerías equivalentes para otros países (mapas por estado/región en
React, atlas TopoJSON, mapas SVG con selección accesible, mapas mundiales
data-driven). Patrones que se repiten y que acá todavía no tenemos:

| Patrón observado | Estado acá |
|---|---|
| Claves por código estándar (ISO / código estadístico oficial) | ✅ `resolveProvince`, `keyData`, `keyRows` (Sprint 1) |
| Proyección y centroides exportados (marcadores, etiquetas) | ✅ `project` / `invert`, `PROVINCE_GEOMETRY` (Sprint 1) |
| Geometría publicada como datos, aparte de los componentes | ✅ `argentina-map-react/geo` (Sprint 1; sin paths de departamentos) |
| Componente data-driven (`data` → mapa) sin boilerplate | ✅ `<ChoroplethMap>` (Sprint 1) |
| Proyección equiárea para choropleths | ✅ `argentina-map-react/equiarea` + prop `set` (Sprint 2) |
| Escalas quantile / threshold / divergentes | ✅ `method`, `thresholds`, `midpoint`, categórica, `PALETTES` (Sprint 2) |
| Bordes internos como malla única | ✅ `borders` + `nonScalingStroke` (Sprint 2) |
| Etiquetas y callouts para regiones chicas | ✅ `<Labels>` (Sprint 2) |
| Selección single / multi con ARIA (radio / checkbox) | ✅ `selectionMode` (Sprint 3) |
| Grilla de celdas iguales (tile map) como alternativa al mapa | ✅ `argentina-map-react/grilla` (Sprint 2) |

### Sprint 1 — Interoperabilidad: datos primero, render después ✅
- [x] **Claves estándar:** ISO 3166-2, código INDEC, slug, nombre con o sin
      tildes y alias (`CABA`) → nombre de componente: `resolveProvince`,
      `keyData`, `keyRows`, `JURISDICCIONES`.
- [x] **Proyección exportada:** `project([lon, lat])`, `invert([x, y])`,
      centroide y punto de etiqueta (polo de inaccesibilidad) + bbox por región.
- [x] **Componente data-driven:** `<ChoroplethMap data>` (escala, leyenda,
      tooltip, click accesible) con `regionProps` por región.
- [x] **Subpath de geometría pura** (`argentina-map-react/geo`): paths +
      metadatos como datos, para canvas u otros frameworks.
- [x] **RSC / SSR:** `"use client"` en `interactive` (verificado en el smoke
      test del tarball), test de `renderToString` de `<ChoroplethMap>`.
- **Criterio:** un choropleth nacional desde un CSV con códigos ISO en <10 líneas. ✅
      (`keyRows` + `<ChoroplethMap>`; tarjeta "Desde un CSV (ISO)" del demo).
- Pendiente para más adelante: `project` para el mapa bicontinental (tiene su
  propia proyección) y paths de departamentos dentro de `geo`.

### Sprint 2 — Visualización estadística correcta ✅
- [x] **Proyección equiárea opcional** (cónica) para choropleths; el set
      Mercator queda como default. Decidido: las dos cosas, un subpath
      (`equiarea`) que exporta un set, y la prop `set` para usarlo.
- [x] **Escalas:** quantile, threshold (cortes manuales), divergente con punto
      medio, categórica; paletas aptas para daltonismo; rayado para "sin dato".
- [x] **Bordes como malla única** + `vector-effect: non-scaling-stroke` en zoom.
- [x] **`<Labels>`** con posiciones precomputadas, abreviaturas y callouts
      (por ahora solo CABA; Tucumán entra con su etiqueta interior).
- [x] **`<Marker>` / `<Bubbles>`** sobre la proyección exportada.
- [x] **Tile map:** grilla de celdas iguales de 24 jurisdicciones.
- **Criterio:** el demo muestra el mismo dato en Mercator, equiárea y grilla.
  ✅ Tarjeta "Mercator, equiárea y grilla" del demo.
- Extra: importar una sola provincia traía las 24 (~290 KB); ahora trae esa
  sola (~15 KB para Salta; hasta ~43 KB Tierra del Fuego), y el smoke test del paquete fija presupuestos por import
  (adelanto del presupuesto de bundle del Sprint 3).

### Sprint 3 — Selección, accesibilidad avanzada y DX ✅
- [x] **Selección controlada:** `selectionMode="single" | "multiple"`,
      `selected` / `onSelectionChange`, roving tabindex y flechas (patrones
      WAI-ARIA radio / checkbox). Caso de uso: formularios.
- [x] **Alternativa textual:** tabla de datos accesible generada del mismo
      `data` + resumen vía `aria-describedby`.
- [x] **`findRegion([lon, lat])`** (punto-en-polígono, lazy).
- [x] **Presupuesto de bundle** por entry point como gate de CI (`npm run size`,
      `size-budget.json`, tabla en el resumen del job).
- [x] **Docs:** playground con tabla de props, recetas (Next, Vite, Remix),
      plantillas listas para abrir online.
- [x] **Versionado de datos:** `DATA_VERSION` + fecha de fuente + changelog de límites.
- **Criterio:** selector de provincias accesible por teclado pasando axe, y
  tamaño de cada entry point visible en CI.
  ✅ Tarjeta "Selector de provincias (formulario)" del demo (axe sin
  violaciones en los tests) y paso "Bundle size per entry point" en CI.
  Recetas: Next, Vite y React Router / Remix en el README; plantillas Vite y
  Next en `templates/`.

---

## Métricas de éxito

| Métrica            | Actual (jun 2026) | Target Q3 | Target Q4 |
|--------------------|-------------------|-----------|-----------|
| Publicado en npm   | ✅ v1.0.0         | —         | —         |
| Coverage generador | ~91%              | mantener  | mantener  |
| Coverage componentes | render tests ✅  | >60%      | >60%      |
| npm downloads/week | (recién publicado)| 100       | 500       |
| GitHub stars       | (inicial)         | 50        | 200       |

---

*Roadmap mantenido manualmente. Refleja el estado al 2026-12-20.*
