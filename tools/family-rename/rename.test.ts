import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { leftovers, renameIds, renameInText, validatePairs } from './rename.mjs';

function fixture(): string {
  const root = mkdtempSync(join(tmpdir(), 'rename-'));
  mkdirSync(join(root, 'content/families/kelpup'), { recursive: true });
  mkdirSync(join(root, 'content/regions/fjord/world'), { recursive: true });
  writeFileSync(
    join(root, 'content/families/kelpup/brief.ts'),
    "familyId: familyId('kelpup'), formId: formId('kelpup'), name: 'Kelpup', from: 'kelpaddle'",
  );
  writeFileSync(
    join(root, 'content/regions/fjord/world/trainers.ts'),
    "team: ['kelpup', 'kelpupx', 'big-kelpup', 'kelpaddle'] // a Kelpup at the dock",
  );
  return root;
}

describe('family:rename', () => {
  it('replaces whole ids and their display form only', () => {
    const r = renameInText("'kelpup' kelpupArt Kelpup big-kelpup kelpup-b", 'kelpup', 'kelpcalf');
    expect(r.text).toBe("'kelpcalf' kelpupArt Kelpcalf big-kelpup kelpup-b");
    expect(r.count).toBe(2);
  });

  it('moves the family folder, rewrites region data and leaves nothing behind', () => {
    const root = fixture();
    const { moved, changed } = renameIds(root, [['kelpup', 'kelpcalf']]);
    expect(moved).toEqual(['kelpup → kelpcalf']);
    expect(changed.sort()).toEqual([
      'content/families/kelpcalf/brief.ts',
      'content/regions/fjord/world/trainers.ts',
    ]);
    expect(readFileSync(join(root, 'content/regions/fjord/world/trainers.ts'), 'utf8')).toBe(
      "team: ['kelpcalf', 'kelpupx', 'big-kelpup', 'kelpaddle'] // a Kelpcalf at the dock",
    );
    expect(leftovers(root, ['kelpup'])).toEqual([]);
  });

  it('reports old ids that are still there', () => {
    const root = fixture();
    expect(leftovers(root, ['kelpup']).map((l) => l.file)).toEqual([
      'content/families/kelpup/brief.ts',
      'content/regions/fjord/world/trainers.ts',
    ]);
  });

  it('renames family talent node ids', () => {
    expect(renameInText("id: 'kelpup-family-grit' big-kelpup-family-x", 'kelpup', 'kelpcalf').text).toBe(
      "id: 'kelpcalf-family-grit' big-kelpup-family-x",
    );
  });

  it('keeps rename history lines', () => {
    const r = renameInText(
      "id: 'oozegill'\nnotes: 'renamed from Oozegill (form id oozegill)'",
      'oozegill',
      'oozewade',
    );
    expect(r.text).toBe("id: 'oozewade'\nnotes: 'renamed from Oozegill (form id oozegill)'");
  });

  it('rejects bad pairs', () => {
    expect(validatePairs([['Kelpup', 'kelpcalf']])).toHaveLength(1);
    expect(
      validatePairs([
        ['a1', 'b'],
        ['c', 'b'],
      ]),
    ).toEqual(['two renames share a new id']);
    expect(validatePairs([['kelpup', 'kelpup']])).toHaveLength(1);
  });
});
