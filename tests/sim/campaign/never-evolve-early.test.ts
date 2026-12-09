/**
 * Owner decision GDD v0.77 (design document §12), integrator reading "Early" (2026-12-09): the 33
 * never-evolving final forms, raised into the 500–549 band, may not be caught in the wild before
 * a standard region's third hall, i.e. on the legs to halls 1 and 2 of Tidewater, Terrace,
 * Starwell, Fjord and Canopy. The advanced regions field final forms from their first hall and
 * are exempt.
 *
 * Everything is computed from the data:
 * - the 33: non-legendary stage-1 forms that are final and never evolve, whose generated total
 *   (`targetTotal`, before the v0.77 lift) lay under the final band, so v0.77 raised them;
 * - the legs: the region's halls in story order; the legs to halls 1 and 2 end at the second
 *   hall, and the leg from it to the third hall is not early (the integrator's reading, as the
 *   Fjord and Terrace tracks applied it);
 * - a form may only spawn in a climate its brief names, underground only if it lives there
 *   (each region's wild tests); a form a region can only offer early because it has no later
 *   habitat of such a climate is listed in `OPEN` until the habitat's owner adds one;
 * - a habitat is early (on the legs to halls 1 and 2) when an area that holds it has a trainer
 *   placed at or before the second hall's story position. A habitat in no area or with no
 *   placed trainer counts as early when its slots' levels sit below the second hall's.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import type { ContentPack } from '../../../src/contracts/content';
import type { FamilyData } from '../../../src/contracts/form';
import type { FormId, RegionId } from '../../../src/contracts/ids';
import type { HabitatDef } from '../../../src/contracts/world';
import { FINAL_TOTAL_BAND } from '../../../src/engine/progression/validators/statTotals';
import { regionPacks } from '../../../src/game/campaign/regions';
import { contentAreaSources } from '../../../src/game/world/areas';
import { targetTotal } from '../../../tools/family-data/build';
import { seedId } from '../../../tools/family-data/overrides';

const STANDARD: readonly RegionId[] = ['tidewater', 'terrace', 'starwell', 'fjord', 'canopy'] as RegionId[];

/** The never-evolving finals that v0.77 raised from under the band. */
const NEVER_EVOLVE: ReadonlySet<FormId> = new Set(
  [...CONTENT.forms.values()]
    .filter(
      (f) =>
        !f.legendary &&
        f.stage === 1 &&
        f.final &&
        f.evolutions.length === 0 &&
        targetTotal(seedId(f.familyId), 'single', 1) < FINAL_TOTAL_BAND[0],
    )
    .map((f) => f.id),
);

const familyModules = import.meta.glob<{ FAMILY: ContentPack<'family'> }>(
  '../../../content/families/*/data.ts',
  {
    eager: true,
  },
);
/** Form → its brief's habitat facts (climates, underground). */
const BRIEF = new Map(
  Object.values(familyModules).flatMap((mod) =>
    mod.FAMILY.entries.flatMap((e: FamilyData) =>
      (e.habitats ?? []).map((h) => [h.formId as string, h] as const),
    ),
  ),
);

/** True when the form's brief allows it in the habitat (climate, and underground if it is). */
function fits(formId: FormId, h: HabitatDef): boolean {
  const b = BRIEF.get(formId);
  return !!b && b.climates.includes(h.climate) && (!h.underground || b.underground === true);
}

/**
 * Early slots that cannot move yet, `region: habitat: form` (v0.77, 2026-12-09): the region has
 * no habitat after its second hall in a climate the form's brief names, so moving the slot would
 * break the brief-climate rule. They wait for a later habitat (an area change) or a brief change.
 * The test fails if an entry is fixed (remove it) or a movable one is missing.
 */
const OPEN: readonly string[] = [
  'starwell: salt-lake-crust: ferrumble',
  'starwell: steppe-road-flowers: cuspecter',
  'starwell: steppe-road-flowers: hourshell',
  'starwell: steppe-road-tallgrass: hopleaf',
  'starwell: steppe-road-tallgrass: tombcarp',
  'terrace: aqueduct-shingle: aurapuff',
  'terrace: barley-grass: fanemoth',
  'terrace: ridge-flags: cuspecter',
  'terrace: ridge-flags: tombcarp',
  'tidewater: floodplain-ricegrass: spurbrawl',
  'tidewater: floodplain-ricegrass: cuspecter',
  'tidewater: floodplain-ponds: tombcarp',
];

/** Habitat id → the areas whose maps hold it. */
function habitatAreas(): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const area of contentAreaSources().values()) {
    const habitats = (area as { habitats?: readonly { habitatId: string }[] }).habitats ?? [];
    for (const { habitatId } of habitats) {
      const list = out.get(habitatId) ?? [];
      if (!list.includes(area.id)) list.push(area.id);
      out.set(habitatId, list);
    }
  }
  return out;
}

interface RegionEarly {
  thirdHall: string;
  early: HabitatDef[];
  later: HabitatDef[];
}

function earlyHabitats(r: RegionId): RegionEarly {
  const pack = regionPacks().get(r);
  if (!pack) throw new Error(`no pack for ${r}`);
  const halls = [...pack.halls].sort((a, b) => a.storyPos - b.storyPos);
  const second = halls[1];
  const third = halls[2];
  if (!second || !third) throw new Error(`${r} has fewer than three halls`);
  const storyPos = new Map(pack.trainers.map((t) => [t.id as string, t.storyPos]));
  const areasOf = habitatAreas();
  const early: HabitatDef[] = [];
  const later: HabitatDef[] = [];
  for (const h of pack.habitats) {
    const areas = areasOf.get(h.id) ?? [];
    const positions = pack.placements
      .filter((p) => areas.includes(p.areaId))
      .map((p) => storyPos.get(p.trainerId))
      .filter((s): s is number => s !== undefined);
    const isEarly =
      positions.length > 0
        ? Math.min(...positions) <= second.storyPos
        : h.slots.some((s) => s.relLevel[0] < second.relLevel[0]);
    (isEarly ? early : later).push(h);
  }
  return { thirdHall: third.id, early, later };
}

describe('v0.77: never-evolving final forms are not wild before a standard region third hall', () => {
  it('derives exactly the 33 never-evolving forms v0.77 raised', () => {
    expect(NEVER_EVOLVE.size).toBe(33);
  });

  const blocked: string[] = [];
  for (const r of STANDARD) {
    it(`${r}: no habitat open before the third hall offers one of the 33 it could offer later`, () => {
      const { thirdHall, early, later } = earlyHabitats(r);
      // The split is not vacuous: the region has habitats on both sides of its second hall.
      expect(early.length, `${r}: early habitats`).toBeGreaterThan(0);
      expect(later.length, `${r}: later habitats`).toBeGreaterThan(0);
      const bad: string[] = [];
      for (const h of early)
        for (const s of h.slots) {
          if (!NEVER_EVOLVE.has(s.formId)) continue;
          const entry = `${r}: ${h.id}: ${s.formId}`;
          if (later.some((l) => fits(s.formId, l))) bad.push(entry);
          else blocked.push(entry);
        }
      expect(bad, `${r}: never-evolving finals before ${thirdHall}`).toEqual([]);
    });
  }

  it('lists exactly the early slots that have no later habitat of a fitting climate (OPEN)', () => {
    expect([...blocked].sort()).toEqual([...OPEN].sort());
  });
});
