// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { BuenosAires, MapaArgentina, CiudadDeBuenosAires } from "../src";

afterEach(cleanup);

describe("generated province components", () => {
  it("mount as a <path>, expose data-id/data-name and accept arbitrary path props", () => {
    const { container } = render(
      <svg>
        <BuenosAires fill="#123456" stroke="#abcdef" data-testid="ba" />
      </svg>,
    );
    const path = container.querySelector("path");
    expect(path).toBeTruthy();
    expect(path?.getAttribute("data-id")).toBe("BuenosAires");
    expect(path?.getAttribute("data-name")).toBe("Buenos Aires");
    expect(path?.getAttribute("fill")).toBe("#123456");
    expect(path?.getAttribute("stroke")).toBe("#abcdef");
    expect(path?.getAttribute("d")?.startsWith("M")).toBe(true);
    // No invalid SVG attributes or page-unique ids: safe to mount twice.
    expect(path?.hasAttribute("id")).toBe(false);
    expect(path?.hasAttribute("name")).toBe(false);
  });

  it("forward a ref to the underlying <path>", () => {
    let node: SVGPathElement | null = null;
    render(
      <svg>
        <CiudadDeBuenosAires ref={(el) => (node = el)} />
      </svg>,
    );
    expect(node).not.toBeNull();
    expect(node!.tagName.toLowerCase()).toBe("path");
  });

  it("are inert by default: no role, no aria-label, no tab stop", () => {
    const { container } = render(
      <svg>
        <BuenosAires />
      </svg>,
    );
    const path = container.querySelector("path");
    expect(path?.hasAttribute("role")).toBe(false);
    expect(path?.hasAttribute("aria-label")).toBe(false);
    expect(path?.hasAttribute("tabindex")).toBe(false);
  });

  it("become keyboard-operable buttons when given an onClick", () => {
    const onClick = vi.fn();
    const { container } = render(
      <svg>
        <BuenosAires onClick={onClick} />
      </svg>,
    );
    const path = container.querySelector("path")!;
    expect(path.getAttribute("role")).toBe("button");
    expect(path.getAttribute("aria-label")).toBe("Buenos Aires");
    expect(path.getAttribute("tabindex")).toBe("0");

    fireEvent.click(path);
    expect(onClick).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(path, { key: "Enter" });
    expect(onClick).toHaveBeenCalledTimes(2);
    fireEvent.keyDown(path, { key: " " });
    expect(onClick).toHaveBeenCalledTimes(3);
    fireEvent.keyDown(path, { key: "Escape" });
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it("let role/tabIndex overrides opt out of the button semantics", () => {
    const { container } = render(
      <svg>
        <BuenosAires onClick={() => {}} role="presentation" tabIndex={-1} />
      </svg>,
    );
    const path = container.querySelector("path")!;
    expect(path.getAttribute("role")).toBe("presentation");
    expect(path.getAttribute("tabindex")).toBe("-1");
  });
});

describe("<MapaArgentina>", () => {
  it("renders all 24 jurisdictions inside a 0 0 1000 1000 viewBox", () => {
    const { container } = render(<MapaArgentina />);
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("viewBox")).toBe("0 0 1000 1000");
    expect(container.querySelectorAll("path")).toHaveLength(24);
  });

  it("is an accessible, overridable image", () => {
    const { container } = render(<MapaArgentina />);
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("role")).toBe("img");
    expect(svg?.getAttribute("aria-label")).toBe("Mapa de Argentina");

    cleanup();
    const override = render(<MapaArgentina aria-label="Resultados 2023" />);
    expect(override.container.querySelector("svg")?.getAttribute("aria-label")).toBe(
      "Resultados 2023",
    );
  });

  it("passes through svg props (color tints via currentColor)", () => {
    const { container } = render(<MapaArgentina style={{ color: "rgb(1, 2, 3)" }} />);
    const svg = container.querySelector("svg") as SVGSVGElement;
    expect(svg.style.color).toBe("rgb(1, 2, 3)");
  });

  it("mounts twice on one page without duplicate ids", () => {
    const { container } = render(
      <>
        <MapaArgentina />
        <MapaArgentina />
      </>,
    );
    const ids = [...container.querySelectorAll("[id]")].map((el) => el.id);
    expect(ids).toEqual([]);
  });
});
