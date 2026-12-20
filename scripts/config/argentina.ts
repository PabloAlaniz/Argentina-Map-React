/**
 * Argentina: 24 jurisdictions (23 provinces + CABA), keyed by INDEC province
 * code (the first two digits of the `in1` field in the IGN dataset).
 *
 * This is the only place Argentina-specific knowledge lives. A new country is a
 * sibling file exporting another `CountryConfig` — the generator never changes.
 */
import type { CountryConfig } from "../domain/model";

export const ARGENTINA: CountryConfig = {
  code: "AR",
  nationalMapName: "MapaArgentina",
  viewSize: 1000,
  dirs: { firstLevel: "provincias", secondLevel: "departamentos" },
  labels: {
    nationalMap: "Mapa de Argentina",
    secondLevelMap: (name) => `Mapa de ${name}`,
  },
  // National frame [minLon, minLat, maxLon, maxLat]: the American continental
  // sector and the Islas Malvinas (enforced by tests/malvinas.test.ts). Georgias
  // del Sur, Sandwich del Sur and Antártida Argentina are left to the
  // bicontinental map so the projection isn't zoomed out.
  bbox: [-74, -56, -53, -21],
  // Dense areas that are unreadable at national scale. `placement` parks each
  // inset over the Atlantic, east of the Buenos Aires coast.
  insets: {
    amba: {
      label: "Área Metropolitana de Buenos Aires",
      // Keep in sync with AMBA_BBOX in scripts/fetch-data.mjs.
      bbox: [-59.1, -35.1, -57.95, -34.25],
      placement: [690, 330, 290],
    },
    caba: {
      label: "Ciudad de Buenos Aires",
      bbox: [-58.545, -34.715, -58.325, -34.52],
      placement: [690, 330, 290],
    },
  },
  bicontinental: {
    mapName: "MapaArgentinaBicontinental",
    dir: "bicontinental",
    label: "Mapa bicontinental de la República Argentina",
    viewWidth: 1000,
    centralMeridian: -60,
    // Tierra del Fuego's two far-flung departments, split out so they can be
    // styled apart from the island itself.
    extra: {
      "94021": { comp: "IslasDelAtlánticoSur", name: "Islas del Atlántico Sur" },
      "94028": { comp: "AntártidaArgentina", name: "Antártida Argentina" },
    },
  },
  neighborhoods: {
    dir: "barrios",
    jurisdiction: "02",
    label: "Mapa de los barrios de la Ciudad de Buenos Aires",
    // The GCBA dataset ships names without accents and with abbreviations.
    names: {
      Agronomia: "Agronomía",
      Constitucion: "Constitución",
      Nuñez: "Núñez",
      "San Cristobal": "San Cristóbal",
      "San Nicolas": "San Nicolás",
      "Velez Sarsfield": "Vélez Sarsfield",
      "Villa Del Parque": "Villa del Parque",
      "Villa Gral. Mitre": "Villa General Mitre",
      "Villa Ortuzar": "Villa Ortúzar",
      "Villa Pueyrredon": "Villa Pueyrredón",
    },
  },
  jurisdictions: {
    "02": { comp: "CiudadDeBuenosAires", name: "Ciudad de Buenos Aires", slug: "ciudad-de-buenos-aires", iso: "AR-C", aliases: ["Ciudad Autónoma de Buenos Aires", "CABA", "Capital Federal"] },
    "06": { comp: "BuenosAires", name: "Buenos Aires", slug: "buenos-aires", iso: "AR-B" },
    "10": { comp: "Catamarca", name: "Catamarca", slug: "catamarca", iso: "AR-K" },
    "14": { comp: "Córdoba", name: "Córdoba", slug: "cordoba", iso: "AR-X" },
    "18": { comp: "Corrientes", name: "Corrientes", slug: "corrientes", iso: "AR-W" },
    "22": { comp: "Chaco", name: "Chaco", slug: "chaco", iso: "AR-H" },
    "26": { comp: "Chubut", name: "Chubut", slug: "chubut", iso: "AR-U" },
    "30": { comp: "EntreRíos", name: "Entre Ríos", slug: "entre-rios", iso: "AR-E" },
    "34": { comp: "Formosa", name: "Formosa", slug: "formosa", iso: "AR-P" },
    "38": { comp: "Jujuy", name: "Jujuy", slug: "jujuy", iso: "AR-Y" },
    "42": { comp: "LaPampa", name: "La Pampa", slug: "la-pampa", iso: "AR-L" },
    "46": { comp: "LaRioja", name: "La Rioja", slug: "la-rioja", iso: "AR-F" },
    "50": { comp: "Mendoza", name: "Mendoza", slug: "mendoza", iso: "AR-M" },
    "54": { comp: "Misiones", name: "Misiones", slug: "misiones", iso: "AR-N" },
    "58": { comp: "Neuquén", name: "Neuquén", slug: "neuquen", iso: "AR-Q" },
    "62": { comp: "RíoNegro", name: "Río Negro", slug: "rio-negro", iso: "AR-R" },
    "66": { comp: "Salta", name: "Salta", slug: "salta", iso: "AR-A" },
    "70": { comp: "SanJuan", name: "San Juan", slug: "san-juan", iso: "AR-J" },
    "74": { comp: "SanLuis", name: "San Luis", slug: "san-luis", iso: "AR-D" },
    "78": { comp: "SantaCruz", name: "Santa Cruz", slug: "santa-cruz", iso: "AR-Z" },
    "82": { comp: "SantaFe", name: "Santa Fe", slug: "santa-fe", iso: "AR-S" },
    "86": { comp: "SantiagoDelEstero", name: "Santiago del Estero", slug: "santiago-del-estero", iso: "AR-G" },
    "90": { comp: "Tucumán", name: "Tucumán", slug: "tucuman", iso: "AR-T" },
    "94": { comp: "TierraDelFuego", name: "Tierra del Fuego", slug: "tierra-del-fuego", iso: "AR-V", aliases: ["Tierra del Fuego, Antártida e Islas del Atlántico Sur"] },
  },
};
