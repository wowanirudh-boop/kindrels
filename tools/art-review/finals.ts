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
import { artBounds, deltaE, hexToLab, labToHex, slotShares } from '../../src/engine/art-render';

export interface FinalFeatures {
  /** ΔE between the base slots. */
  base: number;
  dom: number;
  mean: number;
  bones: number;
  parts: number;
  plan: number;
}

export interface FinalPair extends FinalFeatures {
  first: FormId;
  final: FormId;
  broken: boolean;
}

/**
 * Threshold on the base-slot ΔE between stage 1 and the final, calibrated on B1's line breaks
 * (planning/decisions/T23c-stages.md). The dominant-fill, mean-colour and topology features are
 * reported but do not flag: they did not separate the breaks from intended changes (a grub that
 * becomes a beetle changes most of its bones).
 */
export const FINAL_LINT = { maxBase: 19 };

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
  };
}

export function isBroken(f: FinalFeatures, t = FINAL_LINT): boolean {
  return f.base >= t.maxBase || f.plan > 0;
}

/** Stage 1 against the final of every evolution chain (each branch is its own chain). */
export function finalPairs(arts: readonly FormArt[], chains: readonly FormId[][]): FinalPair[] {
  const byId = new Map(arts.map((a) => [a.formId, a]));
  const out: FinalPair[] = [];
  for (const chain of chains) {
    if (chain.length < 2) continue;
    const a = byId.get(chain[0] as FormId);
    const b = byId.get(chain[chain.length - 1] as FormId);
    if (!a || !b) continue;
    const f = finalFeatures(a, b);
    out.push({ first: a.formId, final: b.formId, ...f, broken: isBroken(f) });
  }
  return out;
}
