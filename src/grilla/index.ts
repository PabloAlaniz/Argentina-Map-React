import type { RegionSet } from "../region-set";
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
export { default as MapaArgentinaGrilla } from "./MapaArgentinaGrilla";

/** viewBox of the tile-grid map. */
export const GRILLA_VIEWBOX = "0 0 500 800";

/** Centre of each cell, where its label goes. */
export const GRILLA_CENTERS = {
  BuenosAires: [350, 350],
  Catamarca: [50, 150],
  Chaco: [350, 150],
  Chubut: [150, 550],
  CiudadDeBuenosAires: [450, 450],
  Corrientes: [450, 250],
  Córdoba: [250, 250],
  EntreRíos: [450, 350],
  Formosa: [350, 50],
  Jujuy: [150, 50],
  LaPampa: [250, 350],
  LaRioja: [150, 250],
  Mendoza: [50, 350],
  Misiones: [450, 150],
  Neuquén: [50, 450],
  RíoNegro: [150, 450],
  Salta: [250, 50],
  SanJuan: [50, 250],
  SanLuis: [150, 350],
  SantaCruz: [150, 650],
  SantaFe: [350, 250],
  SantiagoDelEstero: [250, 150],
  TierraDelFuego: [250, 750],
  Tucumán: [150, 150],
} as const;

/** The tile grid as a set for `<ChoroplethMap set>`, `<Labels>`, `<Bubbles>`… (no `project`: it is not a projection). */
export const GRILLA_SET: RegionSet = {
  id: "grilla",
  viewBox: GRILLA_VIEWBOX,
  label: "Mapa de Argentina en grilla",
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
  labelPoints: GRILLA_CENTERS,
  callouts: {},
  labelSize: 24,
};
