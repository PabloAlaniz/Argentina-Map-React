/**
 * Palettes for choropleths, all distinguishable with the common forms of
 * color-vision deficiency. Sequential palettes go low → high; diverging ones
 * put their neutral color in the middle (pair them with `midpoint`); the
 * qualitative one is for categories.
 */
export const PALETTES = {
  /** Sequential light → dark blue (the default). */
  blues: ["#dbeafe", "#60a5fa", "#1e3a8a"],
  /** Sequential, perceptually uniform, readable in grayscale. */
  viridis: [
    "#440154", "#482878", "#3e4989", "#31688e", "#26828e",
    "#1f9e89", "#35b779", "#6ece58", "#b5de2b", "#fde725",
  ],
  /** Diverging orange ↔ purple, neutral gray-white in the middle. */
  purpleOrange: ["#b35806", "#f1a340", "#fee0b6", "#f7f7f7", "#d8daeb", "#998ec3", "#542788"],
  /** Diverging red ↔ blue, neutral gray-white in the middle. */
  redBlue: ["#b2182b", "#ef8a62", "#fddbc7", "#f7f7f7", "#d1e5f0", "#67a9cf", "#2166ac"],
  /** Qualitative, 8 colors designed for color-vision deficiency (Okabe–Ito). */
  okabeIto: [
    "#e69f00", "#56b4e9", "#009e73", "#f0e442", "#0072b2", "#d55e00", "#cc79a7", "#000000",
  ],
} as const satisfies Record<string, readonly string[]>;

export type PaletteName = keyof typeof PALETTES;
