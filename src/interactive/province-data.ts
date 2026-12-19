import { useMemo } from "react";

/** Basic facts for an Argentine jurisdiction, keyed by its component name. */
export interface ProvinceData {
  /** Human-readable name. */
  name: string;
  /** Provincial capital. */
  capital: string;
  /** ISO 3166-2:AR code. */
  iso: string;
  /** 2-digit INDEC province code. */
  indec: string;
  /** Subpath slug for the departments export (`departamentos/<slug>`). */
  slug: string;
  /** Total population (Censo 2022, INDEC). */
  population: number;
}

/**
 * Opt-in dataset for the 24 jurisdictions, keyed by the same component names the
 * package exports (`BuenosAires`, `Córdoba`, …). Population figures are the 2022
 * national census (INDEC). Lives in the interactive subpath so it never weighs
 * on the base package.
 */
export const PROVINCE_DATA: Record<string, ProvinceData> = {
  BuenosAires: { name: "Buenos Aires", capital: "La Plata", iso: "AR-B", indec: "06", slug: "buenos-aires", population: 17569053 },
  CiudadDeBuenosAires: { name: "Ciudad Autónoma de Buenos Aires", capital: "Ciudad Autónoma de Buenos Aires", iso: "AR-C", indec: "02", slug: "ciudad-de-buenos-aires", population: 3120612 },
  Catamarca: { name: "Catamarca", capital: "San Fernando del Valle de Catamarca", iso: "AR-K", indec: "10", slug: "catamarca", population: 429556 },
  Chaco: { name: "Chaco", capital: "Resistencia", iso: "AR-H", indec: "22", slug: "chaco", population: 1142963 },
  Chubut: { name: "Chubut", capital: "Rawson", iso: "AR-U", indec: "26", slug: "chubut", population: 603120 },
  Córdoba: { name: "Córdoba", capital: "Córdoba", iso: "AR-X", indec: "14", slug: "cordoba", population: 3978984 },
  Corrientes: { name: "Corrientes", capital: "Corrientes", iso: "AR-W", indec: "18", slug: "corrientes", population: 1212696 },
  EntreRíos: { name: "Entre Ríos", capital: "Paraná", iso: "AR-E", indec: "30", slug: "entre-rios", population: 1426426 },
  Formosa: { name: "Formosa", capital: "Formosa", iso: "AR-P", indec: "34", slug: "formosa", population: 606041 },
  Jujuy: { name: "Jujuy", capital: "San Salvador de Jujuy", iso: "AR-Y", indec: "38", slug: "jujuy", population: 811503 },
  LaPampa: { name: "La Pampa", capital: "Santa Rosa", iso: "AR-L", indec: "42", slug: "la-pampa", population: 366022 },
  LaRioja: { name: "La Rioja", capital: "La Rioja", iso: "AR-F", indec: "46", slug: "la-rioja", population: 384607 },
  Mendoza: { name: "Mendoza", capital: "Mendoza", iso: "AR-M", indec: "50", slug: "mendoza", population: 2014533 },
  Misiones: { name: "Misiones", capital: "Posadas", iso: "AR-N", indec: "54", slug: "misiones", population: 1280960 },
  Neuquén: { name: "Neuquén", capital: "Neuquén", iso: "AR-Q", indec: "58", slug: "neuquen", population: 726590 },
  RíoNegro: { name: "Río Negro", capital: "Viedma", iso: "AR-R", indec: "62", slug: "rio-negro", population: 762067 },
  Salta: { name: "Salta", capital: "Salta", iso: "AR-A", indec: "66", slug: "salta", population: 1440672 },
  SanJuan: { name: "San Juan", capital: "San Juan", iso: "AR-J", indec: "70", slug: "san-juan", population: 818234 },
  SanLuis: { name: "San Luis", capital: "San Luis", iso: "AR-D", indec: "74", slug: "san-luis", population: 540905 },
  SantaCruz: { name: "Santa Cruz", capital: "Río Gallegos", iso: "AR-Z", indec: "78", slug: "santa-cruz", population: 333473 },
  SantaFe: { name: "Santa Fe", capital: "Santa Fe", iso: "AR-S", indec: "82", slug: "santa-fe", population: 3556522 },
  SantiagoDelEstero: { name: "Santiago del Estero", capital: "Santiago del Estero", iso: "AR-G", indec: "86", slug: "santiago-del-estero", population: 1054028 },
  Tucumán: { name: "Tucumán", capital: "San Miguel de Tucumán", iso: "AR-T", indec: "90", slug: "tucuman", population: 1694656 },
  TierraDelFuego: { name: "Tierra del Fuego", capital: "Ushuaia", iso: "AR-V", indec: "94", slug: "tierra-del-fuego", population: 185732 },
};

/** Look up a jurisdiction's data by component name. Pure. */
export function getProvinceData(name: string): ProvinceData | undefined {
  return PROVINCE_DATA[name];
}

/** React hook wrapper around {@link getProvinceData}. */
export function useProvinceData(name: string): ProvinceData | undefined {
  return useMemo(() => getProvinceData(name), [name]);
}
