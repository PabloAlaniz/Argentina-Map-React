import { defineConfig } from "@playwright/test";

/**
 * Visual regression against the demo app (which consumes the library straight
 * from src/ via the vite alias) — a deformed projection, a broken emitter or a
 * styling regression fails here even when every unit gate stays green.
 *
 * Baselines live in e2e/__screenshots__ and are linux-rendered: regenerate
 * them with `npm run test:visual -- --update-snapshots` on Linux (or in CI).
 */
export default defineConfig({
  testDir: "e2e",
  snapshotPathTemplate: "{testDir}/__screenshots__/{testFileName}/{arg}{ext}",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  expect: {
    toHaveScreenshot: {
      // Pure-shape SVG screenshots are near-deterministic on linux; allow a
      // hair of antialiasing noise.
      maxDiffPixelRatio: 0.01,
      animations: "disabled",
    },
  },
  use: {
    baseURL: "http://localhost:4173",
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 1,
    // The demo (and the library's transitions) honor prefers-reduced-motion.
    reducedMotion: "reduce",
  },
  webServer: {
    command: "npm run dev -- --port 4173 --strictPort",
    cwd: "examples",
    url: "http://localhost:4173/Argentina-Map-React/",
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
