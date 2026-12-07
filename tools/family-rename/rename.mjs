/**
 * Renames a family or form id across the repository (creature-design §3.6: ids are the
 * kebab-case of the names, so a renamed creature changes both).
 *
 *   npm run family:rename -- <old-id> <new-id> [<old-id> <new-id> …] [--check]
 *
 * For each pair it moves `content/families/<old>/` to `content/families/<new>/` when that folder
 * exists, then rewrites the id and its capitalised display form (`kelpup` → `kelpcalf`,
 * `Kelpup` → `Kelpcalf`) as whole words in content/, src/, tests/, tools/ and the review
 * records, plus the family talent node prefix (`kelpup-family-grit`). Then it scans content/, src/ and tests/ for any old id left and fails if one is.
 * Lines that say "renamed" keep their old ids (rename history). `--check` only runs that scan. Regenerate the art manifest afterwards
 * (`node tools/budget/manifest.mjs`) and the family data if a brief changed.
 */
import { existsSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ID = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
export const REWRITE_ROOTS = ['content', 'src', 'tests', 'tools', 'planning/art-review'];
export const CHECK_ROOTS = ['content', 'src', 'tests'];
const TEXT = /\.(ts|tsx|mts|mjs|js|json|md)$/;
const SKIP = new Set(['node_modules', 'dist', '.git']);
/** Files that keep old ids on purpose: this tool's own test fixtures, frozen review snapshots. */
const KEEP = [
  /^tools\/family-rename\//,
  /^planning\/art-review\/.*\.json$/,
  /^tools\/namescan\/denylist\.json$/,
];

/** Lines that record a rename on purpose ("renamed from Oozegill") keep the old id. */
const HISTORY = /\brenamed\b/i;

const capital = (id) => id.charAt(0).toUpperCase() + id.slice(1);
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Whole-word match: not inside a longer id, word or hyphenated id. */
/** A family talent node id's prefix (`<id>-family-`), not inside a longer id. */
const familyNodeRe = (id) => new RegExp(`(?<![A-Za-z0-9_-])${escapeRe(id)}-family-`, 'g');
const wordRe = (w) => new RegExp(`(?<![A-Za-z0-9_-])${escapeRe(w)}(?![A-Za-z0-9_-])`, 'g');

/** Rewrites one text; returns the new text and the number of replacements. */
export function renameInText(text, oldId, newId) {
  let count = 0;
  const lines = text.split('\n').map((line) => {
    if (HISTORY.test(line)) return line;
    let out = line;
    for (const [a, b] of [
      [oldId, newId],
      [capital(oldId), capital(newId)],
    ]) {
      out = out.replace(wordRe(a), () => {
        count++;
        return b;
      });
    }
    // Family talent node ids embed the family id: `<id>-family-<key>`.
    out = out.replace(familyNodeRe(oldId), () => {
      count++;
      return `${newId}-family-`;
    });
    return out;
  });
  return { text: lines.join('\n'), count };
}

function* walk(dir) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (TEXT.test(name)) yield path;
  }
}

const rel = (root, p) => relative(root, p).split(sep).join('/');
const kept = (r) => KEEP.some((k) => k.test(r));

export function validatePairs(pairs) {
  const errors = [];
  for (const [a, b] of pairs) {
    if (!ID.test(a) || !ID.test(b)) errors.push(`not a kebab-case id: ${!ID.test(a) ? a : b}`);
    if (a === b) errors.push(`${a}: old and new are the same`);
  }
  const news = pairs.map((p) => p[1]);
  if (new Set(news).size !== news.length) errors.push('two renames share a new id');
  return errors;
}

/** Old ids still present (whole words) under the check roots: { file, line, id }. */
export function leftovers(root, oldIds, roots = CHECK_ROOTS) {
  const out = [];
  for (const r of roots)
    for (const file of walk(join(root, r))) {
      const name = rel(root, file);
      if (kept(name)) continue;
      const lines = readFileSync(file, 'utf8').split('\n');
      lines.forEach((line, i) => {
        if (HISTORY.test(line)) return;
        for (const id of oldIds)
          if (wordRe(id).test(line) || familyNodeRe(id).test(line)) out.push({ file: name, line: i + 1, id });
      });
    }
  return out;
}

/** Applies the renames under `root`; returns the files changed and the folders moved. */
export function renameIds(root, pairs, roots = REWRITE_ROOTS) {
  const moved = [];
  for (const [a, b] of pairs) {
    const from = join(root, 'content/families', a);
    const to = join(root, 'content/families', b);
    if (existsSync(from)) {
      if (existsSync(to)) throw new Error(`content/families/${b} already exists`);
      renameSync(from, to);
      moved.push(`${a} → ${b}`);
    }
  }
  const changed = [];
  for (const r of roots)
    for (const file of walk(join(root, r))) {
      const name = rel(root, file);
      if (kept(name)) continue;
      let text = readFileSync(file, 'utf8');
      let n = 0;
      for (const [a, b] of pairs) {
        const res = renameInText(text, a, b);
        text = res.text;
        n += res.count;
      }
      if (n) {
        writeFileSync(file, text);
        changed.push(name);
      }
    }
  return { moved, changed };
}

export function main(argv, root = process.cwd()) {
  const check = argv.includes('--check');
  const ids = argv.filter((a) => a !== '--check');
  if (!ids.length || ids.length % 2) {
    console.error('usage: npm run family:rename -- <old-id> <new-id> [<old-id> <new-id> …] [--check]');
    return 2;
  }
  const pairs = [];
  for (let i = 0; i < ids.length; i += 2) pairs.push([ids[i], ids[i + 1]]);
  const errors = validatePairs(pairs);
  if (errors.length) {
    for (const e of errors) console.error(e);
    return 2;
  }
  if (!check) {
    const { moved, changed } = renameIds(root, pairs);
    for (const m of moved) console.log(`moved content/families/${m}`);
    console.log(`rewrote ${changed.length} file(s)`);
  }
  const left = leftovers(
    root,
    pairs.map((p) => p[0]),
  );
  for (const l of left) console.error(`${l.file}:${l.line}  old id ${l.id} remains`);
  if (left.length) return 1;
  console.log('family:rename: no old ids left');
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = main(process.argv.slice(2));
