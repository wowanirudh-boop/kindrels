/**
 * Stage-distinctness lint (track T23c-stages). Flags consecutive evolution stages that look like
 * the same drawing scaled up plus a prop, which the max-dimension silhouette IoU in `lintFamily`
 * misses. Each stage is scaled to a common height and compared on:
 *
 * - `hIoU`: silhouette IoU at a common height, best over small horizontal shifts;
 * - `pose`: mean movement of the bone centroids (in body heights), weighted by area;
 * - `turn`: mean change of each bone's principal-axis angle (degrees), weighted by area;
 * - `parts`: Jaccard distance between the two stages' piece-id sets;
 * - `aspect`: |log| change of the width-to-height ratio;
 * - `tone`: mean colour difference (ΔE/100) of the base, second and accent palette slots.
 *
 * The weights and threshold were calibrated on the blind review B1's same-stage judgments
 * (planning/art-review/T23c/stages.md has the method and the precision and recall).
 */
import type { FormArt } from '../../src/contracts/art';
import type { FormId } from '../../src/contracts/ids';
import {
  artBounds,
  deltaE,
  fillRings,
  isInteriorLine,
  type Mask,
  newMask,
  primRings,
} from '../../src/engine/art-render';

/** Grid height in pixels for the height-normalised masks; the width is 2.5× to fit long forms. */
const GRID_H = 64;
const GRID_W = 160;
/** Horizontal shifts tried (± px) when matching two silhouettes. */
const SHIFT = 6;

export interface StageFeatures {
  hIoU: number;
  pose: number;
  turn: number;
  parts: number;
  aspect: number;
  tone: number;
}

export interface StagePair extends StageFeatures {
  from: FormId;
  to: FormId;
  /** Similarity score: above `STAGE_LINT.threshold` the two stages read as the same drawing. */
  score: number;
}

/**
 * Calibrated weights (score = hIoU − wPose·pose − wTurn·turn/90 − wParts·parts − wAspect·aspect
 * − wTone·tone). Turn and tone are measured and reported but did not improve the fit (weight 0).
 * See planning/decisions/T23c-stages.md for the calibration record.
 */
export const STAGE_LINT = {
  wPose: 3,
  wTurn: 0,
  wParts: 0.5,
  wAspect: 0.25,
  wTone: 0,
  /** Just above the flattest family at the accepted bar (0.273 on B1's commit). */
  threshold: 0.275,
};

interface Shape {
  mask: Mask;
  /** Width over height of the art bounds. */
  aspect: number;
  /** Per bone: area, centroid (heights, from the bottom centre) and principal-axis angle. */
  bones: Map<string, { area: number; cx: number; cy: number; ang: number }>;
  ids: Set<string>;
}

function shape(art: FormArt): Shape {
  const b = artBounds(art);
  const h = b.maxY - b.minY;
  const k = (GRID_H - 2) / h;
  const cx = (b.minX + b.maxX) / 2;
  const tf = ([x, y]: [number, number]): [number, number] => [
    GRID_W / 2 + (x - cx) * k,
    GRID_H - 1 - (b.maxY - y) * k,
  ];
  const mask = newMask(GRID_W, GRID_H);
  const byBone = new Map<string, Mask>();
  for (const piece of art.pieces) {
    let m = byBone.get(piece.bone);
    if (!m) {
      m = newMask(GRID_W, GRID_H);
      byBone.set(piece.bone, m);
    }
    for (const p of piece.prims) {
      if (isInteriorLine(p) || p.mark) continue;
      fillRings(mask, primRings(p), tf);
      fillRings(m, primRings(p), tf);
    }
  }
  const bones = new Map<string, { area: number; cx: number; cy: number; ang: number }>();
  for (const [bone, m] of byBone) {
    let n = 0;
    let sx = 0;
    let sy = 0;
    for (let y = 0; y < m.h; y++)
      for (let x = 0; x < m.w; x++)
        if (m.data[y * m.w + x]) {
          n++;
          sx += x;
          sy += y;
        }
    if (n < 4) continue;
    const mx = sx / n;
    const my = sy / n;
    let xx = 0;
    let yy = 0;
    let xy = 0;
    for (let y = 0; y < m.h; y++)
      for (let x = 0; x < m.w; x++)
        if (m.data[y * m.w + x]) {
          xx += (x - mx) ** 2;
          yy += (y - my) ** 2;
          xy += (x - mx) * (y - my);
        }
    const ang = (0.5 * Math.atan2(2 * xy, xx - yy) * 180) / Math.PI;
    bones.set(bone, {
      area: n,
      cx: (mx - GRID_W / 2) / (GRID_H - 2),
      cy: (GRID_H - 1 - my) / (GRID_H - 2),
      ang,
    });
  }
  return {
    mask,
    aspect: (b.maxX - b.minX) / h,
    bones,
    ids: new Set(art.pieces.map((p) => p.id)),
  };
}

function shiftedIoU(a: Mask, b: Mask): number {
  let best = 0;
  for (let s = -SHIFT; s <= SHIFT; s++) {
    let inter = 0;
    let uni = 0;
    for (let y = 0; y < a.h; y++)
      for (let x = 0; x < a.w; x++) {
        const xb = x - s;
        const p = a.data[y * a.w + x] ? 1 : 0;
        const q = xb >= 0 && xb < b.w && b.data[y * b.w + xb] ? 1 : 0;
        inter += p & q;
        uni += p | q;
      }
    best = Math.max(best, uni ? inter / uni : 1);
  }
  return best;
}

/** Feature vector for a pair of stages (order does not matter). */
export function stageFeatures(a: FormArt, b: FormArt): StageFeatures {
  const A = shape(a);
  const B = shape(b);
  let w = 0;
  let pose = 0;
  let turn = 0;
  for (const [bone, p] of A.bones) {
    const q = B.bones.get(bone);
    if (!q) continue;
    const wt = Math.sqrt(p.area * q.area);
    w += wt;
    pose += wt * Math.hypot(p.cx - q.cx, p.cy - q.cy);
    let d = Math.abs(p.ang - q.ang) % 180;
    if (d > 90) d = 180 - d;
    turn += wt * d;
  }
  let inter = 0;
  for (const id of A.ids) if (B.ids.has(id)) inter++;
  const union = A.ids.size + B.ids.size - inter;
  return {
    hIoU: shiftedIoU(A.mask, B.mask),
    pose: w ? pose / w : 0,
    turn: w ? turn / w : 0,
    parts: union ? 1 - inter / union : 0,
    aspect: Math.abs(Math.log(A.aspect / B.aspect)),
    tone:
      (deltaE(a.palette.base, b.palette.base) +
        deltaE(a.palette.second, b.palette.second) +
        deltaE(a.palette.accent, b.palette.accent)) /
      300,
  };
}

export function stageScore(f: StageFeatures, w = STAGE_LINT): number {
  return (
    f.hIoU -
    w.wPose * f.pose -
    (w.wTurn * f.turn) / 90 -
    w.wParts * f.parts -
    w.wAspect * f.aspect -
    w.wTone * f.tone
  );
}

/** Every consecutive stage pair along the given chains (each pair once). */
export function stagePairs(arts: readonly FormArt[], chains: readonly FormId[][]): StagePair[] {
  const byId = new Map(arts.map((a) => [a.formId, a]));
  const seen = new Set<string>();
  const out: StagePair[] = [];
  for (const chain of chains)
    for (let i = 1; i < chain.length; i++) {
      const key = `${chain[i - 1]}>${chain[i]}`;
      const a = byId.get(chain[i - 1] as FormId);
      const b = byId.get(chain[i] as FormId);
      if (seen.has(key) || !a || !b) continue;
      seen.add(key);
      const f = stageFeatures(a, b);
      out.push({ from: a.formId, to: b.formId, ...f, score: stageScore(f) });
    }
  return out;
}

/** The family's flatness: the mean pair score over its consecutive stage pairs. */
export function familyFlatness(pairs: readonly StagePair[]): number {
  return pairs.length ? pairs.reduce((m, p) => m + p.score, 0) / pairs.length : 0;
}
