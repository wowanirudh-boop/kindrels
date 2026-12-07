/**
 * Final-form consistency lint (track T23c-stages). Flags evolution lines whose final form breaks
 * from stage 1: a different dominant colour, or a different body topology. B1's re-run (§11.5)
 * found four T23b lines that break at the final (tuskpup, jaspling, oozeskip, clodskip).
 *
 * Per chain, stage 1 against the final (a chain is flagged on `base` or `plan`):
 * - `base`: ΔE between the base palette slots;
 * - `dom`: ΔE between the colours of each form's dominant fill (the palette slot with the largest
 *   painted share);
 * - `mean`: ΔE between the area-weighted mean colours;
 * - `bones`: Jaccard distance between the sets of bones that carry pieces;
 * - `parts`: Jaccard distance between the piece-id sets;
 * - `plan`: 1 when the body plans differ.
 */
import type { FormArt, PaletteSlot } from '../../src/contracts/art';
import type { FormId } from '../../src/contracts/ids';
import {
  artBounds,
  count,
  deltaE,
  hexToLab,
  labToHex,
  silhouetteMask,
  slotShares,
} from '../../src/engine/art-render';

export interface FinalFeatures {
  /** ΔE between the base slots. */
  base: number;
  dom: number;
  mean: number;
  bones: number;
  parts: number;
  plan: number;
  /** Limb bones (legs, arms, wings) that carry pieces, on stage 1 and on the final. */
  limbsA: number;
  limbsB: number;
  /** Posture class from the art bounds: 'upright' (taller than wide), 'long' or 'level'. */
  postureA: Posture;
  postureB: Posture;
}

/** Chain-level body-plan features: every later stage against stage 1. */
export interface ChainPlan {
  /** Lowest share of stage 1's limb area that any later stage keeps (9 when stage 1 shows < 5% limbs). */
  limbKeep: number;
  /** Largest change in limb-bone count from stage 1 at any later stage. */
  limbDelta: number;
}

export type Posture = 'upright' | 'level' | 'long';

const LIMB_BONES = new Set(['legFN', 'legFF', 'legBN', 'legBF', 'armN', 'armF', 'wingN', 'wingF']);

export function limbCount(a: FormArt): number {
  return new Set(a.pieces.map((p) => p.bone as string).filter((b) => LIMB_BONES.has(b))).size;
}

/** Share of the 64 px silhouette that only limb pieces cover. */
export function limbShare(a: FormArt): number {
  const all = count(silhouetteMask(a, 64));
  const limbIds = new Set(a.pieces.filter((p) => LIMB_BONES.has(p.bone as string)).map((p) => p.id));
  const rest = count(silhouetteMask(a, 64, false, (id) => limbIds.has(id)));
  return (all - rest) / Math.max(1, all);
}

export function chainPlan(chain: readonly FormArt[]): ChainPlan {
  const [first, ...later] = chain;
  if (!first) return { limbKeep: 9, limbDelta: 0 };
  const s0 = limbShare(first);
  const l0 = limbCount(first);
  let limbKeep = 9;
  let limbDelta = 0;
  for (const a of later) {
    if (s0 >= 0.05) limbKeep = Math.min(limbKeep, limbShare(a) / s0);
    limbDelta = Math.max(limbDelta, Math.abs(limbCount(a) - l0));
  }
  return { limbKeep, limbDelta };
}

export function postureClass(a: FormArt): Posture {
  const b = artBounds(a);
  const r = (b.maxX - b.minX) / Math.max(1e-6, b.maxY - b.minY);
  return r < 0.8 ? 'upright' : r > 1.6 ? 'long' : 'level';
}

export interface FinalPair extends FinalFeatures, ChainPlan {
  first: FormId;
  final: FormId;
  /** A branch final whose primary type differs from stage 1 (reported; it does not exempt). */
  typedBranch: boolean;
  broken: boolean;
}

/** What the lint needs from the brief: each stage's parent and primary type. */
export interface StageInfo {
  formId: FormId;
  from?: FormId;
  types: readonly string[];
}

/**
 * Thresholds, calibrated on B1's line breaks (planning/decisions/T23c-stages.md):
 * - hue: base-slot ΔE between stage 1 and the final of 19 or more;
 * - body plan: a later stage keeps under 35% of stage 1's limb area (legs vanish into a mound or a
 *   fish body), or its limb-bone count changes by 3 or more.
 * The dominant-fill, mean-colour, bone-set and posture-class features are reported but do not flag:
 * they did not separate the breaks from intended changes (a grub that becomes a beetle changes most
 * of its bones; a final that rears changes its posture class by design).
 */
export const FINAL_LINT = { maxBase: 19, minLimbKeep: 0.35, maxLimbDelta: 3 };

function colours(a: FormArt): { dom: string; mean: string } {
  const b = artBounds(a);
  const share = slotShares(a, Math.max(1, Math.max(b.maxX - b.minX, b.maxY - b.minY) / 80));
  let dom: PaletteSlot = 'base';
  let lab = [0, 0, 0];
  let tot = 0;
  for (const s of ['base', 'second', 'accent', 'extra'] as const) {
    const hex = s === 'extra' ? a.palette.extra : a.palette[s];
    if (!hex || !share[s]) continue;
    if (share[s] > share[dom]) dom = s;
    const l = hexToLab(hex);
    lab = lab.map((v, i) => v + (l[i] as number) * share[s]);
    tot += share[s];
  }
  const domHex = (dom === 'extra' ? a.palette.extra : a.palette[dom]) ?? a.palette.base;
  return { dom: domHex, mean: labToHex(lab.map((v) => v / Math.max(tot, 1e-9)) as [number, number, number]) };
}

const jaccard = (x: Set<string>, y: Set<string>) => {
  let inter = 0;
  for (const v of x) if (y.has(v)) inter++;
  const uni = x.size + y.size - inter;
  return uni ? 1 - inter / uni : 0;
};

export function finalFeatures(first: FormArt, final: FormArt): FinalFeatures {
  const a = colours(first);
  const b = colours(final);
  return {
    base: deltaE(first.palette.base, final.palette.base),
    dom: deltaE(a.dom, b.dom),
    mean: deltaE(a.mean, b.mean),
    bones: jaccard(new Set(first.pieces.map((p) => p.bone)), new Set(final.pieces.map((p) => p.bone))),
    parts: jaccard(new Set(first.pieces.map((p) => p.id)), new Set(final.pieces.map((p) => p.id))),
    plan: first.plan === final.plan ? 0 : 1,
    limbsA: limbCount(first),
    limbsB: limbCount(final),
    postureA: postureClass(first),
    postureB: postureClass(final),
  };
}

export function isBroken(f: FinalFeatures, c?: ChainPlan, t = FINAL_LINT): boolean {
  const planBreak = !!c && (c.limbKeep < t.minLimbKeep || c.limbDelta >= t.maxLimbDelta);
  return f.base >= t.maxBase || f.plan > 0 || planBreak;
}

/**
 * Stage 1 against the final of every evolution chain (each branch is its own chain). Branch
 * finals whose primary type differs from stage 1 are marked `typedBranch` but still flagged:
 * every line break B1 named is such a branch (decisions/T23c-stages.md).
 */
export function finalPairs(
  arts: readonly FormArt[],
  chains: readonly FormId[][],
  stages: readonly StageInfo[] = [],
): FinalPair[] {
  const byId = new Map(arts.map((a) => [a.formId, a]));
  const info = new Map(stages.map((s) => [s.formId, s]));
  const kids = new Map<string, number>();
  for (const s of stages) if (s.from) kids.set(s.from, (kids.get(s.from) ?? 0) + 1);
  const branchOf = (chain: readonly FormId[]) => chain.slice(0, -1).some((id) => (kids.get(id) ?? 0) > 1);
  const out: FinalPair[] = [];
  for (const chain of chains) {
    if (chain.length < 2) continue;
    const a = byId.get(chain[0] as FormId);
    const b = byId.get(chain[chain.length - 1] as FormId);
    if (!a || !b) continue;
    const f = finalFeatures(a, b);
    const c = chainPlan(chain.map((id) => byId.get(id)).filter((x): x is FormArt => !!x));
    const typedBranch = branchOf(chain) && info.get(a.formId)?.types[0] !== info.get(b.formId)?.types[0];
    out.push({ first: a.formId, final: b.formId, ...f, typedBranch, ...c, broken: isBroken(f, c) });
  }
  return out;
}
