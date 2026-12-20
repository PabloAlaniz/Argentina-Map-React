import { conicInvert, conicProject } from "../geo/conic";
import type { RegionSet } from "../region-set";
import { EQUIAREA_CALLOUTS, EQUIAREA_LABEL_POINTS, EQUIAREA_PARAMS } from "./data";
import BuenosAires from "./BuenosAires";
import Catamarca from "./Catamarca";
import Chaco from "./Chaco";
import Chubut from "./Chubut";
import CiudadDeBuenosAires from "./CiudadDeBuenosAires";
import Corrientes from "./Corrientes";
import Córdoba from "./Córdoba";
import EntreRíos from "./EntreRíos";
import Formosa from "./Formosa";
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

export { default as BuenosAires } from "./BuenosAires";
export { default as Catamarca } from "./Catamarca";
export { default as Chaco } from "./Chaco";
export { default as Chubut } from "./Chubut";
export { default as CiudadDeBuenosAires } from "./CiudadDeBuenosAires";
export { default as Corrientes } from "./Corrientes";
export { default as Córdoba } from "./Córdoba";
export { default as EntreRíos } from "./EntreRíos";
export { default as Formosa } from "./Formosa";
export { default as Jujuy } from "./Jujuy";
export { default as LaPampa } from "./LaPampa";
export { default as LaRioja } from "./LaRioja";
export { default as Mendoza } from "./Mendoza";
export { default as Misiones } from "./Misiones";
export { default as Neuquén } from "./Neuquén";
export { default as RíoNegro } from "./RíoNegro";
export { default as Salta } from "./Salta";
export { default as SanJuan } from "./SanJuan";
export { default as SanLuis } from "./SanLuis";
export { default as SantaCruz } from "./SantaCruz";
export { default as SantaFe } from "./SantaFe";
export { default as SantiagoDelEstero } from "./SantiagoDelEstero";
export { default as TierraDelFuego } from "./TierraDelFuego";
export { default as Tucumán } from "./Tucumán";
export { default as MapaArgentinaEquiarea } from "./MapaArgentinaEquiarea";
export { EQUIAREA_PARAMS, EQUIAREA_BORDERS, EQUIAREA_LABEL_POINTS } from "./data";

/** viewBox of the equal-area map. */
export const EQUIAREA_VIEWBOX = "0 0 1000 1000";

/** `[lon, lat]` → units of the equal-area map. */
export function projectEquiarea(lonLat: readonly [number, number]): [number, number] {
  return conicProject(EQUIAREA_PARAMS, lonLat);
}

/** Units of the equal-area map → `[lon, lat]`. */
export function invertEquiarea(point: readonly [number, number]): [number, number] {
  return conicInvert(EQUIAREA_PARAMS, point);
}

/** The equal-area regions as a set for `<ChoroplethMap set>`, `<Labels>`, `<Bubbles>`… */
export const EQUIAREA_SET: RegionSet = {
  id: "equiarea",
  viewBox: EQUIAREA_VIEWBOX,
  label: "Mapa de Argentina (proyección equivalente)",
  components: {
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
  },
  labelPoints: EQUIAREA_LABEL_POINTS,
  callouts: EQUIAREA_CALLOUTS,
  labelSize: 20,
  project: projectEquiarea,
};
