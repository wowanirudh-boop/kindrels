/** Names from the family briefs (content/families/<id>/brief.ts), for the name checker. */
import type { FamilyBrief } from '../../content/art/plans/types';
import type { NameEntry } from './names';

const briefMods = import.meta.glob<{ brief?: FamilyBrief }>('../../content/families/*/brief.ts', {
  eager: true,
});

export function briefNameEntries(): NameEntry[] {
  const out: NameEntry[] = [];
  for (const m of Object.values(briefMods)) {
    const b = m.brief;
    if (!b) continue;
    for (const s of b.stages)
      out.push({
        name: s.name,
        formId: s.formId,
        familyId: b.familyId,
        stage: s.stage,
        regions: b.catalog.regions,
      });
  }
  return out.sort((a, b) => a.familyId.localeCompare(b.familyId) || a.stage - b.stage);
}
