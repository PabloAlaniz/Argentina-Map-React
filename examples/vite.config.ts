import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

// Deployed to GitHub Pages under /Argentina-Map-React/
export default defineConfig({
  base: "/Argentina-Map-React/",
  plugins: [react()],
  resolve: {
    // ../src imports React too: resolve it from the demo's node_modules, so the
    // build works without the root install and the page never loads two Reacts.
    dedupe: ["react", "react-dom"],
    // Consume the library straight from source so the demo always showcases
    // the current code (no build/link step required). Order matters: the
    // subpath rule must come before the bare-package rule.
    alias: [
      {
        find: /^argentina-map-react\/(.*)$/,
        replacement: fileURLToPath(new URL("../src/$1/index.ts", import.meta.url)),
      },
      {
        find: /^argentina-map-react$/,
        replacement: fileURLToPath(new URL("../src/index.ts", import.meta.url)),
      },
    ],
  },
});
