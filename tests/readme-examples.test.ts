/**
 * The README examples are code: every ```tsx block in README.md and
 * README.en.md is type-checked against the package sources, so a renamed
 * export, a removed prop or a wrong subpath breaks CI instead of the docs.
 *
 * Blocks are fragments that lean on names defined in prose or in an earlier
 * block (`provinces`, `scale`, `data`…), so "cannot find name" is tolerated.
 * Everything else is an error: unknown exports or subpaths, props that do not
 * exist, wrong option names or types.
 */
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const READMES = ["README.md", "README.en.md"];

/** Free names a fragment may use without declaring them. */
const TOLERATED = new Set([
  2304, // Cannot find name 'x'.
  2552, // Cannot find name 'x'. Did you mean 'y'?
]);

interface Block {
  readme: string;
  line: number;
  code: string;
}

function blocksOf(readme: string): Block[] {
  const lines = fs.readFileSync(path.join(ROOT, readme), "utf-8").split("\n");
  const blocks: Block[] = [];
  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    if (start < 0 && /^```tsx\s*$/.test(lines[i])) start = i;
    else if (start >= 0 && /^```\s*$/.test(lines[i])) {
      blocks.push({ readme, line: start + 2, code: lines.slice(start + 1, i).join("\n") });
      start = -1;
    }
  }
  return blocks;
}

const blocks = READMES.flatMap(blocksOf);
const fileOf = (b: Block) =>
  path.join(ROOT, "__readme__", `${b.readme.replace(/\W/g, "_")}_L${b.line}.tsx`);
/**
 * Names the READMEs define once and reuse in later fragments, with the real
 * type they have where they are defined (so the fragments are still checked
 * against the package, not against `any`). Added only when the block does not
 * define the name itself.
 */
const SHARED: [name: string, declaration: string][] = [
  [
    "provinces",
    `declare const provinces: Omit<typeof import("argentina-map-react"), "MapaArgentina" | "ProvinceBase">;`,
  ],
];
const defines = (code: string, name: string) =>
  new RegExp(`(\\.\\.\\.${name}\\b|\\b(const|let|var|function)\\s+${name}\\b)`).test(code);

// `React` is in scope in most apps' examples (React.lazy, React.memo…).
const sourceOf = (b: Block) =>
  [
    `import * as React from "react";`,
    ...SHARED.filter(([n]) => !defines(b.code, n)).map(([, decl]) => decl),
    b.code,
    "export {};",
  ].join("\n");

describe("README examples type-check against the package", () => {
  it("found the tsx examples in both READMEs", () => {
    for (const r of READMES) expect(blocks.filter((b) => b.readme === r).length).toBeGreaterThan(10);
  });

  it(
    "every example compiles (apart from names defined elsewhere in the prose)",
    () => {
      const files = new Map(blocks.map((b) => [fileOf(b), sourceOf(b)]));
      const options: ts.CompilerOptions = {
        target: ts.ScriptTarget.ES2020,
        module: ts.ModuleKind.ESNext,
        moduleResolution: ts.ModuleResolutionKind.Bundler,
        jsx: ts.JsxEmit.ReactJSX,
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        esModuleInterop: true,
        lib: ["lib.es2022.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"],
        types: [],
        paths: {
          "argentina-map-react": [path.join(ROOT, "src/index.ts")],
          "argentina-map-react/*": [path.join(ROOT, "src/*/index.ts")],
        },
      };
      const host = ts.createCompilerHost(options);
      const { getSourceFile, fileExists, readFile } = host;
      host.fileExists = (f) => files.has(f) || fileExists(f);
      host.readFile = (f) => files.get(f) ?? readFile(f);
      host.getSourceFile = (f, lang, ...rest) =>
        files.has(f)
          ? ts.createSourceFile(f, files.get(f)!, lang, true, ts.ScriptKind.TSX)
          : getSourceFile(f, lang, ...rest);

      const program = ts.createProgram([...files.keys()], options, host);
      const errors = blocks.flatMap((b) => {
        const sf = program.getSourceFile(fileOf(b))!;
        return [...program.getSyntacticDiagnostics(sf), ...program.getSemanticDiagnostics(sf)]
          .filter((d) => !TOLERATED.has(d.code))
          .map((d) => {
            // Map back past the lines prepended to the block.
            const prelude = sourceOf(b).split("\n").length - b.code.split("\n").length - 1;
            const { line } = sf.getLineAndCharacterOfPosition(d.start ?? 0);
            const msg = ts.flattenDiagnosticMessageText(d.messageText, "\n");
            return `${b.readme}:${b.line + line - prelude} — TS${d.code}: ${msg}`;
          });
      });
      expect(errors).toEqual([]);
    },
    120_000,
  );
});
