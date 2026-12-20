// A Server Component: no "use client" here.
import { MapaArgentina } from "argentina-map-react";
// The `interactive` subpath ships with "use client", so it can be rendered
// from the server as long as every prop is serializable (no functions).
import { ChoroplethMap } from "argentina-map-react/interactive";
import { PROVINCE_BORDERS, DATA_VERSION } from "argentina-map-react/geo";

const poblacion = { "AR-B": 17.5, CABA: 3.1, Cordoba: 3.8, "Santa Fe": 3.5, Mendoza: 2.0 };

export default function Page() {
  return (
    <main style={{ display: "grid", gap: 32, gridTemplateColumns: "1fr 1fr" }}>
      <section>
        <h2>Estático (HTML del servidor, 0 KB de JS)</h2>
        <MapaArgentina style={{ width: "100%", color: "#94a3b8" }} />
      </section>
      <section>
        <h2>Choropleth (client component)</h2>
        <ChoroplethMap
          data={poblacion}
          borders={PROVINCE_BORDERS}
          noDataPattern
          legend="Población (M)"
          table="hidden"
        />
      </section>
      <footer>Límites: IGN · datos {DATA_VERSION}</footer>
    </main>
  );
}
