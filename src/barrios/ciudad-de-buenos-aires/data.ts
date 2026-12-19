/** Metadata of a barrio, keyed by its component name. */
export interface BarrioData {
  /** Stable slug, also rendered as `data-id`. */
  readonly id: string;
  /** Display name. */
  readonly name: string;
  /** Comuna the barrio belongs to. */
  readonly comuna: number;
}

export const BARRIOS = {
  Agronomía: { id: "agronomia", name: "Agronomía", comuna: 15 },
  Almagro: { id: "almagro", name: "Almagro", comuna: 5 },
  Balvanera: { id: "balvanera", name: "Balvanera", comuna: 3 },
  Barracas: { id: "barracas", name: "Barracas", comuna: 4 },
  Belgrano: { id: "belgrano", name: "Belgrano", comuna: 13 },
  Boedo: { id: "boedo", name: "Boedo", comuna: 5 },
  Caballito: { id: "caballito", name: "Caballito", comuna: 6 },
  Chacarita: { id: "chacarita", name: "Chacarita", comuna: 15 },
  Coghlan: { id: "coghlan", name: "Coghlan", comuna: 12 },
  Colegiales: { id: "colegiales", name: "Colegiales", comuna: 13 },
  Constitución: { id: "constitucion", name: "Constitución", comuna: 1 },
  Flores: { id: "flores", name: "Flores", comuna: 7 },
  Floresta: { id: "floresta", name: "Floresta", comuna: 10 },
  LaBoca: { id: "la-boca", name: "La Boca", comuna: 4 },
  Liniers: { id: "liniers", name: "Liniers", comuna: 9 },
  Mataderos: { id: "mataderos", name: "Mataderos", comuna: 9 },
  Monserrat: { id: "monserrat", name: "Monserrat", comuna: 1 },
  MonteCastro: { id: "monte-castro", name: "Monte Castro", comuna: 10 },
  NuevaPompeya: { id: "nueva-pompeya", name: "Nueva Pompeya", comuna: 4 },
  Núñez: { id: "nunez", name: "Núñez", comuna: 13 },
  Palermo: { id: "palermo", name: "Palermo", comuna: 14 },
  ParqueAvellaneda: { id: "parque-avellaneda", name: "Parque Avellaneda", comuna: 9 },
  ParqueChacabuco: { id: "parque-chacabuco", name: "Parque Chacabuco", comuna: 7 },
  ParqueChas: { id: "parque-chas", name: "Parque Chas", comuna: 15 },
  ParquePatricios: { id: "parque-patricios", name: "Parque Patricios", comuna: 4 },
  Paternal: { id: "paternal", name: "Paternal", comuna: 15 },
  PuertoMadero: { id: "puerto-madero", name: "Puerto Madero", comuna: 1 },
  Recoleta: { id: "recoleta", name: "Recoleta", comuna: 2 },
  Retiro: { id: "retiro", name: "Retiro", comuna: 1 },
  Saavedra: { id: "saavedra", name: "Saavedra", comuna: 12 },
  SanCristóbal: { id: "san-cristobal", name: "San Cristóbal", comuna: 3 },
  SanNicolás: { id: "san-nicolas", name: "San Nicolás", comuna: 1 },
  SanTelmo: { id: "san-telmo", name: "San Telmo", comuna: 1 },
  Versalles: { id: "versalles", name: "Versalles", comuna: 10 },
  VillaCrespo: { id: "villa-crespo", name: "Villa Crespo", comuna: 15 },
  VillaDelParque: { id: "villa-del-parque", name: "Villa del Parque", comuna: 11 },
  VillaDevoto: { id: "villa-devoto", name: "Villa Devoto", comuna: 11 },
  VillaGeneralMitre: { id: "villa-general-mitre", name: "Villa General Mitre", comuna: 11 },
  VillaLugano: { id: "villa-lugano", name: "Villa Lugano", comuna: 8 },
  VillaLuro: { id: "villa-luro", name: "Villa Luro", comuna: 10 },
  VillaOrtúzar: { id: "villa-ortuzar", name: "Villa Ortúzar", comuna: 15 },
  VillaPueyrredón: { id: "villa-pueyrredon", name: "Villa Pueyrredón", comuna: 12 },
  VillaReal: { id: "villa-real", name: "Villa Real", comuna: 10 },
  VillaRiachuelo: { id: "villa-riachuelo", name: "Villa Riachuelo", comuna: 8 },
  VillaSantaRita: { id: "villa-santa-rita", name: "Villa Santa Rita", comuna: 11 },
  VillaSoldati: { id: "villa-soldati", name: "Villa Soldati", comuna: 8 },
  VillaUrquiza: { id: "villa-urquiza", name: "Villa Urquiza", comuna: 12 },
  VélezSarsfield: { id: "velez-sarsfield", name: "Vélez Sarsfield", comuna: 10 },
} as const satisfies Record<string, BarrioData>;

export type BarrioName = keyof typeof BARRIOS;
