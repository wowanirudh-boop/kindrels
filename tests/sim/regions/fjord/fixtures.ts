/** Shared inputs for the Fjord Isles trainer and wild-table checks (track T24). */
import { CONTENT } from '../../../../content/index';
import { FJORD_CATALOG } from '../../../../content/regions/fjord/habitats/catalog';
import type { FormDef } from '../../../../src/contracts/form';
import type { FamilyId, FormId } from '../../../../src/contracts/ids';
import type { TeamMemberTemplate, TrainerDef } from '../../../../src/contracts/trainer';
import { npcStage } from '../../../../src/engine/scaling';

export const CATALOG_FORMS: ReadonlySet<FormId> = new Set([
  ...FJORD_CATALOG.exclusive,
  ...FJORD_CATALOG.shared,
]);

export function familyForms(id: FamilyId): FormDef[] {
  const fam = CONTENT.families.get(id);
  if (!fam) throw new Error(`unknown family ${id}`);
  return fam.forms.map((f) => {
    const form = CONTENT.forms.get(f);
    if (!form) throw new Error(`unknown form ${f}`);
    return form;
  });
}

/** The stage story position picks for a member (no doctrine bias in the Fjord Isles). */
export function memberStage(t: TrainerDef, mem: TeamMemberTemplate): number {
  const n = Math.max(...familyForms(mem.familyId).map((f) => f.stage));
  return npcStage(n, t.storyPos, t.role);
}

/** Every form the team builder may field for a member: the pin, or the stage's whole pool. */
export function possibleForms(t: TrainerDef, mem: TeamMemberTemplate): FormDef[] {
  if (mem.formOverride !== undefined) {
    const f = CONTENT.forms.get(mem.formOverride);
    return f ? [f] : [];
  }
  const stage = memberStage(t, mem);
  const forms = familyForms(mem.familyId);
  const best = Math.max(...forms.filter((f) => f.stage <= stage).map((f) => f.stage));
  return forms.filter((f) => f.stage === best);
}
