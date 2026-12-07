// Adds terms to the denylist as hashes. The plain list must live OUTSIDE the repository
// and is never committed: one term per line, '#' starts a comment.
//
//   node tools/namescan/add-hashes.mjs /path/outside/repo/terms.txt
import { readFileSync, writeFileSync } from 'node:fs';
import { entryForms, sha256 } from './scan.mjs';

const src = process.argv[2];
if (!src) {
  console.error('usage: node tools/namescan/add-hashes.mjs <plain-term-file outside the repository>');
  process.exit(2);
}
const file = new URL('./denylist.json', import.meta.url);
let hashes = new Set();
try {
  hashes = new Set(JSON.parse(readFileSync(file, 'utf8')).hashes);
} catch {}
const before = hashes.size;
for (const raw of readFileSync(src, 'utf8').split('\n')) {
  const line = raw.replace(/#.*/, '').trim();
  for (const form of line ? entryForms(line) : []) hashes.add(sha256(form));
}
const out = {
  about:
    'SHA-256 of normalised franchise terms (tools/namescan/scan.mjs). Hashes only; never commit the plain list.',
  hashes: [...hashes].sort(),
};
writeFileSync(file, `${JSON.stringify(out, null, 2)}\n`);
console.log(`denylist: ${hashes.size} hashes (${hashes.size - before} added)`);
