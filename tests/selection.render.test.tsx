// @vitest-environment jsdom
/**
 * The map as a form control (radio group / checkboxes with a roving tabindex
 * and spatial arrow keys) and its text alternatives (summary + data table).
 */
import { describe, it, expect, afterEach, vi } from "vitest";
import React, { useState } from "react";
import { render, screen, cleanup, fireEvent, within } from "@testing-library/react";
import { axe } from "vitest-axe";
import * as matchers from "vitest-axe/matchers";
import type { AxeMatchers } from "vitest-axe/matchers";
import {
  ChoroplethMap,
  DataTable,
  describeData,
  neighborInDirection,
  arrowDirection,
} from "../src/interactive";
import { GRILLA_SET } from "../src/grilla";
import { PROVINCE_LABEL_POINTS, keyData, type ProvinceKey } from "../src/geo";

declare module "vitest" {
  /* eslint-disable @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unused-vars */
  interface Matchers<R extends void | Promise<void> = void | Promise<void>, T = unknown>
    extends AxeMatchers {}
  /* eslint-enable @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unused-vars */
}
expect.extend(matchers);
afterEach(cleanup);

const region = (name: string): HTMLElement => {
  const hits = [...document.querySelectorAll<HTMLElement>('[role="radio"], [role="checkbox"]')].filter(
    (el) => {
      const label = el.getAttribute("aria-label") ?? "";
      return label === name || label.startsWith(`${name}:`);
    },
  );
  expect(hits, name).toHaveLength(1);
  return hits[0];
};
const tabbable = (c: HTMLElement) => [...c.querySelectorAll('[tabindex="0"]')];

describe("neighborInDirection", () => {
  it.each([
    ["Córdoba", "up", "SantiagoDelEstero"],
    ["Córdoba", "right", "SantaFe"],
    ["Jujuy", "right", "Salta"],
    ["Misiones", "down", "Corrientes"],
    ["TierraDelFuego", "up", "SantaCruz"],
  ] as const)("%s %s → %s", (from, dir, to) => {
    expect(neighborInDirection(PROVINCE_LABEL_POINTS, from, dir)).toBe(to);
  });

  it("stops at the edge of the map", () => {
    expect(neighborInDirection(PROVINCE_LABEL_POINTS, "TierraDelFuego", "down")).toBeUndefined();
    expect(neighborInDirection(PROVINCE_LABEL_POINTS, "Jujuy", "up")).toBeUndefined();
  });

  it.each([
    ["mercator", PROVINCE_LABEL_POINTS],
    ["grilla", GRILLA_SET.labelPoints],
  ])("reaches all 24 jurisdictions with arrows alone (%s)", (_, points) => {
    const keys = Object.keys(points) as ProvinceKey[];
    const seen = new Set<ProvinceKey>([keys[0]]);
    const queue = [keys[0]];
    while (queue.length) {
      const k = queue.pop()!;
      for (const d of ["up", "down", "left", "right"] as const) {
        const n = neighborInDirection(points, k, d);
        if (n && !seen.has(n)) {
          seen.add(n);
          queue.push(n);
        }
      }
    }
    expect(seen.size).toBe(24);
  });

  it("maps only the arrow keys", () => {
    expect(arrowDirection("ArrowLeft")).toBe("left");
    expect(arrowDirection("Enter")).toBeUndefined();
  });
});

describe('selectionMode="single" (radio group)', () => {
  it("renders a radiogroup of 24 radios with one tab stop", () => {
    const { container } = render(<ChoroplethMap data={{}} selectionMode="single" />);
    expect(screen.getByRole("radiogroup")).toBeTruthy();
    expect(screen.getAllByRole("radio")).toHaveLength(24);
    expect(tabbable(container)).toHaveLength(1);
  });

  it("selects on click and keeps one selection", () => {
    const onChange = vi.fn();
    render(<ChoroplethMap data={{}} selectionMode="single" onSelectionChange={onChange} />);
    fireEvent.click(region("Salta"));
    fireEvent.click(region("Jujuy"));
    expect(onChange).toHaveBeenLastCalledWith(["Jujuy"]);
    expect(region("Jujuy").getAttribute("aria-checked")).toBe("true");
    expect(region("Salta").getAttribute("aria-checked")).toBe("false");
    // Clicking the checked radio again does not uncheck it.
    onChange.mockClear();
    fireEvent.click(region("Jujuy"));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("arrow keys move focus AND selection; the tab stop follows", () => {
    const onChange = vi.fn();
    const { container } = render(
      <ChoroplethMap
        data={{}}
        selectionMode="single"
        defaultSelected={["Córdoba"]}
        onSelectionChange={onChange}
      />,
    );
    expect(tabbable(container)).toEqual([region("Córdoba")]);
    region("Córdoba").focus();
    fireEvent.keyDown(region("Córdoba"), { key: "ArrowRight" });
    expect(document.activeElement).toBe(region("Santa Fe"));
    expect(onChange).toHaveBeenLastCalledWith(["SantaFe"]);
    expect(tabbable(container)).toEqual([region("Santa Fe")]);
  });

  it("Home / End jump to the first / last jurisdiction by name", () => {
    render(<ChoroplethMap data={{}} selectionMode="single" />);
    region("Salta").focus();
    fireEvent.keyDown(region("Salta"), { key: "Home" });
    expect(document.activeElement).toBe(region("Buenos Aires"));
    fireEvent.keyDown(region("Buenos Aires"), { key: "End" });
    expect(document.activeElement).toBe(region("Tucumán"));
  });

  it("is controlled when `selected` is passed", () => {
    function Form() {
      const [sel, setSel] = useState<ProvinceKey[]>(["Mendoza"]);
      return (
        <>
          <ChoroplethMap data={{}} selectionMode="single" selected={sel} onSelectionChange={setSel} />
          <output>{sel.join(",")}</output>
        </>
      );
    }
    render(<Form />);
    fireEvent.click(region("Neuquén"));
    expect(screen.getByRole("status").textContent).toBe("Neuquén");
    expect(region("Neuquén").getAttribute("aria-checked")).toBe("true");
  });
});

describe('selectionMode="multiple" (checkboxes)', () => {
  it("toggles with click and Space, and arrows only move focus", () => {
    const onChange = vi.fn();
    render(<ChoroplethMap data={{}} selectionMode="multiple" onSelectionChange={onChange} />);
    expect(screen.getByRole("group")).toBeTruthy();
    fireEvent.click(region("Salta"));
    fireEvent.click(region("Jujuy"));
    expect(onChange).toHaveBeenLastCalledWith(["Salta", "Jujuy"]);
    region("Jujuy").focus();
    fireEvent.keyDown(region("Jujuy"), { key: " " });
    expect(onChange).toHaveBeenLastCalledWith(["Salta"]);
    onChange.mockClear();
    fireEvent.keyDown(region("Jujuy"), { key: "ArrowDown" });
    expect(document.activeElement).toBe(region("Tucumán"));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("outlines selected regions in an aria-hidden layer", () => {
    const { container } = render(
      <ChoroplethMap data={{}} selectionMode="multiple" defaultSelected={["Salta", "Chaco"]} />,
    );
    const layer = container.querySelector('[data-id="selection"]')!;
    expect(layer.getAttribute("aria-hidden")).toBe("true");
    expect(layer.querySelectorAll("path")).toHaveLength(2);
    // The outlines carry no ids: queries by data-id still find one element.
    expect(container.querySelectorAll('[data-id="Salta"]').length).toBeLessThanOrEqual(1);
  });

  it("submits the selection as hidden inputs (ISO codes) with `name`", () => {
    const { container } = render(
      <form>
        <ChoroplethMap
          data={{}}
          selectionMode="multiple"
          name="provincias"
          defaultSelected={["Salta", "CiudadDeBuenosAires"]}
        />
      </form>,
    );
    const form = container.querySelector("form")!;
    expect(new FormData(form).getAll("provincias")).toEqual(["AR-A", "AR-C"]);
  });

  it("calls onRegionClick too", () => {
    const onRegionClick = vi.fn();
    render(<ChoroplethMap data={{ Salta: 3 }} selectionMode="multiple" onRegionClick={onRegionClick} />);
    fireEvent.click(region("Salta"));
    expect(onRegionClick.mock.calls[0][0]).toMatchObject({ key: "Salta", value: 3 });
  });
});

describe("text alternatives", () => {
  const data = { "AR-B": 17.6, Cordoba: 4.0, CABA: 3.1, "AR-V": 0.19 };

  it("describeData summarizes coverage, highest and lowest", () => {
    expect(describeData(keyData(data))).toBe(
      "Datos para 4 de 24 jurisdicciones. Máximo: Buenos Aires (17,6). " +
        "Mínimo: Tierra del Fuego (0,19).",
    );
    expect(describeData(keyData({ Salta: "NOA", Jujuy: "NOA", Mendoza: "Cuyo" }))).toBe(
      "Datos para 3 de 24 jurisdicciones. NOA: 2; Cuyo: 1.",
    );
    expect(describeData({})).toBe("Sin datos para las 24 jurisdicciones.");
  });

  it("the map is described by a hidden summary by default", () => {
    render(<ChoroplethMap data={data} />);
    const svg = screen.getByRole("img");
    const id = svg.getAttribute("aria-describedby")!;
    expect(document.getElementById(id)?.textContent).toMatch(/^Datos para 4 de 24/);
  });

  it("summary can be replaced or dropped", () => {
    const { rerender } = render(<ChoroplethMap data={data} summary="Población 2022" />);
    const id = screen.getByRole("img").getAttribute("aria-describedby")!;
    expect(document.getElementById(id)?.textContent).toBe("Población 2022");
    rerender(<ChoroplethMap data={data} summary={false} />);
    expect(screen.getByRole("img").hasAttribute("aria-describedby")).toBe(false);
  });

  it("table renders every jurisdiction, highest first, with no-data rows last", () => {
    render(<ChoroplethMap data={data} table="visible" legend="Población (M)" format={(n) => `${n} M`} />);
    const table = screen.getByRole("table", { name: "Población (M)" });
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(24);
    expect(rows[0].textContent).toBe("Buenos Aires17.6 M");
    expect(rows[3].textContent).toMatch(/^Tierra del Fuego.*0.19 M$/);
    expect(rows[23].textContent).toMatch(/Sin dato$/);
  });

  it('table="hidden" is visually hidden but in the accessibility tree', () => {
    render(<DataTable data={data} visibility="hidden" caption="Población" />);
    const table = screen.getByRole("table", { name: "Población" });
    expect(table.style.position).toBe("absolute");
    expect(table.style.width).toBe("1px");
  });

  it('sort="name" orders alphabetically', () => {
    render(<DataTable data={data} sort="name" />);
    const first = screen.getAllByRole("row")[1];
    expect(first.textContent).toMatch(/^Buenos Aires/);
    const second = screen.getAllByRole("row")[2];
    expect(second.textContent).toMatch(/^Catamarca/);
  });
});

describe("a11y (axe)", () => {
  it.each([
    ["a single-select map", <ChoroplethMap key="s" data={{ Salta: 1 }} selectionMode="single" />],
    [
      "a multi-select grid in a form",
      <form key="m" aria-label="Elegí provincias">
        <ChoroplethMap
          set={GRILLA_SET}
          data={{ Salta: 1 }}
          selectionMode="multiple"
          defaultSelected={["Salta"]}
          name="p"
        />
      </form>,
    ],
    ["a map with its data table", <ChoroplethMap key="t" data={{ Salta: 1 }} legend table="visible" />],
  ])("%s has no violations", async (_, el) => {
    const { container } = render(el as React.ReactElement);
    expect(await axe(container)).toHaveNoViolations();
  });
});
