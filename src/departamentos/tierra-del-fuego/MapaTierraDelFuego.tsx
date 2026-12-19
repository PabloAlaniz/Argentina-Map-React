import React from "react";
import IslasDelAtlánticoSur from "./IslasDelAtlánticoSur";
import RíoGrande from "./RíoGrande";
import Tolhuin from "./Tolhuin";
import Ushuaia from "./Ushuaia";

const MapaTierraDelFuego: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="381 841.6 257.6 163.3" role="img" aria-label="Mapa de Tierra del Fuego" {...props}>
    <g data-id="features">
      <IslasDelAtlánticoSur />
      <RíoGrande />
      <Tolhuin />
      <Ushuaia />
    </g>
  </svg>
);

export default MapaTierraDelFuego;
