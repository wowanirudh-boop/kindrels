/** Validation issues (world-regions draft §3.3–3.5, §4). */
import type { AreaId, RegionId } from '../../../contracts/ids';

export const VALIDATION_CODES = [
  // The six-climate rule (design document §4 v0.55).
  'missing-climate',
  'climate-area-mismatch',
  'climate-no-habitat',
  'coast-no-water-habitat',
  // Links between areas.
  'unknown-area',
  'dangling-warp',
  'one-way-warp',
  'one-way-seam',
  'dangling-gate',
  // Reachability with local items (rule D3).
  'unreachable-area',
  'unreachable-pickup',
  'unreachable-zone',
  'item-deadlock',
  'missing-travel-item',
  // Habitats against the catalog and the forms' climates.
  'missing-catalog',
  'unknown-form',
  'out-of-catalog-form',
  'climate-mismatched-form',
  // Type diversity of the wild Kindrels (rules 2–4, `checkDiversity`).
  'too-few-wild-types',
  'too-few-early-types',
  'type-over-share',
] as const;
export type ValidationCode = (typeof VALIDATION_CODES)[number];

export interface ValidationIssue {
  code: ValidationCode;
  regionId: RegionId;
  areaId?: AreaId;
  message: string;
  at?: { x: number; y: number };
}

export function formatValidationIssue(i: ValidationIssue): string {
  const where = i.areaId ? `${i.regionId}/${i.areaId}${i.at ? ` (${i.at.x}, ${i.at.y})` : ''}` : i.regionId;
  return `${where}: [${i.code}] ${i.message}`;
}
