import { useCallback, useRef, useState } from "react";
import type { ProvinceKey } from "../jurisdicciones";
import type { Point } from "../region-set";

/** `"single"`: at most one region (radio group). `"multiple"`: any number (checkboxes). */
export type SelectionMode = "single" | "multiple";

/** An arrow key's direction on screen. */
export type Direction = "up" | "down" | "left" | "right";

const ARROWS: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

/** The direction of an arrow key, or `undefined` for any other key. */
export function arrowDirection(key: string): Direction | undefined {
  return ARROWS[key];
}

/**
 * The region an arrow key moves to: the nearest label point in that
 * direction, where "in that direction" is a 90° cone and points off the axis
 * count as farther. Returns `undefined` at the edge of the map (nothing in
 * that direction), so focus stays put.
 */
export function neighborInDirection<K extends string>(
  points: { readonly [P in K]: Point },
  from: K,
  dir: Direction,
  candidates: readonly K[] = Object.keys(points) as K[],
): K | undefined {
  const [x0, y0] = points[from];
  let best: K | undefined;
  let bestScore = Infinity;
  for (const k of candidates) {
    if (k === from) continue;
    const [x, y] = points[k];
    const dx = x - x0;
    const dy = y - y0;
    // Distance along the axis of travel, and across it.
    const along = dir === "right" ? dx : dir === "left" ? -dx : dir === "down" ? dy : -dy;
    const across = dir === "left" || dir === "right" ? Math.abs(dy) : Math.abs(dx);
    if (along <= 0 || across > 2 * along) continue;
    const score = along + 2 * across;
    if (score < bestScore) {
      bestScore = score;
      best = k;
    }
  }
  return best;
}

export interface UseRegionSelectionOptions {
  mode: SelectionMode;
  /** Controlled selection. Pass it together with `onChange`. */
  selected?: readonly ProvinceKey[];
  /** Initial selection when uncontrolled. */
  defaultSelected?: readonly ProvinceKey[];
  /** Called with the new selection (component names, in selection order). */
  onChange?: (selected: ProvinceKey[]) => void;
}

export interface RegionSelection {
  readonly selected: readonly ProvinceKey[];
  isSelected(key: ProvinceKey): boolean;
  /** Single: select `key`. Multiple: add or remove it. */
  toggle(key: ProvinceKey): void;
  /** Replace the whole selection. */
  set(keys: readonly ProvinceKey[]): void;
}

/**
 * Selection state for a map: controlled (`selected` + `onChange`) or
 * uncontrolled (`defaultSelected`), single or multiple. `<ChoroplethMap
 * selectionMode>` uses it; reach for it directly when composing the province
 * components by hand.
 */
export function useRegionSelection({
  mode,
  selected: controlled,
  defaultSelected = [],
  onChange,
}: UseRegionSelectionOptions): RegionSelection {
  const [inner, setInner] = useState<readonly ProvinceKey[]>(defaultSelected);
  const selected = controlled ?? inner;
  // Read the latest selection inside callbacks without re-creating them.
  const latest = useRef(selected);
  latest.current = selected;

  const set = useCallback(
    (keys: readonly ProvinceKey[]) => {
      const next = mode === "single" ? keys.slice(-1) : [...keys];
      if (controlled === undefined) setInner(next);
      onChange?.(next);
    },
    [mode, controlled, onChange],
  );
  const toggle = useCallback(
    (key: ProvinceKey) => {
      const cur = latest.current;
      if (mode === "single") {
        // A radio stays checked when clicked again.
        if (!(cur.length === 1 && cur[0] === key)) set([key]);
      } else set(cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]);
    },
    [mode, set],
  );
  return {
    selected,
    isSelected: (key) => selected.includes(key),
    toggle,
    set,
  };
}
