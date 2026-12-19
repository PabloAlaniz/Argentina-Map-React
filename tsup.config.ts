import { defineConfig } from "tsup";

export default defineConfig({
  // Base entry (provinces, light) + interactive helpers + bicontinental map +
  // one entry per province's departments and per jurisdiction's barrios.
  entry: [
    "src/index.ts",
    "src/interactive/index.ts",
    "src/bicontinental/index.ts",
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
});
