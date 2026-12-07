// Determinism guard: the pure layers must not read ambient randomness or wall-clock time.
// All randomness goes through the seeded integer Rng contract (planning/ARCHITECTURE.md).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

export const PURE_ROOTS = ['src/contracts', 'src/engine', 'content'];

export const BANNED = [
  { re: /\bMath\s*\.\s*random\b/, why: 'Math.random: use the seeded Rng' },
  { re: /\bDate\s*\.\s*now\b/, why: 'Date.now: pass time in from the game layer' },
  { re: /\bperformance\s*\.\s*now\b/, why: 'performance.now: pass time in from the game layer' },
  { re: /\bcrypto\s*\.\s*getRandomValues\b/, why: 'crypto.getRandomValues: use the seeded Rng' },
];

const SOURCE = /\.(ts|mts|js|mjs)$/;

function* walk(dir) {
  let names;
  try {
    names = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of names) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (SOURCE.test(name) && !name.endsWith('.test.ts')) yield path;
  }
}

/** Returns one finding per banned use in the given text; comment lines are skipped. */
export function scanText(text) {
  const found = [];
  text.split('\n').forEach((line, i) => {
    const code = line.replace(/\/\/.*$/, '');
    if (/^\s*(\*|\/\*)/.test(code)) return;
    for (const { re, why } of BANNED) if (re.test(code)) found.push({ line: i + 1, why });
  });
  return found;
}

export function scanRoots(root, roots = PURE_ROOTS) {
  const findings = [];
  for (const r of roots) {
    for (const file of walk(join(root, r))) {
      for (const f of scanText(readFileSync(file, 'utf8')))
        findings.push({ file: relative(root, file), ...f });
    }
  }
  return findings;
}
