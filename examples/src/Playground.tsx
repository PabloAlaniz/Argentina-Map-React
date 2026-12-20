import { useState } from "react";
import {
  ChoroplethMap,
  Labels,
  MERCATOR_SET,
  PALETTES,
  type PaletteName,
  type RegionSet,
  type SelectionMode,
} from "argentina-map-react/interactive";
import { EQUIAREA_SET, EQUIAREA_BORDERS } from "argentina-map-react/equiarea";
import { GRILLA_SET } from "argentina-map-react/grilla";
import {
  PROVINCE_BORDERS,
  JURISDICCIONES,
  findRegion,
  DATA_VERSION,
  type ProvinceKey,
} from "argentina-map-react/geo";

const SETS: Record<string, { set: RegionSet; borders?: string; code: string }> = {
  mercator: { set: MERCATOR_SET, borders: PROVINCE_BORDERS, code: "MERCATOR_SET" },
  equiarea: { set: EQUIAREA_SET, borders: EQUIAREA_BORDERS, code: "EQUIAREA_SET" },
  grilla: { set: GRILLA_SET, code: "GRILLA_SET" },
};

// Illustrative figures (millions), with three jurisdictions left out to show
// how missing data is drawn.
const POBLACION: Record<string, number> = {
  BuenosAires: 17.5, CiudadDeBuenosAires: 3.1, Córdoba: 3.8, SantaFe: 3.5,
  Mendoza: 2.0, Tucumán: 1.7, EntreRíos: 1.4, Salta: 1.4, Misiones: 1.3,
  Chaco: 1.2, Corrientes: 1.2, SantiagoDelEstero: 1.0, SanJuan: 0.8,
  Jujuy: 0.8, RíoNegro: 0.75, Neuquén: 0.7, Formosa: 0.6, Chubut: 0.6,
  SanLuis: 0.5, LaRioja: 0.39, Catamarca: 0.42,
};

// Statistical regions, as an example of categorical data.
const REGION: Record<string, string> = {
  Jujuy: "NOA", Salta: "NOA", Tucumán: "NOA", Catamarca: "NOA", SantiagoDelEstero: "NOA", LaRioja: "NOA",
  Formosa: "NEA", Chaco: "NEA", Corrientes: "NEA", Misiones: "NEA",
  Mendoza: "Cuyo", SanJuan: "Cuyo", SanLuis: "Cuyo",
  BuenosAires: "Pampeana", CiudadDeBuenosAires: "Pampeana", Córdoba: "Pampeana",
  SantaFe: "Pampeana", EntreRíos: "Pampeana", LaPampa: "Pampeana",
  Neuquén: "Patagonia", RíoNegro: "Patagonia", Chubut: "Patagonia",
  SantaCruz: "Patagonia", TierraDelFuego: "Patagonia",
};

type Method = "equal" | "quantile" | "thresholds";

function Select<T extends string>({ label, value, options, onChange }: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

/** Every visual prop of <ChoroplethMap>, with the code it takes. */
export function Playground() {
  const [layout, setLayout] = useState<keyof typeof SETS>("equiarea");
  const [dataset, setDataset] = useState<"población" | "región">("población");
  const [method, setMethod] = useState<Method>("quantile");
  const [steps, setSteps] = useState("5");
  const [palette, setPalette] = useState<PaletteName>("blues");
  const [mesh, setMesh] = useState(true);
  const [hatch, setHatch] = useState(true);
  const [labels, setLabels] = useState(true);

  const numeric = dataset === "población";
  const { set, borders, code: setCode } = SETS[layout];
  const colors = numeric || palette !== "blues" ? PALETTES[palette] : undefined;

  const props = [
    `set={${setCode}}`,
    `data={${numeric ? "poblacion" : "region"}}`,
    ...(numeric && method === "thresholds" ? ["thresholds={[1, 2, 3.5]}"] : []),
    ...(numeric && method === "quantile" ? [`method="quantile"`, `steps={${steps}}`] : []),
    ...(numeric && method === "equal" ? [`steps={${steps}}`] : []),
    ...(colors ? [`colors={PALETTES.${palette}}`] : []),
    ...(mesh && borders ? [`borders={${layout === "equiarea" ? "EQUIAREA_BORDERS" : "PROVINCE_BORDERS"}}`] : []),
    ...(hatch ? ["noDataPattern"] : []),
    `legend`,
  ];
  const code = `<ChoroplethMap\n  ${props.join("\n  ")}\n>${labels ? "\n  <Labels />\n" : ""}</ChoroplethMap>`;

  return (
    <>
      <div className="controls">
        <Select label="Disposición" value={layout} options={Object.keys(SETS)} onChange={setLayout} />
        <Select label="Dato" value={dataset} options={["población", "región"] as const} onChange={setDataset} />
        {numeric && (
          <>
            <Select label="Clases" value={method} options={["equal", "quantile", "thresholds"] as const} onChange={setMethod} />
            {method !== "thresholds" && (
              <Select label="Pasos" value={steps} options={["3", "4", "5", "6", "7"] as const} onChange={setSteps} />
            )}
          </>
        )}
        <Select
          label="Paleta"
          value={palette}
          options={Object.keys(PALETTES) as PaletteName[]}
          onChange={setPalette}
        />
        <Check label="Malla de bordes" checked={mesh} onChange={setMesh} />
        <Check label="Rayado sin dato" checked={hatch} onChange={setHatch} />
        <Check label="Etiquetas" checked={labels} onChange={setLabels} />
      </div>
      <ChoroplethMap
        className="map"
        set={set}
        data={numeric ? POBLACION : REGION}
        method={method === "quantile" ? "quantile" : undefined}
        thresholds={numeric && method === "thresholds" ? [1, 2, 3.5] : undefined}
        steps={Number(steps)}
        colors={colors}
        borders={mesh ? borders : undefined}
        noDataPattern={hatch}
        legend={numeric ? "Población (M)" : "Región"}
        format={(n) => `${n}M`}
      >
        {labels && <Labels />}
      </ChoroplethMap>
      <pre className="code">{code}</pre>
    </>
  );
}

/** The map as a form control: keyboard, ARIA and a plain <form> submit. */
export function Selector() {
  const [mode, setMode] = useState<SelectionMode>("multiple");
  const [selected, setSelected] = useState<ProvinceKey[]>(["Córdoba"]);
  const [sent, setSent] = useState<string | null>(null);
  const [coords, setCoords] = useState("-68.84, -32.89");
  const [found, setFound] = useState<string | null>(null);

  const locate = () => {
    const [lon, lat] = coords.split(",").map((s) => Number(s.trim()));
    const key = Number.isFinite(lon) && Number.isFinite(lat) ? findRegion([lon, lat]) : null;
    setFound(key ? JURISDICCIONES[key].name : "fuera del mapa");
    if (key) setSelected(mode === "single" ? [key] : [...new Set([...selected, key])]);
  };

  return (
    <form
      aria-label="Elegí provincias"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(new FormData(e.currentTarget).getAll("provincias").join(", ") || "(ninguna)");
      }}
    >
      <div className="controls">
        <Select
          label="Modo"
          value={mode}
          options={["multiple", "single"] as const}
          onChange={(m) => {
            setMode(m);
            setSelected((s) => s.slice(-1));
          }}
        />
        <label>
          lon, lat
          <input value={coords} onChange={(e) => setCoords(e.target.value)} size={14} />
        </label>
        <button type="button" onClick={locate}>
          findRegion
        </button>
        {found && <span>→ {found}</span>}
      </div>
      <ChoroplethMap
        className="map"
        data={{}}
        summary={false}
        selectionMode={mode}
        selected={selected}
        onSelectionChange={setSelected}
        name="provincias"
        aria-label="Provincias"
      >
        <Labels />
      </ChoroplethMap>
      <div className="controls">
        <button type="submit">Enviar</button>
        <span>
          {selected.length} elegida{selected.length === 1 ? "" : "s"}
          {sent != null && ` · enviado: ${sent}`}
        </span>
      </div>
      <p className="fine">Datos: {DATA_VERSION}</p>
    </form>
  );
}
