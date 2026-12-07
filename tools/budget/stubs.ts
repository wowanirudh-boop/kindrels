/** Stub data for the art budgets: 800 forms in 360 families. */
import { SIZE_CLASSES } from '../../src/contracts/art';
import { type FamilyId, type FormId, familyId, formId } from '../../src/contracts/ids';
import type { FormArtManifest, ManifestEntry } from '../../src/game/art/bake/manifest';

/** Budget: the eager manifest for 800 forms, gzipped (CD-2). */
export const MANIFEST_GZIP_BUDGET = 40 * 1024;

/** 800 stub forms in 360 families, with coined slug ids of realistic length (5–11 letters). */
export function stubManifest(forms = 800, families = 360): FormArtManifest {
  let seed = 7;
  const rnd = () => {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    return seed / 2 ** 32;
  };
  const C = 'bcdfghjklmnprstvwz';
  const V = 'aeiou';
  const word = () => {
    let s = '';
    const n = 5 + Math.floor(rnd() * 7);
    while (s.length < n) s += (s.length % 2 ? V : C)[Math.floor(rnd() * (s.length % 2 ? 5 : 18))];
    return s;
  };
  const fams: FamilyId[] = [];
  const modules = new Map<FamilyId, string>();
  while (fams.length < families) {
    const f = familyId(word());
    if (modules.has(f)) continue;
    fams.push(f);
    modules.set(f, `./families/${f}/art.ts`);
  }
  const out = new Map<FormId, ManifestEntry>();
  while (out.size < forms) {
    const id = formId(word());
    if (out.has(id)) continue;
    out.set(id, {
      familyId: fams[out.size % families] as FamilyId,
      cls: SIZE_CLASSES[Math.floor(rnd() * 6)] as ManifestEntry['cls'],
      scale: (90 + Math.round(rnd() * 20)) / 100,
      bbox: [150 + Math.floor(rnd() * 90), 150 + Math.floor(rnd() * 90)],
      anchor: [Math.floor(rnd() * 120), 200 + Math.floor(rnd() * 40)],
      colour: `#${Math.floor(rnd() * 0xffffff)
        .toString(16)
        .padStart(6, '0')
        .toUpperCase()}`,
    });
  }
  return { forms: out, modules };
}
