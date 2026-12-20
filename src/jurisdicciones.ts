/** Identifiers of a first-level jurisdiction, keyed by its component name. */
export interface JurisdictionInfo {
  /**
   * Short display name, as the components use it ("Tierra del Fuego",
   * "Ciudad de Buenos Aires"). The full official name, when different, is in
   * `aliases`.
   */
  readonly name: string;
  /** ISO 3166-2 code. */
  readonly iso: string;
  /** Official statistical code (INDEC), as a 2-digit string. */
  readonly indec: string;
  /** Slug of its second-level subpath (`departamentos/<slug>`). */
  readonly slug: string;
  /** Short label for small-scale maps (2–4 letters). */
  readonly abbr: string;
  /** Other names it goes by in real datasets. */
  readonly aliases: readonly string[];
}

/** Every first-level jurisdiction, keyed by the component name the package exports. */
export const JURISDICCIONES = {
  BuenosAires: { name: "Buenos Aires", iso: "AR-B", indec: "06", slug: "buenos-aires", abbr: "BA", aliases: [] },
  Catamarca: { name: "Catamarca", iso: "AR-K", indec: "10", slug: "catamarca", abbr: "CAT", aliases: [] },
  Chaco: { name: "Chaco", iso: "AR-H", indec: "22", slug: "chaco", abbr: "CHA", aliases: [] },
  Chubut: { name: "Chubut", iso: "AR-U", indec: "26", slug: "chubut", abbr: "CHU", aliases: [] },
  CiudadDeBuenosAires: { name: "Ciudad de Buenos Aires", iso: "AR-C", indec: "02", slug: "ciudad-de-buenos-aires", abbr: "CABA", aliases: ["Ciudad Autónoma de Buenos Aires", "CABA", "Capital Federal"] },
  Corrientes: { name: "Corrientes", iso: "AR-W", indec: "18", slug: "corrientes", abbr: "CTES", aliases: [] },
  Córdoba: { name: "Córdoba", iso: "AR-X", indec: "14", slug: "cordoba", abbr: "CBA", aliases: [] },
  EntreRíos: { name: "Entre Ríos", iso: "AR-E", indec: "30", slug: "entre-rios", abbr: "ER", aliases: [] },
  Formosa: { name: "Formosa", iso: "AR-P", indec: "34", slug: "formosa", abbr: "FSA", aliases: [] },
  Jujuy: { name: "Jujuy", iso: "AR-Y", indec: "38", slug: "jujuy", abbr: "JUJ", aliases: [] },
  LaPampa: { name: "La Pampa", iso: "AR-L", indec: "42", slug: "la-pampa", abbr: "LP", aliases: [] },
  LaRioja: { name: "La Rioja", iso: "AR-F", indec: "46", slug: "la-rioja", abbr: "LR", aliases: [] },
  Mendoza: { name: "Mendoza", iso: "AR-M", indec: "50", slug: "mendoza", abbr: "MZA", aliases: [] },
  Misiones: { name: "Misiones", iso: "AR-N", indec: "54", slug: "misiones", abbr: "MIS", aliases: [] },
  Neuquén: { name: "Neuquén", iso: "AR-Q", indec: "58", slug: "neuquen", abbr: "NQN", aliases: [] },
  RíoNegro: { name: "Río Negro", iso: "AR-R", indec: "62", slug: "rio-negro", abbr: "RN", aliases: [] },
  Salta: { name: "Salta", iso: "AR-A", indec: "66", slug: "salta", abbr: "SAL", aliases: [] },
  SanJuan: { name: "San Juan", iso: "AR-J", indec: "70", slug: "san-juan", abbr: "SJ", aliases: [] },
  SanLuis: { name: "San Luis", iso: "AR-D", indec: "74", slug: "san-luis", abbr: "SL", aliases: [] },
  SantaCruz: { name: "Santa Cruz", iso: "AR-Z", indec: "78", slug: "santa-cruz", abbr: "SC", aliases: [] },
  SantaFe: { name: "Santa Fe", iso: "AR-S", indec: "82", slug: "santa-fe", abbr: "SF", aliases: [] },
  SantiagoDelEstero: { name: "Santiago del Estero", iso: "AR-G", indec: "86", slug: "santiago-del-estero", abbr: "SDE", aliases: [] },
  TierraDelFuego: { name: "Tierra del Fuego", iso: "AR-V", indec: "94", slug: "tierra-del-fuego", abbr: "TDF", aliases: ["Tierra del Fuego, Antártida e Islas del Atlántico Sur"] },
  Tucumán: { name: "Tucumán", iso: "AR-T", indec: "90", slug: "tucuman", abbr: "TUC", aliases: [] },
} as const satisfies Record<string, JurisdictionInfo>;

/** Component name of a first-level jurisdiction (`"BuenosAires"`, `"Córdoba"`, …). */
export type ProvinceKey = keyof typeof JURISDICCIONES;
