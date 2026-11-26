// ---------------------------------------------------------------------------
// The Houseplant Out-of-Office — make.fun bounty entry
// Slug: u-eager-stork-81-9647-the-houseplant-out-of-office-7c586047
//
// Program gate (program/v1, from the kit's RULES.txt / competition.yaml):
//   * Node 22, no external dependencies, entry point is main.ts at repo root.
//   * The program writes exactly one text to /output/entry.txt.
//   * That text must be UTF-8, 1 to 120 characters (code points), and must
//     not be only whitespace. Only a valid entry goes before the judge.
//   * Our own stricter shape: a single line, with no trailing newline.
//
// The entry itself:
//   An out-of-office auto-reply written by a houseplant. The humour comes
//   from the plant's real grievances doing double duty as office language:
//   it has been ignored on the windowsill since March, nobody waters it,
//   and it has quietly decided that neglect is a two-way street — so the
//   sender's email will be getting exactly the care the plant gets.
//   Specific, concrete, and in the plant's own voice, with no filler.
//
// Structure:
//   * LINE holds the entry as a single constant, so what is validated is
//     exactly what is written — there is no formatting step in between.
//   * One small validator function per gate rule, each throwing a clear
//     error, so a future edit that breaks a rule fails loudly at run time
//     instead of silently producing an invalid entry file.
//   * After writing, the file is re-read and verified byte-for-byte.
// ---------------------------------------------------------------------------

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// The entry line. One line, well under the 120-character gate limit,
// so there is comfortable margin if the wording is ever tweaked.
const LINE =
  "Out of office: it's the fern. Unwatered since March, alive out of spite — your email gets the care I get: none.";

// Output location required by the program/v1 gate.
const OUTPUT_DIR = "/output";
const OUTPUT_FILE = "/output/entry.txt";

// Gate limits, taken directly from RULES.txt for this competition.
const MIN_CHARS = 1;
const MAX_CHARS = 120;

// Count characters the way the gate does: by Unicode code point,
// not by UTF-16 code unit, so astral characters count as one.
function codePointLength(text: string): number {
  return [...text].length;
}

// Gate rule 1: the text must contain at least MIN_CHARS characters.
function checkNotTooShort(text: string): void {
  if (codePointLength(text) < MIN_CHARS) {
    throw new Error("Entry is empty: the gate requires at least 1 character.");
  }
}

// Gate rule 2: the text must contain at most MAX_CHARS characters.
function checkNotTooLong(text: string): void {
  const length = codePointLength(text);
  if (length > MAX_CHARS) {
    throw new Error(
      `Entry is ${length} characters: the gate allows at most ${MAX_CHARS}.`,
    );
  }
}

// Gate rule 3: the text must not be only whitespace.
function checkNotOnlyWhitespace(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("Entry is only whitespace: the gate rejects that.");
  }
}

// Our shape rule: the entry is a single line, so it must contain
// no line-feed or carriage-return characters anywhere inside it.
function checkSingleLine(text: string): void {
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("Entry must be a single line with no newline characters.");
  }
}

// Run every validator over the line, in gate order.
function validateLine(text: string): void {
  checkNotTooShort(text);
  checkNotTooLong(text);
  checkNotOnlyWhitespace(text);
  checkSingleLine(text);
}

// Write the line to the output file with no trailing newline:
// writeFileSync writes exactly the string it is given, nothing more.
function writeEntryFile(text: string): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(OUTPUT_FILE, text, "utf8");
}

// Re-read the written file and verify it matches the line byte-for-byte,
// including the absence of a trailing newline at the end of the file.
function verifyEntryFile(expected: string): void {
  const actual = readFileSync(OUTPUT_FILE, "utf8");
  if (actual !== expected) {
    throw new Error("Verification failed: file content differs from the line.");
  }
  if (actual.endsWith("\n") || actual.endsWith("\r")) {
    throw new Error("Verification failed: file ends with a trailing newline.");
  }
  if (codePointLength(actual) !== codePointLength(expected)) {
    throw new Error("Verification failed: character count changed on disk.");
  }
}

// Main flow: validate first, then write, then verify what was written.
function main(): void {
  validateLine(LINE);
  writeEntryFile(LINE);
  verifyEntryFile(LINE);
  console.log(
    `Wrote ${codePointLength(LINE)} characters to ${OUTPUT_FILE}: ${LINE}`,
  );
}

main();
