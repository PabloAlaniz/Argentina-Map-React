# Contributing

Thanks for helping improve **argentina-map-react**! This guide covers how the
project is built and how to get a change merged.

By participating you agree to the [Code of Conduct](./CODE_OF_CONDUCT.md).

## TL;DR

```bash
npm install
npm run lint && npm run typecheck && npm test && npm run build
```

If those pass, you're most of the way there.

## Prerequisites

- **Node 22.18+, 24.15+ or 26+** and npm. `.nvmrc` pins 26 (`nvm use` picks it
  up); CI tests 22, 24 and 26.
- That's it — a single Node toolchain, no Python.

## The two contexts (read this first)

The repo is two things that share a git history (full detail in
[`ARCHITECTURE.md`](./ARCHITECTURE.md)):

1. **The generator** (`scripts/`) — loads official IGN boundary data, projects
   it with a shared `d3-geo` projection, and **emits** the React components.
2. **The published package** (`src/`) — the generated `<path>` components plus
   the opt-in `src/interactive/` helpers and the `src/geo/` data subpath.

> **Generated files are not hand-edited.** `src/provincias/`,
> `src/departamentos/`, `src/barrios/`, `src/bicontinental/`, `src/recuadros.ts`,
> `src/jurisdicciones.ts`, `src/geo/data.ts`, `src/MapaArgentina.tsx` and
> `src/ProvinceBase.tsx` are produced by the generator. To change them, edit the generator (usually
> `scripts/emit/react.ts`) and run `npm run generate`. CI fails if the committed
> `src/` differs from what the generator produces (the **drift check**).

## Soberanía: las Islas Malvinas (non-negotiable)

Every map of Argentina in this package includes the **Islas Malvinas** as part
of Tierra del Fuego, Antártida e Islas del Atlántico Sur, and the bicontinental
map also includes Antártida Argentina. This is not configurable:

- No option, prop, bbox or simplification may hide, clip or drop the islands.
- They are named **Islas Malvinas** (their main islands: Isla Soledad and Gran
  Malvina; they belong to the department Islas del Atlántico Sur, INDEC 94021,
  together with Georgias del Sur and Sandwich del Sur). Never a foreign toponym,
  in code, docs, tests or commit messages.
- Boundaries come only from official sources (IGN).

It is enforced, not just documented: `tests/malvinas.test.ts` checks the source
data, the rendered maps (geometry and `viewBox`) and the text of the repo;
`npm run data:fetch` refuses to write data that lost the islands; and the
package smoke test scans the published files. See
[`scripts/geometry/malvinas.ts`](./scripts/geometry/malvinas.ts).

## Common tasks

| Task | Command |
|---|---|
| Install deps | `npm install` |
| Regenerate `src/` from `data/source/` | `npm run generate` |
| Re-fetch + simplify IGN data (needs network; cached) | `npm run data:fetch` (then add the new `DATA_VERSION` to `DATA_CHANGELOG.md`) |
| Lint | `npm run lint` |
| Typecheck (`src` + `scripts` + `tests`) | `npm run typecheck` |
| Run tests | `npm test` (or `npm run test:watch`) |
| Build the package | `npm run build` |
| Bundle size per entry point (after build) | `npm run size` (`-- --update` rewrites `size-budget.json`) |
| Run the live demo | `cd examples && npm install && npm run dev` |

## Quality gates

Every PR runs these in CI; run them locally before pushing:

1. `npm run lint` — ESLint (no `any`, type-only imports, react-hooks, and the
   generator's layer dependency rule).
2. `npm run typecheck` — `tsc --noEmit`.
3. `npm test` — Vitest (per-layer unit tests, the in-memory use-case test, and
   React render tests).
4. `npm run build` — tsup (ESM + CJS + types).
5. `npm run lint:pkg` — `publint --strict` + `arethetypeswrong` over the packed tarball.
6. **Package smoke test** — `npm pack` then
   `node scripts/smoke-test-package.mjs <tgz>` (ESM, CJS, SSR, and no foreign
   toponym in the published files).
7. **Drift check** — `npm run generate` must leave `src/` unchanged.
8. `npm audit --audit-level=moderate` (root and `examples/`).

CI runs 1–7 on Node 22, 24 and 26 (`.github/workflows/checks.yml`).

## Where things live

```
scripts/      the generator, in clean layers (see ARCHITECTURE.md)
  domain/       branded ids + model (pure)
  geometry/     d3-geo projection (pure)
  emit/         TSX templates (pure)
  io/           BoundarySource + FileSink ports & adapters
  application/  build + the generate use case
  config/       per-country CountryConfig (argentina.ts)
  generate.ts   composition root / CLI
src/          the published package (generated components, incl. equiarea/,
              grilla/ and data-version.ts, + interactive/ + geo/)
data/source/  committed, simplified IGN TopoJSON + manifest.json (provenance)
templates/    starter projects (Vite, Next.js) to open online
tests/        Vitest tests
examples/     the live demo
```

## Adding something

- **A bug fix or feature in the generated output** → change `scripts/`
  (templates in `scripts/emit/`, logic in `scripts/application/`), then
  `npm run generate` and commit the regenerated `src/`.
- **A new interactive helper** → add it under `src/interactive/`, export it from
  `src/interactive/index.ts`, and keep it **zero runtime dependencies** and
  opt-in (it must not be pulled into the base bundle).
- **Another country** → add `scripts/config/<country>.ts` exporting a
  `CountryConfig` and the simplified TopoJSON under `data/source/`. The generator
  itself shouldn't need changes — see "Adding a country" in `ARCHITECTURE.md`.

## Commits & PRs

- We use [Conventional Commits](https://www.conventionalcommits.org/) for
  messages (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`).
- Don't edit `CHANGELOG.md` by hand: release-please generates it from the
  commit messages, so write the PR title for the people who read the changelog.
- Add or update tests and docs alongside the change.
- Keep PRs focused; the PR template lists the checklist.

## Reporting bugs / requesting features

Open an issue using the templates. For security issues, see
[`SECURITY.md`](./SECURITY.md) — please don't open a public issue.
