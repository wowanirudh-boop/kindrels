/**
 * Type diversity of a region's wild Kindrels (world-regions draft §3.4, rules 2–4; decision D7).
 * Rule 1, a missing climate, is the six-climate check (`checkClimates`).
 *
 *  2. at least `minWildTypes` of the 19 types are wild in the region;
 *  3. at least `minEarlyTypes` types are catchable before the first hall, in habitats of at
 *     least `minEarlyClimates` climates;
 *  4. no type is on more than `maxTypeShare` of the region's slots (a dual-type form counts
 *     for both its types).
 *
 * The thresholds are tunable. Forms the facts do not know are skipped here (the forms check
 * reports them).
 */
import type { AreaId, FormId, HabitatId, RegionId, TypeId } from '../../../contracts/ids';
import type { HabitatDef } from '../../../contracts/world';
import type { CompiledArea } from '../format';
import type { FormFacts } from './forms';
import type { ValidationCode, ValidationIssue } from './issues';

export interface DiversityRules {
  minWildTypes: number;
  minEarlyTypes: number;
  minEarlyClimates: number;
  /** A fraction of the region's slots, e.g. 0.2. */
  maxTypeShare: number;
}

export const DIVERSITY_RULES: Readonly<DiversityRules> = Object.freeze({
  minWildTypes: 14,
  minEarlyTypes: 8,
  minEarlyClimates: 2,
  maxTypeShare: 0.2,
});

/** The diversity codes; all three are `ValidationCode`s, so `validateRegion` can skip them. */
export const DIVERSITY_CODES = [
  'too-few-wild-types',
  'too-few-early-types',
  'type-over-share',
] as const satisfies readonly ValidationCode[];
export type DiversityCode = (typeof DIVERSITY_CODES)[number];

/** A diversity finding: a `ValidationIssue` with one of the diversity codes. */
export type DiversityIssue = ValidationIssue & { code: DiversityCode };

export interface DiversityInput {
  regionId: RegionId;
  habitats: readonly HabitatDef[];
  forms: ReadonlyMap<FormId, FormFacts>;
  /** Habitats the player can reach before the first hall. */
  earlyHabitats: ReadonlySet<HabitatId>;
  rules?: Partial<DiversityRules>;
}

/** The habitats placed in a set of areas (for `earlyHabitats`). */
export function habitatsInAreas(areas: Iterable<CompiledArea>, only?: ReadonlySet<AreaId>): Set<HabitatId> {
  const out = new Set<HabitatId>();
  for (const a of areas) {
    if (only && !only.has(a.meta.id as AreaId)) continue;
    for (const h of a.habitats) out.add(h.habitatId);
  }
  return out;
}

export function checkDiversity(input: DiversityInput): DiversityIssue[] {
  const rules: DiversityRules = { ...DIVERSITY_RULES, ...input.rules };
  const { regionId } = input;
  const own = input.habitats.filter((h) => h.regionId === regionId);
  const issues: DiversityIssue[] = [];

  const wild = new Set<TypeId>();
  const early = new Set<TypeId>();
  const earlyClimates = new Set<string>();
  const perType = new Map<TypeId, number>();
  let slots = 0;

  for (const h of own) {
    const isEarly = input.earlyHabitats.has(h.id);
    for (const slot of h.slots) {
      const types = input.forms.get(slot.formId)?.types;
      if (!types) continue;
      slots++;
      for (const t of new Set(types)) {
        wild.add(t);
        perType.set(t, (perType.get(t) ?? 0) + 1);
        if (isEarly) early.add(t);
      }
      if (isEarly) earlyClimates.add(h.climate);
    }
  }

  if (wild.size < rules.minWildTypes)
    issues.push({
      code: 'too-few-wild-types',
      regionId,
      message: `${wild.size} types are wild in the region; at least ${rules.minWildTypes} are needed`,
    });

  if (early.size < rules.minEarlyTypes || earlyClimates.size < rules.minEarlyClimates)
    issues.push({
      code: 'too-few-early-types',
      regionId,
      message:
        `${early.size} types in ${earlyClimates.size} climate(s) are catchable before the first hall; ` +
        `at least ${rules.minEarlyTypes} types in ${rules.minEarlyClimates} climates are needed`,
    });

  if (slots > 0)
    for (const [type, n] of [...perType].sort((a, b) => a[0].localeCompare(b[0])))
      if (n / slots > rules.maxTypeShare)
        issues.push({
          code: 'type-over-share',
          regionId,
          message: `${type} is on ${n} of ${slots} slots (${Math.round((n / slots) * 100)}%); at most ${Math.round(rules.maxTypeShare * 100)}% is allowed`,
        });

  return issues;
}
