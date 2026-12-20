import { defineConfig } from "vitest/config";

export default defineConfig({
  // .tsx tests rely on the automatic JSX runtime (no React import), which is
  // vite 8's default (oxc).
  test: {
    // Node by default; React component tests opt into jsdom via a file docblock.
    environment: "node",
    include: ["tests/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["scripts/**/*.ts", "src/interactive/**/*.{ts,tsx}", "src/geo/**/*.ts"],
      exclude: ["src/geo/data.ts"],
    },
  },
});
