import React from "react";
import Bermejo from "./Bermejo";
import Formosa from "./Formosa";
import Laishi from "./Laishi";
import Matacos from "./Matacos";
import Patiño from "./Patiño";
import Pilagás from "./Pilagás";
import Pilcomayo from "./Pilcomayo";
import Pirané from "./Pirané";
import RamónLista from "./RamónLista";

const MapaFormosa: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="526.5 14.5 113.4 115.2" role="img" aria-label="Mapa de Formosa" {...props}>
    <g data-id="features">
      <Bermejo strokeWidth={0.277} />
      <Formosa strokeWidth={0.277} />
      <Laishi strokeWidth={0.277} />
      <Matacos strokeWidth={0.277} />
      <Patiño strokeWidth={0.277} />
      <Pilagás strokeWidth={0.277} />
      <Pilcomayo strokeWidth={0.277} />
      <Pirané strokeWidth={0.277} />
      <RamónLista strokeWidth={0.277} />
    </g>
  </svg>
);

export default MapaFormosa;
