import React from "react";
import Burruyacú from "./Burruyacú";
import Capital from "./Capital";
import Chicligasta from "./Chicligasta";
import CruzAlta from "./CruzAlta";
import Famaillá from "./Famaillá";
import Graneros from "./Graneros";
import JuanBautistaAlberdi from "./JuanBautistaAlberdi";
import LaCocha from "./LaCocha";
import Leales from "./Leales";
import Lules from "./Lules";
import Monteros from "./Monteros";
import RíoChico from "./RíoChico";
import Simoca from "./Simoca";
import TafíDelValle from "./TafíDelValle";
import TafíViejo from "./TafíViejo";
import Trancas from "./Trancas";
import YerbaBuena from "./YerbaBuena";

const MapaTucumán: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="440.4 105.6 40.6 52" role="img" aria-label="Mapa de Tucumán" {...props}>
    <g data-id="features">
      <Burruyacú strokeWidth={0.125} />
      <Capital strokeWidth={0.125} />
      <Chicligasta strokeWidth={0.125} />
      <CruzAlta strokeWidth={0.125} />
      <Famaillá strokeWidth={0.125} />
      <Graneros strokeWidth={0.125} />
      <JuanBautistaAlberdi strokeWidth={0.125} />
      <LaCocha strokeWidth={0.125} />
      <Leales strokeWidth={0.125} />
      <Lules strokeWidth={0.125} />
      <Monteros strokeWidth={0.125} />
      <RíoChico strokeWidth={0.125} />
      <Simoca strokeWidth={0.125} />
      <TafíDelValle strokeWidth={0.125} />
      <TafíViejo strokeWidth={0.125} />
      <Trancas strokeWidth={0.125} />
      <YerbaBuena strokeWidth={0.125} />
    </g>
  </svg>
);

export default MapaTucumán;
