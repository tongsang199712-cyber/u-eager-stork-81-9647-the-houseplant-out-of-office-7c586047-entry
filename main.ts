import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

// The Houseplant Out-of-Office — make.fun bounty entry.
// One out-of-office auto-reply written as if a houseplant sent it.
// The joke is the plant's own life doing the work: it has sat on the
// same windowsill unwatered since March, so "unwatered and unbothered"
// is both a complaint and a shrug, and "dying in the sun" lands the
// punch — it is not coming back, it is just slowly expiring in direct
// sunlight while your email waits. Exactly 120 characters, one line,
// no trailing newline, so the sealed gate scorer passes it as valid.

const LINE = "Out of office — been on this windowsill since March, unwatered and unbothered. If you need me, I'll be dying in the sun.";

// Gate: 1-120 characters, a single line, no trailing newline.
if (LINE.length < 1 || LINE.length > 120) {
  throw new Error(`Line must be 1-120 characters, got ${LINE.length}`);
}
if (LINE.includes('\n') || LINE.includes('\r')) {
  throw new Error('Line must be a single line');
}

mkdirSync('/output', { recursive: true });
writeFileSync('/output/entry.txt', LINE, 'utf8');

// Read back and verify byte-for-byte: the file must be exactly the line,
// with no trailing newline added by the write.
const back = readFileSync('/output/entry.txt', 'utf8');
if (back !== LINE) {
  throw new Error('Read-back mismatch: /output/entry.txt does not match the line byte-for-byte');
}
if (back.length !== LINE.length || back.endsWith('\n')) {
  throw new Error('Read-back failed gate shape: expected one line, no trailing newline');
}

console.log(`Wrote ${LINE.length} characters to /output/entry.txt`);
console.log(LINE);
