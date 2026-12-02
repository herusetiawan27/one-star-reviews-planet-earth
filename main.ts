/**
 * One-Star Reviews of Planet Earth — a make.fun one-liner entry.
 *
 * The whole entry is a single joke, delivered the way the competition
 * kit expects: this program holds the line in a constant, sanity-checks
 * it (one line, non-blank, within the 280-character limit), writes it
 * to /output/entry.txt, reads the file back to prove the round-trip
 * survived intact, and finally prints the line to stdout.
 *
 * The line itself is written as a travel review: a disappointed alien
 * tourist who booked Earth based on the brochure photos and would very
 * much like to speak to the manager of this planet.
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

/** Where the kit harvests the finished entry from. */
const OUTPUT_PATH = "/output/entry.txt";

/** Hard limits from the one-liner rules: a single line, 1–280 chars. */
const MAX_CHARS = 280;

/**
 * The entry. One star, zero chill: the brochure oversold the planet,
 * the locals have made a mess of the place, the "pristine wilderness"
 * turned out to be mostly parking lots, and the one genuinely nice
 * feature — the moon — is apparently not even included in the stay.
 */
const LINE =
  "1/5 stars. Brochure promised a pristine blue oasis; instead the locals paved half of it, seasoned the oceans with plastic, and charge extra for clean air. The moon is not included. No saucer parking. Would not abduct again.";

/**
 * Count Unicode code points rather than UTF-16 code units, so an
 * astral-plane character (an emoji, say) counts as one character —
 * the same way a human reader would count it.
 */
function countChars(text: string): number {
  return [...text].length;
}

/**
 * Check the line against the entry rules and return a list of
 * problems; an empty list means the line is good to ship.
 */
function validateLine(line: string): string[] {
  const problems: string[] = [];
  if (line.trim().length === 0) {
    problems.push("the line is blank");
  }
  if (line.includes("\n") || line.includes("\r")) {
    problems.push("the line must be a single line");
  }
  const length = countChars(line);
  if (length < 1 || length > MAX_CHARS) {
    problems.push(`the line is ${length} characters; the limit is ${MAX_CHARS}`);
  }
  return problems;
}

/**
 * Write the line (plus the trailing newline a text file expects) to
 * the output path, creating the directory first if needed.
 */
async function writeEntry(line: string): Promise<void> {
  await mkdir(dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, line + "\n", "utf8");
}

/**
 * Read the entry file back and return its contents without the
 * trailing newline writeEntry added, so the comparison against the
 * original line in main() is apples-to-apples.
 */
async function readEntryBack(): Promise<string> {
  const raw = await readFile(OUTPUT_PATH, "utf8");
  return raw.replace(/\r?\n$/, "");
}

/** Entry point: validate, write, verify the round-trip, then print. */
async function main(): Promise<void> {
  const problems = validateLine(LINE);
  if (problems.length > 0) {
    throw new Error("entry line failed validation: " + problems.join("; "));
  }

  await writeEntry(LINE);

  const roundTripped = await readEntryBack();
  if (roundTripped !== LINE) {
    throw new Error("round-trip mismatch: the file does not match the line");
  }

  console.log(LINE);
}

await main();
