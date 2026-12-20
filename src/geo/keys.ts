import { JURISDICCIONES, type JurisdictionInfo, type ProvinceKey } from "../jurisdicciones";

/** Case-, accent-, space- and punctuation-insensitive form of a name. */
export function foldKey(s: string): string {
  return s
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

const ISO = /^AR-([A-Z])$/i;

// Every spelling a province answers to, folded: component name, display name,
// slug, aliases. Built once; 24 entries × a handful of spellings.
const BY_NAME = new Map<string, ProvinceKey>();
const BY_ISO = new Map<string, ProvinceKey>();
const BY_INDEC = new Map<string, ProvinceKey>();
for (const [key, j] of Object.entries(JURISDICCIONES) as [ProvinceKey, JurisdictionInfo][]) {
  for (const s of [key, j.name, j.slug, ...j.aliases]) BY_NAME.set(foldKey(s), key);
  BY_ISO.set(j.iso.toUpperCase(), key);
  BY_INDEC.set(j.indec, key);
}

/** Every first-level component name, sorted. */
export const PROVINCE_KEYS = Object.keys(JURISDICCIONES).sort() as ProvinceKey[];

/**
 * Resolve any common way of naming a jurisdiction to the component name the
 * package uses:
 *
 * - component name: `"Córdoba"`, or without accents: `"Cordoba"`
 * - display name, any case/accents/spacing: `"ENTRE RIOS"`, `"Santiago del Estero"`
 * - slug: `"tierra-del-fuego"`
 * - ISO 3166-2: `"AR-X"`
 * - INDEC code: `"14"`, `14`, `"6"` / `"06"`
 * - known aliases: `"CABA"`, `"Capital Federal"`, `"Ciudad Autónoma de Buenos Aires"`
 *
 * Returns `undefined` when nothing matches.
 */
export function resolveProvince(key: string | number): ProvinceKey | undefined {
  if (typeof key === "number") {
    return Number.isInteger(key) ? BY_INDEC.get(String(key).padStart(2, "0")) : undefined;
  }
  const s = key.trim();
  const iso = ISO.exec(s);
  if (iso) return BY_ISO.get(`AR-${iso[1].toUpperCase()}`);
  if (/^\d{1,2}$/.test(s)) return BY_INDEC.get(s.padStart(2, "0"));
  return BY_NAME.get(foldKey(s));
}

/** Identifiers of a jurisdiction, from any key {@link resolveProvince} accepts. */
export function getJurisdiction(
  key: string | number,
): (JurisdictionInfo & { key: ProvinceKey }) | undefined {
  const k = resolveProvince(key);
  return k && { key: k, ...JURISDICCIONES[k] };
}

/** Options for {@link keyData} / {@link keyRows}. */
export interface KeyDataOptions {
  /** Called once per key that matches no jurisdiction (default: ignored). */
  onUnknown?: (key: string | number) => void;
}

/**
 * Re-key a dataset by component name, whatever its keys were: ISO codes,
 * INDEC codes, names with or without accents… Later entries win when two
 * keys name the same jurisdiction.
 *
 * ```ts
 * keyData({ "AR-X": 3.8, "Entre Rios": 1.4 }) // { Córdoba: 3.8, EntreRíos: 1.4 }
 * ```
 */
export function keyData<V>(
  data: Readonly<Record<string, V>>,
  options: KeyDataOptions = {},
): Partial<Record<ProvinceKey, V>> {
  return keyRows(Object.entries(data), ([k]) => k, ([, v]) => v, options);
}

/**
 * Same as {@link keyData}, for an array of rows (a parsed CSV, an API
 * response): pick the key and the value of each row.
 *
 * ```ts
 * keyRows(rows, (r) => r.provincia_id, (r) => Number(r.valor))
 * ```
 */
export function keyRows<T, V>(
  rows: Iterable<T>,
  getKey: (row: T) => string | number,
  getValue: (row: T) => V,
  options: KeyDataOptions = {},
): Partial<Record<ProvinceKey, V>> {
  const out: Partial<Record<ProvinceKey, V>> = {};
  for (const row of rows) {
    const raw = getKey(row);
    const key = resolveProvince(raw);
    if (key) out[key] = getValue(row);
    else options.onUnknown?.(raw);
  }
  return out;
}
