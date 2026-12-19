/**
 * Cartographic identifiers as branded value objects.
 *
 * The point: the two flavours of INDEC code — a 2-digit province ("06") and a
 * full department ("06035") — are both `string`, so today nothing stops you
 * from passing one where the other is expected. That is exactly the bug
 * `code.slice(0, 2)` invites. Branding makes the compiler reject the mix and
 * funnels the slice through a single, named operation (`provinceOf`).
 */
export type ProvinceCode = string & { readonly __brand: "ProvinceCode" };
export type DepartmentCode = string & { readonly __brand: "DepartmentCode" };
export type Slug = string & { readonly __brand: "Slug" };

/** Validate & brand a 2-digit province code (INDEC `in1` at the province level). */
export function provinceCode(raw: string): ProvinceCode {
  if (!/^\d{2}$/.test(raw)) {
    throw new Error(`ProvinceCode inválido: ${JSON.stringify(raw)} (esperado 2 dígitos)`);
  }
  return raw as ProvinceCode;
}

/** Validate & brand a full department code (INDEC `in1` at the department level). */
export function departmentCode(raw: string): DepartmentCode {
  if (!/^\d{4,}$/.test(raw)) {
    throw new Error(`DepartmentCode inválido: ${JSON.stringify(raw)} (esperado ≥4 dígitos)`);
  }
  return raw as DepartmentCode;
}

/** The province a department belongs to — the first two digits of its code. */
export function provinceOf(code: DepartmentCode): ProvinceCode {
  return provinceCode(code.slice(0, 2));
}

/** Validate & brand a URL/folder slug (lowercase, digits, hyphens). */
export function slug(raw: string): Slug {
  if (!/^[a-z0-9-]+$/.test(raw)) {
    throw new Error(`Slug inválido: ${JSON.stringify(raw)}`);
  }
  return raw as Slug;
}

/**
 * PascalCase React identifier from an arbitrary Spanish name (accents kept).
 * Prefixes a leading digit with `_` so the result is a valid JS identifier.
 */
export function componentName(name: string): string {
  const id = name
    .normalize("NFC")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map((t) => t.charAt(0).toUpperCase() + t.slice(1))
    .join("");
  return /^\d/.test(id) ? `_${id}` : id;
}
