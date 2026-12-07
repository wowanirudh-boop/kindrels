/**
 * Shorthand for the style v2 body plans: a plan is its bones, sockets, motion and base anatomy;
 * the bone table and sockets derive from the grey yardstick's pieces (the rig derives pivots from
 * geometry anyway, so the table records where each bone sits at rest).
 */
import type {
  AnatomyTag,
  ArtPiece,
  BodyPlanId,
  BoneId,
  EyeSpec,
  MotionProfile,
  SizeClass,
  Surface,
} from '../../../src/contracts/art';
import { el, form, lw, sub, YARD } from './kit';
import type { PlanDef } from './types';

const PARENT: Partial<Record<BoneId, BoneId>> = {
  body: 'root',
  head: 'body',
  jaw: 'head',
  eyes: 'head',
  earN: 'head',
  earF: 'head',
  crest: 'head',
  tail1: 'body',
  tail2: 'tail1',
  tail3: 'tail2',
};

function centre(p: ArtPiece): [number, number] {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const q of p.prims) {
    if (typeof q.d === 'string') continue;
    const d = q.d;
    const xs = q.k === 'poly' || q.k === 'capsule' || q.k === 'leaf' ? [d[0], d[2]] : [d[0]];
    const ys = q.k === 'poly' || q.k === 'capsule' || q.k === 'leaf' ? [d[1], d[3]] : [d[1]];
    for (const v of xs) if (v !== undefined) [x0, x1] = [Math.min(x0, v), Math.max(x1, v)];
    for (const v of ys) if (v !== undefined) [y0, y1] = [Math.min(y0, v), Math.max(y1, v)];
  }
  return Number.isFinite(x0) ? [Math.round((x0 + x1) / 2), Math.round((y0 + y1) / 2)] : [0, 0];
}

export interface YardSpec {
  id: BodyPlanId;
  summary: string;
  cls: SizeClass;
  motion: MotionProfile;
  baseAnatomy: AnatomyTag[];
  pieces: ArtPiece[];
  eyes: EyeSpec;
  head: [number, number];
  mouth: [number, number];
  center: [number, number];
  surface?: Surface;
  k?: number;
  dx?: number;
  dy?: number;
}

/**
 * Style v3 dress for a yardstick: every leg capsule that reaches the ground ends in a paw sub-part
 * with a toe seam (unless the piece already draws a foot or hoof there), so the grey reference
 * carries the same jointed finish as the forms beside it.
 */
function dress(pieces: ArtPiece[]): ArtPiece[] {
  return pieces.map((p) => {
    if (!/^leg/.test(p.bone)) return p;
    const hasFoot = p.prims.some((q) => q.k !== 'capsule' && Array.isArray(q.d) && (q.d[1] as number) > -24);
    if (hasFoot) return p;
    const extra = [];
    for (const q of p.prims) {
      if (q.k !== 'capsule' || !Array.isArray(q.d)) continue;
      const [x1 = 0, y1 = 0, x2 = 0, y2 = 0, r1 = 0] = q.d;
      const r = q.d[5] ?? r1;
      const [fx, fy, fr] = y2 >= y1 ? [x2, y2, r] : [x1, y1, r1];
      if (fy < -26) continue;
      const len = Math.max(14, fr * 1.5);
      const h = Math.max(6, fr * 0.6);
      extra.push(
        sub(el(q.fill, Math.round(fx + len * 0.3), Math.round(-h), Math.round(len), Math.round(h)), 0.5),
      );
      extra.push(
        lw(`M${Math.round(fx + len * 0.9)} ${Math.round(-h * 1.7)}L${Math.round(fx + len * 0.95)} -2`, 0.6),
      );
    }
    return extra.length ? { ...p, prims: [...p.prims, ...extra] } : p;
  });
}

export function planFrom(s: YardSpec): PlanDef {
  const yardstick = form({
    id: `yard-${s.id}`,
    family: `yard-${s.id}`,
    plan: s.id,
    cls: s.cls,
    palette: YARD,
    pieces: dress(s.pieces),
    eyes: s.eyes,
    head: s.head,
    mouth: s.mouth,
    center: s.center,
    motion: s.motion,
    anatomy: s.baseAnatomy,
    hook: `neutral ${s.id} yardstick`,
    surface: s.surface ?? 'matte',
    brief: `content/art/plans/${s.id}.ts`,
    batch: 'yardstick',
    k: s.k,
    dx: s.dx,
    dy: s.dy,
  });
  const bones: PlanDef['bones'] = { root: { parent: null, pivot: [0, 0] } };
  for (const p of yardstick.pieces) {
    if (bones[p.bone]) continue;
    bones[p.bone] = { parent: PARENT[p.bone] ?? 'body', pivot: centre(p) };
  }
  return {
    id: s.id,
    summary: s.summary,
    bones,
    sockets: yardstick.sockets,
    motion: s.motion,
    baseAnatomy: s.baseAnatomy,
    yardstick,
  };
}
