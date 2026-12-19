// @vitest-environment jsdom
/**
 * Accessibility gate (axe-core via vitest-axe): the generated maps must be
 * labeled images, and clickable regions must be real keyboard-operable buttons.
 */
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { axe } from "vitest-axe";
import * as matchers from "vitest-axe/matchers";
import type { AxeMatchers } from "vitest-axe/matchers";
import { MapaArgentina, BuenosAires } from "../src";
import { MapaMendoza } from "../src/departamentos/mendoza";

// vitest-axe only augments the legacy `Vi` namespace; wire its matchers into
// vitest's documented extension point, `Matchers` (declaration merging requires
// the exact type parameters vitest declares: `Matchers<R, T>` since vitest 5).
declare module "vitest" {
  /* eslint-disable @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unused-vars */
  interface Matchers<R extends void | Promise<void> = void | Promise<void>, T = unknown>
    extends AxeMatchers {}
  interface AsymmetricMatchersContaining extends AxeMatchers {}
  /* eslint-enable @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unused-vars */
}

expect.extend(matchers);
afterEach(cleanup);

describe("a11y (axe)", () => {
  it("MapaArgentina has no violations", async () => {
    const { container } = render(<MapaArgentina />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("a province map (MapaMendoza) has no violations", async () => {
    const { container } = render(<MapaMendoza />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("a clickable choropleth with focusable regions has no violations", async () => {
    // Interactive maps use role="group" (an img must not contain focusable
    // descendants) — the pattern the README documents.
    const { container } = render(
      <svg viewBox="0 0 1000 1000" role="group" aria-label="Mapa interactivo">
        <BuenosAires onClick={() => {}} fill="#60a5fa" />
      </svg>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
