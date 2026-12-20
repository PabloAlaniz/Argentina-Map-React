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
  // CABA is a few units wide at national scale: its label sits over the
  // Atlantic, south of the Río de la Plata, with a leader line.
  callouts: {
    "02": [-55.9, -35.7],
  },
  // Conic equal-area for choropleths: Mercator inflates Patagonia. Standard
  // parallels at 1/6 and 5/6 of the national frame's latitude span.
  equalArea: {
    mapName: "MapaArgentinaEquiarea",
    dir: "equiarea",
    label: "Mapa de Argentina (proyección equivalente)",
    parallels: [-27.5, -49.5],
    centralMeridian: -64,
  },
  // One equal cell per jurisdiction, roughly where it is: [column, row].
  tileGrid: {
    mapName: "MapaArgentinaGrilla",
    dir: "grilla",
    label: "Mapa de Argentina en grilla",
    cell: 100,
    gap: 6,
    tiles: {
      "38": [1, 0], "66": [2, 0], "34": [3, 0],
      "10": [0, 1], "90": [1, 1], "86": [2, 1], "22": [3, 1], "54": [4, 1],
      "70": [0, 2], "46": [1, 2], "14": [2, 2], "82": [3, 2], "18": [4, 2],
      "50": [0, 3], "74": [1, 3], "42": [2, 3], "06": [3, 3], "30": [4, 3],
      "58": [0, 4], "62": [1, 4], "02": [4, 4],
      "26": [1, 5],
      "78": [1, 6],
      "94": [2, 7],
    },
  },
  jurisdictions: {
    "02": { comp: "CiudadDeBuenosAires", name: "Ciudad de Buenos Aires", slug: "ciudad-de-buenos-aires", abbr: "CABA", iso: "AR-C", aliases: ["Ciudad Autónoma de Buenos Aires", "CABA", "Capital Federal"] },
    "06": { comp: "BuenosAires", name: "Buenos Aires", slug: "buenos-aires", abbr: "BA", iso: "AR-B" },
    "10": { comp: "Catamarca", name: "Catamarca", slug: "catamarca", abbr: "CAT", iso: "AR-K" },
    "14": { comp: "Córdoba", name: "Córdoba", slug: "cordoba", abbr: "CBA", iso: "AR-X" },
    "18": { comp: "Corrientes", name: "Corrientes", slug: "corrientes", abbr: "CTES", iso: "AR-W" },
    "22": { comp: "Chaco", name: "Chaco", slug: "chaco", abbr: "CHA", iso: "AR-H" },
    "26": { comp: "Chubut", name: "Chubut", slug: "chubut", abbr: "CHU", iso: "AR-U" },
    "30": { comp: "EntreRíos", name: "Entre Ríos", slug: "entre-rios", abbr: "ER", iso: "AR-E" },
    "34": { comp: "Formosa", name: "Formosa", slug: "formosa", abbr: "FSA", iso: "AR-P" },
    "38": { comp: "Jujuy", name: "Jujuy", slug: "jujuy", abbr: "JUJ", iso: "AR-Y" },
    "42": { comp: "LaPampa", name: "La Pampa", slug: "la-pampa", abbr: "LP", iso: "AR-L" },
    "46": { comp: "LaRioja", name: "La Rioja", slug: "la-rioja", abbr: "LR", iso: "AR-F" },
    "50": { comp: "Mendoza", name: "Mendoza", slug: "mendoza", abbr: "MZA", iso: "AR-M" },
    "54": { comp: "Misiones", name: "Misiones", slug: "misiones", abbr: "MIS", iso: "AR-N" },
    "58": { comp: "Neuquén", name: "Neuquén", slug: "neuquen", abbr: "NQN", iso: "AR-Q" },
    "62": { comp: "RíoNegro", name: "Río Negro", slug: "rio-negro", abbr: "RN", iso: "AR-R" },
    "66": { comp: "Salta", name: "Salta", slug: "salta", abbr: "SAL", iso: "AR-A" },
    "70": { comp: "SanJuan", name: "San Juan", slug: "san-juan", abbr: "SJ", iso: "AR-J" },
    "74": { comp: "SanLuis", name: "San Luis", slug: "san-luis", abbr: "SL", iso: "AR-D" },
    "78": { comp: "SantaCruz", name: "Santa Cruz", slug: "santa-cruz", abbr: "SC", iso: "AR-Z" },
    "82": { comp: "SantaFe", name: "Santa Fe", slug: "santa-fe", abbr: "SF", iso: "AR-S" },
    "86": { comp: "SantiagoDelEstero", name: "Santiago del Estero", slug: "santiago-del-estero", abbr: "SDE", iso: "AR-G" },
    "90": { comp: "Tucumán", name: "Tucumán", slug: "tucuman", abbr: "TUC", iso: "AR-T" },
    "94": { comp: "TierraDelFuego", name: "Tierra del Fuego", slug: "tierra-del-fuego", abbr: "TDF", iso: "AR-V", aliases: ["Tierra del Fuego, Antártida e Islas del Atlántico Sur"] },
  },
};
