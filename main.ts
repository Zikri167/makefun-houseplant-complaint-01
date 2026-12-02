// Houseplant complaint entry writer.
// Primary target is the harness path /output/entry.txt. For local checks
// outside the sandbox, set ENTRY_OUTPUT_PATH to redirect the write; if the
// primary directory cannot be created, the program falls back to
// ./output/entry.txt under the current working directory.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const COMPLAINT_LINE = "You water me for guests. I thirst in private.";

function pickTarget(): string {
  const override = process.env.ENTRY_OUTPUT_PATH;
  if (override !== undefined && override.trim().length > 0) {
    return override;
  }
  return "/output/entry.txt";
}

function emitTo(targetPath: string): void {
  mkdirSync(dirname(targetPath), { recursive: true });
  writeFileSync(targetPath, COMPLAINT_LINE, "utf8");
}

function guardLine(candidate: string): void {
  const trimmed = candidate.trim();
  if (trimmed.length === 0) {
    throw new Error("entry line must not be blank");
  }
  if (candidate.length > 140) {
    throw new Error("entry line exceeds the character ceiling");
  }
  if (candidate.includes("\n") || candidate.includes("\r")) {
    throw new Error("entry line must stay on a single line");
  }
  const tally = trimmed.split(/\s+/).length;
  if (tally > 20) {
    throw new Error("entry line exceeds the word ceiling");
  }
}

function run(): void {
  guardLine(COMPLAINT_LINE);
  const primary = pickTarget();
  try {
    emitTo(primary);
  } catch {
    const fallback = join(process.cwd(), "output", "entry.txt");
    emitTo(fallback);
  }
}

run();
