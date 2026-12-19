import React from "react";
import AntártidaArgentina from "./AntártidaArgentina";
import BuenosAires from "./BuenosAires";
import Catamarca from "./Catamarca";
import Chaco from "./Chaco";
import Chubut from "./Chubut";
import CiudadDeBuenosAires from "./CiudadDeBuenosAires";
import Corrientes from "./Corrientes";
import Córdoba from "./Córdoba";
import EntreRíos from "./EntreRíos";
import Formosa from "./Formosa";
import IslasDelAtlánticoSur from "./IslasDelAtlánticoSur";
import Jujuy from "./Jujuy";
import LaPampa from "./LaPampa";
import LaRioja from "./LaRioja";
import Mendoza from "./Mendoza";
import Misiones from "./Misiones";
import Neuquén from "./Neuquén";
import RíoNegro from "./RíoNegro";
import Salta from "./Salta";
import SanJuan from "./SanJuan";
import SanLuis from "./SanLuis";
import SantaCruz from "./SantaCruz";
import SantaFe from "./SantaFe";
import SantiagoDelEstero from "./SantiagoDelEstero";
import TierraDelFuego from "./TierraDelFuego";
import Tucumán from "./Tucumán";

const MapaArgentinaBicontinental: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 1000 2572" role="img" aria-label="Mapa bicontinental de la República Argentina" {...props}>
    <g data-id="features">
      <AntártidaArgentina />
      <BuenosAires />
      <Catamarca />
      <Chaco />
      <Chubut />
      <CiudadDeBuenosAires />
      <Corrientes />
      <Córdoba />
      <EntreRíos />
      <Formosa />
      <IslasDelAtlánticoSur />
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

export default MapaArgentinaBicontinental;
