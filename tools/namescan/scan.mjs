// Franchise-name scan (architecture-tooling draft §3.8; CLAUDE.md). The denylist holds only
// SHA-256 hashes of normalised terms, so this tool contains no franchise names itself.
//
// Normalisation: Unicode compatibility decomposition, diacritics stripped, lower case, split
// on every non-alphanumeric character. Each line is tokenised twice (as written, and with
// camelCase split), and every single token and every 2- and 3-token phrase (tokens joined
// by one space) is hashed and looked up.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

export const SCAN_ROOTS = ['src', 'content', 'tests', 'tools', 'planning', 'design', '.github'];
/** The one file allowed to name the franchise, for design reference. */
export const EXCLUDED_FILES = ['design/GDD.md'];
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git']);
const TEXT = /\.(ts|mts|cts|js|mjs|cjs|json|md|html|css|ya?ml|txt|svg)$/;
export const MAX_PHRASE = 3;

export function sha256(s) {
  return createHash('sha256').update(s, 'utf8').digest('hex');
}

/** Lower-case alphanumeric tokens of a string. */
export function tokens(text) {
  return text
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

/** Splits camelCase and letter-digit boundaries before tokenising. */
export function camelTokens(text) {
  return tokens(text.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2'));
}

/** The forms a denylist entry is stored under: its phrase and, for phrases, the joined word. */
export function entryForms(entry) {
  const t = tokens(entry);
  if (t.length === 0) return [];
  return t.length === 1 ? [t[0]] : [t.join(' '), t.join('')];
}

function* phrases(toks) {
  for (let i = 0; i < toks.length; i++)
    for (let n = 1; n <= MAX_PHRASE && i + n <= toks.length; n++) yield toks.slice(i, i + n).join(' ');
}

/** Findings in one text: { line, hash } per denylisted phrase (each line reported once per hash). */
/** Phrase hashes, memoised: source text repeats the same identifiers on many lines. */
const HASHES = new Map();
function phraseHash(p) {
  let h = HASHES.get(p);
  if (h === undefined) {
    h = sha256(p);
    if (HASHES.size < 1_000_000) HASHES.set(p, h);
  }
  return h;
}

export function scanText(text, denylist) {
  const found = [];
  text.split('\n').forEach((line, i) => {
    const hits = new Set();
    const plain = tokens(line);
    // camelTokens only differs from tokens on lines with an upper-case letter.
    const lists = /[A-Z]/.test(line) ? [plain, camelTokens(line)] : [plain];
    for (const toks of lists)
      for (const p of phrases(toks)) {
        const h = phraseHash(p);
        if (denylist.has(h)) hits.add(h);
      }
    for (const h of hits) found.push({ line: i + 1, hash: h });
  });
  return found;
}

function* walk(dir) {
  let names;
  try {
    names = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of names) {
    if (SKIP_DIRS.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (TEXT.test(name)) yield path;
  }
}

export function loadDenylist(file = new URL('./denylist.json', import.meta.url)) {
  return new Set(JSON.parse(readFileSync(file, 'utf8')).hashes);
}

/** Scans the repository roots; returns { file, line, hash } findings. */
export function scanRepo(root, denylist = loadDenylist(), roots = SCAN_ROOTS) {
  const findings = [];
  for (const r of roots) {
    for (const file of walk(join(root, r))) {
      const rel = relative(root, file).split(sep).join('/');
      if (EXCLUDED_FILES.includes(rel) || rel === 'tools/namescan/denylist.json') continue;
      for (const f of scanText(readFileSync(file, 'utf8'), denylist)) findings.push({ file: rel, ...f });
    }
  }
  return findings;
}
