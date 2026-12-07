/**
 * `validateRegion`: every world check for one region, as a list of issues (empty = green):
 * the six-climate rule, links, reachability, habitat forms and type diversity.
 * The engine never imports content: the caller passes the region, its compiled areas (and
 * any neighbours, such as the hub, that its links lead to), habitats, catalog and form facts.
 */
import type { AreaId, FormId, HabitatId } from '../../../contracts/ids';
import type { Climate, HabitatDef, RegionCatalog, RegionDef } from '../../../contracts/world';
import type { CompiledArea } from '../format';
import { checkClimates } from './climates';
import { checkDiversity, type DiversityRules, habitatsInAreas } from './diversity';
import { checkHabitatForms, type FormFacts } from './forms';
import type { ValidationCode, ValidationIssue } from './issues';
import { checkLinks } from './links';
import { checkReachability, floodFill, type ReachStart } from './reach';

export interface RegionValidationInput {
  region: RegionDef;
  /** Compiled areas by id: the region's own and any outside areas its links lead to. */
  areas: ReadonlyMap<AreaId, CompiledArea>;
  habitats: readonly HabitatDef[];
  catalog?: RegionCatalog;
  forms: ReadonlyMap<FormId, FormFacts>;
  /** The climates a form lives in, from its family brief (`FamilyData.habitats`). */
  formClimates?: (id: FormId) => readonly Climate[] | undefined;
  /** Where the flood fill starts; the hub area's spawn by default. */
  start?: ReachStart;
  /**
   * Habitats catchable before the first hall (diversity rule 3). Default: the habitats placed
   * in the areas reached from `start` with no traversal capability.
   */
  earlyHabitats?: ReadonlySet<HabitatId>;
  /** Overrides of the diversity thresholds (`DIVERSITY_RULES`). */
  diversity?: Partial<DiversityRules>;
  /**
   * Codes to leave out, e.g. the full six-climate check or the diversity codes while a region
   * is a partial slice. Every code can be skipped.
   */
  skip?: readonly ValidationCode[];
}

/** The habitats in the areas reached from the start without any traversal capability. */
export function earlyHabitatsOf(
  input: Pick<RegionValidationInput, 'region' | 'areas' | 'start'>,
): Set<HabitatId> {
  const { region, areas } = input;
  const hub = areas.get(region.hubArea);
  const from =
    input.start ?? (hub ? { areaId: hub.meta.id as AreaId, x: hub.spawn.x, y: hub.spawn.y } : undefined);
  if (!from) return new Set();
  const reached = floodFill(from, areas, new Set(), (a) => a.meta.regionId === region.id);
  const own = [...areas.values()].filter((a) => a.meta.regionId === region.id);
  return habitatsInAreas(own, new Set(reached.keys()));
}

export function validateRegion(input: RegionValidationInput): ValidationIssue[] {
  const { region, areas } = input;
  const own = [...areas.values()].filter((a) => a.meta.regionId === region.id);
  const issues = [
    ...checkClimates(region, areas, input.habitats),
    ...checkLinks(region.id, own, areas),
    ...checkReachability(region, areas, input.start).issues,
    ...checkHabitatForms(region.id, input.habitats, input.catalog, input.forms, input.formClimates),
  ];
  const skip = new Set(input.skip ?? []);
  if (!(skip.has('too-few-wild-types') && skip.has('too-few-early-types') && skip.has('type-over-share')))
    issues.push(
      ...checkDiversity({
        regionId: region.id,
        habitats: input.habitats,
        forms: input.forms,
        earlyHabitats: input.earlyHabitats ?? earlyHabitatsOf(input),
        ...(input.diversity ? { rules: input.diversity } : {}),
      }),
    );
  return issues.filter((i) => !skip.has(i.code));
}
