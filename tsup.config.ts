import { readFile, writeFile } from "node:fs/promises";
import { defineConfig } from "tsup";

/**
 * Entry points whose built files must open with `"use client"`: they hold
 * hooks and event handlers, so React Server Components have to treat them as
 * a client boundary. esbuild drops module-level directives when bundling, so
 * the directive is prepended after the build instead. Everything else (the
 * province components, `geo`) stays usable from server components.
 */
const CLIENT_ENTRIES = ["dist/interactive/index.js", "dist/interactive/index.cjs"];
const USE_CLIENT = '"use client";\n';

export default defineConfig({
  // Base entry (provinces, light) + interactive helpers + geometry data +
  // bicontinental, equal-area and tile-grid maps + one entry per province's departments and per
  // jurisdiction's barrios.
  entry: [
    "src/index.ts",
    "src/interactive/index.ts",
    "src/geo/index.ts",
    "src/bicontinental/index.ts",
    "src/equiarea/index.ts",
    "src/grilla/index.ts",
    "src/departamentos/*/index.ts",
    "src/barrios/*/index.ts",
  ],
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: false,
  clean: true,
  treeshake: true,
  splitting: true,
  outExtension: ({ format }) => ({
    js: format === "cjs" ? ".cjs" : ".js",
  }),
  external: ["react", "react-dom"],
  async onSuccess() {
    for (const file of CLIENT_ENTRIES) {
      const code = await readFile(file, "utf-8");
      if (!code.startsWith(USE_CLIENT)) await writeFile(file, USE_CLIENT + code);
    }
  },
});
