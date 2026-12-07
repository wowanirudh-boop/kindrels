/**
 * `validateRegion`: every world check for one region, as a list of issues (empty = green).
 * The engine never imports content: the caller passes the region, its compiled areas (and
 * any neighbours, such as the hub, that its links lead to), habitats, catalog and form facts.
 */
import type { AreaId, FormId } from '../../../contracts/ids';
import type { Climate, HabitatDef, RegionCatalog, RegionDef } from '../../../contracts/world';
import type { CompiledArea } from '../format';
import { checkClimates } from './climates';
import { checkHabitatForms, type FormFacts } from './forms';
import type { ValidationCode, ValidationIssue } from './issues';
import { checkLinks } from './links';
import { checkReachability, type ReachStart } from './reach';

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
  /** Codes to leave out, e.g. the full six-climate check while a region is a partial slice. */
  skip?: readonly ValidationCode[];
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
  return issues.filter((i) => !skip.has(i.code));
}
