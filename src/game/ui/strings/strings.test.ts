/**
 * T5 acceptance: every player-facing string is a parameterised table entry, and no call site
 * builds text by concatenation.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { formatEntry, formatNumber, placeholdersOf } from './format';
import { EN, t } from './index';

describe('t()', () => {
  it('fills named parameters', () => {
    expect(t('battle.used', { user: 'Reedling', move: 'Ember Slash' })).toBe('Reedling used Ember Slash.');
    expect(t('kit.bar.hp', { value: 84, max: 120 })).toBe('HP 84/120');
  });

  it('chooses plural forms by count', () => {
    expect(t('kit.charsLeft', { count: 1 })).toBe('1 character left');
    expect(t('kit.charsLeft', { count: 0 })).toBe('0 characters left');
    expect(t('kit.charsLeft', { count: 7 })).toBe('7 characters left');
  });

  it('groups digits from 10,000 only', () => {
    expect(formatNumber(9999)).toBe('9999');
    expect(formatNumber(12400)).toBe('12,400');
    expect(t('kit.level', { level: 245 })).toBe('Lv 245');
  });

  it('leaves a missing parameter visible', () => {
    expect(formatEntry('{a} and {b}', { a: 'x' })).toBe('x and {b}');
  });
});

describe('the string table', () => {
  const entries = Object.entries(EN);
  it('has well-formed entries', () => {
    for (const [key, entry] of entries) {
      expect(key, key).toMatch(/^[a-z][a-zA-Z0-9]*(\.[a-zA-Z0-9]+)+$/);
      const texts = typeof entry === 'string' ? [entry] : [entry.one, entry.other];
      for (const s of texts) {
        expect(s.length, key).toBeGreaterThan(0);
        // A fragment meant to be glued to another starts or ends with a space.
        expect(s, key).toBe(s.trim());
        // Braces only as {name} placeholders.
        expect(s.replace(/\{[A-Za-z][A-Za-z0-9]*\}/g, ''), key).not.toMatch(/[{}]/);
      }
      if (typeof entry !== 'string') expect(placeholdersOf(entry), key).toContain('count');
    }
  });
});

// ---- Call-site scan ----

const ROOT = join(import.meta.dirname, '..', '..', '..', '..');
const SCAN_DIRS = ['src/game'];

function* sourceFiles(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* sourceFiles(p);
    else if (/\.ts$/.test(name) && !/\.test\.ts$/.test(name)) yield p;
  }
}

/** Index just past the `)` matching the `(` at `open`, skipping strings and templates. */
function closeParen(src: string, open: number): number {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (c === "'" || c === '"' || c === '`') {
      const q = c;
      for (i++; i < src.length && src[i] !== q; i++) if (src[i] === '\\') i++;
    } else if (c === '(') depth++;
    else if (c === ')' && --depth === 0) return i + 1;
  }
  return src.length;
}

const KEYS = new Set(Object.keys(EN));

/** Problems in one source text: bad keys, and translated text glued to anything. */
function scanSource(src: string): string[] {
  const problems: string[] = [];
  const call = /(?<![\w.$])t\(/g;
  for (let m = call.exec(src); m; m = call.exec(src)) {
    const open = m.index + 1;
    const end = closeParen(src, open);
    const args = src.slice(open + 1, end - 1).trim();
    const line = src.slice(0, m.index).split('\n').length;
    const literal = /^'([^']*)'\s*(?:,|$)/.exec(args);
    const keyTemplate = /^`([a-z][\w.]*\.)\$\{[^}]+\}([\w.]*)`/.exec(args);
    if (literal) {
      if (!KEYS.has(literal[1] as string)) problems.push(`${line}: unknown key ${literal[1]}`);
    } else if (keyTemplate) {
      const [, prefix, suffix] = keyTemplate as unknown as [string, string, string];
      if (![...KEYS].some((k) => k.startsWith(prefix) && k.endsWith(suffix)))
        problems.push(`${line}: no keys match ${prefix}…${suffix}`);
    } else if (!/^[A-Za-z_$][\w$]*(\s*[,)]|$)/.test(args)) {
      problems.push(`${line}: key is not a literal, a key template or a variable`);
    }
    const before = src.slice(0, m.index).trimEnd();
    const after = src.slice(end).trimStart();
    if (before.endsWith('+') || after.startsWith('+'))
      problems.push(`${line}: translated text concatenated with +`);
    if (before.endsWith('${')) problems.push(`${line}: translated text interpolated into a template`);
  }
  // Text literals glued with + (sentences built at the call site).
  const glue = /'[^'\n]*[A-Za-z]{2}[^'\n]*'\s*\+(?!\+)|(?<!\+)\+\s*'[^'\n]*[A-Za-z]{2}[^'\n]*'/g;
  for (let m = glue.exec(src); m; m = glue.exec(src))
    problems.push(`${src.slice(0, m.index).split('\n').length}: string literal concatenated with +`);
  return problems;
}

describe('call sites', () => {
  it('the scan catches concatenation and bad keys', () => {
    expect(scanSource("const a = t('kit.on') + ' now';")).toHaveLength(2);
    expect(scanSource("const a = 'Lv ' + level;")).toHaveLength(1);
    const dollar = '$';
    expect(scanSource(`const a = \`${dollar}{t('kit.on')}!\`;`)).toHaveLength(1);
    expect(scanSource("t('no.such.key')")).toHaveLength(1);
    expect(scanSource("t('kit.' + name)").length).toBeGreaterThan(0);
    expect(scanSource("t('kit.bar.hp', { value: 1, max: 2 })")).toEqual([]);
    expect(scanSource(`t(\`type.${dollar}{id}\`)`)).toEqual([]);
  });

  it('no file in src/game builds player text by concatenation', () => {
    const problems: string[] = [];
    for (const dir of SCAN_DIRS)
      for (const file of sourceFiles(join(ROOT, dir)))
        for (const p of scanSource(readFileSync(file, 'utf8'))) problems.push(`${relative(ROOT, file)}:${p}`);
    expect(problems).toEqual([]);
  });
});
