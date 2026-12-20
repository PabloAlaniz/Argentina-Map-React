import { createContext, useContext } from "react";
import { PROVINCE_COMPONENTS } from "../provincias/registry";
import { LABEL_SIZE, PROVINCE_CALLOUTS, PROVINCE_LABEL_POINTS, VIEW_BOX } from "../geo/data";
import { project } from "../geo/projection";
import type { RegionLayout, RegionSet } from "../region-set";

/**
 * Where things go on the Mercator map, without the components: the default
 * of `<Labels>`, `<Bubbles>` and `<Marker>`, so using them alone doesn't pull
 * the 24 province paths into a bundle.
 */
export const MERCATOR_LAYOUT: RegionLayout = {
  id: "mercator",
  // Literals and plain references only: anything a bundler can't prove pure
  // (a template string, arithmetic on an import) would keep this object — and
  // everything it references — in bundles that never use it.
  viewBox: VIEW_BOX,
  labelPoints: PROVINCE_LABEL_POINTS,
  callouts: PROVINCE_CALLOUTS,
  labelSize: LABEL_SIZE,
  project,
};

/**
 * The default set: the Mercator components the base package exports, the
 * same projection as `project()`. `EQUIAREA_SET` (`argentina-map-react/equiarea`)
 * and `GRILLA_SET` (`argentina-map-react/grilla`) are drop-in alternatives.
 */
export const MERCATOR_SET: RegionSet = {
  id: "mercator",
  viewBox: VIEW_BOX,
  label: "Mapa de Argentina",
  components: PROVINCE_COMPONENTS,
  labelPoints: PROVINCE_LABEL_POINTS,
  callouts: PROVINCE_CALLOUTS,
  labelSize: LABEL_SIZE,
  project,
};

/**
 * The set of the map being drawn. `<ChoroplethMap>` provides it, so
 * `<Labels>`, `<Bubbles>` and `<Marker>` placed inside it follow its
 * projection without repeating the `set` prop.
 */
export const RegionSetContext = /*#__PURE__*/ createContext<RegionSet | null>(null);

/** The explicit set, else the enclosing map's, else Mercator. */
export function useRegionSet(set?: RegionSet): RegionSet {
  const fromContext = useContext(RegionSetContext);
  return set ?? fromContext ?? MERCATOR_SET;
}

/** Same, for helpers that only place things: the Mercator default carries no components. */
export function useRegionLayout(layout?: RegionLayout): RegionLayout {
  const fromContext = useContext(RegionSetContext);
  return layout ?? fromContext ?? MERCATOR_LAYOUT;
}
