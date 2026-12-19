# Publishing guide

How to ship `argentina-map-react` to npm and the demo to GitHub Pages.

## Status

- Published on npm as `argentina-map-react`
  (https://www.npmjs.com/package/argentina-map-react); the npm badge in the
  README shows the current version.
- Every release passes `checks.yml` (lint, typecheck, tests on Node 22/24/26,
  `publint` + `arethetypeswrong`, tarball smoke test, drift check, audit) before
  `npm publish`. Only legacy `node10` resolution fails in `attw`, which is
  expected for an `exports`-based package.

## One-time setup (manual — needs repo/owner access)

1. **Make the repo public** — GitHub → Settings → General → Danger Zone →
   Change visibility. (Required for free GitHub Pages + npm provenance.)
2. **npm trusted publisher** — on npmjs.com, package → Settings → Trusted
   Publisher → GitHub Actions: owner `PabloAlaniz`, repository
   `Argentina-Map-React`, workflow filename `npm-publish.yml`. Publishing then
   authenticates over OIDC; no token or secret is stored in the repo.
3. **GitHub Pages** — Settings → Pages → Build and deployment → Source:
   **GitHub Actions**. The `deploy-demo` workflow publishes `examples/dist`
   to `https://pabloalaniz.github.io/Argentina-Map-React/`.

## Release a version

Releases are driven by [release-please](https://github.com/googleapis/release-please):

1. Merge PRs into `main` with Conventional Commit titles (`feat:`, `fix:`,
   `feat!:` for breaking changes). PRs are squash-merged, so the title is the
   commit.
2. The `Release Please` workflow keeps a **release PR** open that bumps the
   version in `package.json` and writes the new `CHANGELOG.md` section.
3. Merge the release PR when you want to ship: the workflow tags `vX.Y.Z`,
   creates the GitHub release and publishes to npm with provenance.

One-time repo setting: Settings → Actions → General → Workflow permissions →
**Allow GitHub Actions to create and approve pull requests**.

> Note: the publish workflow authenticates with npm trusted publishing, which
> needs npm >= 11.5.1 (hence Node 24 in that workflow) and the trusted
> publisher configured for `npm-publish.yml`.

To publish without release-please (e.g. a version that is already on `main`),
run the workflow by hand (Actions → **Publish to npm** → Run workflow on
`main`): it publishes the version in `package.json` and pushes the matching
`v*` tag if it does not exist yet. Pushing a `v*` tag by hand does the same.

Either way `.github/workflows/npm-publish.yml` first runs the full check suite
(`checks.yml`), then `npm ci → npm run build → npm pack → smoke test →
npm publish <tarball> --provenance --access public`, publishing the exact tarball
that passed the smoke test.

## After publishing

- Confirm the package page: https://www.npmjs.com/package/argentina-map-react
- Smoke test in a scratch app:
  ```bash
  npm install argentina-map-react
  # import { MapaArgentina } from "argentina-map-react"
  # import { MapaBuenosAires } from "argentina-map-react/departamentos/buenos-aires"
  ```

## Refreshing boundary data

The simplified IGN sources in `data/source/*.topojson` are committed, so a
normal release needs no network. To update them from the IGN WFS:

```bash
npm run data:fetch   # downloads + simplifies into data/source/ (.cache/ is reused)
npm run generate     # regenerate src/ from the new data
```
