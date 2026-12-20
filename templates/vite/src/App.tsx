import { useState } from "react";
import { ChoroplethMap, Labels, PALETTES } from "argentina-map-react/interactive";
import { EQUIAREA_SET, EQUIAREA_BORDERS } from "argentina-map-react/equiarea";
import type { ProvinceKey } from "argentina-map-react/geo";

// Keys can be ISO codes, INDEC codes, names with or without accents, aliases…
const data = {
  "AR-B": 17.5, CABA: 3.1, Cordoba: 3.8, "Santa Fe": 3.5, Mendoza: 2.0,
  Tucuman: 1.7, "Entre Rios": 1.4, Salta: 1.4, Misiones: 1.3, Chaco: 1.2,
};

export default function App() {
  const [selected, setSelected] = useState<ProvinceKey[]>([]);
  return (
    <main style={{ maxWidth: 960, margin: "0 auto", font: "16px system-ui", display: "grid", gap: 32, gridTemplateColumns: "1fr 1fr" }}>
      <section>
        <h2>Choropleth equiárea</h2>
        <ChoroplethMap
          set={EQUIAREA_SET}
          borders={EQUIAREA_BORDERS}
          data={data}
          method="quantile"
          steps={4}
          colors={PALETTES.viridis}
          noDataPattern
          legend="Población (M)"
          tooltip={(r) => `${r.name}: ${r.value ?? "sin dato"}`}
        >
          <Labels />
        </ChoroplethMap>
      </section>
      <section>
        <h2>Selector</h2>
        <ChoroplethMap
          data={{}}
          selectionMode="multiple"
          selected={selected}
          onSelectionChange={setSelected}
          summary={false}
        >
          <Labels />
        </ChoroplethMap>
        <p>{selected.join(", ") || "Elegí provincias (clic, o Tab + flechas + Espacio)"}</p>
      </section>
    </main>
  );
}
