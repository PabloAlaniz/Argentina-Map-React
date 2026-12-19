import React from "react";
import Ayacucho from "./Ayacucho";
import Belgrano from "./Belgrano";
import Chacabuco from "./Chacabuco";
import CoronelPringles from "./CoronelPringles";
import GeneralPedernera from "./GeneralPedernera";
import GobernadorDupuy from "./GobernadorDupuy";
import JuanMartínDePueyrredón from "./JuanMartínDePueyrredón";
import Junín from "./Junín";
import LibertadorGeneralSanMartín from "./LibertadorGeneralSanMartín";

const MapaSanLuis: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="411.6 254.7 61.5 119" role="img" aria-label="Mapa de San Luis" {...props}>
    <g data-id="features">
      <Ayacucho strokeWidth={0.286} />
      <Belgrano strokeWidth={0.286} />
      <Chacabuco strokeWidth={0.286} />
      <CoronelPringles strokeWidth={0.286} />
      <GeneralPedernera strokeWidth={0.286} />
      <GobernadorDupuy strokeWidth={0.286} />
      <JuanMartínDePueyrredón strokeWidth={0.286} />
      <Junín strokeWidth={0.286} />
      <LibertadorGeneralSanMartín strokeWidth={0.286} />
    </g>
  </svg>
);

export default MapaSanLuis;
