import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { familyId, formId } from '../../src/contracts/ids';
import {
  decodeManifest,
  encodeManifest,
  type FormArtManifest,
  type ManifestEntry,
  manifestEntryOf,
} from '../../src/game/art/bake/manifest';
import { FORM_ART_MANIFEST_TEXT } from '../../src/game/art/bake/manifest.generated';
import { contentManifest, familyArtModules, manifestModuleSource } from './manifest-source';
import { MANIFEST_GZIP_BUDGET, stubManifest } from './stubs';

describe('form-art manifest', () => {
  it('the generated module is up to date with the family art (run node tools/budget/manifest.mjs)', () => {
    const file = readFileSync(
      resolve(import.meta.dirname, '../../src/game/art/bake/manifest.generated.ts'),
      'utf8',
    );
    expect(file).toBe(manifestModuleSource());
  });

  it('covers every form of every family art module', () => {
    const m = decodeManifest(FORM_ART_MANIFEST_TEXT);
    let n = 0;
    for (const { folder, module } of familyArtModules()) {
      for (const art of module.arts) {
        n++;
        expect(m.forms.get(art.formId)).toEqual(manifestEntryOf(art));
        expect(m.modules.get(art.familyId)).toBe(`./families/${folder}/art.ts`);
      }
    }
    expect(m.forms.size).toBe(n);
  });

  it('round-trips through the compact encoding', () => {
    const m = contentManifest();
    expect(sorted(decodeManifest(encodeManifest(m)))).toEqual(sorted(m));
    const stub = stubManifest();
    expect(sorted(decodeManifest(encodeManifest(stub)))).toEqual(sorted(stub));
  });

  it('keeps a renamed module folder', () => {
    const m: FormArtManifest = {
      forms: new Map([[formId('abcde'), { ...stubEntry(), familyId: familyId('fam') }]]),
      modules: new Map([[familyId('fam'), './families/other/art.ts']]),
    };
    expect(decodeManifest(encodeManifest(m)).modules.get(familyId('fam'))).toBe('./families/other/art.ts');
  });

  it('with 800 stub forms the manifest is under 40 KB gzipped (about 40 bytes per form raw)', () => {
    const text = encodeManifest(stubManifest());
    const gz = gzipSync(text, { level: 9 }).length;
    expect(gz).toBeLessThan(MANIFEST_GZIP_BUDGET);
    expect(text.length / 800).toBeLessThan(48);
  });

  it('rejects an unknown format', () => {
    expect(() => decodeManifest('v99\n')).toThrow(/format/);
  });
});

function stubEntry(): ManifestEntry {
  return {
    familyId: familyId('fam'),
    cls: 'm',
    scale: 1,
    bbox: [200, 200],
    anchor: [100, 200],
    colour: '#AABBCC',
  };
}

const sorted = (m: FormArtManifest) => ({
  forms: [...m.forms].sort((a, b) => a[0].localeCompare(b[0])),
  modules: [...m.modules].sort((a, b) => a[0].localeCompare(b[0])),
});
