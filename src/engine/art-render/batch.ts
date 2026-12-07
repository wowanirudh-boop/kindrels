/**
 * Batch checks across families (style v2): palette spread and body-plan share.
 *
 * A single family can pass every per-form rule and still make the dex look samey: pilot A drew five
 * of its twelve families in sand, tan and ochre. These checks look at a batch (or the whole dex) at
 * once. Pure functions of their inputs; the review tools and tests feed them content.
 */
import type { BodyPlanId, FormArt } from '../../contracts/art';
import { chroma, hexToLab, hueDeg } from './colour';
import type { LintIssue } from './lint';
import { silhouetteIoU } from './metrics';

// ---------------------------------------------------------------- palette spread

/** Hue sectors are 30° of CIELAB hue: twelve around the wheel. */
export const HUE_SECTOR_DEG = 30;
/** Below this chroma a colour has no usable hue: it counts in a separate neutral bucket. */
export const NEUTRAL_CHROMA = 10;
/**
 * Brown/tan, the pilot's sameness: mid lightness, low-to-mid chroma, orange-to-yellow hue.
 * Creams (L > 80), saturated oranges and yellows (C > 50) and reds (h < 40) fall outside.
 */
export const BROWN_TAN = { lMin: 30, lMax: 80, cMin: 8, cMax: 50, hMin: 40, hMax: 100 } as const;
/** At most this share of families may have a brown/tan identity colour. */
export const BROWN_TAN_MAX_SHARE = 0.17;
/** At most this share of families (and never fewer than HUE_SECTOR_MIN_CAP) in one hue sector. */
export const HUE_SECTOR_MAX_SHARE = 0.25;
export const HUE_SECTOR_MIN_CAP = 3;
/** A batch of n families must use at least min(HUE_SECTORS_MIN, ceil(n / 2) + 1) sectors. */
export const HUE_SECTORS_MIN = 7;

export interface FamilyColour {
  family: string;
  /** The family's identity colour: the base slot of its first stage. */
  colour: string;
}

/** The identity colour of a family: the base slot of its first form. */
export function familyColour(arts: readonly FormArt[]): FamilyColour | null {
  const a = arts[0];
  return a ? { family: a.familyId, colour: a.palette.base } : null;
}

export function isBrownTan(hex: string): boolean {
  const [l] = hexToLab(hex);
  const c = chroma(hex);
  const h = hueDeg(hex);
  const b = BROWN_TAN;
  return l >= b.lMin && l <= b.lMax && c >= b.cMin && c <= b.cMax && h >= b.hMin && h <= b.hMax;
}

/** The hue sector index 0–11, or -1 for a neutral (near-grey) colour. */
export function hueSector(hex: string): number {
  if (chroma(hex) < NEUTRAL_CHROMA) return -1;
  return Math.floor(hueDeg(hex) / HUE_SECTOR_DEG) % (360 / HUE_SECTOR_DEG);
}

export interface PaletteSpread {
  brownTan: string[];
  sectors: Map<number, string[]>;
  sectorCap: number;
  sectorsNeeded: number;
}

export function paletteSpread(fams: readonly FamilyColour[]): PaletteSpread {
  const n = fams.length;
  const sectors = new Map<number, string[]>();
  for (const f of fams) {
    const s = hueSector(f.colour);
    sectors.set(s, [...(sectors.get(s) ?? []), f.family]);
  }
  return {
    brownTan: fams.filter((f) => isBrownTan(f.colour)).map((f) => f.family),
    sectors,
    sectorCap: Math.max(HUE_SECTOR_MIN_CAP, Math.ceil(n * HUE_SECTOR_MAX_SHARE)),
    sectorsNeeded: Math.min(HUE_SECTORS_MIN, Math.ceil(n / 2) + 1),
  };
}

/** Errors when a batch is too brown/tan, crowds one hue sector or uses too few sectors. */
export function lintPaletteSpread(fams: readonly FamilyColour[]): LintIssue[] {
  const out: LintIssue[] = [];
  if (fams.length < 2) return out;
  const s = paletteSpread(fams);
  const maxBrown = Math.floor(fams.length * BROWN_TAN_MAX_SHARE);
  if (s.brownTan.length > maxBrown)
    out.push({
      level: 'error',
      rule: 'brown-tan',
      msg: `${s.brownTan.length} of ${fams.length} families are brown/tan (${s.brownTan.join(', ')}); at most ${maxBrown}`,
    });
  for (const [sector, names] of s.sectors) {
    if (names.length <= s.sectorCap) continue;
    const where = sector < 0 ? 'neutral' : `hue ${sector * HUE_SECTOR_DEG}–${(sector + 1) * HUE_SECTOR_DEG}°`;
    out.push({
      level: 'error',
      rule: 'hue-sector',
      msg: `${names.length} families in ${where} (${names.join(', ')}); at most ${s.sectorCap}`,
    });
  }
  const used = [...s.sectors.keys()].filter((k) => k >= 0).length;
  if (used < s.sectorsNeeded)
    out.push({
      level: 'error',
      rule: 'hue-spread',
      msg: `${used} hue sectors used; at least ${s.sectorsNeeded} for ${fams.length} families`,
    });
  return out;
}

// ---------------------------------------------------------------- body-plan share

/** Family slots in the full dex (content/catalog/plan.json: 360 families). */
export const FAMILY_SLOTS = 360;
/** No body plan may hold more than this share of the dex's family slots. */
export const PLAN_SHARE_CAP = 0.08;
/** The hard cap in families: floor(360 × 0.08) = 28. */
export const PLAN_FAMILY_CAP = Math.floor(FAMILY_SLOTS * PLAN_SHARE_CAP);
/** From this many families on, a plan above PLAN_SHARE_CAP of the current families warns. */
export const PLAN_SHARE_WARN_FROM = 50;
/**
 * Two families on the same plan whose stage-1 silhouettes overlap by more than this IoU warn as
 * look-alikes. Measured on pilot A v2 (64 px grid): forms against their own plan's yardstick score
 * 0.31–0.72; pairs from different families that read as clearly different creatures reach 0.75
 * (curlguard/hushfang, slateling/hushfang); the closest yardstick pair (heavy/shelled) is 0.80. A
 * same-plan pair above 0.80 is therefore closer than any pair we accept as distinct today. One
 * family's stages may overlap up to 0.85 (the stage IoU rule), a looser limit for a looser case.
 */
export const SAME_PLAN_LOOKALIKE_IOU = 0.8;

export interface FamilyPlan {
  family: string;
  plan: BodyPlanId;
}

export function planCounts(fams: readonly FamilyPlan[]): Map<BodyPlanId, string[]> {
  const m = new Map<BodyPlanId, string[]>();
  for (const f of fams) m.set(f.plan, [...(m.get(f.plan) ?? []), f.family]);
  return m;
}

/**
 * The plan-share validator: an error when a plan holds more than PLAN_FAMILY_CAP families; once the
 * dex has PLAN_SHARE_WARN_FROM families, a warning when a plan holds more than PLAN_SHARE_CAP of them.
 */
export function lintPlanShare(fams: readonly FamilyPlan[]): LintIssue[] {
  const out: LintIssue[] = [];
  const n = fams.length;
  for (const [plan, names] of planCounts(fams)) {
    if (names.length > PLAN_FAMILY_CAP)
      out.push({
        level: 'error',
        rule: 'plan-share',
        msg: `${plan} holds ${names.length} families; the cap is ${PLAN_FAMILY_CAP} (${PLAN_SHARE_CAP * 100}% of ${FAMILY_SLOTS} slots)`,
      });
    else if (n >= PLAN_SHARE_WARN_FROM && names.length > n * PLAN_SHARE_CAP)
      out.push({
        level: 'warn',
        rule: 'plan-share',
        msg: `${plan} holds ${names.length} of ${n} families (${Math.round((names.length / n) * 100)}%); keep each plan at or under ${PLAN_SHARE_CAP * 100}%`,
      });
  }
  return out;
}

/** Same-plan look-alikes: stage-1 forms of different families on one plan, compared by silhouette IoU. */
export function lintSamePlanLookalikes(firstForms: readonly FormArt[]): LintIssue[] {
  const out: LintIssue[] = [];
  for (let i = 0; i < firstForms.length; i++) {
    for (let j = i + 1; j < firstForms.length; j++) {
      const a = firstForms[i] as FormArt;
      const b = firstForms[j] as FormArt;
      if (a.plan !== b.plan || a.familyId === b.familyId) continue;
      const iou = silhouetteIoU(a, b);
      if (iou > SAME_PLAN_LOOKALIKE_IOU)
        out.push({
          level: 'warn',
          rule: 'same-plan-lookalike',
          msg: `${a.formId} and ${b.formId} (${a.plan}) overlap at IoU ${iou.toFixed(2)}; above ${SAME_PLAN_LOOKALIKE_IOU}`,
        });
    }
  }
  return out;
}
