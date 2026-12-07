/**
 * A small content database for the life-cycle tests: a three-stage branching line whose
 * middle form loses its jaws and one talent path, a dual-type foe, and a few moves. Each
 * call returns a fresh copy. Used by tests only.
 */
import type { AnatomyTag } from '../../../contracts/art';
import type { ContentDb } from '../../../contracts/content';
import type { EvolutionEdge, FormDef, FormStage } from '../../../contracts/form';
import {
  archetypeId,
  type FormId,
  familyId,
  formId,
  itemId,
  type KindrelUid,
  moveId,
  type TypeId,
  talentId,
  trainerId,
  variantId,
} from '../../../contracts/ids';
import type { CaptureRecord } from '../../../contracts/kindrel';
import type { MoveDef } from '../../../contracts/move';
import type { ArchetypeDef } from '../../../contracts/talent';

export const M = {
  tackle: moveId('fx-tackle'),
  leaf: moveId('fx-leaf'),
  bite: moveId('fx-bite'),
  vine: moveId('fx-vine'),
  sting: moveId('fx-sting'),
  gust: moveId('fx-gust'),
} as const;

export const F = {
  seed: formId('fx-seed'),
  sprig: formId('fx-sprig'),
  bloomSun: formId('fx-bloom-sun'),
  bloomFog: formId('fx-bloom-fog'),
  kite: formId('fx-kite'),
} as const;

export const T = {
  bruiser1: talentId('fx-bruiser-1'),
  tempo1: talentId('fx-tempo-1'),
  bulwark1: talentId('fx-bulwark-1'),
  seedExtra: talentId('fx-seed-extra'),
} as const;

export const SUN_SHARD = itemId('fx-sun-shard');

function move(id: string, type: TypeId, requires: AnatomyTag[] = []): MoveDef {
  return {
    id: moveId(id),
    name: id,
    type,
    category: 'physical',
    power: 40,
    accuracy: 100,
    priority: 0,
    target: 'foe',
    staminaTier: 'basic',
    tags: [],
    effects: [],
    learnTier: 1,
    requires,
    comboRole: 'attack',
    masteryTrack: 'power',
    variants: [{ id: variantId(`${id}-keen`), name: 'Keen', powerMul: 1.1 }],
  };
}

function form(
  id: FormId,
  index: number,
  stage: FormStage,
  types: FormDef['types'],
  anatomy: AnatomyTag[],
  learnset: [number, string][],
  evolutions: EvolutionEdge[],
  paths: [string, string, string],
): FormDef {
  return {
    id,
    index,
    familyId: familyId(index === 5 ? 'fx-kite' : 'fx-seed'),
    stage,
    final: evolutions.length === 0,
    name: id,
    types,
    base: { hp: 60, atk: 60, def: 60, spa: 60, spd: 60, spe: 60 },
    anatomy,
    captureResistance: 30,
    xpYield: stage === 1 ? 0.8 : evolutions.length === 0 ? 1.25 : 1,
    talentPaths: paths.map((p) => archetypeId(p)) as unknown as FormDef['talentPaths'],
    talentExtras:
      id === F.seed ? [{ id: T.seedExtra, name: 'Seed extra', tier: 1, cost: 5, effects: [] }] : [],
    learnset: learnset.map(([level, m]) => ({ level, moveId: moveId(m) })),
    teachable: [],
    evolutions,
    obtain: [stage === 1 ? 'wild' : 'evolution'],
  };
}

function archetype(id: string, node: string): ArchetypeDef {
  return {
    id: archetypeId(id),
    name: id,
    nodes: [{ id: talentId(node), name: node, tier: 1, cost: 5, effects: [{ kind: 'fx-boost', by: 1 }] }],
  };
}

export function lifecycleDb(): ContentDb {
  const forms: FormDef[] = [
    form(
      F.seed,
      1,
      1,
      ['grass'],
      ['legs', 'jaws'],
      [
        [1, 'fx-tackle'],
        [1, 'fx-leaf'],
        [5, 'fx-bite'],
        [9, 'fx-vine'],
      ],
      [{ to: F.sprig, ep: 100, conditions: [] }],
      ['fx-bruiser', 'fx-bulwark', 'fx-tempo'],
    ),
    form(
      F.sprig,
      2,
      2,
      ['grass', 'poison'],
      ['legs'],
      [
        [1, 'fx-tackle'],
        [5, 'fx-sting'],
        [9, 'fx-vine'],
      ],
      [
        { to: F.bloomSun, ep: 450, conditions: [{ kind: 'catalyst', itemId: SUN_SHARD }] },
        { to: F.bloomFog, ep: 450, conditions: [{ kind: 'weather', weather: 'fog' }] },
      ],
      ['fx-bruiser', 'fx-bulwark', 'fx-hexer'],
    ),
    form(
      F.bloomSun,
      3,
      3,
      ['grass', 'fire'],
      ['legs'],
      [[1, 'fx-tackle']],
      [],
      ['fx-bruiser', 'fx-bulwark', 'fx-hexer'],
    ),
    form(
      F.bloomFog,
      4,
      3,
      ['grass', 'ghost'],
      ['legs'],
      [[1, 'fx-tackle']],
      [],
      ['fx-bruiser', 'fx-bulwark', 'fx-hexer'],
    ),
    form(
      F.kite,
      5,
      1,
      ['fire', 'air'],
      ['wings'],
      [[1, 'fx-gust']],
      [],
      ['fx-tempo', 'fx-hexer', 'fx-bruiser'],
    ),
  ];
  const moves = [
    move('fx-tackle', 'normal'),
    move('fx-leaf', 'grass'),
    move('fx-bite', 'dark', ['jaws']),
    move('fx-vine', 'grass'),
    move('fx-sting', 'poison'),
    move('fx-gust', 'air', ['wings']),
  ];
  const archetypes = [
    archetype('fx-bruiser', T.bruiser1),
    archetype('fx-tempo', T.tempo1),
    archetype('fx-bulwark', T.bulwark1),
    archetype('fx-hexer', 'fx-hexer-1'),
  ];
  return {
    families: new Map(),
    forms: new Map(forms.map((f) => [f.id, f])),
    moves: new Map(moves.map((m) => [m.id, m])),
    combos: new Map(),
    archetypes: new Map(archetypes.map((a) => [a.id, a])),
    items: new Map(),
    calls: new Map(),
    classes: new Map(),
    trainers: new Map(),
    halls: new Map(),
    regions: new Map(),
    areas: new Map(),
    habitats: new Map(),
    catalogs: new Map(),
    scenes: new Map(),
    typeChart: {},
    aliases: new Map(),
  };
}

/** A capture record for tests. */
export function testCapture(formIdValue: FormId, level: number): CaptureRecord {
  return {
    method: 'beam',
    regionId: 'tidewater',
    gameDay: 3,
    realTime: 1_800_000_000_000,
    level,
    formId: formIdValue,
    originalTrainer: trainerId('fx-player'),
  };
}

export const uid = (n: number) => `k${String(n).padStart(14, '0')}` as KindrelUid;
