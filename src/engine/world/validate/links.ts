/**
 * Link integrity: every warp, seam and gate leads somewhere, and warps and seams link back
 * unless a warp is declared one-way (a drop, a slide).
 */
import type { AreaId, RegionId } from '../../../contracts/ids';
import { type CompiledArea, OPPOSITE } from '../format';
import type { ValidationIssue } from './issues';

/** Checks the links of `from` (a region's areas) against every known area. */
export function checkLinks(
  regionId: RegionId,
  from: readonly CompiledArea[],
  areas: ReadonlyMap<AreaId, CompiledArea>,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  for (const area of from) {
    const areaId = area.meta.id;
    for (const w of area.warps) {
      const at = { x: w.x, y: w.y };
      const target = areas.get(w.to.areaId);
      const back = target?.warps.find((t) => t.id === w.to.warpId);
      if (!back) {
        issues.push({
          code: 'dangling-warp',
          regionId,
          areaId,
          at,
          message: `warp "${w.id}" leads to missing ${target ? 'warp' : 'area'} ${w.to.areaId}#${w.to.warpId}`,
        });
        continue;
      }
      if (!w.oneWay && !(back.to.areaId === areaId && back.to.warpId === w.id))
        issues.push({
          code: 'one-way-warp',
          regionId,
          areaId,
          at,
          message: `warp "${w.id}" leads to ${w.to.areaId}#${w.to.warpId}, which does not lead back (declare oneWay if meant)`,
        });
    }

    for (const s of area.seams) {
      const target = areas.get(s.areaId);
      if (!target) {
        issues.push({
          code: 'one-way-seam',
          regionId,
          areaId,
          message: `${s.edge} seam leads to missing area ${s.areaId}`,
        });
        continue;
      }
      const from0 = s.range[0] + s.offset;
      const to0 = s.range[1] + s.offset;
      const reciprocal = target.seams.find(
        (t) =>
          t.edge === OPPOSITE[s.edge] &&
          t.areaId === areaId &&
          t.offset === -s.offset &&
          t.range[0] <= from0 &&
          t.range[1] >= to0,
      );
      if (!reciprocal)
        issues.push({
          code: 'one-way-seam',
          regionId,
          areaId,
          message: `${s.edge} seam into ${s.areaId} has no matching ${OPPOSITE[s.edge]} seam back (offset ${-s.offset}, covering ${from0}..${to0})`,
        });
    }

    for (const g of area.gates) {
      const target = areas.get(g.to.areaId);
      if (!target?.warps.some((t) => t.id === g.to.warpId))
        issues.push({
          code: 'dangling-gate',
          regionId,
          areaId,
          at: { x: g.rect[0], y: g.rect[1] },
          message: `gate "${g.id}" leads to missing ${g.to.areaId}#${g.to.warpId}`,
        });
    }
  }
  return issues;
}
