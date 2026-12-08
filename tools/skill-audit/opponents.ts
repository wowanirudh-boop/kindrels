/**
 * The battles the skill audit measures, by category, from the authored campaign data
 * (`regionPacks`): wild Kindrels, route trainers, hall trainers (juniors), hall leaders, rivals,
 * faction leaders, championship bracket rounds, the High Council and the regional champion.
 * The endgame venues are in `endgame.ts`.
 *
 * Each region is played at its k (`REGION_BY_K`, as the balance curve does). Samples are spread
 * evenly by story position and fixed, so the same list comes back every run.
 */
import { CONTENT } from '../../content/index';
import { RIVAL_TEAMS } from '../../content/story/rivalTeams';
import { bandFor, levelAt } from '../../src/contracts/bands';
import type { BattleFormat, BattleKindrel } from '../../src/contracts/battle';
import type { FamilyDef } from '../../src/contracts/form';
import type { CallId, ItemId, KindrelUid, RegionId, TrainerId } from '../../src/contracts/ids';
import type { Difficulty, TrainerDef } from '../../src/contracts/trainer';
import { CHAMPIONSHIP_STORY_POS, entrantTrainerDef } from '../../src/engine/competition';
import { createKindrel, toBattleKindrel } from '../../src/engine/progression/kindrel/create';
import { type RegionPack, regionPacks } from '../../src/game/campaign/regions';
import { bracketPath, PLAYER_CHAMPIONSHIP_POS, REGION_BY_K } from '../balance/difficulty';
import { agent, battleRoster } from '../balance/teams';
import { trainerTeam } from './core';

export const CATEGORIES = [
  'wild',
  'route',
  'hallTrainer',
  'hallLeader',
  'rival',
  'factionLeader',
  'bracket',
  'council',
  'champion',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABEL: Record<Category | 'facility' | 'trial' | 'crown', string> = {
  wild: 'Wild',
  route: 'Route trainer',
  hallTrainer: 'Hall trainer (junior)',
  hallLeader: 'Hall leader',
  rival: 'Rival',
  factionLeader: 'Faction leader',
  bracket: 'Championship bracket round',
  council: 'High Council',
  champion: 'Regional champion',
  facility: 'Endgame facility (first battle)',
  trial: 'Grandmaster trial',
  crown: 'Crown Circuit round',
};

/** What one battle against an opponent needs, built for a run. */
export interface BuiltFoe {
  roster: BattleKindrel[];
  callIds: CallId[];
  items: Partial<Record<ItemId, number>>;
  aiTier: number;
  profile?: string;
  format: BattleFormat;
  /** The trainer's species (families) and AI profile, for the repetition tables. */
  families: string[];
}

export interface Opp {
  id: string;
  cat: Category;
  k: number;
  region: RegionId;
  label: string;
  kind: 'trainer' | 'wild';
  /** Band position (per mille) and story position the player's team is built at. */
  relPos: number;
  storyPos: number;
  format: BattleFormat;
  def?: TrainerDef;
  /** Builds the foe for a run seed (bracket rounds draw a fresh championship each run). */
  build(seed: number, difficulty: Difficulty): BuiltFoe;
}

const mid = (r: readonly [number, number]) => Math.round((r[0] + r[1]) / 2);

/** `n` items spread evenly through `xs` (all when there are fewer). */
export function spread<T>(xs: readonly T[], n: number): T[] {
  if (xs.length <= n) return [...xs];
  return Array.from({ length: n }, (_, i) => xs[Math.floor(((i + 0.5) * xs.length) / n)] as T);
}

function trainerFoe(def: TrainerDef, k: number, seed: number, difficulty: Difficulty): BuiltFoe {
  const team = trainerTeam(def, k, difficulty, seed);
  return {
    roster: battleRoster(team, 'f'),
    callIds: team.callIds,
    items: team.items,
    aiTier: team.aiTier,
    profile: def.aiProfile,
    format: def.format,
    families: team.kindrels.map((x) => CONTENT.forms.get(x.formId)?.familyId as string),
  };
}

function trainerOpp(cat: Category, k: number, pack: RegionPack, def: TrainerDef, label?: string): Opp {
  return {
    id: `${cat}:${def.id}`,
    cat,
    k,
    region: pack.id,
    label: label ?? def.id,
    kind: 'trainer',
    relPos: mid(def.relLevel),
    storyPos: def.storyPos,
    format: def.format,
    def,
    build: (seed, difficulty) => trainerFoe(def, k, seed, difficulty),
  };
}

const sortStory = (a: TrainerDef, b: TrainerDef) =>
  a.storyPos - b.storyPos || a.relLevel[0] - b.relLevel[0] || (a.id < b.id ? -1 : 1);

/** Samples per category and region (the full lists are in the static tables). */
export const SAMPLE = { wild: 6, route: 8, hallTrainer: 6 } as const;

/** The standard region whose rival slots each rival is measured in (rival i in region i). */
const rivalRegion = (i: number) => REGION_BY_K[i] as RegionId;

export function opponentsFor(k: number): Opp[] {
  const region = REGION_BY_K[k] as RegionId;
  const pack = regionPacks().get(region);
  if (!pack) return [];
  const byId = new Map(pack.trainers.map((t) => [t.id as string, t]));
  const out: Opp[] = [];

  // Wild: the heaviest slot of each of the first walking habitats.
  const walk = pack.habitats.filter((h) => h.method === 'walk');
  const slots = walk
    .map((h) => [...h.slots].sort((a, b) => b.weight - a.weight || (a.formId < b.formId ? -1 : 1))[0])
    .filter((s) => s !== undefined);
  for (const [i, s] of spread(slots, SAMPLE.wild).entries()) {
    const relPos = mid(s.relLevel);
    out.push({
      id: `wild:${region}:${i}:${s.formId}`,
      cat: 'wild',
      k,
      region,
      label: `${s.formId}`,
      kind: 'wild',
      relPos,
      storyPos: 100 + Math.round((700 * i) / Math.max(1, SAMPLE.wild - 1)),
      format: 'singles',
      build: () => {
        const level = levelAt(bandFor(k), relPos);
        const kd = createKindrel(
          {
            uid: 'w0' as KindrelUid,
            formId: s.formId,
            level,
            capture: {
              method: 'beam',
              regionId: region,
              gameDay: 0,
              realTime: 0,
              level,
              formId: s.formId,
              originalTrainer: 'wild' as TrainerId,
            },
          },
          CONTENT,
        );
        return {
          roster: [{ ...toBattleKindrel(kd, CONTENT), uid: 'f0' as KindrelUid }],
          callIds: [],
          items: {},
          aiTier: 0,
          format: 'singles',
          families: [CONTENT.forms.get(s.formId)?.familyId as string],
        };
      },
    });
  }

  const placed = new Set(pack.placements.map((p) => p.trainerId as string));
  const hallIds = new Set(pack.halls.flatMap((h) => [h.hallMasterId as string, ...h.juniorTrainerIds]));
  const route = pack.trainers
    .filter((t) => t.role === 'route' && placed.has(t.id) && !hallIds.has(t.id))
    .sort(sortStory);
  for (const def of spread(route, SAMPLE.route)) out.push(trainerOpp('route', k, pack, def));

  const halls = [...pack.halls].sort(
    (a, b) => a.relLevel[1] - b.relLevel[1] || a.storyPos - b.storyPos || (a.id < b.id ? -1 : 1),
  );
  const juniors = halls
    .map((h) => byId.get(h.juniorTrainerIds[0] as string))
    .filter((d): d is TrainerDef => d !== undefined);
  for (const def of spread(juniors, SAMPLE.hallTrainer)) out.push(trainerOpp('hallTrainer', k, pack, def));
  for (const [i, h] of halls.entries()) {
    const def = byId.get(h.hallMasterId as string);
    if (def) out.push(trainerOpp('hallLeader', k, pack, def, `hall ${i + 1}: ${def.id}`));
  }

  // Rivals: rival i in its standard region's three slots; the advanced regions' story rivals.
  const rivalIdx = REGION_BY_K.indexOf(region);
  const rival =
    rivalIdx < RIVAL_TEAMS.length && rivalRegion(rivalIdx) === region ? RIVAL_TEAMS[rivalIdx] : null;
  const rivals = pack.trainers
    .filter((t) => t.role === 'rival' && (rival ? t.rivalId === rival.rivalId : true))
    .sort(sortStory);
  for (const def of rivals) out.push(trainerOpp('rival', k, pack, def));

  for (const def of pack.trainers.filter((t) => t.role === 'factionLeader').sort(sortStory))
    out.push(trainerOpp('factionLeader', k, pack, def));

  const labels = ['r64', 'r32', 'r16', 'qf', 'sf', 'final'];
  for (const [round, l] of labels.entries())
    out.push({
      id: `bracket:${region}:${l}`,
      cat: 'bracket',
      k,
      region,
      label: `round ${round + 1} (${l})`,
      kind: 'trainer',
      relPos: PLAYER_CHAMPIONSHIP_POS,
      storyPos: CHAMPIONSHIP_STORY_POS,
      format: 'singles',
      build: (seed, difficulty) => {
        const e = cachedPath(k, seed)[round];
        if (!e) throw new Error(`${region}: no bracket opponent in round ${round + 1}`);
        return trainerFoe(entrantTrainerDef(e, region), k, seed, difficulty);
      },
    });

  for (const [i, id] of pack.councilIds.entries()) {
    const def = byId.get(id as string);
    if (def) out.push(trainerOpp('council', k, pack, def, `council ${i + 1}: ${def.id}`));
  }
  const champ = pack.championId ? byId.get(pack.championId as string) : undefined;
  if (champ) out.push(trainerOpp('champion', k, pack, champ));
  return out;
}

export const ALL_KS = [0, 1, 2, 3, 4, 5, 6, 7] as const;

export function allOpponents(cats?: readonly Category[]): Opp[] {
  const all = ALL_KS.flatMap((k) => opponentsFor(k));
  return cats ? all.filter((o) => cats.includes(o.cat)) : all;
}

const paths = new Map<string, ReturnType<typeof bracketPath>>();
/** One championship draw per region and seed, shared by its six rounds. */
function cachedPath(k: number, seed: number): ReturnType<typeof bracketPath> {
  const key = `${k}:${seed}`;
  let p = paths.get(key);
  if (!p) {
    if (paths.size > 64) paths.clear();
    p = bracketPath(k, seed);
    paths.set(key, p);
  }
  return p;
}

export const familyName = (id: string) =>
  (CONTENT.families.get(id as never) as FamilyDef | undefined)?.id ?? id;

export const foeAgent = (b: BuiltFoe, seed: number) =>
  agent(b.aiTier as 0 | 1 | 2 | 3 | 4, 'npc', seed + 3, b.profile);
