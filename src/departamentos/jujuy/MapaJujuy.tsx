import React from "react";
import Cochinoca from "./Cochinoca";
import DrManuelBelgrano from "./DrManuelBelgrano";
import ElCarmen from "./ElCarmen";
import Humahuaca from "./Humahuaca";
import Ledesma from "./Ledesma";
import Palpalá from "./Palpalá";
import Rinconada from "./Rinconada";
import SanAntonio from "./SanAntonio";
import SanPedro from "./SanPedro";
import SantaBárbara from "./SantaBárbara";
import SantaCatalina from "./SantaCatalina";
import Susques from "./Susques";
import Tilcara from "./Tilcara";
import Tumbaya from "./Tumbaya";
import ValleGrande from "./ValleGrande";
import Yavi from "./Yavi";

const MapaJujuy: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="416.4 -1.4 72.6 73" role="img" aria-label="Mapa de Jujuy" {...props}>
    <g data-id="features">
      <Cochinoca strokeWidth={0.175} />
      <DrManuelBelgrano strokeWidth={0.175} />
      <ElCarmen strokeWidth={0.175} />
      <Humahuaca strokeWidth={0.175} />
      <Ledesma strokeWidth={0.175} />
      <Palpalá strokeWidth={0.175} />
      <Rinconada strokeWidth={0.175} />
      <SanAntonio strokeWidth={0.175} />
      <SanPedro strokeWidth={0.175} />
      <SantaBárbara strokeWidth={0.175} />
      <SantaCatalina strokeWidth={0.175} />
      <Susques strokeWidth={0.175} />
      <Tilcara strokeWidth={0.175} />
      <Tumbaya strokeWidth={0.175} />
      <ValleGrande strokeWidth={0.175} />
      <Yavi strokeWidth={0.175} />
    </g>
  </svg>
);

export default MapaJujuy;
