// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, renderHook, act, cleanup, fireEvent } from "@testing-library/react";
import type React from "react";
import {
  Legend,
  Tooltip,
  MapContainer,
  DrillDownMap,
  useChoropleth,
  useTooltip,
  useZoomPan,
  useDrillDown,
  createChoropleth,
} from "../src/interactive";

afterEach(cleanup);

/** Build a fake MouseEvent carrying only the coords useTooltip reads. */
const mouseAt = (clientX: number, clientY: number) =>
  ({ clientX, clientY }) as unknown as React.MouseEvent;

describe("<Legend>", () => {
  it("renders one swatch per discrete bin, with the title", () => {
    const scale = createChoropleth({ domain: [0, 100], steps: 4 });
    render(<Legend scale={scale} title="Población" />);
    expect(screen.getByText("Población")).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
  });

  it("renders a gradient bar with min/max for continuous scales", () => {
    const scale = createChoropleth({ domain: [0, 10] }); // continuous → gradient
    render(<Legend scale={scale} />);
    expect(screen.getByText("0")).toBeTruthy();
    expect(screen.getByText("10")).toBeTruthy();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });
});

describe("<Tooltip>", () => {
  it("renders nothing when state is null", () => {
    const { container } = render(<Tooltip state={null}>hidden</Tooltip>);
    expect(container.firstChild).toBeNull();
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
  });

  it("renders content via a portal when state is set", () => {
    render(<Tooltip state={{ content: "Buenos Aires", x: 10, y: 20 }} />);
    const tip = document.querySelector('[role="tooltip"]');
    expect(tip?.textContent).toContain("Buenos Aires");
  });

  it("supports a render-function child receiving the hovered value", () => {
    render(
      <Tooltip state={{ content: { name: "Córdoba" }, x: 0, y: 0 }}>
        {(c) => <span>{c.name}</span>}
      </Tooltip>,
    );
    expect(document.querySelector('[role="tooltip"]')?.textContent).toBe("Córdoba");
  });
});

describe("useChoropleth", () => {
  it("maps domain endpoints to palette endpoints", () => {
    const { result } = renderHook(() =>
      useChoropleth({ domain: [0, 100], colors: ["#000000", "#ffffff"] }),
    );
    expect(result.current(0)).toBe("#000000");
    expect(result.current(100)).toBe("#ffffff");
  });

  it("returns a stable reference across re-renders with the same options", () => {
    const options = { domain: [0, 1] as [number, number] };
    const { result, rerender } = renderHook(() => useChoropleth(options));
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });
});

describe("<MapContainer>", () => {
  it("wraps children in a <g transform> inside an svg with the given viewBox", () => {
    const { container } = render(
      <MapContainer viewBox="0 0 1000 1000">
        <path d="M0 0L10 10Z" data-testid="shape" />
      </MapContainer>,
    );
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("viewBox")).toBe("0 0 1000 1000");
    const g = svg?.querySelector("g");
    expect(g?.getAttribute("transform")).toBe("translate(0 0) scale(1)");
    expect(g?.querySelector('[data-testid="shape"]')).toBeTruthy();
  });
});

describe("useZoomPan", () => {
  it("zooms in/out and resets the transform", () => {
    const { result } = renderHook(() => useZoomPan({ minScale: 1, maxScale: 8 }));
    expect(result.current.transform).toEqual({ x: 0, y: 0, k: 1 });

    act(() => result.current.zoomIn());
    expect(result.current.transform.k).toBeGreaterThan(1);

    act(() => result.current.reset());
    expect(result.current.transform).toEqual({ x: 0, y: 0, k: 1 });

    act(() => result.current.zoomOut());
    expect(result.current.transform.k).toBe(1); // clamped at minScale
  });
});

describe("useDrillDown", () => {
  it("drills into a target and returns to the overview", () => {
    const { result } = renderHook(() => useDrillDown<string>());
    expect(result.current.isDrilled).toBe(false);

    act(() => result.current.drill("buenos-aires"));
    expect(result.current.current).toBe("buenos-aires");
    expect(result.current.isDrilled).toBe(true);

    act(() => result.current.back());
    expect(result.current.isDrilled).toBe(false);
    expect(result.current.current).toBeNull();
  });
});

describe("<DrillDownMap>", () => {
  it("shows the overview, lazy-loads detail on drill, then goes back", async () => {
    const loaders = {
      "buenos-aires": () =>
        Promise.resolve({ default: () => <div data-testid="detail">partidos</div> }),
    };
    render(
      <DrillDownMap loaders={loaders} fallback={<span>cargando…</span>}>
        {(drill) => (
          <button data-testid="prov" onClick={() => drill("buenos-aires")}>
            Buenos Aires
          </button>
        )}
      </DrillDownMap>,
    );

    expect(screen.getByTestId("prov")).toBeTruthy();
    act(() => screen.getByTestId("prov").click());

    // Suspense resolves the lazy detail component.
    expect(await screen.findByTestId("detail")).toBeTruthy();

    act(() => screen.getByText("← Volver").click());
    expect(screen.getByTestId("prov")).toBeTruthy();
  });
});

describe("useTooltip", () => {
  it("shows at the cursor and hides", () => {
    const { result } = renderHook(() => useTooltip<string>());
    expect(result.current.state).toBeNull();

    act(() => result.current.show("X", mouseAt(5, 6)));
    expect(result.current.state).toMatchObject({ content: "X", x: 5, y: 6 });

    act(() => result.current.hide());
    expect(result.current.state).toBeNull();
  });

  it("follows the cursor imperatively, without re-rendering the host", () => {
    let renders = 0;
    function Harness() {
      renders++;
      const tip = useTooltip<string>();
      return (
        <>
          <svg>
            <path data-testid="prov" d="M0 0L10 10Z" {...tip.bind("Buenos Aires")} />
          </svg>
          <Tooltip state={tip.state} offset={10} />
        </>
      );
    }
    render(<Harness />);

    fireEvent.mouseEnter(screen.getByTestId("prov"), { clientX: 5, clientY: 6 });
    const tipEl = document.querySelector('[role="tooltip"]') as HTMLElement;
    expect(tipEl.textContent).toBe("Buenos Aires");
    expect(tipEl.style.left).toBe("15px");
    expect(tipEl.style.top).toBe("16px");

    const rendersAfterShow = renders;
    fireEvent.mouseMove(screen.getByTestId("prov"), { clientX: 50, clientY: 60 });
    fireEvent.mouseMove(screen.getByTestId("prov"), { clientX: 70, clientY: 80 });
    expect(tipEl.style.left).toBe("80px");
    expect(tipEl.style.top).toBe("90px");
    expect(renders).toBe(rendersAfterShow); // move never re-renders

    fireEvent.mouseLeave(screen.getByTestId("prov"));
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
  });
});
