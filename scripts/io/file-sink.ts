/**
 * Output port for the generator. Inverting it lets the use case run against an
 * in-memory sink in tests (no disk, no tmpdir) and against the real filesystem
 * in production — same orchestration, swapped adapter.
 *
 * All paths are relative to the package `src/` directory.
 */
import fs from "node:fs";
import path from "node:path";
import type { EmittedFile } from "../domain/model";

export interface FileSink {
  /** Write (or overwrite) a file. */
  write(file: EmittedFile): void;
  /** Remove the direct children of `rel` whose name ends with one of `extensions`. */
  cleanDir(rel: string, extensions?: string[]): void;
  /** Recursively remove a directory. */
  removeDir(rel: string): void;
}

const DEFAULT_EXTS = [".tsx", ".ts"];

/** Adapter that writes to the real filesystem under a root directory. */
export class FsFileSink implements FileSink {
  constructor(private readonly root: string) {}

  private abs(rel: string): string {
    return path.join(this.root, rel);
  }

  write({ path: rel, contents }: EmittedFile): void {
    const p = this.abs(rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, contents, "utf-8");
  }

  cleanDir(rel: string, extensions: string[] = DEFAULT_EXTS): void {
    const dir = this.abs(rel);
    if (!fs.existsSync(dir)) return;
    for (const f of fs.readdirSync(dir)) {
      if (extensions.some((e) => f.endsWith(e))) fs.rmSync(path.join(dir, f));
    }
  }

  removeDir(rel: string): void {
    fs.rmSync(this.abs(rel), { recursive: true, force: true });
  }
}

/** In-memory adapter for tests and dry runs. */
export class InMemoryFileSink implements FileSink {
  readonly files = new Map<string, string>();

  exists(rel: string): boolean {
    return this.files.has(rel);
  }

  write({ path: rel, contents }: EmittedFile): void {
    this.files.set(rel, contents);
  }

  cleanDir(rel: string, extensions: string[] = DEFAULT_EXTS): void {
    const prefix = `${rel}/`;
    for (const key of [...this.files.keys()]) {
      if (!key.startsWith(prefix)) continue;
      const child = key.slice(prefix.length);
      if (!child.includes("/") && extensions.some((e) => key.endsWith(e))) {
        this.files.delete(key);
      }
    }
  }

  removeDir(rel: string): void {
    const prefix = `${rel}/`;
    for (const key of [...this.files.keys()]) {
      if (key === rel || key.startsWith(prefix)) this.files.delete(key);
    }
  }
}
