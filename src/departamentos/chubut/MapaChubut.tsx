import React from "react";
import Biedma from "./Biedma";
import Cushamen from "./Cushamen";
import Escalante from "./Escalante";
import FlorentinoAmeghino from "./FlorentinoAmeghino";
import Futaleufú from "./Futaleufú";
import Gaiman from "./Gaiman";
import Gastre from "./Gastre";
import Languiñeo from "./Languiñeo";
import Mártires from "./Mártires";
import PasoDeIndios from "./PasoDeIndios";
import Rawson from "./Rawson";
import RíoSenguer from "./RíoSenguer";
import Sarmiento from "./Sarmiento";
import Tehuelches from "./Tehuelches";
import Telsen from "./Telsen";

const MapaChubut: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="300.6 543.5 203.8 134.6" role="img" aria-label="Mapa de Chubut" {...props}>
    <g data-id="features">
      <Biedma strokeWidth={0.49} />
      <Cushamen strokeWidth={0.49} />
      <Escalante strokeWidth={0.49} />
      <FlorentinoAmeghino strokeWidth={0.49} />
      <Futaleufú strokeWidth={0.49} />
      <Gaiman strokeWidth={0.49} />
      <Gastre strokeWidth={0.49} />
      <Languiñeo strokeWidth={0.49} />
      <Mártires strokeWidth={0.49} />
      <PasoDeIndios strokeWidth={0.49} />
      <Rawson strokeWidth={0.49} />
      <RíoSenguer strokeWidth={0.49} />
      <Sarmiento strokeWidth={0.49} />
      <Tehuelches strokeWidth={0.49} />
      <Telsen strokeWidth={0.49} />
    </g>
  </svg>
);

export default MapaChubut;
