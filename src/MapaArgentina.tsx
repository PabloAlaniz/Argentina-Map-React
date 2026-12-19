import React from "react";
import {
  BuenosAires,
  Catamarca,
  Chaco,
  Chubut,
  CiudadDeBuenosAires,
  Corrientes,
  Córdoba,
  EntreRíos,
  Formosa,
  Jujuy,
  LaPampa,
  LaRioja,
  Mendoza,
  Misiones,
  Neuquén,
  RíoNegro,
  Salta,
  SanJuan,
  SanLuis,
  SantaCruz,
  SantaFe,
  SantiagoDelEstero,
  TierraDelFuego,
  Tucumán,
} from "./provincias";

const MapaArgentina: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 1000 1000" role="img" aria-label="Mapa de Argentina" {...props}>
    <g data-id="features">
      <BuenosAires />
      <Catamarca />
      <Chaco />
      <Chubut />
      <CiudadDeBuenosAires />
      <Corrientes />
      <Córdoba />
      <EntreRíos />
      <Formosa />
      <Jujuy />
      <LaPampa />
      <LaRioja />
      <Mendoza />
      <Misiones />
      <Neuquén />
      <RíoNegro />
      <Salta />
      <SanJuan />
      <SanLuis />
      <SantaCruz />
      <SantaFe />
      <SantiagoDelEstero />
      <TierraDelFuego />
      <Tucumán />
    </g>
  </svg>
);

export default MapaArgentina;
