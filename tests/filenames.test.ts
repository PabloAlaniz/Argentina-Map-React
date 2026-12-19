/**
 * Filesystem hygiene for the generated tree. Component files carry accented
 * names (Córdoba.tsx, GüerAike.tsx); these guards keep them portable:
 *
 * - Every path must be NFC-normalized. macOS checkouts decompose to NFD and a
 *   mixed tree breaks imports on Linux/CI (this bit us twice — see git log).
 * - No two siblings may differ only by case: such trees clone broken on the
 *   case-insensitive filesystems of macOS and Windows.
 */
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src");

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    out.push(p);
    if (entry.isDirectory()) out.push(...walk(p));
  }
  return out;
}

describe("src/ filenames", () => {
  const paths = walk(SRC);

  it("are all NFC-normalized", () => {
    const offenders = paths.filter((p) => p !== p.normalize("NFC"));
    expect(offenders).toEqual([]);
  });

  it("never collide on case-insensitive filesystems", () => {
    const seen = new Map<string, string>();
    const collisions: string[] = [];
    for (const p of paths) {
      const key = p.toLowerCase();
      const prev = seen.get(key);
      if (prev && prev !== p) collisions.push(`${prev} <-> ${p}`);
      seen.set(key, p);
    }
    expect(collisions).toEqual([]);
  });
});
