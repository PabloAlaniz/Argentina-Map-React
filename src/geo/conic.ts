/**
 * Conic equal-area (Albers) projection, dependency-free: the runtime twin of
 * the d3-geo projection the generator fits for the `equiarea` maps. The
 * generator emits the fitted constants; these functions only do the math.
 */

/** Constants of a fitted conic equal-area projection (emitted by the generator). */
export interface ConicParams {
  /** Standard parallels, degrees. */
  readonly parallels: readonly [number, number];
  /** Degrees added to the longitude (minus the central meridian). */
  readonly rotate: number;
  /** `k`: map units per raw unit. */
  readonly scale: number;
  /** `x = dx + k·rawX`. */
  readonly dx: number;
  /** `y = dy − k·rawY`. */
  readonly dy: number;
}

const RAD = Math.PI / 180;

function constants({ parallels: [p0, p1] }: ConicParams) {
  const sy0 = Math.sin(p0 * RAD);
  const n = (sy0 + Math.sin(p1 * RAD)) / 2;
  const c = 1 + sy0 * (2 * n - sy0);
  return { n, c, r0: Math.sqrt(c) / n };
}

/** `[lon, lat]` (degrees) → map units. */
export function conicProject(
  params: ConicParams,
  [lon, lat]: readonly [number, number],
): [number, number] {
  const { n, c, r0 } = constants(params);
  const lambda = (lon + params.rotate) * RAD;
  const r = Math.sqrt(c - 2 * n * Math.sin(lat * RAD)) / n;
  const x = lambda * n;
  return [params.dx + params.scale * r * Math.sin(x), params.dy - params.scale * (r0 - r * Math.cos(x))];
}

/** Map units → `[lon, lat]` (degrees). */
export function conicInvert(
  params: ConicParams,
  [px, py]: readonly [number, number],
): [number, number] {
  const { n, c, r0 } = constants(params);
  const x = (px - params.dx) / params.scale;
  const r0y = r0 - (params.dy - py) / params.scale;
  let l = Math.atan2(x, Math.abs(r0y)) * Math.sign(r0y);
  if (r0y * n < 0) l -= Math.PI * Math.sign(x) * Math.sign(r0y);
  const phi = Math.asin((c - (x * x + r0y * r0y) * n * n) / (2 * n));
  return [l / n / RAD - params.rotate, phi / RAD];
}
