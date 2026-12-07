import { describe, expect, it } from 'vitest';
import { camelTokens, entryForms, loadDenylist, scanRepo, scanText, sha256, tokens } from './scan.mjs';

// A made-up term stands in for a franchise name; only its hash is "denylisted" here.
const PLANTED = new Set(['glimmerquox', 'velvet hollowmaw', 'velvethollowmaw'].map(sha256));

describe('name scan normalisation', () => {
  it('lower-cases, strips diacritics and splits on non-alphanumerics', () => {
    expect(tokens('Glïmmer-QUOX_v2, ok!')).toEqual(['glimmer', 'quox', 'v2', 'ok']);
    expect(camelTokens('velvetHollowmaw')).toEqual(['velvet', 'hollowmaw']);
    expect(entryForms("Velvet  Hollow'maw")).toEqual(['velvet hollow maw', 'velvethollowmaw']);
  });
});

describe('planted name hash', () => {
  it('flags single tokens, accented and joined spellings', () => {
    expect(scanText('A wild Glimmerquox appears.', PLANTED)).toHaveLength(1);
    expect(scanText('const glïmmerQuox = 1;', PLANTED)).toHaveLength(1);
  });

  it('flags two-token phrases, written apart or in camel case', () => {
    expect(scanText('the Velvet Hollowmaw cave', PLANTED)).toEqual([
      { line: 1, hash: sha256('velvet hollowmaw') },
    ]);
    expect(scanText('x\nconst velvetHollowmaw = 2;', PLANTED)[0]?.line).toBe(2);
  });

  it('does not flag partial words or unrelated text', () => {
    expect(scanText('glimmerquoxes velvet hollow maw', PLANTED)).toEqual([]);
  });
});

describe('repository', () => {
  it('has a hashes-only denylist', () => {
    const list = loadDenylist();
    expect(list.size).toBeGreaterThan(500);
    for (const h of list) expect(h).toMatch(/^[0-9a-f]{64}$/);
  });

  // Scans the whole repository: about 21 s on CI at main, and slower while the catalog-wide rig tests share the CPU.
  it('contains no denylisted term outside the design document', { timeout: 120_000 }, () => {
    expect(scanRepo(process.cwd())).toEqual([]);
  });
});
