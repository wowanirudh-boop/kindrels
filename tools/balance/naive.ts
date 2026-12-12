/**
 * The naive first-region player (track curve1, after five blind playtests): a scripted player
 * walks a region's first leg at k = 0 with the game's own rules for XP (`applyBattle`), and the
 * real trainers and habitats, to see at what level they reach the first hall and whether they
 * beat it within two tries.
 *
 * The player, by the integrator's script:
 * - always uses its first damaging move it can afford (Rest when none), no items, no Calls;
 * - catches a wild Kindrel when its HP is under 40%: the first two new species it meets join the
 *   party at their level (a catch is assumed to succeed; party of at most three);
 * - fights every placed route trainer of the first leg in story order, meeting
 *   `NATURAL_WILD` wild Kindrels in the grass before each (the region's first walking habitat for
 *   the first half of the leg, its second after);
 * - heals at a healer before each route trainer when `heal` is 'each' (a town or healer between
 *   them), else only at the start, after a whiteout and at the hall's door;
 * - in the hall fights the juniors and then the master, healed after each junior as the game
 *   now does (`hallHeal: false` for the build before);
 * - after any loss (a whiteout: full heal at the healer) grinds `GRIND_STEP` wild battles, from a
 *   budget of `GRIND_BUDGET` (about 10 minutes of grass), then tries again; a route trainer that
 *   still wins after the budget is skipped (the player walks past it), the hall gets two tries.
 */
import { CONTENT } from '../../content/index';
import { bandFor, levelAt } from '../../src/contracts/bands';
import type {
  BattleAgent,
  BattleFormat,
  BattleKindrel,
  BattleResult,
  BattleSetup,
  SideView,
  SlotIndex,
  TurnCommand,
} from '../../src/contracts/battle';
import type { FormId, KindrelUid, RegionId, TrainerId, TypeId } from '../../src/contracts/ids';
import type { Kindrel } from '../../src/contracts/kindrel';
import type { Difficulty, TrainerDef } from '../../src/contracts/trainer';
import type { HabitatDef } from '../../src/contracts/world';
import { presetIdFor, rulesFor } from '../../src/engine/battle/features';
import { createKindrel, maxHpOf, toBattleKindrel } from '../../src/engine/progression/kindrel/create';
import { applyBattle } from '../../src/engine/progression/pipeline/applyBattle';
import { createRng, deriveSeed, fnv1a32 } from '../../src/engine/rng';
import { buildNpcTeam } from '../../src/engine/trainers';
import { hallOfTrainer, regionPacks, teamSizeDeps, trainersOn } from '../../src/game/campaign/regions';
import { HEAL_COMMAND } from '../../src/game/slice/world';
import { STARTER_LEVEL, starterTrio } from './early';
import { play } from './sims';
import { agent } from './teams';

/** Wild Kindrels met in the grass before each route trainer. */
export const NATURAL_WILD = 2;
/** Wild battles of deliberate grinding allowed in the whole leg (about 10 minutes of grass). */
export const GRIND_BUDGET = 17;
/** Wild battles ground after each loss before trying again. */
export const GRIND_STEP = 4;
/** Party size the naive player builds to (the starter and two catches). */
export const NAIVE_PARTY = 3;

export type HealRule = 'each' | 'leg';

/** The integrator's naive player: the first damaging move it can afford, else Rest. */
export function naiveAgent(id: string): BattleAgent {
  const pick = (view: SideView, slot: SlotIndex) => {
    const me = view.own.active[slot];
    if (!me) return { kind: 'rest' as const, slot };
    for (const { moveId, cost } of me.moveCosts) {
      if (cost > me.kindrel.stamina) continue;
      const m = CONTENT.moves.get(moveId);
      if (!m || m.category === 'status' || m.power <= 0) continue;
      const foe = view.foe.active.findIndex((f) => f && f.hpPct > 0);
      const aims = m.target === 'foe' || m.target === 'anyOther' || m.target === 'randomFoe';
      return view.format === 'doubles' && aims && foe >= 0
        ? {
            kind: 'move' as const,
            slot,
            moveId,
            target: { side: (1 - view.side) as 0 | 1, slot: foe as SlotIndex },
          }
        : { kind: 'move' as const, slot, moveId };
    }
    return { kind: 'rest' as const, slot };
  };
  return {
    id,
    chooseTurn: (view, req): TurnCommand => ({ actions: req.slots.map((s) => pick(view, s)) }),
    chooseReplacements: (view, req) => {
      const free = view.own.bench.filter((b) => b.kindrel.hp > 0).map((b) => b.rosterIndex);
      return req.slots.map((_, i) => free[i]).filter((x): x is number => x !== undefined);
    },
  };
}

export interface LegStep {
  what: string;
  level: number;
  won: boolean;
}

export interface LegRun {
  regionId: RegionId;
  starter: FormId;
  heal: HealRule;
  seed: number;
  /** The party's highest level and size at the hall's door. */
  levelAtHall: number;
  partyAtHall: number;
  hallMasterAce: number;
  routeLosses: number;
  routeSkipped: number;
  grindUsed: number;
  /** 1 or 2 when the hall was won on that try, 0 when not within two. */
  hallTry: number;
  steps: LegStep[];
  /** Battle simulations that threw, kept separate from valid defeats. */
  errors: string[];
}

const ableOf = (party: readonly Kindrel[]) => party.filter((k) => k.hp > 0);

function heal(party: Kindrel[]): Kindrel[] {
  return party.map((k) => {
    const form = CONTENT.forms.get(k.formId);
    return form ? { ...k, hp: maxHpOf(form, k.level), status: null } : k;
  });
}

function newKindrel(formId: FormId, level: number, uid: string, regionId: RegionId): Kindrel {
  return createKindrel(
    {
      uid: uid as KindrelUid,
      formId,
      level,
      capture: {
        method: 'beam',
        regionId,
        gameDay: 0,
        realTime: 0,
        level,
        formId,
        originalTrainer: 'player' as TrainerId,
      },
    },
    CONTENT,
  );
}

/** The leg: placed route trainers met before the first hall, in story order, then the hall. */
export function firstLeg(
  regionId: RegionId,
  difficulty: Difficulty = 'normal',
): {
  route: TrainerDef[];
  hall: TrainerDef[];
  habitats: HabitatDef[];
  /** Route trainers met in an area with a camp medic, who rests the team first (PERFBAL). */
  medicBefore: ReadonlySet<string>;
} {
  const pack = regionPacks().get(regionId);
  if (!pack) throw new Error(`no region ${regionId}`);
  const h1 = [...pack.halls].sort((a, b) => a.relLevel[1] - b.relLevel[1] || a.storyPos - b.storyPos)[0];
  if (!h1) throw new Error(`${regionId}: no hall`);
  // Only the trainers that exist on this difficulty (owner decision v0.76).
  const trainers = trainersOn(pack, difficulty);
  const byId = new Map(trainers.map((t) => [t.id as string, t]));
  const placed = new Set(pack.placements.map((p) => p.trainerId as string));
  const inHall = new Set([h1.hallMasterId as string, ...h1.juniorTrainerIds.map((x) => x as string)]);
  const route = trainers
    .filter((t) => placed.has(t.id) && !inHall.has(t.id) && t.role === 'route' && t.storyPos <= h1.storyPos)
    .sort((a, b) => a.storyPos - b.storyPos || a.relLevel[0] - b.relLevel[0] || (a.id < b.id ? -1 : 1));
  const hall = [...h1.juniorTrainerIds, h1.hallMasterId]
    .map((id) => byId.get(id))
    .filter((t): t is TrainerDef => t !== undefined);
  const habitats = pack.habitats.filter((h) => h.method === 'walk').slice(0, 2);
  // Route trainers that stand in an area with a camp medic (`healFolk`: a townsfolk trigger that
  // runs the heal command; mending house healers are role 'healer' and are not counted).
  const medicAreas = new Set(
    pack.triggers
      .filter(
        (t) =>
          t.on === 'interact' &&
          t.role === 'townsfolk' &&
          t.script.some((c) => (c as { cmd?: string }).cmd === HEAL_COMMAND),
      )
      .map((t) => String(t.areaId)),
  );
  const medicBefore = new Set(
    pack.placements.filter((p) => medicAreas.has(p.areaId as string)).map((p) => p.trainerId as string),
  );
  return { route, hall, habitats, medicBefore };
}

/** A hall trainer's team keeps the hall's type when the first leg cuts it, as in the game. */
function keepTypeOf(id: string): { keepType?: TypeId } {
  const identity = hallOfTrainer(id)?.identity;
  return identity !== undefined ? { keepType: identity } : {};
}

/** One run of a region's first leg by the naive player. */
export function naiveLeg(
  regionId: RegionId,
  starter: FormId,
  heal_: HealRule,
  seed: number,
  difficulty: Difficulty = 'normal',
  opts: {
    hallHeal?: boolean;
    levelFactor?: number;
    npcTier?: number;
    noItems?: boolean;
    noCalls?: boolean;
  } = {},
): LegRun {
  const { route, hall, habitats, medicBefore } = firstLeg(regionId, difficulty);
  const rng = createRng(seed);
  const band = bandFor(0);
  let party: Kindrel[] = [newKindrel(starter, STARTER_LEVEL, 'p0', regionId)];
  let n = 0;
  const out: LegRun = {
    regionId,
    starter,
    heal: heal_,
    seed,
    levelAtHall: 0,
    partyAtHall: 0,
    hallMasterAce: 0,
    routeLosses: 0,
    routeSkipped: 0,
    grindUsed: 0,
    hallTry: 0,
    steps: [],
    errors: [],
  };
  const top = () => Math.max(...party.map((k) => k.level));

  const fight = (
    foe: BattleKindrel[],
    kind: 'wild' | 'trainer',
    foeAgent: BattleAgent,
    format: BattleFormat,
    extra: Partial<BattleSetup['sides'][1]> = {},
  ): BattleResult | null => {
    const able = ableOf(party);
    if (able.length === 0) return null;
    const s = deriveSeed(seed, ++n);
    const roster = able.map((k) => toBattleKindrel(k, CONTENT));
    const setup = {
      kind,
      format,
      seed: s,
      sides: [
        {
          trainerId: 'player' as never,
          roster,
          controllers: format === 'doubles' ? ['a', 'a'] : ['a'],
          callIds: [],
        },
        {
          trainerId: 'foe' as never,
          roster: foe,
          controllers: format === 'doubles' ? ['b', 'b'] : ['b'],
          callIds: [],
          ...extra,
        },
      ],
      environment: { weather: 'clear' },
      rules: rulesFor(presetIdFor(kind)),
    } as BattleSetup;
    const sim = play(setup, [naiveAgent('player'), foeAgent], out.errors);
    if (!sim) return null;
    // The whole leg is the first region's first leg (k = 0, before the first crest): the game
    // gives active participants the full XP share there (v0.70).
    const prog = applyBattle(able, sim.result, CONTENT, { side: 0, regionId, gameDay: 0, firstLeg: true });
    const byUid = new Map(prog.party.map((k) => [k.uid, k]));
    party = party.map((k) => byUid.get(k.uid) ?? k);
    return sim.result;
  };

  const wild = (habitat: HabitatDef | undefined): boolean => {
    if (!habitat || ableOf(party).length === 0) return false;
    const total = habitat.slots.reduce((s, x) => s + x.weight, 0);
    const roll = rng.int(1, Math.max(1, total));
    let acc = 0;
    const slot =
      habitat.slots.find((x) => {
        acc += x.weight;
        return acc >= roll;
      }) ?? habitat.slots[0];
    if (!slot) return false;
    const level = levelAt(band, rng.int(slot.relLevel[0], slot.relLevel[1]));
    const w = toBattleKindrel(newKindrel(slot.formId, level, `w${n}`, regionId), CONTENT);
    const owned = new Set(party.map((k) => k.formId));
    // The naive catch: a new species, room in the party, knocked under 40% (assumed caught).
    if (party.length < NAIVE_PARTY && !owned.has(slot.formId)) {
      const res = fight([w], 'wild', agent(0, 'wild', n), 'singles');
      if (res && res.winner === 0) party.push(newKindrel(slot.formId, level, `p${party.length}`, regionId));
      return res?.winner === 0;
    }
    const res = fight([w], 'wild', agent(0, 'wild', n), 'singles');
    return res?.winner === 0;
  };

  const trainer = (def: TrainerDef): boolean => {
    const team = buildNpcTeam(
      def,
      {
        k: 0,
        band,
        difficulty,
        saveSeed: seed,
        ...(opts.levelFactor
          ? {
              levelFactors: {
                casual: opts.levelFactor,
                normal: opts.levelFactor,
                hard: opts.levelFactor,
                master: opts.levelFactor,
              },
            }
          : {}),
      },
      { db: CONTENT, ...keepTypeOf(def.id), ...teamSizeDeps(def.id, difficulty) },
    );
    const foe = team.kindrels.map((k, i) => ({
      ...toBattleKindrel(k, CONTENT),
      uid: `f${n}-${i}` as KindrelUid,
    }));
    const tier = (opts.npcTier ?? team.aiTier) as typeof team.aiTier;
    const res = fight(foe, 'trainer', agent(tier, 'npc', n, def.aiProfile), def.format, {
      callIds: opts.noCalls ? [] : team.callIds,
      items: opts.noItems ? {} : team.items,
    });
    const won = res?.winner === 0;
    out.steps.push({ what: def.id, level: top(), won });
    return won;
  };

  const grind = (habitat: HabitatDef | undefined, count: number) => {
    for (let i = 0; i < count && out.grindUsed < GRIND_BUDGET; i++) {
      if (ableOf(party).length === 0) party = heal(party);
      wild(habitat);
      out.grindUsed++;
    }
  };

  // The route.
  route.forEach((def, i) => {
    const habitat = habitats[i < route.length / 2 ? 0 : 1] ?? habitats[0];
    for (let w = 0; w < NATURAL_WILD; w++) {
      if (ableOf(party).length === 0) party = heal(party);
      wild(habitat);
    }
    // A camp medic in the trainer's area rests the team for free on the way (PERFBAL).
    if (heal_ === 'each' || ableOf(party).length === 0 || medicBefore.has(def.id)) party = heal(party);
    for (;;) {
      if (trainer(def)) break;
      out.routeLosses++;
      party = heal(party);
      if (out.grindUsed >= GRIND_BUDGET) {
        out.routeSkipped++;
        break;
      }
      grind(habitat, GRIND_STEP);
      party = heal(party);
    }
  });

  // The hall: juniors then the master, no healing between; two tries.
  party = heal(party);
  out.levelAtHall = top();
  out.partyAtHall = party.length;
  const master = hall[hall.length - 1];
  if (master) {
    const t = buildNpcTeam(
      master,
      { k: 0, band, difficulty, saveSeed: seed },
      { db: CONTENT, ...keepTypeOf(master.id), ...teamSizeDeps(master.id, difficulty) },
    );
    out.hallMasterAce = Math.max(...t.kindrels.map((k) => k.level));
  }
  for (let attempt = 1; attempt <= 2; attempt++) {
    party = heal(party);
    let ok = true;
    for (const def of hall) {
      // The game heals the party after each hall junior (track curve1); `hallHeal: false` models
      // the build before it.
      if (opts.hallHeal !== false) party = heal(party);
      if (!trainer(def)) {
        ok = false;
        break;
      }
    }
    if (ok) {
      out.hallTry = attempt;
      break;
    }
    party = heal(party);
    grind(habitats[1] ?? habitats[0], GRIND_STEP);
  }
  return out;
}

/** The standard regions (any can be first). */
export const FIRST_REGIONS: readonly RegionId[] = [
  'tidewater',
  'terrace',
  'starwell',
  'fjord',
  'canopy',
] as RegionId[];

export function naiveCheck(runs: number, seed: number, heal_: HealRule = 'leg'): LegRun[] {
  const out: LegRun[] = [];
  for (const regionId of FIRST_REGIONS)
    for (const starter of starterTrio(regionId))
      for (let r = 0; r < runs; r++)
        out.push(naiveLeg(regionId, starter, heal_, deriveSeed(seed, fnv1a32(`${regionId}:${starter}`) + r)));
  return out;
}
