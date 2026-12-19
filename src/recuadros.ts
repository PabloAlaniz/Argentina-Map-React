/** Size of the square national viewBox every region is projected into. */
export const MAP_SIZE = 1000;

/** A window of the national map worth magnifying in an inset. */
export interface RecuadroRegion {
  /** Caption / accessible name. */
  readonly label: string;
  /** `[x, y, width, height]` of the window, in national-map units. */
  readonly viewBox: readonly [number, number, number, number];
  /** Default inset placement `[x, y, width]`, over open sea. */
  readonly placement: readonly [number, number, number];
}

/** Built-in inset windows, projected with the shared national projection. */
export const RECUADROS = {
  amba: {
    label: "Área Metropolitana de Buenos Aires",
    viewBox: [602.57, 322.68, 26.19, 23.54],
    placement: [690, 330, 290],
  },
  caba: {
    label: "Ciudad de Buenos Aires",
    viewBox: [615.21, 330.13, 5.01, 5.4],
    placement: [690, 330, 290],
  },
} as const satisfies Record<string, RecuadroRegion>;

export type RecuadroKey = keyof typeof RECUADROS;
