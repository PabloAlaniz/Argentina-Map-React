import type React from "react";
import type { ProvinceKey } from "./jurisdicciones";

/** A point `[x, y]` in a map's own units. */
export type Point = readonly [number, number];

/** A generated first-level region: a memoized `<path>` with a forwarded ref. */
export type RegionComponent = React.MemoExoticComponent<
  React.ForwardRefExoticComponent<
    React.SVGProps<SVGPathElement> & React.RefAttributes<SVGPathElement>
  >
>;

/**
 * Where things go on one way of drawing the 24 jurisdictions — everything a
 * helper drawing ON TOP of the map needs (`<Labels>`, `<Bubbles>`,
 * `<Marker>`), without the region components themselves.
 */
export interface RegionLayout {
  /** Stable id: `"mercator"`, `"equiarea"`, `"grilla"`. */
  readonly id: string;
  /** viewBox the components are drawn in. */
  readonly viewBox: string;
  /** Where each jurisdiction's label goes (always inside it). */
  readonly labelPoints: { readonly [K in ProvinceKey]: Point };
  /** Jurisdictions too small for an inner label: where their callout label goes. */
  readonly callouts: { readonly [K in ProvinceKey]?: Point };
  /** A label font size that reads well in this viewBox. */
  readonly labelSize: number;
  /** `[lon, lat]` → map units. Absent for layouts that are not projections (the grid). */
  readonly project?: (lonLat: readonly [number, number]) => [number, number];
}

/**
 * One way of drawing the 24 jurisdictions: a {@link RegionLayout} plus the
 * components. The package ships three — `MERCATOR_SET` (`interactive`),
 * `EQUIAREA_SET` (`equiarea`) and `GRILLA_SET` (`grilla`) — and
 * `<ChoroplethMap>`, `<Labels>`, `<Bubbles>` and `<Marker>` take any of them,
 * so switching projection is one prop.
 */
export interface RegionSet extends RegionLayout {
  /** Default `aria-label` for a map drawn with this set. */
  readonly label: string;
  /** Component per jurisdiction. */
  readonly components: { readonly [K in ProvinceKey]: RegionComponent };
}
