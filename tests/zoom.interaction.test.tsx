// @vitest-environment jsdom
/**
 * Pointer / wheel interaction tests for useZoomPan via <MapContainer>.
 *
 * jsdom has no SVG geometry, so the screen CTM is stubbed to identity and
 * DOMPoint to plain affine math — client coords equal user coords, which makes
 * the expected transforms exact.
 */
import { describe, it, expect, afterEach, beforeAll, vi } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { MapContainer } from "../src/interactive";

class FakeDOMPoint {
  constructor(
    public x = 0,
    public y = 0,
  ) {}
  matrixTransform(m: { a: number; b: number; c: number; d: number; e: number; f: number }) {
    return new FakeDOMPoint(m.a * this.x + m.c * this.y + m.e, m.b * this.x + m.d * this.y + m.f);
  }
}

const IDENTITY_CTM = {
  a: 1,
  b: 0,
  c: 0,
  d: 1,
  e: 0,
  f: 0,
  inverse() {
    return this;
  },
};

beforeAll(() => {
  vi.stubGlobal("DOMPoint", FakeDOMPoint);
  // jsdom has no PointerEvent; without it testing-library falls back to a bare
  // Event and clientX / pointerId never reach the handlers.
  class FakePointerEvent extends window.MouseEvent {
    pointerId: number;
    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init);
      this.pointerId = init.pointerId ?? 0;
    }
  }
  vi.stubGlobal("PointerEvent", FakePointerEvent);
});

afterEach(cleanup);

function renderMap(props: React.ComponentProps<typeof MapContainer> = { children: null }) {
  const { container } = render(
    <MapContainer viewBox="0 0 1000 1000" {...props}>
      <path d="M0 0L10 10Z" />
    </MapContainer>,
  );
  const svg = container.querySelector("svg") as SVGSVGElement;
  svg.getScreenCTM = (() => IDENTITY_CTM) as unknown as SVGSVGElement["getScreenCTM"];
  svg.setPointerCapture = vi.fn();
  svg.hasPointerCapture = vi.fn(() => true);
  svg.releasePointerCapture = vi.fn();
  const g = () => svg.querySelector("g")!.getAttribute("transform")!;
  return { svg, g };
}

describe("useZoomPan pointer interaction", () => {
  it("drags to pan by the cursor delta in user space", () => {
    const { svg, g } = renderMap();
    expect(g()).toBe("translate(0 0) scale(1)");

    fireEvent.pointerDown(svg, { pointerId: 1, clientX: 10, clientY: 10 });
    expect(svg.setPointerCapture).toHaveBeenCalledWith(1);
    expect(svg.style.cursor).toBe("grabbing");

    fireEvent.pointerMove(svg, { pointerId: 1, clientX: 30, clientY: 25 });
    expect(g()).toBe("translate(20 15) scale(1)");

    fireEvent.pointerUp(svg, { pointerId: 1 });
    expect(svg.releasePointerCapture).toHaveBeenCalledWith(1);
    expect(svg.style.cursor).toBe("grab");

    // After release, moving no longer pans.
    fireEvent.pointerMove(svg, { pointerId: 1, clientX: 100, clientY: 100 });
    expect(g()).toBe("translate(20 15) scale(1)");
  });

  it("stops panning when the pointer leaves the svg", () => {
    const { svg, g } = renderMap();
    fireEvent.pointerDown(svg, { pointerId: 1, clientX: 0, clientY: 0 });
    fireEvent.pointerLeave(svg);
    fireEvent.pointerMove(svg, { pointerId: 1, clientX: 40, clientY: 40 });
    expect(g()).toBe("translate(0 0) scale(1)");
  });

  it("wheel-zooms toward the cursor and clamps at maxScale", () => {
    const { svg, g } = renderMap({ children: null, maxScale: 4 });

    // deltaY < 0 zooms in; pivot at the user-space origin keeps x/y at 0.
    fireEvent.wheel(svg, { deltaY: -400, clientX: 0, clientY: 0 });
    const k = Number(g().match(/scale\(([\d.]+)\)/)![1]);
    expect(k).toBeGreaterThan(1);

    // A huge zoom-in clamps at maxScale.
    fireEvent.wheel(svg, { deltaY: -100000, clientX: 0, clientY: 0 });
    expect(g()).toContain("scale(4)");

    // Zooming toward a non-origin pivot translates to keep the pivot fixed.
    fireEvent.wheel(svg, { deltaY: 100, clientX: 100, clientY: 100 });
    const [, x] = g().match(/translate\((-?[\d.]+) (-?[\d.]+)\)/)!;
    expect(Number(x)).not.toBe(0);
  });

  it("double-click resets the transform", () => {
    const { svg, g } = renderMap();
    fireEvent.pointerDown(svg, { pointerId: 1, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(svg, { pointerId: 1, clientX: 50, clientY: 50 });
    fireEvent.pointerUp(svg, { pointerId: 1 });
    expect(g()).not.toBe("translate(0 0) scale(1)");

    fireEvent.doubleClick(svg);
    expect(g()).toBe("translate(0 0) scale(1)");
  });

  it("ignores all interaction when disabled", () => {
    const { svg, g } = renderMap({ children: null, disabled: true });
    fireEvent.pointerDown(svg, { pointerId: 1, clientX: 0, clientY: 0 });
    expect(svg.setPointerCapture).not.toHaveBeenCalled();
    fireEvent.pointerMove(svg, { pointerId: 1, clientX: 50, clientY: 50 });
    fireEvent.wheel(svg, { deltaY: -400, clientX: 0, clientY: 0 });
    expect(g()).toBe("translate(0 0) scale(1)");
  });
});
