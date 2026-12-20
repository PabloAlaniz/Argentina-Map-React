// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { axe } from "vitest-axe";
import * as matchers from "vitest-axe/matchers";
import type { AxeMatchers } from "vitest-axe/matchers";
import {
  ChoroplethMap,
  Labels,
  Bubbles,
  Marker,
  Legend,
  MapContainer,
  createCategoryScale,
  createChoropleth,
  MERCATOR_SET,
} from "../src/interactive";
import { EQUIAREA_SET, EQUIAREA_BORDERS, MapaArgentinaEquiarea } from "../src/equiarea";
import { GRILLA_SET, MapaArgentinaGrilla } from "../src/grilla";
import { PROVINCE_BORDERS, project } from "../src/geo";

declare module "vitest" {
  /* eslint-disable @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unused-vars */
  interface Matchers<R extends void | Promise<void> = void | Promise<void>, T = unknown>
    extends AxeMatchers {}
  /* eslint-enable @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unused-vars */
}
expect.extend(matchers);
afterEach(cleanup);

const path = (c: HTMLElement, name: string) => c.querySelector(`path[data-name="${name}"]`)!;

describe("<ChoroplethMap set>", () => {
  it.each([
    ["mercator", MERCATOR_SET],
    ["equiarea", EQUIAREA_SET],
    ["grilla", GRILLA_SET],
  ] as const)("draws the 24 regions of the %s set in its viewBox", (_, set) => {
    const { container } = render(<ChoroplethMap set={set} data={{ "AR-M": 1 }} />);
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("viewBox")).toBe(set.viewBox);
    expect(svg.getAttribute("aria-label")).toBe(set.label);
    expect(container.querySelectorAll('g[data-id="features"] path')).toHaveLength(24);
  });

  it("draws a border mesh once instead of stroking every region", () => {
    const { container } = render(<ChoroplethMap data={{}} borders={PROVINCE_BORDERS} borderWidth={1.5} />);
    expect(path(container, "Mendoza").getAttribute("stroke")).toBe("none");
    const mesh = container.querySelector('path[data-id="borders"]')!;
    expect(mesh.getAttribute("d")).toBe(PROVINCE_BORDERS);
    expect(mesh.getAttribute("vector-effect")).toBe("non-scaling-stroke");
    expect(mesh.getAttribute("stroke-width")).toBe("1.5");
  });

  it("hatches regions without data and says so in the legend", () => {
    const { container } = render(
      <ChoroplethMap data={{ Salta: 1, Jujuy: 2 }} noDataPattern legend noDataLabel="s/d" />,
    );
    const pattern = container.querySelector("pattern")!;
    expect(path(container, "Mendoza").getAttribute("fill")).toBe(`url(#${pattern.id})`);
    expect(path(container, "Salta").getAttribute("fill")).not.toMatch(/^url/);
    expect(screen.getByText("s/d")).toBeTruthy();
  });

  it("colors string data by category, with a categorical legend", () => {
    const { container } = render(
      <ChoroplethMap data={{ Mendoza: "Cuyo", SanJuan: "Cuyo", Salta: "NOA" }} legend />,
    );
    const scale = createCategoryScale({ categories: ["Cuyo", "NOA"] });
    expect(path(container, "Mendoza").getAttribute("fill")).toBe(scale("Cuyo"));
    expect(path(container, "Salta").getAttribute("fill")).toBe(scale("NOA"));
    expect(screen.getByText("Cuyo")).toBeTruthy();
    expect(screen.getByText("NOA")).toBeTruthy();
  });

  it("passes classing options through (thresholds, midpoint)", () => {
    const colors = ["#000000", "#ffffff"];
    const { container } = render(
      <ChoroplethMap data={{ Salta: 5, Jujuy: 50 }} thresholds={[10]} colors={colors} />,
    );
    const scale = createChoropleth({ thresholds: [10], colors });
    expect(path(container, "Salta").getAttribute("fill")).toBe(scale(5));
    expect(path(container, "Jujuy").getAttribute("fill")).toBe(scale(50));
  });

  it("server-renders an equal-area map with overlays", () => {
    const html = renderToString(
      <ChoroplethMap set={EQUIAREA_SET} data={{ Salta: 1 }} borders={EQUIAREA_BORDERS} noDataPattern>
        <Labels />
        <Marker at={[-64.18, -31.42]} />
      </ChoroplethMap>,
    );
    expect(html).toContain('viewBox="0 0 1000 1000"');
    expect(html.match(/<text/g)!.length).toBe(24);
  });
});

describe("<Labels>", () => {
  it("labels every region with its abbreviation, CABA through a callout", () => {
    const { container } = render(
      <svg>
        <Labels set={MERCATOR_SET} />
      </svg>,
    );
    expect(container.querySelectorAll("text")).toHaveLength(24);
    expect(container.querySelector('[data-id="Córdoba"]')!.textContent).toBe("CBA");
    const caba = container.querySelector('g[data-id="CiudadDeBuenosAires"]')!;
    expect(caba.querySelector("line")).toBeTruthy();
    const [x, y] = MERCATOR_SET.callouts.CiudadDeBuenosAires!;
    expect(caba.querySelector("text")!.getAttribute("x")).toBe(String(x));
    expect(caba.querySelector("text")!.getAttribute("y")).toBe(String(y));
  });

  it("follows the enclosing map's set", () => {
    const { container } = render(
      <ChoroplethMap set={GRILLA_SET} data={{}}>
        <Labels text="name" />
      </ChoroplethMap>,
    );
    const salta = container.querySelector('text[data-id="Salta"]')!;
    expect(salta.textContent).toBe("Salta");
    expect([Number(salta.getAttribute("x")), Number(salta.getAttribute("y"))]).toEqual(
      GRILLA_SET.labelPoints.Salta,
    );
    expect(container.querySelectorAll("line")).toHaveLength(0); // the grid needs no callouts
  });

  it("supports exclusions, custom text and no halo", () => {
    const { container } = render(
      <svg>
        <Labels exclude={["Salta"]} text={(k) => k.toUpperCase()} halo={false} callouts={false} />
      </svg>,
    );
    expect(container.querySelectorAll("text")).toHaveLength(23);
    expect(container.querySelector('[data-id="Jujuy"]')!.textContent).toBe("JUJUY");
    expect(container.querySelector("text")!.getAttribute("stroke")).toBeNull();
  });
});

describe("<Bubbles>", () => {
  it("scales bubble AREA with the value, drawing the largest first", () => {
    const { container } = render(
      <svg>
        <Bubbles data={{ "AR-B": 400, Salta: 100, Jujuy: 0, Mendoza: null }} maxRadius={40} />
      </svg>,
    );
    const circles = [...container.querySelectorAll("circle")];
    expect(circles.map((c) => c.getAttribute("data-id"))).toEqual(["BuenosAires", "Salta"]);
    expect(Number(circles[0].getAttribute("r"))).toBe(40);
    expect(Number(circles[1].getAttribute("r"))).toBe(20); // 1/4 the value → 1/2 the radius
    expect(circles[1].querySelector("title")!.textContent).toBe("Salta: 100");
  });
});

describe("<Marker>", () => {
  it("projects with the set's own projection", () => {
    const at = [-64.18, -31.42] as const;
    const read = (set: typeof MERCATOR_SET) => {
      const { container } = render(
        <svg>
          <Marker at={at} set={set} label="Córdoba" />
        </svg>,
      );
      const t = container.querySelector("g")!.getAttribute("transform")!;
      cleanup();
      return t;
    };
    const [mx, my] = project(at);
    expect(read(MERCATOR_SET)).toBe(`translate(${mx} ${my})`);
    const [ex, ey] = EQUIAREA_SET.project!(at);
    expect(read(EQUIAREA_SET)).toBe(`translate(${ex} ${ey})`);
  });

  it("draws nothing on the grid, and warns", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { container } = render(
      <svg>
        <Marker at={[-64, -31]} set={GRILLA_SET} />
      </svg>,
    );
    expect(container.querySelector("g")).toBeNull();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});

describe("<Legend>", () => {
  it("labels the midpoint of a continuous diverging scale", () => {
    render(<Legend scale={createChoropleth({ domain: [-5, 5], midpoint: 0 })} />);
    expect(screen.getByText("0")).toBeTruthy();
  });
});

describe("<MapContainer nonScalingStroke>", () => {
  it("keeps strokes at screen width only when asked", () => {
    const on = render(
      <MapContainer nonScalingStroke className="mine">
        <path d="M0 0L1 1" />
      </MapContainer>,
    ).container;
    expect(on.querySelector("svg")!.getAttribute("class")).toBe("amr-nss mine");
    expect(on.querySelector("style")!.textContent).toContain("non-scaling-stroke");
    cleanup();
    const off = render(
      <MapContainer>
        <path d="M0 0L1 1" />
      </MapContainer>,
    ).container;
    expect(off.querySelector("style")).toBeNull();
  });
});

describe("a11y (axe)", () => {
  it.each([
    ["MapaArgentinaEquiarea", <MapaArgentinaEquiarea key="e" />],
    ["MapaArgentinaGrilla", <MapaArgentinaGrilla key="g" />],
    [
      "a labelled, hatched choropleth with bubbles",
      <ChoroplethMap key="c" data={{ Salta: 1 }} noDataPattern legend borders={PROVINCE_BORDERS}>
        <Labels />
        <Bubbles data={{ Salta: 1 }} />
      </ChoroplethMap>,
    ],
    [
      "a clickable grid",
      <ChoroplethMap key="k" set={GRILLA_SET} data={{ Salta: 1 }} onRegionClick={() => {}}>
        <Labels />
      </ChoroplethMap>,
    ],
  ])("%s has no violations", async (_, el) => {
    const { container } = render(el);
    expect(await axe(container)).toHaveNoViolations();
  });
});
