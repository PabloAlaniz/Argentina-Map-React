import React from "react";
import AdolfoAlsina from "./AdolfoAlsina";
import Avellaneda from "./Avellaneda";
import Bariloche from "./Bariloche";
import Conesa from "./Conesa";
import ElCuy from "./ElCuy";
import GeneralRoca from "./GeneralRoca";
import PichiMahuida from "./PichiMahuida";
import Pilcaniyeu from "./Pilcaniyeu";
import SanAntonio from "./SanAntonio";
import Valcheta from "./Valcheta";
import _25DeMayo from "./_25DeMayo";
import _9DeJulio from "./_9DeJulio";
import Ñorquinco from "./Ñorquinco";

const MapaRíoNegro: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="306.7 412 216 139.6" role="img" aria-label="Mapa de Río Negro" {...props}>
    <g data-id="features">
      <AdolfoAlsina />
      <Avellaneda />
      <Bariloche />
      <Conesa />
      <ElCuy />
      <GeneralRoca />
      <PichiMahuida />
      <Pilcaniyeu />
      <SanAntonio />
      <Valcheta />
      <_25DeMayo />
      <_9DeJulio />
      <Ñorquinco />
    </g>
  </svg>
);

export default MapaRíoNegro;
