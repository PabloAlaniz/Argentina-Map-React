// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { axe } from "vitest-axe";
import { BuenosAires, CiudadDeBuenosAires } from "../src";
import * as Barrios from "../src/barrios/ciudad-de-buenos-aires";
import * as Bicontinental from "../src/bicontinental";
import { MapaCiudadDeBuenosAires } from "../src/departamentos/ciudad-de-buenos-aires";
import { Recuadro, RECUADROS, MAP_SIZE } from "../src/interactive";

afterEach(cleanup);

describe("barrios de la Ciudad de Buenos Aires", () => {
  const { MapaCiudadDeBuenosAiresBarrios, BARRIOS, Palermo } = Barrios;

  it("renders the 48 barrios as an accessible image", async () => {
    const { container, getByRole } = render(<MapaCiudadDeBuenosAiresBarrios />);
    expect(getByRole("img").getAttribute("aria-label")).toBe(
      "Mapa de los barrios de la Ciudad de Buenos Aires",
    );
    expect(container.querySelectorAll("path")).toHaveLength(48);
    expect((await axe(container)).violations).toEqual([]);
  });

  it("draws borders thin enough for a map that is ~5 units wide", () => {
    const { container } = render(<MapaCiudadDeBuenosAiresBarrios />);
    const width = Number(container.querySelector("svg")!.getAttribute("viewBox")!.split(" ")[2]);
    for (const path of container.querySelectorAll("path")) {
      // Under 1% of the map's width (the 0.5-unit default would be ~10%).
      expect(Number(path.getAttribute("stroke-width")) / width).toBeLessThan(0.01);
    }
  });

  it("gives the comunas map the same proportionate borders", () => {
    const { container } = render(<MapaCiudadDeBuenosAires />);
    expect(container.querySelectorAll("path")).toHaveLength(15);
    expect(Number(container.querySelector("path")!.getAttribute("stroke-width"))).toBeLessThan(0.05);
  });

  it("exposes each barrio as a styleable, clickable component with a stable id", () => {
    let clicked = 0;
    const { container } = render(
      <svg>
        <Palermo fill="#ff0000" onClick={() => clicked++} />
      </svg>,
    );
    const path = container.querySelector("path")!;
    expect(path.getAttribute("data-id")).toBe("palermo");
    expect(path.getAttribute("data-name")).toBe("Palermo");
    expect(path.getAttribute("fill")).toBe("#ff0000");
    fireEvent.keyDown(path, { key: "Enter" });
    expect(clicked).toBe(1);
  });

  it("ships metadata keyed by component name, one entry per component", () => {
    const { MapaCiudadDeBuenosAiresBarrios: _map, BARRIOS: _data, ...components } = Barrios;
    expect(Object.keys(components).sort()).toEqual(Object.keys(BARRIOS).sort());
    expect(BARRIOS.Núñez).toEqual({ id: "nunez", name: "Núñez", comuna: 13 });
    // Every comuna 1..15 owns at least one barrio.
    expect(new Set(Object.values(BARRIOS).map((b) => b.comuna)).size).toBe(15);
  });
});

describe("mapa bicontinental", () => {
  const { MapaArgentinaBicontinental, BICONTINENTAL_VIEWBOX, AntártidaArgentina } = Bicontinental;

  it("renders 26 regions in a tall viewBox, as an accessible image", async () => {
    const { container, getByRole } = render(<MapaArgentinaBicontinental />);
    const svg = getByRole("img");
    expect(svg.getAttribute("aria-label")).toBe("Mapa bicontinental de la República Argentina");
    expect(svg.getAttribute("viewBox")).toBe(BICONTINENTAL_VIEWBOX);
    expect(container.querySelectorAll("path")).toHaveLength(26);
    expect(container.querySelector('[data-id="IslasDelAtlánticoSur"]')).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });

  it("lets Antártida be styled apart from Tierra del Fuego", () => {
    const { container } = render(
      <svg viewBox={BICONTINENTAL_VIEWBOX}>
        <AntártidaArgentina fill="#e2e8f0" />
        <Bicontinental.TierraDelFuego fill="#2563eb" />
      </svg>,
    );
    expect(container.querySelector('[data-id="AntártidaArgentina"]')!.getAttribute("fill")).toBe(
      "#e2e8f0",
    );
    expect(container.querySelector('[data-id="TierraDelFuego"]')!.getAttribute("fill")).toBe(
      "#2563eb",
    );
  });

  it("uses its own projection: paths differ from the continental components", () => {
    const d = (el: React.ReactElement) =>
      render(<svg>{el}</svg>).container.querySelector("path")!.getAttribute("d");
    expect(d(<Bicontinental.Mendoza />)).not.toBe(d(<BuenosAires />));
    expect(d(<Bicontinental.BuenosAires />)).not.toBe(d(<BuenosAires />));
  });
});

describe("<Recuadro>", () => {
  const frame = (container: HTMLElement) => container.querySelector("svg svg")!;

  it("magnifies a built-in window at its default spot, keeping the aspect ratio", () => {
    const { container, getByText } = render(
      <svg viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`}>
        <Recuadro region="amba">
          <CiudadDeBuenosAires />
        </Recuadro>
      </svg>,
    );
    const inner = frame(container);
    const [vx, vy, vw, vh] = RECUADROS.amba.viewBox;
    const [x, y, w] = RECUADROS.amba.placement;
    expect(inner.getAttribute("viewBox")).toBe(`${vx} ${vy} ${vw} ${vh}`);
    expect(Number(inner.getAttribute("x"))).toBe(x);
    expect(Number(inner.getAttribute("y"))).toBe(y);
    expect(Number(inner.getAttribute("width"))).toBe(w);
    expect(Number(inner.getAttribute("height"))).toBeCloseTo((w * vh) / vw, 6);
    expect(inner.querySelector('path[data-id="CiudadDeBuenosAires"]')).toBeTruthy();
    expect(getByText("Área Metropolitana de Buenos Aires")).toBeTruthy();
    expect(container.querySelector('[data-id="recuadro-amba"]')).toBeTruthy();
  });

  it("keeps borders hairline inside the inset instead of magnifying them", () => {
    const { container } = render(
      <svg>
        <Recuadro region="caba" />
      </svg>,
    );
    expect(frame(container).querySelector("style")!.textContent).toContain("non-scaling-stroke");
  });

  it("outlines the source window and links it to the inset", () => {
    const { container } = render(
      <svg>
        <Recuadro region="caba" x={700} y={400} width={200} />
      </svg>,
    );
    const [vx, vy, vw, vh] = RECUADROS.caba.viewBox;
    const source = container.querySelector("rect")!;
    expect(["x", "y", "width", "height"].map((a) => Number(source.getAttribute(a)))).toEqual([
      vx,
      vy,
      vw,
      vh,
    ]);
    const line = container.querySelector("line")!;
    // Starts on the source window's right edge, ends on the inset's left edge.
    expect(Number(line.getAttribute("x1"))).toBeCloseTo(vx + vw, 6);
    expect(Number(line.getAttribute("x2"))).toBe(700);
  });

  it("accepts a custom window, a custom caption, and can drop the extras", () => {
    const { container, queryByText, rerender } = render(
      <svg>
        <Recuadro region={[100, 200, 50, 25]} x={10} y={20} width={300} label="Zoom" />
      </svg>,
    );
    const inner = frame(container);
    expect(inner.getAttribute("viewBox")).toBe("100 200 50 25");
    expect(Number(inner.getAttribute("height"))).toBe(150);
    expect(queryByText("Zoom")).toBeTruthy();
    expect(container.querySelector('[data-id="recuadro-custom"]')).toBeTruthy();

    rerender(
      <svg>
        <Recuadro region="amba" label={false} connector={false} />
      </svg>,
    );
    expect(container.querySelector("text")).toBeNull();
    expect(container.querySelector("line")).toBeNull();
  });

  it("keeps regions interactive inside the inset", () => {
    let clicked = 0;
    const { container } = render(
      <svg role="group" aria-label="Mapa">
        <Recuadro region="caba">
          <CiudadDeBuenosAires onClick={() => clicked++} />
        </Recuadro>
      </svg>,
    );
    fireEvent.click(frame(container).querySelector("path")!);
    expect(clicked).toBe(1);
  });
});
