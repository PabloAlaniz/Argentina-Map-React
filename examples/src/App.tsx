import { useMemo, useState } from "react";
import * as AR from "argentina-map-react";
import * as PBA from "argentina-map-react/departamentos/buenos-aires";
import * as CABA from "argentina-map-react/departamentos/ciudad-de-buenos-aires";
import * as BARRIOS_CABA from "argentina-map-react/barrios/ciudad-de-buenos-aires";
import { MapaArgentinaBicontinental } from "argentina-map-react/bicontinental";
import {
  Recuadro,
  ChoroplethMap,
  Labels,
  Bubbles,
  MERCATOR_SET,
  type RegionSet,
  useChoropleth,
  useTooltip,
  Tooltip,
  Legend,
  MapContainer,
  DrillDownMap,
  getProvinceData,
  fillTransition,
  type ProvinceLoader,
} from "argentina-map-react/interactive";
import { EQUIAREA_SET, EQUIAREA_BORDERS } from "argentina-map-react/equiarea";
import { GRILLA_SET } from "argentina-map-react/grilla";
import { Playground, Selector } from "./Playground";
import {
  PROVINCE_BORDERS,
  keyRows,
  project,
  PROVINCE_GEOMETRY,
  JURISDICCIONES,
  PROVINCE_KEYS,
} from "argentina-map-react/geo";

// A dataset as it usually arrives: CSV keyed by ISO 3166-2, not by component
// name (population in millions, Censo 2022, as in PROVINCE_DATA).
const CSV_ISO = `iso,poblacion
AR-B,17.57
AR-C,3.12
AR-X,3.98
AR-S,3.56
AR-M,2.01
AR-T,1.69
AR-A,1.44
AR-E,1.43`;
const POBLACION_ISO = keyRows(
  CSV_ISO.split("\n").slice(1).map((line) => line.split(",")),
  ([iso]) => iso,
  ([, value]) => Number(value),
);

// The same variable on three layouts: Mercator inflates Patagonia, the
// equal-area projection keeps true areas, the grid gives each jurisdiction
// the same weight.
const LAYOUTS: { id: string; label: string; set: RegionSet; borders?: string }[] = [
  { id: "mercator", label: "Mercator", set: MERCATOR_SET, borders: PROVINCE_BORDERS },
  { id: "equiarea", label: "Equiárea", set: EQUIAREA_SET, borders: EQUIAREA_BORDERS },
  { id: "grilla", label: "Grilla", set: GRILLA_SET },
];

// Cities placed by longitude / latitude with the shared projection.
const CIUDADES: [name: string, lon: number, lat: number][] = [
  ["Buenos Aires", -58.38, -34.6],
  ["Córdoba", -64.18, -31.42],
  ["Rosario", -60.65, -32.95],
  ["Mendoza", -68.83, -32.89],
  ["San Miguel de Tucumán", -65.22, -26.82],
  ["Salta", -65.41, -24.79],
  ["Neuquén", -68.06, -38.95],
  ["Ushuaia", -68.3, -54.8],
];

// slug → lazy loader for that province's departments map. Each is a dynamic
// import, so the partidos are code-split and fetched only when drilled into.
const DRILL_LOADERS: Record<string, ProvinceLoader> = {
  "buenos-aires": () =>
    import("argentina-map-react/departamentos/buenos-aires").then((m) => ({
      default: () => <m.MapaBuenosAires className="map" style={{ color: "#2563eb" }} />,
    })),
  cordoba: () =>
    import("argentina-map-react/departamentos/cordoba").then((m) => ({
      default: () => <m.MapaCórdoba className="map" style={{ color: "#2563eb" }} />,
    })),
  "santa-fe": () =>
    import("argentina-map-react/departamentos/santa-fe").then((m) => ({
      default: () => <m.MapaSantaFe className="map" style={{ color: "#2563eb" }} />,
    })),
  mendoza: () =>
    import("argentina-map-react/departamentos/mendoza").then((m) => ({
      default: () => <m.MapaMendoza className="map" style={{ color: "#2563eb" }} />,
    })),
  tucuman: () =>
    import("argentina-map-react/departamentos/tucuman").then((m) => ({
      default: () => <m.MapaTucumán className="map" style={{ color: "#2563eb" }} />,
    })),
};

// Split the package exports into the full-map component and the 24 provinces.
const { MapaArgentina, ProvinceBase: _ProvinceBase, ...provinces } = AR;
const provinceEntries = Object.entries(provinces) as [
  string,
  React.FC<React.SVGProps<SVGPathElement>>,
][];

// PBA departamentos subpath: drop the Mapa wrapper, keep the 135 partidos.
const { MapaBuenosAires, ...partidos } = PBA;
const partidoEntries = Object.entries(partidos) as [
  string,
  React.FC<React.SVGProps<SVGPathElement>>,
][];

// CABA: the 15 comunas (N2) and the 48 barrios (N3) with their metadata.
const { MapaCiudadDeBuenosAires: _MapaCABA, ...comunas } = CABA;
const comunaEntries = Object.entries(comunas) as [
  string,
  React.FC<React.SVGProps<SVGPathElement>>,
][];
const { MapaCiudadDeBuenosAiresBarrios: _MapaBarrios, BARRIOS, ...barrios } = BARRIOS_CABA;
const barrioEntries = Object.entries(barrios) as [
  keyof typeof BARRIOS,
  React.FC<React.SVGProps<SVGPathElement>>,
][];
// The barrios map is ~5 map units wide: borders must be far thinner than 0.5.
const BARRIOS_VIEWBOX = "615.418 330.208 4.67 5.146";

const PALETTE = [
  "#1e3a8a", "#1d4ed8", "#2563eb", "#3b82f6", "#60a5fa",
  "#93c5fd", "#0ea5e9", "#06b6d4", "#14b8a6", "#10b981",
];

// Approximate population in millions, keyed by province component name.
// Illustrative figures for the demo — swap in any dataset you like.
const POBLACION_M: Record<string, number> = {
  BuenosAires: 17.5, CiudadDeBuenosAires: 3.1, Córdoba: 3.8, SantaFe: 3.5,
  Mendoza: 2.0, Tucumán: 1.7, EntreRíos: 1.4, Salta: 1.4, Misiones: 1.3,
  Chaco: 1.2, Corrientes: 1.2, SantiagoDelEstero: 1.0, SanJuan: 0.8,
  Jujuy: 0.8, RíoNegro: 0.75, Neuquén: 0.7, Formosa: 0.6, Chubut: 0.6,
  SanLuis: 0.5, LaRioja: 0.39, Catamarca: 0.42, LaPampa: 0.36,
  SantaCruz: 0.33, TierraDelFuego: 0.19,
};

function Card({ title, desc, children }: {
  title: string;
  desc: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card">
      <h2>{title}</h2>
      <p>{desc}</p>
      {children}
    </section>
  );
}

export default function App() {
  // 1. Choropleth: deterministic color per province.
  const choropleth = useMemo(
    () =>
      provinceEntries.map(([name, Province], i) => (
        <Province key={name} fill={PALETTE[i % PALETTE.length]} stroke="#fff" />
      )),
    [],
  );

  // 2. Interactive: click to select a province.
  const [selected, setSelected] = useState<string | null>(null);

  // 3. Data-driven choropleth + tooltip + legend (argentina-map-react/interactive).
  const popScale = useChoropleth({
    data: POBLACION_M,
    colors: ["#dbeafe", "#60a5fa", "#1e3a8a"],
    steps: 5,
    format: (n) => `${n.toFixed(1)}M`,
  });
  const tip = useTooltip<{ name: string; value?: number }>();
  const [layout, setLayout] = useState(LAYOUTS[1]);
  const [bubbles, setBubbles] = useState(false);
  const barrioTip = useTooltip<{ name: string; comuna: number }>();

  return (
    <main>
      <header>
        <h1>🇦🇷 argentina-map-react</h1>
        <p>
          Mapa interactivo de Argentina como componentes React/TypeScript —
          uno por provincia, departamento y barrio.
        </p>
      </header>

      <div className="grid">
        <Card
          title="Datos + tooltip + leyenda"
          desc="Choropleth por población con argentina-map-react/interactive. Pasá el mouse por una provincia."
        >
          <svg viewBox="0 0 1000 1000" className="map">
            <g>
              {provinceEntries.map(([name, Province]) => (
                <Province
                  key={name}
                  fill={popScale(POBLACION_M[name])}
                  stroke="#fff"
                  style={{ cursor: "pointer", ...fillTransition() }}
                  {...tip.bind({ name, value: POBLACION_M[name] })}
                />
              ))}
            </g>
            {/* CABA is ~4 units wide at national scale: magnify it. */}
            <Recuadro region="caba">
              {provinceEntries.map(([name, Province]) => (
                <Province
                  key={name}
                  fill={popScale(POBLACION_M[name])}
                  stroke="#fff"
                  {...tip.bind({ name, value: POBLACION_M[name] })}
                />
              ))}
            </Recuadro>
          </svg>
          <Legend scale={popScale} title="Población (millones)" />
          <Tooltip state={tip.state}>
            {({ name }) => {
              const d = getProvinceData(name);
              return (
                <>
                  <strong>{d?.name ?? name}</strong>
                  {d && (
                    <>
                      <br />
                      Capital: {d.capital}
                      <br />
                      Población: {(d.population / 1e6).toFixed(2)} M ({d.iso})
                    </>
                  )}
                </>
              );
            }}
          </Tooltip>
        </Card>

        <Card
          title="Recuadro AMBA"
          desc="<Recuadro region=&quot;amba&quot;>: partidos del conurbano y comunas ampliados, con la misma proyección."
        >
          <svg viewBox="0 0 1000 1000" className="map">
            <g>
              {provinceEntries.map(([name, Province]) => (
                <Province key={name} fill="#cbd5e1" stroke="#fff" />
              ))}
            </g>
            <Recuadro region="amba">
              {partidoEntries.map(([name, Partido], i) => (
                <Partido key={name} fill={PALETTE[i % 6]} stroke="#fff" />
              ))}
              {comunaEntries.map(([name, Comuna]) => (
                <Comuna key={name} fill="#f59e0b" stroke="#fff" />
              ))}
            </Recuadro>
          </svg>
        </Card>

        <Card
          title="Barrios de CABA (N3)"
          desc={`${barrioEntries.length} barrios coloreados por comuna vía argentina-map-react/barrios/ciudad-de-buenos-aires.`}
        >
          <svg viewBox={BARRIOS_VIEWBOX} className="map">
            <g>
              {barrioEntries.map(([name, Barrio]) => (
                <Barrio
                  key={name}
                  fill={PALETTE[BARRIOS[name].comuna % PALETTE.length]}
                  stroke="#fff"
                  strokeWidth={0.012}
                  {...barrioTip.bind(BARRIOS[name])}
                />
              ))}
            </g>
          </svg>
          <Tooltip state={barrioTip.state}>
            {({ name, comuna }) => (
              <>
                <strong>{name}</strong>
                <br />
                Comuna {comuna}
              </>
            )}
          </Tooltip>
        </Card>

        <Card
          title="Mapa bicontinental"
          desc="<MapaArgentinaBicontinental />: el territorio completo — Antártida Argentina e Islas del Atlántico Sur (Malvinas, Georgias del Sur y Sandwich del Sur) en su real proporción."
        >
          <MapaArgentinaBicontinental
            className="map"
            style={{ color: "#2563eb", maxHeight: 620 }}
          />
        </Card>

        <Card
          title="Zoom / pan"
          desc="<MapContainer>: arrastrá para mover, rueda para acercar, doble click para reset."
        >
          <MapContainer className="map" maxScale={12}>
            {provinceEntries.map(([name, Province]) => (
              <Province key={name} fill={popScale(POBLACION_M[name])} stroke="#fff" />
            ))}
          </MapContainer>
        </Card>

        <Card
          title="Drill-down (lazy)"
          desc="Click una provincia resaltada (BA, Córdoba, Santa Fe, Mendoza, Tucumán) para cargar sus departamentos."
        >
          <DrillDownMap
            loaders={DRILL_LOADERS}
            fallback={<p>Cargando departamentos…</p>}
            transitionMs={250}
          >
            {(drill) => (
              <svg viewBox="0 0 1000 1000" className="map">
                <g>
                  {provinceEntries.map(([name, Province]) => {
                    const slug = getProvinceData(name)?.slug;
                    const drillable = slug != null && slug in DRILL_LOADERS;
                    return (
                      <Province
                        key={name}
                        fill={drillable ? "#2563eb" : "#cbd5e1"}
                        stroke="#fff"
                        style={{ cursor: drillable ? "pointer" : "default" }}
                        onClick={() => slug && drill(slug)}
                      />
                    );
                  })}
                </g>
              </svg>
            )}
          </DrillDownMap>
        </Card>

        <Card title="Básico" desc="<MapaArgentina /> con un color de relleno: sector continental americano e Islas Malvinas.">
          <MapaArgentina style={{ color: "#2563eb" }} className="map" />
        </Card>

        <Card title="Choropleth" desc="Un color por provincia desde un dataset.">
          <svg viewBox="0 0 1000 1000" className="map">
            <g>{choropleth}</g>
          </svg>
        </Card>

        <Card
          title="Interactivo"
          desc={selected ? `Seleccionada: ${selected}` : "Hacé click en una provincia."}
        >
          <svg viewBox="0 0 1000 1000" className="map">
            <g>
              {provinceEntries.map(([name, Province]) => (
                <Province
                  key={name}
                  fill={selected === name ? "#f59e0b" : "#cbd5e1"}
                  stroke="#fff"
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelected(name)}
                />
              ))}
            </g>
          </svg>
        </Card>

        <Card title="Estilado" desc="Hover con CSS (cada provincia es un <path>).">
          <svg viewBox="0 0 1000 1000" className="map styled">
            <g>
              {provinceEntries.map(([name, Province]) => (
                <Province key={name} />
              ))}
            </g>
          </svg>
        </Card>

        <Card
          title="PBA por partido (N2)"
          desc={`${partidoEntries.length} partidos vía argentina-map-react/departamentos/buenos-aires.`}
        >
          <MapaBuenosAires className="map" style={{ color: "#2563eb" }} />
        </Card>

        <Card
          title="Desde un CSV (ISO)"
          desc="keyRows (argentina-map-react/geo) convierte las filas de un CSV con códigos ISO en datos; <ChoroplethMap> acepta claves ISO, INDEC o nombres sin tildes."
        >
          <ChoroplethMap
            className="map"
            data={POBLACION_ISO}
            steps={4}
            format={(n) => `${n.toFixed(1)}M`}
            legend="Población (millones)"
            tooltip={(r) => (
              <>
                <strong>{r.name}</strong> ({r.iso}): {r.value != null ? `${r.value}M` : "sin dato"}
              </>
            )}
          />
        </Card>

        <Card
          title="Marcadores y etiquetas (geo)"
          desc="project([lon, lat]) ubica ciudades; PROVINCE_GEOMETRY trae el punto de etiqueta de cada provincia."
        >
          <svg viewBox="0 0 1000 1000" className="map" role="img" aria-label="Ciudades de Argentina">
            {provinceEntries.map(([name, Province]) => (
              <Province key={name} fill="#e2e8f0" stroke="#fff" />
            ))}
            {PROVINCE_KEYS.filter((k) => k !== "CiudadDeBuenosAires").map((k) => {
              const [x, y] = PROVINCE_GEOMETRY[k].labelPoint;
              return (
                <text key={k} x={x} y={y} fontSize={22} fontWeight={600} textAnchor="middle" dominantBaseline="middle" fill="#64748b">
                  {JURISDICCIONES[k].iso.slice(3)}
                </text>
              );
            })}
            {CIUDADES.map(([name, lon, lat]) => {
              const [x, y] = project([lon, lat]);
              return (
                <circle key={name} cx={x} cy={y} r={8} fill="#dc2626" stroke="#fff" strokeWidth={2}>
                  <title>{name}</title>
                </circle>
              );
            })}
          </svg>
        </Card>

        <Card
          title="Mercator, equiárea y grilla"
          desc="El mismo dato (población, cuantiles) en tres disposiciones: cambiá con los botones. Etiquetas, malla de bordes y burbujas proporcionales."
        >
          <div role="group" aria-label="Disposición del mapa" style={{ display: "flex", gap: 6, marginBottom: 8 }}>
            {LAYOUTS.map((l) => (
              <button key={l.id} type="button" aria-pressed={layout.id === l.id} onClick={() => setLayout(l)}>
                {l.label}
              </button>
            ))}
            <label style={{ marginLeft: "auto", display: "flex", gap: 4, alignItems: "center" }}>
              <input type="checkbox" checked={bubbles} onChange={(e) => setBubbles(e.target.checked)} />
              Burbujas
            </label>
          </div>
          <ChoroplethMap
            className="map"
            set={layout.set}
            borders={layout.borders}
            data={bubbles ? {} : POBLACION_M}
            steps={5}
            method="quantile"
            format={(n) => `${n.toFixed(1)}M`}
            legend={bubbles ? false : "Población (millones, quintiles)"}
            tooltip={(r) => `${r.name}: ${POBLACION_M[r.key] ?? "s/d"}M`}
          >
            {bubbles && <Bubbles data={POBLACION_M} format={(n) => `${n}M`} />}
            <Labels />
          </ChoroplethMap>
        </Card>

        <Card
          title="Selector de provincias (formulario)"
          desc="Clic o teclado: Tab entra al mapa, las flechas van a la provincia vecina, Espacio elige. Se envía como un campo más del formulario."
        >
          <Selector />
        </Card>

        <Card
          title="Playground"
          desc="Las props visuales de <ChoroplethMap>: cambiá una y mirá el código que le corresponde."
        >
          <Playground />
        </Card>
      </div>

      <footer>
        Límites: Instituto Geográfico Nacional (IGN) · Barrios: Buenos Aires Data (GCBA) · Código MIT · Cultura Interactiva
      </footer>
    </main>
  );
}
