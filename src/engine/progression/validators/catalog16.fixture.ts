/**
 * A 16-form catalog that scales the §4 v0.50 rules down: four regions of six forms, two
 * exclusive and four shared each; 8 exclusive and 8 shared forms with 16 shared entries.
 * It holds a single-stage, two-stage, three-stage, branching and legendary line, and edges
 * gated by a catalyst, a habitat, weather and a technique. Each call returns a fresh copy,
 * so tests can break one rule at a time. Used by tests and `tools/catalog-report` only.
 */
import type { EvoCondition, FamilyDef, FormDef, ObtainMethod } from '../../../contracts/form';
import {
  archetypeId,
  type FamilyId,
  type FormId,
  familyId,
  formId,
  type HabitatId,
  habitatId,
  type ItemId,
  itemId,
  moveId,
  type RegionId,
} from '../../../contracts/ids';
import type { RegionCatalog } from '../../../contracts/world';
import { LEARN_LEVELS } from '../bands/learnLevels';
import type { CatalogRules } from './catalogCounts';
import type { RegionSources } from './obtainability';

export const CATALOG16_RULES: CatalogRules = Object.freeze({
  regions: ['tidewater', 'terrace', 'starwell', 'fjord'] as const,
  exclusivePerRegion: 2,
  sharedPerRegion: 4,
  totalForms: 16,
  totalExclusive: 8,
  totalShared: 8,
  sharedEntries: 16,
  minSharedRegions: 2,
  threeStageProgression: false,
});

/** Six base stats summing to `total`, as even as possible. */
export function evenBase(total: number): FormDef['base'] {
  const q = Math.floor(total / 6);
  const r = total - 6 * q;
  const v = (i: number) => q + (i < r ? 1 : 0);
  return { hp: v(0), atk: v(1), def: v(2), spa: v(3), spd: v(4), spe: v(5) };
}

interface Spec {
  id: string;
  family: string;
  stage: 1 | 2 | 3;
  total: number;
  obtain: ObtainMethod[];
  evolutions?: { to: string; conditions: EvoCondition[] }[];
  legendary?: boolean;
}

const fullLearnset = (id: string) =>
  LEARN_LEVELS.map((level, i) => ({ level, moveId: moveId(`${id}-move-${i}`) }));

function makeForm(spec: Spec, index: number): FormDef {
  const evolutions = (spec.evolutions ?? []).map((e) => ({
    to: formId(e.to),
    ep: 100,
    conditions: e.conditions,
  }));
  return {
    id: formId(spec.id),
    index,
    familyId: familyId(spec.family),
    stage: spec.stage,
    final: evolutions.length === 0,
    name: spec.id,
    types: ['normal'],
    base: evenBase(spec.total),
    anatomy: [],
    captureResistance: 30,
    xpYield: spec.legendary ? 1.5 : 1,
    talentPaths: [archetypeId('bruiser'), archetypeId('bulwark'), archetypeId('tempo')],
    talentExtras: [],
    learnset: fullLearnset(spec.id),
    teachable: [],
    evolutions,
    obtain: spec.obtain,
    ...(spec.legendary ? { legendary: true } : {}),
  };
}

const catalyst = (id: string): EvoCondition => ({ kind: 'catalyst', itemId: itemId(id) });

const SPECS: readonly Spec[] = [
  // Two-stage, exclusive to tidewater; the edge needs a catalyst found there.
  {
    id: 'fx-a1',
    family: 'fx-a',
    stage: 1,
    total: 340,
    obtain: ['wild'],
    evolutions: [{ to: 'fx-a2', conditions: [catalyst('tide-shard')] }],
  },
  { id: 'fx-a2', family: 'fx-a', stage: 2, total: 500, obtain: ['evolution'] },
  // Two-stage, exclusive to terrace; weather-gated.
  {
    id: 'fx-b1',
    family: 'fx-b',
    stage: 1,
    total: 330,
    obtain: ['wild'],
    evolutions: [{ to: 'fx-b2', conditions: [{ kind: 'weather', weather: 'fog' }] }],
  },
  { id: 'fx-b2', family: 'fx-b', stage: 2, total: 510, obtain: ['evolution'] },
  // Starwell: a legendary and a gifted single-stage form.
  { id: 'fx-d1', family: 'fx-d', stage: 1, total: 600, obtain: ['legendary'], legendary: true },
  { id: 'fx-e1', family: 'fx-e', stage: 1, total: 510, obtain: ['gift'] },
  // Two-stage, exclusive to fjord; the edge needs a habitat there.
  {
    id: 'fx-f1',
    family: 'fx-f',
    stage: 1,
    total: 350,
    obtain: ['wild'],
    evolutions: [{ to: 'fx-f2', conditions: [{ kind: 'habitat', habitatId: habitatId('ice-grotto') }] }],
  },
  { id: 'fx-f2', family: 'fx-f', stage: 2, total: 510, obtain: ['evolution'] },
  // Three-stage, shared by tidewater and terrace.
  {
    id: 'fx-g1',
    family: 'fx-g',
    stage: 1,
    total: 300,
    obtain: ['wild'],
    evolutions: [
      { to: 'fx-g2', conditions: [{ kind: 'technique', moveId: moveId('fx-g1-move-0'), minMasteryRank: 2 }] },
    ],
  },
  {
    id: 'fx-g2',
    family: 'fx-g',
    stage: 2,
    total: 420,
    obtain: ['evolution'],
    evolutions: [{ to: 'fx-g3', conditions: [catalyst('star-stone')] }],
  },
  { id: 'fx-g3', family: 'fx-g', stage: 3, total: 520, obtain: ['evolution'] },
  // Branching two-stage, shared by starwell and fjord.
  {
    id: 'fx-h1',
    family: 'fx-h',
    stage: 1,
    total: 350,
    obtain: ['wild'],
    evolutions: [
      { to: 'fx-h2a', conditions: [{ kind: 'weather', weather: 'starfall' }] },
      { to: 'fx-h2b', conditions: [catalyst('moon-scale')] },
    ],
  },
  { id: 'fx-h2a', family: 'fx-h', stage: 2, total: 500, obtain: ['evolution'] },
  { id: 'fx-h2b', family: 'fx-h', stage: 2, total: 510, obtain: ['evolution'] },
  // Single-stage shared forms.
  { id: 'fx-i1', family: 'fx-i', stage: 1, total: 510, obtain: ['wild'] },
  { id: 'fx-j1', family: 'fx-j', stage: 1, total: 500, obtain: ['wild', 'excavation'] },
];

const CATALOGS: readonly [RegionId, string[], string[]][] = [
  ['tidewater', ['fx-a1', 'fx-a2'], ['fx-g1', 'fx-g2', 'fx-g3', 'fx-i1']],
  ['terrace', ['fx-b1', 'fx-b2'], ['fx-g1', 'fx-g2', 'fx-g3', 'fx-j1']],
  ['starwell', ['fx-d1', 'fx-e1'], ['fx-h1', 'fx-h2a', 'fx-h2b', 'fx-i1']],
  ['fjord', ['fx-f1', 'fx-f2'], ['fx-h1', 'fx-h2a', 'fx-h2b', 'fx-j1']],
];

const SOURCES: readonly [RegionId, string[], string[], string[] | undefined][] = [
  ['tidewater', ['fx-a1', 'fx-g1', 'fx-i1'], ['tide-shard', 'star-stone'], undefined],
  ['terrace', ['fx-b1', 'fx-g1', 'fx-j1'], ['star-stone'], undefined],
  ['starwell', ['fx-d1', 'fx-e1', 'fx-h1', 'fx-i1'], ['moon-scale'], ['star-crater']],
  ['fjord', ['fx-f1', 'fx-h1', 'fx-j1'], ['moon-scale'], ['ice-grotto']],
];

export interface Catalog16 {
  forms: Map<FormId, FormDef>;
  families: Map<FamilyId, FamilyDef>;
  catalogs: Map<RegionId, RegionCatalog>;
  sources: FixtureSources[];
}

/** `RegionSources` with mutable lists, so tests can edit them. */
export interface FixtureSources extends RegionSources {
  direct: FormId[];
  items?: ItemId[];
  habitats?: HabitatId[];
}

export function catalog16(): Catalog16 {
  const forms = new Map(SPECS.map((s, i) => [formId(s.id), makeForm(s, i + 1)] as const));
  const families = new Map<FamilyId, FamilyDef>();
  for (const form of forms.values()) {
    let family = families.get(form.familyId);
    if (!family) {
      family = { id: form.familyId, root: form.id, forms: [], homeRegion: 'tidewater', branching: false };
      families.set(form.familyId, family);
    }
    family.forms.push(form.id);
    if (form.evolutions.length > 1) family.branching = true;
  }
  const catalogs = new Map(
    CATALOGS.map(
      ([regionId, ex, sh]) =>
        [regionId, { regionId, exclusive: ex.map(formId), shared: sh.map(formId) }] as const,
    ),
  );
  const sources: FixtureSources[] = SOURCES.map(([regionId, direct, items, habitats]) => ({
    regionId,
    direct: direct.map(formId),
    items: items.map(itemId),
    ...(habitats ? { habitats: habitats.map(habitatId) } : {}),
  }));
  return { forms, families, catalogs, sources };
}
