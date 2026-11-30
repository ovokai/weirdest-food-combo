// main.ts — "Defend Your Weirdest Food Combo in One Line" (make.fun)
//
// This program writes exactly one line of text to /output/entry.txt:
// a defense of one strange food pairing, under 200 characters.
//
// The pairing: soy sauce poured over vanilla ice cream.
// The defense: salt and umami melt into the cream the way caramel does,
// only darker and stranger, and the cold keeps it refreshing instead of wrong.
//
// Zero dependencies, Node standard library only, fully deterministic:
// a fixed string, no randomness, no clock, no network.
//
// How it works, in five steps:
//   Step 1: Resolve the output directory (default /output).
//   Step 2: Hold the entry line as one fixed constant.
//   Step 3: Validate the line against the gate (1-199 chars, UTF-8,
//           not whitespace-only) before anything is written.
//   Step 4: Prepare the output directory safely: create it if missing,
//           clear its contents if needed, but never delete the
//           directory itself (in the sandbox /output is a mount point).
//   Step 5: Write entry.txt, then read it back and confirm the bytes
//           on disk are exactly the line we intended.

import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Step 1: Resolve the output directory (default /output).
// OUTPUT_DIR exists only so a human can test locally without touching
// the real /output; the sandbox run uses the default.
const OUTPUT_DIR: string = process.env.OUTPUT_DIR ?? "/output";
const ENTRY_PATH: string = join(OUTPUT_DIR, "entry.txt");

// Step 2: Hold the entry line as one fixed constant.
// Soy sauce on vanilla ice cream: the salt and umami melt into the cream
// like caramel's darker twin, and the cold keeps the whole delicious crime
// refreshing instead of wrong.
const ENTRY_LINE: string =
  "Soy sauce on vanilla ice cream: the salt and umami melt into the cream " +
  "like caramel's darker twin, and the cold keeps the whole delicious crime " +
  "refreshing instead of wrong.";

// Step 3: Validate the line against the gate (1-199 chars, UTF-8,
// not whitespace-only) before anything is written.
function validateLine(line: string): void {
  const length = [...line].length;
  if (length < 1 || length > 199) {
    throw new Error(`entry line is ${length} characters, must be 1-199`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry line must not be only whitespace");
  }
  // Round-trip through UTF-8 to prove the text is valid UTF-8.
  const roundTrip = Buffer.from(line, "utf8").toString("utf8");
  if (roundTrip !== line) {
    throw new Error("entry line is not valid UTF-8 text");
  }
}

// Step 4: Prepare the output directory safely: create it if missing,
// clear its contents if needed, but never delete the directory itself
// (in the sandbox /output is a mount point, so removing it would fail).
function prepareOutputDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    const target = join(dir, name);
    rmSync(target, { recursive: true, force: true });
  }
}

// Step 5: Write entry.txt, then read it back and confirm the bytes
// on disk are exactly the line we intended.
function main(): void {
  validateLine(ENTRY_LINE);
  prepareOutputDir(OUTPUT_DIR);
  writeFileSync(ENTRY_PATH, ENTRY_LINE, "utf8");
  const written = readFileSync(ENTRY_PATH, "utf8");
  if (written !== ENTRY_LINE) {
    throw new Error("entry.txt on disk does not match the entry line");
  }
  console.log(`wrote ${ENTRY_PATH} (${[...ENTRY_LINE].length} characters)`);
}

main();
