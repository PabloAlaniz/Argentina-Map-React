// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { axe } from "vitest-axe";
import * as matchers from "vitest-axe/matchers";
import type { AxeMatchers } from "vitest-axe/matchers";
import { ChoroplethMap, createChoropleth } from "../src/interactive";
import { MapaArgentina } from "../src";

declare module "vitest" {
  /* eslint-disable @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unused-vars */
  interface Matchers<R extends void | Promise<void> = void | Promise<void>, T = unknown>
    extends AxeMatchers {}
  /* eslint-enable @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unused-vars */
}
expect.extend(matchers);
afterEach(cleanup);

const fillOf = (container: HTMLElement, name: string) =>
  container.querySelector(`path[data-name="${name}"]`)?.getAttribute("fill");

describe("<ChoroplethMap>", () => {
  it("renders all 24 jurisdictions, shaded from data keyed any way", () => {
    const { container } = render(
      <ChoroplethMap
        data={{ "AR-B": 100, Cordoba: 0, CABA: 50 }}
        colors={["#000000", "#ffffff"]}
        unknownColor="#ff0000"
      />,
    );
    expect(container.querySelectorAll("path")).toHaveLength(24);
    expect(fillOf(container, "Buenos Aires")).toBe("#ffffff");
    expect(fillOf(container, "Córdoba")).toBe("#000000");
    expect(fillOf(container, "Ciudad de Buenos Aires")).not.toBe("#ff0000");
    expect(fillOf(container, "Mendoza")).toBe("#ff0000");
  });

  it("draws the same geometry as <MapaArgentina>", () => {
    const a = render(<ChoroplethMap data={{}} />).container;
    const b = render(<MapaArgentina />).container;
    const ds = (c: HTMLElement) =>
      [...c.querySelectorAll("path")].map((p) => p.getAttribute("d")).sort();
    expect(ds(a).slice(0, 24)).toEqual(ds(b).slice(0, 24));
  });

  it("uses a shared scale when given one, and renders its legend", () => {
    const scale = createChoropleth({ domain: [0, 10], steps: 2, colors: ["#111111", "#eeeeee"] });
    const { container } = render(
      <ChoroplethMap data={{ Mendoza: 9 }} scale={scale} legend="Índice" />,
    );
    expect(fillOf(container, "Mendoza")).toBe(scale(9));
    expect(screen.getByText("Índice")).toBeTruthy();
    // Two classes plus the no-data swatch (23 jurisdictions have no value).
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("Sin dato")).toBeTruthy();
  });

  it("is a labelled image when not clickable", () => {
    render(<ChoroplethMap data={{}} aria-label="Mapa de prueba" />);
    expect(screen.getByRole("img", { name: "Mapa de prueba" })).toBeTruthy();
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("makes regions clickable and keyboard-operable, naming their value", () => {
    const onRegionClick = vi.fn();
    render(<ChoroplethMap data={{ "AR-M": 2.5 }} onRegionClick={onRegionClick} />);
    expect(screen.getByRole("group")).toBeTruthy();
    const mendoza = screen.getByRole("button", { name: "Mendoza: 2.5" });
    fireEvent.keyDown(mendoza, { key: "Enter" });
    expect(onRegionClick).toHaveBeenCalledTimes(1);
    expect(onRegionClick.mock.calls[0][0]).toMatchObject({
      key: "Mendoza",
      iso: "AR-M",
      indec: "50",
      value: 2.5,
    });
    expect(screen.getByRole("button", { name: "Salta" })).toBeTruthy(); // no data → just the name
  });

  it("shows a tooltip on hover", () => {
    const { container } = render(
      <ChoroplethMap
        data={{ Salta: 7 }}
        tooltip={(r) => `${r.name} (${r.iso}): ${r.value ?? "s/d"}`}
      />,
    );
    fireEvent.mouseEnter(container.querySelector('path[data-name="Salta"]')!, {
      clientX: 5,
      clientY: 5,
    });
    expect(screen.getByRole("tooltip").textContent).toBe("Salta (AR-A): 7");
  });

  it("lets regionProps override the defaults", () => {
    const { container } = render(
      <ChoroplethMap
        data={{}}
        regionProps={(r) => (r.key === "Jujuy" ? { fill: "#123456", className: "sel" } : {})}
      />,
    );
    const jujuy = container.querySelector('path[data-name="Jujuy"]')!;
    expect(jujuy.getAttribute("fill")).toBe("#123456");
    expect(jujuy.getAttribute("class")).toBe("sel");
  });

  it("reports keys it cannot place", () => {
    const onUnknownKey = vi.fn();
    render(<ChoroplethMap data={{ Atlantis: 1, Mendoza: 2 }} onUnknownKey={onUnknownKey} />);
    expect(onUnknownKey).toHaveBeenCalledWith("Atlantis");
  });

  it("has no axe violations, clickable or not", async () => {
    const a = render(<ChoroplethMap data={{ Salta: 1 }} legend />);
    expect(await axe(a.container)).toHaveNoViolations();
    cleanup();
    const b = render(<ChoroplethMap data={{ Salta: 1 }} onRegionClick={() => {}} />);
    expect(await axe(b.container)).toHaveNoViolations();
  });

  it("server-renders", () => {
    const html = renderToString(<ChoroplethMap data={{ "AR-B": 1 }} legend tooltip={() => "x"} />);
    expect(html.startsWith("<svg")).toBe(true);
    expect(html.match(/<path/g)).toHaveLength(24);
  });
});
