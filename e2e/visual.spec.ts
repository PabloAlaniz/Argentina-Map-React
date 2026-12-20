import { test, expect, type Page } from "@playwright/test";

const BASE = "/Argentina-Map-React/";

/** The demo card with the given title, fully rendered. */
async function card(page: Page, title: string) {
  const locator = page.locator(".card", { has: page.getByRole("heading", { name: title }) });
  await locator.scrollIntoViewIfNeeded();
  return locator;
}

test.beforeEach(async ({ page }) => {
  await page.goto(BASE);
  // All maps render synchronously from inlined path data; the national map's
  // 24 jurisdictions are the readiness signal.
  await expect(page.locator(".card svg path").first()).toBeVisible();
});

test("national map (MapaArgentina)", async ({ page }) => {
  const basico = await card(page, "Básico");
  await expect(basico.locator("svg.map")).toHaveScreenshot("mapa-argentina.png");
});

test("population choropleth", async ({ page }) => {
  await page.addStyleTag({ content: "svg text { visibility: hidden; }" });
  const datos = await card(page, "Datos + tooltip + leyenda");
  await expect(datos.locator("svg.map")).toHaveScreenshot("choropleth-poblacion.png");
});

test("PBA departments map (level 2)", async ({ page }) => {
  const pba = await card(page, "PBA por partido (N2)");
  // 135 partidos of hairline strokes: antialiasing differs between Chromium
  // builds by ~4% of the pixels, so this map gets a wider tolerance.
  await expect(pba.locator("svg.map")).toHaveScreenshot("mapa-buenos-aires-partidos.png", {
    maxDiffPixelRatio: 0.06,
  });
});

test("AMBA inset magnifies partidos and comunas", async ({ page }) => {
  // Caption fonts differ between machines; the geometry is what we gate.
  await page.addStyleTag({ content: "svg text { visibility: hidden; }" });
  const amba = await card(page, "Recuadro AMBA");
  await expect(amba.locator("svg.map")).toHaveScreenshot("recuadro-amba.png");
});

test("CABA barrios map (level 3)", async ({ page }) => {
  const barrios = await card(page, "Barrios de CABA (N3)");
  await expect(barrios.locator("svg.map")).toHaveScreenshot("barrios-caba.png");
});

test("bicontinental map", async ({ page }) => {
  const bi = await card(page, "Mapa bicontinental");
  await expect(bi.locator("svg.map")).toHaveScreenshot("mapa-bicontinental.png");
});

test("drill-down loads a province's departments", async ({ page }) => {
  const drill = await card(page, "Drill-down (lazy)");
  // Córdoba is drillable; its data-id survives any styling refactor.
  await drill.locator('path[data-id="Córdoba"]').click();
  await expect(drill.getByRole("button", { name: "← Volver" })).toBeVisible();
  const detail = drill.locator("svg.map");
  await expect(detail).toBeVisible();
  await expect(detail).toHaveScreenshot("drilldown-cordoba.png");
});

test("hovering shows the data tooltip", async ({ page }) => {
  const datos = await card(page, "Datos + tooltip + leyenda");
  await datos.locator('path[data-id="Mendoza"]').first().hover();
  const tooltip = page.getByRole("tooltip");
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toContainText("Mendoza");
  await expect(tooltip).toContainText("Capital");
});

test("the province selector works by keyboard and submits ISO codes", async ({ page }) => {
  const sel = await card(page, "Selector de provincias (formulario)");
  // One tab stop: the initially selected Córdoba.
  await expect(sel.locator('[role="checkbox"][tabindex="0"]')).toHaveCount(1);
  await sel.getByRole("checkbox", { name: "Córdoba" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(sel.getByRole("checkbox", { name: "Santa Fe" })).toBeFocused();
  await page.keyboard.press(" ");
  await expect(sel.getByRole("checkbox", { name: "Santa Fe" })).toHaveAttribute("aria-checked", "true");
  await sel.getByRole("button", { name: "Enviar" }).click();
  await expect(sel).toContainText("enviado: AR-X, AR-S");
});
