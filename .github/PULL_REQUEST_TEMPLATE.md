## What changes

<!-- A short description of the change and the motivation. -->

## Type

- [ ] Bug fix
- [ ] New feature
- [ ] Generated output / data change
- [ ] Docs
- [ ] Refactor / chore

## Checklist

- [ ] `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` pass locally.
- [ ] If I touched the generator or the data, I ran `npm run generate` and committed `src/` (CI fails on drift).
- [ ] I did **not** hand-edit generated files (`src/provincias`, `src/departamentos`, `MapaArgentina.tsx`, `ProvinceBase.tsx`).
- [ ] Any new `interactive` helper stays zero-dependency and opt-in.
- [ ] The PR title follows [Conventional Commits](https://www.conventionalcommits.org) (`feat:`, `fix:`, …) — the changelog is generated from it.
- [ ] I added/updated tests and docs where relevant.
