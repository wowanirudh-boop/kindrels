/** One hash per form over its 48 px SVG, card SVG and rig sheet: proves which bakes a change touched. */
import { createHash } from 'node:crypto';
import { formArtToSvg, OUTLINE_PX } from '../../src/engine/art-render';
import { buildRigSheet } from '../../src/game/art/bake/rig';
import { families } from './collect';

export function bakeHashes(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const f of families()) {
    for (const a of f.arts) {
      const h = createHash('sha256');
      for (const lod of ['icon', 'card'] as const) h.update(formArtToSvg(a, lod, OUTLINE_PX[lod]));
      const s = buildRigSheet(a);
      h.update(JSON.stringify(s.layout));
      h.update(s.svg(1));
      out[`${f.brief.familyId}/${a.formId}`] = h.digest('hex').slice(0, 16);
    }
  }
  return out;
}
