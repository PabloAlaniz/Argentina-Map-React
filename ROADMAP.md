# ROADMAP - Argentina Map React

Prioridades y próximos pasos. Última actualización: 2026-06-09.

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
- [ ] Exportar la proyección (`project([lon, lat])`) y centroides para
      marcadores, burbujas y etiquetas.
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

## Métricas de éxito

| Métrica            | Actual (jun 2026) | Target Q3 | Target Q4 |
|--------------------|-------------------|-----------|-----------|
| Publicado en npm   | ✅ v1.0.0         | —         | —         |
| Coverage generador | ~91%              | mantener  | mantener  |
| Coverage componentes | render tests ✅  | >60%      | >60%      |
| npm downloads/week | (recién publicado)| 100       | 500       |
| GitHub stars       | (inicial)         | 50        | 200       |

---

*Roadmap mantenido manualmente. Refleja el estado al 2026-06-09.*
