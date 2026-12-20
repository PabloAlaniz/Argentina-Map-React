#!/usr/bin/env node
/**
 * Bundle size of every entry point, as a consumer importing all of it would
 * pay: each `exports` subpath of the built package (dist/) bundled with
 * esbuild, minified, React external, then gzipped. Fails when an entry point
 * goes over its budget in size-budget.json; in CI the table is also written
 * to the job summary, so every run shows the sizes.
 *
 *   npm run build && npm run size
 *   npm run size -- --update   # rewrite the budgets: current size + 10 %
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import esbuild from "esbuild";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
const BUDGET_FILE = path.join(ROOT, "size-budget.json");
const update = process.argv.includes("--update");

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;

/** Budget for a subpath: an exact key, or the first `*` pattern that matches. */
function budgetFor(budgets, subpath) {
  if (subpath in budgets) return budgets[subpath];
  for (const [pattern, max] of Object.entries(budgets)) {
    if (!pattern.includes("*")) continue;
    const re = new RegExp(`^${pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace("*", ".*")}$`);
    if (re.test(subpath)) return max;
  }
  return undefined;
}

const rows = [];
for (const [subpath, target] of Object.entries(pkg.exports)) {
  if (subpath === "./package.json") continue;
  const file = path.join(ROOT, target.import.default);
  if (!fs.existsSync(file)) {
    console.error(`✗ ${file} does not exist — run \`npm run build\` first.`);
    process.exit(2);
  }
  const out = esbuild.buildSync({
    stdin: {
      contents: `import * as m from ${JSON.stringify(file)}; console.log(m);`,
      resolveDir: ROOT,
      loader: "js",
    },
    bundle: true,
    minify: true,
    write: false,
    format: "esm",
    external: ["react", "react-dom", "react/jsx-runtime"],
    logLevel: "silent",
  });
  const code = out.outputFiles[0].contents;
  rows.push({ subpath, min: code.length, gzip: zlib.gzipSync(code, { level: 9 }).length });
}

if (update) {
  // One budget per entry point (a `*` pattern also works, written by hand).
  const budgets = {};
  const round = (n) => Math.ceil((n * 1.1) / 1024) * 1024;
  for (const r of rows) budgets[r.subpath] = round(r.gzip);
  fs.writeFileSync(BUDGET_FILE, JSON.stringify(budgets, null, 2) + "\n");
  console.log(`✓ wrote ${path.relative(ROOT, BUDGET_FILE)}`);
}

const budgets = JSON.parse(fs.readFileSync(BUDGET_FILE, "utf8"));
const failures = [];
const lines = [
  "| Entry point | min | gzip | budget (gzip) |",
  "|---|---:|---:|---:|",
];
for (const r of rows) {
  const name = r.subpath === "." ? pkg.name : `${pkg.name}/${r.subpath.slice(2)}`;
  const budget = budgetFor(budgets, r.subpath);
  const over = budget != null && r.gzip > budget;
  if (budget == null) failures.push(`${name}: no budget in size-budget.json`);
  else if (over) failures.push(`${name}: ${kb(r.gzip)} gzip > budget ${kb(budget)}`);
  lines.push(
    `| \`${name}\` | ${kb(r.min)} | ${kb(r.gzip)} | ${budget == null ? "—" : kb(budget)}${over ? " ❌" : ""} |`,
  );
}

const table = lines.join("\n");
console.log(table);
if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    `### Bundle size per entry point\n\nEverything an entry point exports, bundled and minified (React external). A single import tree-shakes to much less.\n\n${table}\n`,
  );
}
if (failures.length) {
  console.error(`\n✗ ${failures.length} entry point(s) over budget:\n  ${failures.join("\n  ")}`);
  console.error("If the growth is intended, run `npm run size -- --update` and commit size-budget.json.");
  process.exit(1);
}
console.log(`\n✓ ${rows.length} entry points within budget.`);
