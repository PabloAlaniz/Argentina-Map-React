// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, renderHook, act, cleanup } from "@testing-library/react";
import {
  fillTransition,
  FILL_TRANSITION,
  usePrefersReducedMotion,
  DrillDownMap,
} from "../src/interactive";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("fillTransition", () => {
  it("builds a fill transition style with a configurable duration", () => {
    expect(fillTransition()).toEqual({ transition: "fill 200ms ease" });
    expect(fillTransition(500)).toEqual({ transition: "fill 500ms ease" });
    expect(FILL_TRANSITION).toEqual(fillTransition());
  });
});

function stubMatchMedia(matches: boolean) {
  const listeners = new Set<(e: { matches: boolean }) => void>();
  const mq = {
    matches,
    addEventListener: (_: string, fn: (e: { matches: boolean }) => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: (e: { matches: boolean }) => void) =>
      listeners.delete(fn),
  };
  vi.stubGlobal("matchMedia", vi.fn(() => mq));
  return { fire: (m: boolean) => listeners.forEach((fn) => fn({ matches: m })) };
}

describe("usePrefersReducedMotion", () => {
  it("reflects the media query and reacts to changes", () => {
    const { fire } = stubMatchMedia(false);
    const { result } = renderHook(() => usePrefersReducedMotion());
    expect(result.current).toBe(false);

    act(() => fire(true));
    expect(result.current).toBe(true);
  });

  it("is false when matchMedia is unavailable (SSR-ish environments)", () => {
    vi.stubGlobal("matchMedia", undefined);
    const { result } = renderHook(() => usePrefersReducedMotion());
    expect(result.current).toBe(false);
  });
});

describe("<DrillDownMap transitionMs>", () => {
  const loaders = {
    "buenos-aires": () =>
      Promise.resolve({ default: () => <div data-testid="detail">partidos</div> }),
  };

  function renderMap(transitionMs?: number) {
    return render(
      <DrillDownMap loaders={loaders} transitionMs={transitionMs}>
        {(drill) => (
          <button data-testid="prov" onClick={() => drill("buenos-aires")}>
            BA
          </button>
        )}
      </DrillDownMap>,
    );
  }

  it("renders no fade wrapper by default", () => {
    stubMatchMedia(false);
    renderMap();
    expect(screen.getByTestId("prov").parentElement?.getAttribute("style")).toBeNull();
  });

  it("fades each view in when transitionMs is set", async () => {
    stubMatchMedia(false);
    renderMap(250);
    const wrapper = screen.getByTestId("prov").parentElement!;
    // `ease` is the CSS default, so newer jsdom serializes it away.
    expect(wrapper.style.transition).toMatch(/^opacity 250ms( ease)?$/);

    act(() => screen.getByTestId("prov").click());
    expect(await screen.findByTestId("detail")).toBeTruthy();
    expect(screen.getByTestId("detail").closest("div[style]")).toBeTruthy();
  });

  it("disables the fade under prefers-reduced-motion", () => {
    stubMatchMedia(true);
    renderMap(250);
    expect(screen.getByTestId("prov").parentElement?.getAttribute("style")).toBeNull();
  });
});
