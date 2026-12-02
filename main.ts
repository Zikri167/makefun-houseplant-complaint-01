import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The single complaint line this entry submits. Kept verbatim, lowercase
// and all, because the voice of the piece lives in that flat delivery.
const complaint =
  "day seven: i drank the condensation off my own pot. there was none. exactly.";

// Output contract: the harness reads /output/entry.txt. For local checks
// the destination can be redirected with ENTRY_OUTPUT_DIR; if /output
// cannot be created (plain dev machine), fall back to an output folder
// next to this file so the result is still easy to inspect.
function pickTargetFile(): string {
  const override = process.env.ENTRY_OUTPUT_DIR;
  if (override) {
    mkdirSync(override, { recursive: true });
    return join(override, "entry.txt");
  }
  try {
    mkdirSync("/output", { recursive: true });
    return "/output/entry.txt";
  } catch {
    const here = dirname(fileURLToPath(import.meta.url));
    const localDir = join(here, "output");
    mkdirSync(localDir, { recursive: true });
    return join(localDir, "entry.txt");
  }
}

// Guard the gates before anything touches disk: the entry must stay a
// single non-empty line within the character and word ceilings. Failing
// loudly here beats silently shipping a line the judge would reject.
function assertWithinLimits(line: string): void {
  if (line.trim().length === 0) {
    throw new Error("entry must not be blank");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be exactly one line");
  }
  const charCount = [...line].length;
  if (charCount < 1 || charCount > 140) {
    throw new Error(`entry length ${charCount} is outside 1-140 characters`);
  }
  const wordCount = line.trim().split(/\s+/).length;
  if (wordCount > 20) {
    throw new Error(`entry has ${wordCount} words, over the 20-word ceiling`);
  }
}

assertWithinLimits(complaint);
const target = pickTargetFile();
writeFileSync(target, complaint, "utf8");
