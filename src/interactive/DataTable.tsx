import React, { useMemo } from "react";
import { JURISDICCIONES, type ProvinceKey } from "../jurisdicciones";
import { keyData, PROVINCE_KEYS } from "../geo/keys";

type Keyed = Partial<Record<ProvinceKey, number | string | null | undefined>>;

/** Hidden on screen, still read by assistive technology. */
export const visuallyHidden: React.CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
};

const defaultFormat = (n: number): string => n.toLocaleString("es-AR");

/**
 * A one-paragraph text summary of a dataset keyed by component name (the
 * output of `keyData`), for `aria-describedby`: coverage, then the highest
 * and lowest values, or the categories and how many jurisdictions each has.
 */
export function describeData(
  keyed: Keyed,
  { format = defaultFormat }: { format?: (n: number) => string } = {},
): string {
  const rows = PROVINCE_KEYS.map((k) => [k, keyed[k]] as const).filter(
    (r): r is readonly [ProvinceKey, number | string] => r[1] != null,
  );
  const total = PROVINCE_KEYS.length;
  if (rows.length === 0) return `Sin datos para las ${total} jurisdicciones.`;
  const coverage =
    rows.length === total
      ? `Datos para las ${total} jurisdicciones.`
      : `Datos para ${rows.length} de ${total} jurisdicciones.`;
  const nums = rows.filter((r): r is readonly [ProvinceKey, number] => typeof r[1] === "number");
  if (nums.length >= rows.length / 2 && nums.length > 0) {
    const sorted = [...nums].sort((a, b) => b[1] - a[1]);
    const [maxK, max] = sorted[0];
    const [minK, min] = sorted[sorted.length - 1];
    return (
      `${coverage} Máximo: ${JURISDICCIONES[maxK].name} (${format(max)}). ` +
      `Mínimo: ${JURISDICCIONES[minK].name} (${format(min)}).`
    );
  }
  const counts = new Map<string, number>();
  for (const [, v] of rows) counts.set(String(v), (counts.get(String(v)) ?? 0) + 1);
  const parts = [...counts].sort((a, b) => b[1] - a[1]).map(([c, n]) => `${c}: ${n}`);
  return `${coverage} ${parts.join("; ")}.`;
}

export interface DataTableProps extends Omit<React.TableHTMLAttributes<HTMLTableElement>, "children"> {
  /** The same `data` the map gets, keyed any way `resolveProvince` understands. */
  data: Readonly<Record<string, number | string | null | undefined>>;
  caption?: React.ReactNode;
  /** Header of the value column. */
  valueLabel?: React.ReactNode;
  /** Number formatter. */
  format?: (n: number) => string;
  /** Shown for jurisdictions without data. */
  noDataLabel?: React.ReactNode;
  /** Row order: by value (highest first; categories alphabetically) or by name. */
  sort?: "value" | "name";
  /** `"hidden"`: read by screen readers only. Default: visible. */
  visibility?: "visible" | "hidden";
}

/**
 * The map's data as an accessible table: the text alternative WCAG asks for
 * when information is conveyed by color. All 24 jurisdictions, with a
 * no-data mark where a value is missing. `<ChoroplethMap table>` renders one
 * from its own `data`.
 */
export function DataTable({
  data,
  caption,
  valueLabel = "Valor",
  format = defaultFormat,
  noDataLabel = "Sin dato",
  sort = "value",
  visibility = "visible",
  style,
  ...rest
}: DataTableProps) {
  const keyed = useMemo(() => keyData(data), [data]);
  const rows = useMemo(() => {
    const byName = [...PROVINCE_KEYS].sort((a, b) =>
      JURISDICCIONES[a].name.localeCompare(JURISDICCIONES[b].name, "es"),
    );
    if (sort === "name") return byName;
    const rank = (v: unknown) => (typeof v === "number" ? 0 : typeof v === "string" ? 1 : 2);
    return byName.sort((a, b) => {
      const va = keyed[a];
      const vb = keyed[b];
      if (rank(va) !== rank(vb)) return rank(va) - rank(vb);
      if (typeof va === "number" && typeof vb === "number") return vb - va;
      if (typeof va === "string" && typeof vb === "string") return va.localeCompare(vb, "es");
      return 0;
    });
  }, [keyed, sort]);
  return (
    <table
      style={visibility === "hidden" ? { ...visuallyHidden, ...style } : style}
      {...rest}
    >
      {caption != null && <caption>{caption}</caption>}
      <thead>
        <tr>
          <th scope="col">Jurisdicción</th>
          <th scope="col">{valueLabel}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((k) => {
          const v = keyed[k];
          return (
            <tr key={k} data-id={k}>
              <th scope="row">{JURISDICCIONES[k].name}</th>
              <td>{v == null ? noDataLabel : typeof v === "number" ? format(v) : v}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
