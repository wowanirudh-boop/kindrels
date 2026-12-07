/**
 * Static checks for the balance report (track T25): base-stat bands and learnset coverage. No
 * battles; everything reads the catalog.
 */
import { CONTENT } from '../../content/index';
import { bandFor, levelAt } from '../../src/contracts/bands';
import type { FormDef } from '../../src/contracts/form';
import type { MoveId, TypeId } from '../../src/contracts/ids';
import type { MoveDef } from '../../src/contracts/move';
import { levelMovesetFor } from '../../src/engine/progression/learnsets';
import {
  type LineKind,
  STAT_TOTAL_BANDS,
  stagesBelow,
  validateStatTotals,
} from '../../src/engine/progression/validators';
import { baseTotal, CATALOG_FORMS, poolOf } from './teams';

export function lineKindOf(f: FormDef): LineKind {
  if (f.legendary) return 'legendary';
  const n = f.stage + stagesBelow(CONTENT.forms, f.id);
  return n === 1 ? 'single' : n === 2 ? 'two-stage' : 'three-stage';
}

/** Where the form's base total sits in its band: 0 at the floor, 1 at the ceiling. */
export function bandPosition(f: FormDef): number {
  const band = STAT_TOTAL_BANDS[lineKindOf(f)][f.stage - 1];
  if (!band) return Number.NaN;
  return (baseTotal(f) - band[0]) / Math.max(1, band[1] - band[0]);
}

/** The catalog's stat-band issues (the content tests require none). */
export function statBandIssues(): number {
  return validateStatTotals(CONTENT).length;
}

const isAttack = (m: MoveDef | undefined): m is MoveDef =>
  m !== undefined && m.category !== 'status' && m.power > 0;

export interface CoverageIssue {
  formId: string;
  kind: 'noAttack' | 'noStab' | 'oneAttackType' | 'lateFirstAttack' | 'offStatStab';
  detail: string;
}

/**
 * Learnset coverage problems: no attack in the NPC moveset at the level the form is met (no
 * attack at all, or none of its own type), a whole learnset with one attacking type, and a
 * first attack learned after level 1.
 */
export function coverageIssues(forms: readonly FormDef[] = CATALOG_FORMS): CoverageIssue[] {
  const out: CoverageIssue[] = [];
  for (const f of forms) {
    // Met at: unevolved forms in the first region's band, evolved forms at k = 3, legendaries at k = 6 (mid band).
    const k = poolOf(f) === 'unevolved' ? 0 : poolOf(f) === 'evolved' ? 3 : 6;
    const level = levelAt(bandFor(k), 500);
    const set = levelMovesetFor(f, level, 0, CONTENT.moves).map((id: MoveId) => CONTENT.moves.get(id));
    const attacks = set.filter(isAttack);
    if (attacks.length === 0) out.push({ formId: f.id, kind: 'noAttack', detail: `level ${level}` });
    else if (!attacks.some((m) => f.types.includes(m.type)))
      out.push({
        formId: f.id,
        kind: 'noStab',
        detail: `level ${level}: ${attacks.map((m) => m.id).join(', ')}`,
      });
    // Its own-type attacks all use its weaker attacking stat (the other one at least 20% higher).
    const stab = attacks.filter((m) => f.types.includes(m.type));
    const strong =
      f.base.atk >= f.base.spa * 1.2 ? 'physical' : f.base.spa >= f.base.atk * 1.2 ? 'special' : null;
    if (strong && stab.length > 0 && stab.every((m) => m.category !== strong))
      out.push({
        formId: f.id,
        kind: 'offStatStab',
        detail: `${strong} (atk ${f.base.atk}, spa ${f.base.spa}): ${stab.map((m) => m.id).join(', ')}`,
      });
    const all = f.learnset.map((e) => CONTENT.moves.get(e.moveId)).filter(isAttack);
    const types = new Set<TypeId>(all.map((m) => m.type));
    if (types.size <= 1)
      out.push({ formId: f.id, kind: 'oneAttackType', detail: [...types].join(', ') || 'none' });
    const first = f.learnset.filter((e) => isAttack(CONTENT.moves.get(e.moveId))).map((e) => e.level);
    const lo = first.length > 0 ? Math.min(...first) : Number.POSITIVE_INFINITY;
    if (lo > 1) out.push({ formId: f.id, kind: 'lateFirstAttack', detail: `level ${lo}` });
  }
  return out;
}
