import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";

export default tseslint.config(
  {
    // Never lint build output, deps, the standalone demo, or GENERATED sources
    // (those are owned by scripts/generate.ts, not hand-edited).
    ignores: [
      "dist/**",
      "coverage/**",
      "node_modules/**",
      "examples/**",
      "templates/**",
      "src/provincias/**",
      "src/departamentos/**",
      "src/barrios/**",
      "src/bicontinental/**",
      "src/equiarea/**",
      "src/grilla/**",
      "src/recuadros.ts",
      "src/jurisdicciones.ts",
      "src/data-version.ts",
      "src/geo/data.ts",
      "src/MapaArgentina.tsx",
      "src/ProvinceBase.tsx",
    ],
  },

  js.configs.recommended,
  ...tseslint.configs.recommended,

  {
    rules: {
      // TypeScript already proves identifiers exist; core no-undef only causes
      // false positives on DOM/Node globals.
      "no-undef": "off",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": ["error", { prefer: "type-imports" }],
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      eqeqeq: ["error", "smart"],
    },
  },

  // Rules-of-hooks for the interactive helpers (the only hooks in the package).
  {
    files: ["src/interactive/**/*.{ts,tsx}"],
    plugins: { "react-hooks": reactHooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
    },
  },

  // Architecture guardrail: the domain is the innermost layer and must depend on
  // nothing outward (application / geometry / emit / io / config / composition root).
  {
    files: ["scripts/domain/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "../application/*",
                "../geometry/*",
                "../emit/*",
                "../io/*",
                "../config/*",
                "../generate",
              ],
              message:
                "El dominio no puede depender de capas externas. Invertí la dependencia (port) en lugar de importar hacia afuera.",
            },
          ],
        },
      ],
    },
  },

  // Tests may lean on non-null assertions and casts for fixtures.
  {
    files: ["tests/**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-non-null-assertion": "off",
    },
  },
);
