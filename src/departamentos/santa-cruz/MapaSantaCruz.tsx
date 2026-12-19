import React from "react";
import CorpenAike from "./CorpenAike";
import Deseado from "./Deseado";
import GüerAike from "./GüerAike";
import LagoArgentino from "./LagoArgentino";
import LagoBuenosAires from "./LagoBuenosAires";
import Magallanes from "./Magallanes";
import RíoChico from "./RíoChico";

const MapaSantaCruz: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="268.6 669.7 187.7 231.9" role="img" aria-label="Mapa de Santa Cruz" {...props}>
    <g data-id="features">
      <CorpenAike />
      <Deseado />
      <GüerAike />
      <LagoArgentino />
      <LagoBuenosAires />
      <Magallanes />
      <RíoChico />
    </g>
  </svg>
);

export default MapaSantaCruz;
