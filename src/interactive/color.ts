/**
 * Tiny color helpers for choropleth scales — no dependencies.
 * Operate on hex strings (`#rgb` / `#rrggbb`) and interpolate linearly in sRGB.
 */
export type RGB = [number, number, number];

const clamp01 = (t: number): number => (t < 0 ? 0 : t > 1 ? 1 : t);

/** Parse `#rgb` or `#rrggbb` into an `[r, g, b]` triplet (0–255). */
export function parseHex(hex: string): RGB {
  let h = hex.trim().replace(/^#/, "");
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const n = Number.parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Format an `[r, g, b]` triplet back into `#rrggbb`. */
export function toHex([r, g, b]: RGB): string {
  const c = (v: number) =>
    Math.round(clamp01(v / 255) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** Linear blend between two hex colors. `t` is clamped to `[0, 1]`. */
export function mix(a: string, b: string, t: number): string {
  const u = clamp01(t);
  const [ar, ag, ab] = parseHex(a);
  const [br, bg, bb] = parseHex(b);
  return toHex([ar + (br - ar) * u, ag + (bg - ag) * u, ab + (bb - ab) * u]);
}

/**
 * Sample a multi-stop palette (low → high) at position `t` ∈ `[0, 1]`.
 * Stops are spaced evenly; `t` is clamped.
 */
export function samplePalette(stops: readonly string[], t: number): string {
  if (stops.length === 0) return "#000000";
  if (stops.length === 1) return stops[0];
  const u = clamp01(t) * (stops.length - 1);
  const i = Math.min(Math.floor(u), stops.length - 2);
  return mix(stops[i], stops[i + 1], u - i);
}
