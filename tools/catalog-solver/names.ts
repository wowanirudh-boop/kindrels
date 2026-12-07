/**
 * The name checker (creature-design §3.6). Automates every rule that can be checked from the
 * names themselves; the dictionary-word, brand, deity and franchise-ending checks stay manual
 * (web and trademark searches, recorded per review batch), except that every name also goes
 * through the hashed franchise-name scan.
 */
import type { RegionId } from '../../src/contracts/ids';
import { loadDenylist, scanText } from '../namescan/scan.mjs';

export interface NameEntry {
  name: string;
  formId: string;
  familyId: string;
  stage: 1 | 2 | 3;
  legendary?: boolean;
  /** The regions whose catalogs hold the family. */
  regions: readonly RegionId[];
}

export interface NameIssue {
  rule:
    | 'letters'
    | 'length'
    | 'syllables'
    | 'pronounceable'
    | 'family-sound'
    | 'distance'
    | 'prefix'
    | 'first-syllable'
    | 'diminutive'
    | 'name-scan'
    | 'duplicate';
  names: string[];
  message: string;
}

export const NAME_RULES = {
  minLetters: 5,
  maxLetters: 11,
  minSyllables: 2,
  maxSyllables: 3,
  /** Longest consonant run and vowel run that still reads aloud. */
  maxConsonantRun: 5,
  maxVowelRun: 2,
  minEditDistance: 3,
  sharedPrefix: 5,
  /** Stages share a morpheme or sound: a common substring of this many letters. */
  familyMorpheme: 3,
  diminutives: ['let', 'ling', 'kit', 'pip'] as readonly string[],
  maxDiminutiveShare: 1 / 5,
} as const;

const VOWEL = /[aeiouy]/;
const isV = (s: string, i: number) =>
  VOWEL.test(s[i] ?? '') && !(s[i] === 'y' && (i === 0 || VOWEL.test(s[i - 1] ?? '')));

/**
 * Syllables by vowel groups; an 'e' after a consonant that follows a vowel and before another
 * consonant (other than r) is silent, as in compounds like "plate|fist" or "grove|scarab".
 */
export function syllables(name: string): number {
  const s = name.toLowerCase();
  let n = 0;
  let firstGroup = true;
  for (let i = 0; i < s.length; i++) {
    if (!isV(s, i) || (i > 0 && isV(s, i - 1))) continue;
    const silentE =
      !firstGroup &&
      s[i] === 'e' &&
      i + 1 < s.length &&
      !isV(s, i + 1) &&
      s[i + 1] !== 'r' &&
      !isV(s, i - 1) &&
      (isV(s, i - 2) || (!isV(s, i - 2) && isV(s, i - 3)));
    const finalE = s[i] === 'e' && i === s.length - 1 && !firstGroup && s[i - 1] !== 'l';
    if (!silentE && !finalE) n++;
    firstGroup = false;
  }
  return Math.max(1, n);
}

/** The first syllable: initial consonants, the first vowel group, and a closing consonant. */
export function firstSyllable(name: string): string {
  const s = name.toLowerCase();
  let i = 0;
  while (i < s.length && !isV(s, i)) i++;
  while (i < s.length && isV(s, i)) i++;
  if (i + 1 < s.length && !isV(s, i) && !isV(s, i + 1)) i++;
  return s.slice(0, i);
}

export function editDistance(a: string, b: string): number {
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  let prev = Array.from({ length: y.length + 1 }, (_, j) => j);
  for (let i = 1; i <= x.length; i++) {
    const cur = [i];
    for (let j = 1; j <= y.length; j++)
      cur[j] = Math.min(
        (prev[j] as number) + 1,
        (cur[j - 1] as number) + 1,
        (prev[j - 1] as number) + (x[i - 1] === y[j - 1] ? 0 : 1),
      );
    prev = cur;
  }
  return prev[y.length] as number;
}

/** Length of the longest common substring. */
export function commonSubstring(a: string, b: string): number {
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  let best = 0;
  for (let i = 0; i < x.length; i++)
    for (let j = 0; j < y.length; j++) {
      let k = 0;
      while (x[i + k] !== undefined && x[i + k] === y[j + k]) k++;
      best = Math.max(best, k);
    }
  return best;
}

export interface NameCheckOptions {
  /** Names that already exist outside the entries (e.g. the earlier prototype roster). */
  reserved?: readonly string[];
  /** Hashed denylist (default: the repository's name-scan list). */
  denylist?: ReadonlySet<string>;
}

export function checkNames(entries: readonly NameEntry[], o: NameCheckOptions = {}): NameIssue[] {
  const R = NAME_RULES;
  const issues: NameIssue[] = [];
  const bad = (rule: NameIssue['rule'], names: string[], message: string) =>
    issues.push({ rule, names, message });
  const denylist = o.denylist ?? loadDenylist();

  const seen = new Map<string, NameEntry>();
  for (const e of entries) {
    const n = e.name;
    const low = n.toLowerCase();
    if (seen.has(low)) bad('duplicate', [n], `${n} is used twice`);
    seen.set(low, e);
    if (!/^[A-Za-z]+$/.test(n)) bad('letters', [n], `${n}: ASCII letters only`);
    if (n.length < R.minLetters || n.length > R.maxLetters)
      bad('length', [n], `${n}: ${n.length} letters (${R.minLetters}–${R.maxLetters})`);
    const syl = syllables(n);
    if (syl < R.minSyllables || syl > R.maxSyllables) bad('syllables', [n], `${n}: about ${syl} syllables`);
    const cons = low.match(/[^aeiouy]+/g) ?? [];
    const vows = low.match(/[aeiou]+/g) ?? [];
    if (
      cons.some((c) => c.length > R.maxConsonantRun) ||
      vows.some((v) => v.length > R.maxVowelRun) ||
      /(.)\1\1/.test(low)
    )
      bad('pronounceable', [n], `${n}: hard to read aloud`);
    if (scanText(n, denylist).length || scanText(n.replace(/([a-z])([A-Z])/g, '$1 $2'), denylist).length)
      bad('name-scan', [n], `${n} matches the franchise-name scan`);
    for (const r of o.reserved ?? [])
      if (editDistance(n, r) < R.minEditDistance)
        bad('distance', [n, r], `${n} is within ${R.minEditDistance - 1} edits of ${r}`);
  }

  // Pairs.
  for (let i = 0; i < entries.length; i++)
    for (let j = i + 1; j < entries.length; j++) {
      const a = entries[i] as NameEntry;
      const b = entries[j] as NameEntry;
      if (a.name.toLowerCase() === b.name.toLowerCase()) continue;
      if (editDistance(a.name, b.name) < R.minEditDistance)
        bad(
          'distance',
          [a.name, b.name],
          `${a.name} and ${b.name} are fewer than ${R.minEditDistance} edits apart`,
        );
      if (
        a.familyId !== b.familyId &&
        a.name.slice(0, R.sharedPrefix).toLowerCase() === b.name.slice(0, R.sharedPrefix).toLowerCase() &&
        a.name.length >= R.sharedPrefix
      )
        bad('prefix', [a.name, b.name], `${a.name} and ${b.name} share a ${R.sharedPrefix}-letter prefix`);
    }

  // Families: stages share a morpheme (legendaries excepted); first syllables differ per region.
  const families = new Map<string, NameEntry[]>();
  for (const e of entries) families.set(e.familyId, [...(families.get(e.familyId) ?? []), e]);
  for (const [fam, list] of families) {
    if (list.length < 2 || list.some((e) => e.legendary)) continue;
    for (const e of list)
      if (!list.some((o2) => o2 !== e && commonSubstring(e.name, o2.name) >= R.familyMorpheme))
        bad(
          'family-sound',
          [e.name],
          `${e.name} shares no ${R.familyMorpheme}-letter morpheme with the rest of ${fam}`,
        );
  }
  const famList = [...families.entries()];
  for (let i = 0; i < famList.length; i++)
    for (let j = i + 1; j < famList.length; j++) {
      const [fa, la] = famList[i] as [string, NameEntry[]];
      const [fb, lb] = famList[j] as [string, NameEntry[]];
      const ra = new Set(la.flatMap((e) => e.regions));
      const shared = lb.flatMap((e) => e.regions).filter((r) => ra.has(r));
      if (!shared.length) continue;
      const sa = new Set(la.map((e) => firstSyllable(e.name)));
      const hit = lb.find((e) => sa.has(firstSyllable(e.name)));
      if (hit)
        bad(
          'first-syllable',
          [hit.name],
          `${fa} and ${fb} share the first syllable "${firstSyllable(hit.name)}" in ${[...new Set(shared)].join(', ')}`,
        );
    }

  // Diminutives: at most one stage-1 name in five.
  const firsts = entries.filter((e) => e.stage === 1 && !e.legendary);
  const dim = firsts.filter((e) => R.diminutives.some((d) => e.name.toLowerCase().endsWith(d)));
  if (firsts.length && dim.length / firsts.length > R.maxDiminutiveShare)
    bad(
      'diminutive',
      dim.map((e) => e.name),
      `${dim.length} of ${firsts.length} stage-1 names use a diminutive suffix (at most ${R.maxDiminutiveShare * 100}%)`,
    );
  return issues;
}
