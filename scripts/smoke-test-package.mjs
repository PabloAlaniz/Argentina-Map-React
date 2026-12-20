#!/usr/bin/env node
/**
 * Smoke test of the packed tarball, as a consumer would install it.
 *
 *   npm pack && node scripts/smoke-test-package.mjs argentina-map-react-<v>.tgz
 *
 * In a throwaway project outside the repo (so nothing resolves from the repo's
 * node_modules) it installs the tarball with React, then for every subpath in
 * `exports`:
 *   - loads it with `import()` (ESM) and `require()` (CJS),
 *   - checks both builds expose the same, non-empty set of exports,
 * then server-renders <MapaArgentina /> from both builds, and bundles a few
 * single imports with esbuild to check they tree-shake (one province must not
 * pull in the other 23; a legend must not pull in any).
 *
 * publint/attw check that the paths and types resolve; this checks that the
 * published JavaScript actually runs.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const tarball = process.argv[2];
if (!tarball || !fs.existsSync(tarball)) {
  console.error("usage: node scripts/smoke-test-package.mjs <package.tgz>");
  process.exit(2);
}

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "amr-smoke-"));
const run = (cmd, args) =>
  execFileSync(cmd, args, { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });

try {
  fs.writeFileSync(
    path.join(dir, "package.json"),
    JSON.stringify({ name: "smoke", private: true, version: "0.0.0" }),
  );
  // --ignore-scripts: a consumer's install must not need any lifecycle script.
  run("npm", [
    "install",
    "--ignore-scripts",
    "--no-audit",
    "--no-fund",
    "--loglevel=error",
    path.resolve(tarball),
    "react@18",
    "react-dom@18",
  ]);

  const pkg = JSON.parse(
    fs.readFileSync(path.join(dir, "node_modules/argentina-map-react/package.json"), "utf8"),
  );
  const subpaths = Object.keys(pkg.exports).map((k) =>
    k === "." ? pkg.name : `${pkg.name}/${k.slice(2)}`,
  );

  // One child process per module system, so ESM and CJS never share a cache.
  const keysOf = (kind) => {
    const load =
      kind === "esm"
        ? `const load = (s) => import(s);`
        : `const load = async (s) => require(s);`;
    const src = `${load}
      const out = {};
      for (const s of ${JSON.stringify(subpaths)}) out[s] = Object.keys(await load(s)).filter((k) => k !== "default" && k !== "__esModule").sort();
      console.log(JSON.stringify(out));`;
    const file = path.join(dir, kind === "esm" ? "keys.mjs" : "keys.cjs");
    fs.writeFileSync(file, kind === "esm" ? src : `(async () => { ${src} })();`);
    return JSON.parse(run(process.execPath, [file]));
  };

  const failures = [];
  const tryKeys = (kind) => {
    try {
      return keysOf(kind);
    } catch {
      failures.push(`loading the ${kind.toUpperCase()} entry points failed (see above)`);
      return null;
    }
  };
  const esm = tryKeys("esm");
  const cjs = tryKeys("cjs");
  for (const s of esm && cjs ? subpaths : []) {
    if (esm[s].length === 0) failures.push(`${s}: ESM build exports nothing`);
    if (JSON.stringify(esm[s]) !== JSON.stringify(cjs[s]))
      failures.push(`${s}: ESM and CJS exports differ\n  esm: ${esm[s]}\n  cjs: ${cjs[s]}`);
  }

  const render = `
    const React = require("react");
    const { renderToString } = require("react-dom/server");
    const check = (label, Mapa) => {
      const html = renderToString(React.createElement(Mapa));
      if (!html.startsWith("<svg") || !html.includes('role="img"') || !html.includes("<path"))
        throw new Error(label + ": unexpected markup " + html.slice(0, 120));
    };
    check("cjs", require("argentina-map-react").MapaArgentina);
    import("argentina-map-react").then((m) => check("esm", m.MapaArgentina));`;
  fs.writeFileSync(path.join(dir, "render.cjs"), render);
  try {
    run(process.execPath, [path.join(dir, "render.cjs")]);
  } catch {
    failures.push("server-rendering <MapaArgentina /> failed (see above)");
  }

  // React Server Components: the interactive subpath (hooks, handlers) must be
  // a client boundary; the province components and the geo data must not, so
  // they keep rendering on the server.
  const pkgRoot = path.join(dir, "node_modules", pkg.name);
  for (const [file, client] of [
    ["dist/interactive/index.js", true],
    ["dist/interactive/index.cjs", true],
    ["dist/index.js", false],
    ["dist/geo/index.js", false],
  ]) {
    const head = fs.readFileSync(path.join(pkgRoot, file), "utf8").slice(0, 20);
    if (head.startsWith('"use client"') !== client)
      failures.push(`${file}: ${client ? "missing" : "unexpected"} "use client" directive`);
  }
  // geo is plain data: it must load without React.
  if (/from ['"]react['"]|require\(['"]react['"]\)/.test(
    fs.readFileSync(path.join(pkgRoot, "dist/geo/index.js"), "utf8"),
  ))
    failures.push("dist/geo/index.js: imports React");

  // Tree-shaking: a consumer importing one province or one helper must not
  // get every province path. Budgets are generous (minified, React external);
  // they catch "everything got pulled in", not small growth.
  const esbuild = createRequire(import.meta.url)("esbuild");
  const budgets = [
    [`import { Salta } from "${pkg.name}"; console.log(Salta);`, 40_000],
    [`import { Salta } from "${pkg.name}/equiarea"; console.log(Salta);`, 40_000],
    [`import { Legend, useChoropleth } from "${pkg.name}/interactive"; console.log(Legend, useChoropleth);`, 15_000],
    [`import { Labels, Marker } from "${pkg.name}/interactive"; console.log(Labels, Marker);`, 15_000],
    [`import { project, resolveProvince } from "${pkg.name}/geo"; console.log(project, resolveProvince);`, 10_000],
  ];
  for (const [code, budget] of budgets) {
    const out = esbuild.buildSync({
      stdin: { contents: code, resolveDir: dir, loader: "js" },
      bundle: true,
      minify: true,
      write: false,
      format: "esm",
      external: ["react", "react-dom", "react/jsx-runtime"],
      logLevel: "silent",
    });
    const size = out.outputFiles[0].contents.length;
    if (size > budget) failures.push(`tree-shaking: ${size} B > ${budget} B for: ${code}`);
  }

  // Sovereignty: the published files never use the foreign toponym for the
  // Islas Malvinas (built from parts so this script does not match itself).
  const foreign = new RegExp(["falk", "land"].join(""), "i");
  const pkgDir = path.join(dir, "node_modules", pkg.name);
  for (const f of fs.readdirSync(pkgDir, { recursive: true, withFileTypes: true })) {
    if (!f.isFile()) continue;
    const file = path.join(f.parentPath, f.name);
    if (foreign.test(fs.readFileSync(file, "utf8")))
      failures.push(`${path.relative(pkgDir, file)}: uses a foreign name for the Islas Malvinas`);
  }

  if (failures.length) {
    console.error(`✗ package smoke test failed:\n- ${failures.join("\n- ")}`);
    process.exitCode = 1;
  } else {
    console.log(
      `✓ ${pkg.name}@${pkg.version}: ${subpaths.length} entry points load in ESM and CJS with the same exports; <MapaArgentina /> renders; single imports tree-shake.`,
    );
  }
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
