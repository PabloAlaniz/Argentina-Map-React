import React from "react";
import Colón from "./Colón";
import Concordia from "./Concordia";
import Diamante from "./Diamante";
import Federación from "./Federación";
import Federal from "./Federal";
import Feliciano from "./Feliciano";
import Gualeguay from "./Gualeguay";
import Gualeguaychú from "./Gualeguaychú";
import IslasDelIbicuy from "./IslasDelIbicuy";
import LaPaz from "./LaPaz";
import Nogoyá from "./Nogoyá";
import Paraná from "./Paraná";
import SanSalvador from "./SanSalvador";
import Tala from "./Tala";
import Uruguay from "./Uruguay";
import Victoria from "./Victoria";
import Villaguay from "./Villaguay";

const MapaEntreRíos: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="562.3 210.4 72 108.5" role="img" aria-label="Mapa de Entre Ríos" {...props}>
    <g data-id="features">
      <Colón strokeWidth={0.261} />
      <Concordia strokeWidth={0.261} />
      <Diamante strokeWidth={0.261} />
      <Federación strokeWidth={0.261} />
      <Federal strokeWidth={0.261} />
      <Feliciano strokeWidth={0.261} />
      <Gualeguay strokeWidth={0.261} />
      <Gualeguaychú strokeWidth={0.261} />
      <IslasDelIbicuy strokeWidth={0.261} />
      <LaPaz strokeWidth={0.261} />
      <Nogoyá strokeWidth={0.261} />
      <Paraná strokeWidth={0.261} />
      <SanSalvador strokeWidth={0.261} />
      <Tala strokeWidth={0.261} />
      <Uruguay strokeWidth={0.261} />
      <Victoria strokeWidth={0.261} />
      <Villaguay strokeWidth={0.261} />
    </g>
  </svg>
);

export default MapaEntreRíos;
