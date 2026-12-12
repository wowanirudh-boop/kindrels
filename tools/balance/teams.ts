/**
 * Catalog teams for the balance simulation (track T25). Teams are built the way the game
 * builds NPC teams (`buildNpcTeam`: level from the band, moves from the learnset, kit and
 * talents from role and k), with every member pinned to a catalog form. Everything is seeded,
 * so the same inputs always give the same battles.
 */
import { ROLE_TREES } from '../../content/archetypes/roles';
import { CONTENT } from '../../content/index';
import { bandFor } from '../../src/contracts/bands';
import type {
  BattleAgent,
  BattleData,
  BattleFormat,
  BattleKindrel,
  BattleSetup,
} from '../../src/contracts/battle';
import type { FormDef } from '../../src/contracts/form';
import {
  type CallId,
  type FormId,
  type ItemId,
  itemId,
  type RegionId,
  trainerId,
} from '../../src/contracts/ids';
import type { ItemDef } from '../../src/contracts/item';
import type { AiTier, Difficulty, TrainerPlan, TrainerRole } from '../../src/contracts/trainer';
import { type AgentItems, type Beliefs, createAiAgent, makeBeliefs } from '../../src/engine/ai';
import { presetIdFor, rulesFor } from '../../src/engine/battle/features';
import { toBattleKindrel } from '../../src/engine/progression/kindrel';
import { buildNpcTeam, type NpcTeam } from '../../src/engine/trainers';

export const BALANCE_DATA: BattleData = {
  moves: CONTENT.moves,
  combos: CONTENT.combos,
  calls: CONTENT.calls,
  typeChart: CONTENT.typeChart,
};

/** The heal item every side carries one of (the trainer preset caps items per battle). */
export const HEAL_ITEM: ItemId = itemId('mending-salve');
export const ITEM_DEFS: ReadonlyMap<ItemId, ItemDef> = new Map(
  [...CONTENT.items.values()].filter((d) => d.id === HEAL_ITEM).map((d) => [d.id, d]),
);
export const bag = (): Partial<Record<ItemId, number>> => ({ [HEAL_ITEM]: 1 });

const byId = <T extends { id: string }>(a: T, b: T) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

export const CATALOG_FORM_IDS: ReadonlySet<FormId> = new Set(
  [...CONTENT.catalogs.values()].flatMap((catalog) => [...catalog.exclusive, ...catalog.shared]),
);

/** Catalog forms, ordered by ID. */
export const CATALOG_FORMS: readonly FormDef[] = [...CONTENT.forms.values()]
  .filter((f) => CATALOG_FORM_IDS.has(f.id))
  .sort(byId);

const ROLE_TREE_IDS = new Set(ROLE_TREES.entries.map((a) => a.id as string));
/** The form's role: the first of its talent paths that is a role tree (bruiser, bulwark, ...). */
export function roleOf(f: FormDef): string {
  return (f.talentPaths.find((p) => ROLE_TREE_IDS.has(p)) ?? 'none') as string;
}

export const STAGE_CLASSES = ['stage1', 'middle', 'final', 'single', 'legendary'] as const;
export type StageClass = (typeof STAGE_CLASSES)[number];
/** 'legendary', or the form's place in its family: 'single', 'stage1', 'middle', 'final'. */
export function stageClass(f: FormDef): StageClass {
  if (f.legendary) return 'legendary';
  if (f.final && f.stage === 1) return 'single';
  if (f.final) return 'final';
  return f.stage === 1 ? 'stage1' : 'middle';
}

/** The duel pool a form fights in: unevolved forms together, fully evolved together, legendaries apart. */
export function poolOf(f: FormDef): 'unevolved' | 'evolved' | 'legendary' {
  const c = stageClass(f);
  return c === 'legendary' ? 'legendary' : c === 'stage1' || c === 'middle' ? 'unevolved' : 'evolved';
}

export function baseTotal(f: FormDef): number {
  const b = f.base;
  return b.hp + b.atk + b.def + b.spa + b.spd + b.spe;
}

/** Every Call legal in the format. */
export function callsFor(format: BattleFormat): CallId[] {
  return [...CONTENT.calls.values()].filter((c) => c.formats.includes(format)).map((c) => c.id);
}

export interface TeamSpec {
  /** Catalog forms, pinned (`formOverride`); or families, staged by `storyPos`. */
  members: readonly ({ form: FormId } | { family: string })[];
  k: number;
  role: TrainerRole;
  /** Position in the band, per mille (the ace's; members step down from it). */
  relPos: number;
  /** Story position (per mille): chooses the stage of `family` members. */
  storyPos?: number;
  seed: number;
  difficulty?: Difficulty;
  format?: BattleFormat;
  regionId?: RegionId;
  /** Builds every member even in the first leg (the player's own team). */
  uncut?: boolean;
}

/** Builds a catalog team with the NPC team builder. */
export function npcTeam(spec: TeamSpec, name: string): NpcTeam {
  return buildNpcTeam(
    {
      id: trainerId(`balance-${name}`),
      name: 'Balance',
      title: 'Balance',
      role: spec.role,
      regionId: spec.regionId ?? 'tidewater',
      relLevel: [spec.relPos, spec.relPos],
      storyPos: spec.storyPos ?? 900,
      classId: 'warden' as never,
      aiProfile: 'balanced',
      team: {
        members: spec.members.map((m) => {
          if ('family' in m) return { familyId: m.family as never };
          const f = CONTENT.forms.get(m.form) as FormDef;
          return { familyId: f.familyId, formOverride: m.form };
        }),
      },
      format: spec.format ?? 'singles',
      intro: [],
      defeat: [],
    },
    { k: spec.k, band: bandFor(spec.k), difficulty: spec.difficulty ?? 'normal', saveSeed: spec.seed },
    { db: CONTENT, ...(spec.uncut ? { firstLegCut: false } : {}) },
  );
}

/** The team as battle Kindrels, uids prefixed so two teams never collide. */
export function battleRoster(team: NpcTeam, prefix: string): BattleKindrel[] {
  return team.kindrels.map((k, i) => ({ ...toBattleKindrel(k, CONTENT), uid: `${prefix}${i}` as never }));
}

export function catalogTeam(spec: TeamSpec, prefix: string): BattleKindrel[] {
  return battleRoster(npcTeam(spec, `${prefix}-${spec.seed}`), prefix);
}

/** A trainer battle between two rosters; both sides may use every Call of the format and one heal item. */
export function balanceSetup(
  a: BattleKindrel[],
  b: BattleKindrel[],
  seed: number,
  o: { format?: BattleFormat; callIds?: readonly [CallId[], CallId[]] } = {},
): BattleSetup {
  const format = o.format ?? 'singles';
  const ctl = format === 'doubles' ? ['a', 'a'] : ['a'];
  const calls = o.callIds ?? [callsFor(format), callsFor(format)];
  return {
    kind: 'trainer',
    format,
    seed,
    sides: [
      { trainerId: 'a' as never, roster: a, controllers: ctl, callIds: calls[0], items: bag() },
      { trainerId: 'b' as never, roster: b, controllers: ctl, callIds: calls[1], items: bag() },
    ],
    environment: { weather: 'clear' },
    rules: rulesFor(presetIdFor('trainer')),
  };
}

let shared: Beliefs | null = null;
function beliefs(): Beliefs {
  shared ??= makeBeliefs(BALANCE_DATA, CONTENT.forms);
  return shared;
}

const ITEMS = (): AgentItems => ({
  defs: ITEM_DEFS,
  bag: bag(),
  policy: rulesFor(presetIdFor('trainer')).itemPolicy,
});

/** A fresh AI agent (agents remember a battle, so make one per battle). */
export function agent(
  tier: AiTier,
  id: string,
  seed: number,
  profile?: string,
  plan?: TrainerPlan,
): BattleAgent {
  return createAiAgent(id, {
    tier,
    data: BALANCE_DATA,
    items: ITEMS(),
    seed,
    beliefs: beliefs(),
    forms: CONTENT.forms,
    ...(profile ? { profile } : {}),
    ...(plan ? { plan } : {}),
  });
}
