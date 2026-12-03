import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The complaint this entry sends. One dry accusation: bought as decor,
// then outlived by the furniture. The last word does the damage.
const complaint =
  "You bought me for the shelf aesthetic. The shelf is thriving.";

// The harness reads /output/entry.txt. ENTRY_OUTPUT_DIR redirects the
// target for local runs; if /output cannot be created (a plain dev
// machine), fall back to an output folder beside this file.
function resolveTarget(): string {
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

// Hold the entry to the competition's gates before writing anything:
// one non-empty line, 1-140 characters, at most 20 words. Crashing
// here is better than shipping a line the gate would refuse.
function enforceLimits(line: string): void {
  if (line.trim().length === 0) {
    throw new Error("entry must not be blank");
  }
  // The judge reads the file byte for byte, so padding would change
  // the text that gets scored. Refuse it instead of trimming quietly.
  if (line !== line.trim()) {
    throw new Error("entry must not carry leading or trailing whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be exactly one line");
  }
  const chars = [...line].length;
  if (chars < 1 || chars > 140) {
    throw new Error(`entry length ${chars} is outside 1-140 characters`);
  }
  const words = line.trim().split(/\s+/).length;
  if (words > 20) {
    throw new Error(`entry has ${words} words, over the 20-word ceiling`);
  }
}

enforceLimits(complaint);
writeFileSync(resolveTarget(), complaint, "utf8");
