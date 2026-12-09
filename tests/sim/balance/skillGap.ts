/**
 * The skill-gap harness (track LEADERS-CORE; owner decision 2026-12-09, "1+2": the game is
 * skill-based, so a named trainer is beaten by understanding its plan, not by bigger numbers).
 *
 * For one authored trainer, at its own band position, it plays the same seeded battles with
 * several stand-ins for the player:
 * - `masher`: the strongest expected hit (or the first damaging move, `masher: 'first'`), never
 *   switches, no items, no Calls, no combos, Rest when nothing is affordable;
 * - `masherOver`: the masher with every member `overLevel` levels higher (default 5);
 * - `smart`: AI tier 2 (Smart) with the side's Calls and one heal item;
 * - `master`: AI tier 4 (Master), likewise.
 * With `compareWithoutPlan`, every row is played again against the same trainer with its plan
 * removed (`masher:noPlan`, `master:noPlan`, ...), so a region track can show that the plan, not
 * the levels, is what the masher fails against, and that a skilled player still wins.
 *
 * Each run builds one trainer team and two player teams of the game's party size (8; integrator
 * ruling, provisional, 2026-12-09): `random` (a casual player: random families) and `counter` (a
 * prepared player: the families that match up best against the trainer's team by type,
 * `counterFamilies`). For a hall master the families are the region's own (halls admit only local
 * captures); otherwise every region played so far. The player's team is built like the difficulty
 * curve's player at the trainer's band position. Every row plays the same battle seed: the
 * comparison is paired. Rows: `<persona>` (random team), `<persona>@counter`, and `:noPlan`
 * variants with `compareWithoutPlan`.
 *
 * Owner decision v0.71: hall masters field eight, so the structural test is the masher with a random
 * party of 8 against a master of 8 (row `masher`).
 *
 * Targets: masher on the random team ≤ 0.25, tier 4 on the counter team ≥ 0.70
 * (`SKILL_GAP_TARGETS`); hall 1 of each region ≤ 0.50 and ≥ 0.80 (`SKILL_GAP_TARGETS_HALL1`).
 * `meetsTargets(result, hall1)` checks them; `overLevelGain(result)` reports what +5 levels bought
 * the masher (random team). The champion pins (`champion8.test.ts`, tier 3, party 8) are a
 * separate metric and stay as they are.
 * See planning/leaders-core/STATUS.md for how to call it from a region track's tests.
 */
import { CONTENT } from '../../../content/index';
import { bandFor } from '../../../src/contracts/bands';
import type {
  BattleAction,
  BattleAgent,
  ReplacementRequest,
  SideId,
  SideView,
  SlotIndex,
  SlotRef,
  TurnCommand,
} from '../../../src/contracts/battle';
import type { FamilyDef } from '../../../src/contracts/form';
import { type RegionId, TYPE_IDS, type TypeId } from '../../../src/contracts/ids';
import type { NpcTeam } from '../../../src/contracts/npcTeam';
import type { AiTier, Difficulty, TrainerDef } from '../../../src/contracts/trainer';
import { makeBeliefs } from '../../../src/engine/ai';
import { replacementOptions } from '../../../src/engine/battle/core';
import { effectiveness } from '../../../src/engine/battle/types/effectiveness';
import { expectedDamage } from '../../../src/engine/battle/view';
import { maxHpOf } from '../../../src/engine/progression/kindrel/create';
import { combine32, createRng, deriveSeed, fnv1a32 } from '../../../src/engine/rng';
import { buildNpcTeam } from '../../../src/engine/trainers';
import { hallOfTrainer, regionPacks } from '../../../src/game/campaign/regions';
import { REGION_BY_K, regionFamilies } from '../../../tools/balance/difficulty';
import { outcome, play, Tally } from '../../../tools/balance/sims';
import { agent, BALANCE_DATA, balanceSetup, battleRoster, npcTeam } from '../../../tools/balance/teams';

export const SKILL_GAP_PLAYERS = ['masher', 'masherOver', 'smart', 'master'] as const;
/**
 * Extra personas, played only when asked for: `masterNoSwitch` is tier 4 with every switch by
 * choice replaced by the masher's best hit for that slot (SKILL-AUDIT's `noSwitch` ablation), to
 * measure what switching is worth.
 */
export const SKILL_GAP_EXTRA_PLAYERS = ['masterNoSwitch'] as const;
export type SkillGapPlayer = (typeof SKILL_GAP_PLAYERS)[number] | (typeof SKILL_GAP_EXTRA_PLAYERS)[number];
/**
 * The player's team (integrator ruling, provisional, 2026-12-09): `random` is a casual player's
 * team; `counter` is a prepared player's, the families that match up best against the trainer's
 * team (`counterFamilies`).
 */
export const SKILL_GAP_TEAMS = ['random', 'counter'] as const;
export type SkillGapTeam = (typeof SKILL_GAP_TEAMS)[number];
/** A row: persona, `@counter` for the counter team, `:noPlan` against the trainer without its plan. */
export type SkillGapRow =
  | SkillGapPlayer
  | `${SkillGapPlayer}@counter`
  | `${SkillGapPlayer}:noPlan`
  | `${SkillGapPlayer}@counter:noPlan`;

/**
 * Targets (owner decision 2026-12-09; integrator ruling 2026-12-09): the masher on the random team
 * wins at most `masherMax`, tier 4 on the counter team at least `masterMin`. Hall 1 of each region
 * (the eased opener) has its own pair. `overLevel` is the masher's level advantage in `masherOver`.
 */
export const SKILL_GAP_TARGETS = Object.freeze({ masherMax: 0.25, masterMin: 0.7, overLevel: 5 });
export const SKILL_GAP_TARGETS_HALL1 = Object.freeze({ masherMax: 0.5, masterMin: 0.8 });

/** The game's party (GDD v0.65), and the most a hall allows (`HALL_PARTY_MAX`). */
export const SKILL_GAP_PARTY = 8;

/** The AI tier each smart persona stands for. */
const PERSONA_TIER: Readonly<Record<'smart' | 'master', AiTier>> = { smart: 2, master: 4 };

export interface SkillGapOptions {
  /** The authored trainer (a hall master, rival, faction leader, councillor or champion). */
  def: TrainerDef;
  /** Completed regions when the trainer's region was entered (its band). */
  k: number;
  /** Battles per persona. */
  runs: number;
  seed: number;
  /** Personas to play (default all four). */
  players?: readonly SkillGapPlayer[];
  /** Player teams to play (default both, paired). */
  teams?: readonly SkillGapTeam[];
  /** Levels the over-levelled masher gets on every member (default 5). */
  overLevel?: number;
  /** Also play every persona's row against the trainer without its plan (`<persona>:noPlan`). */
  compareWithoutPlan?: boolean;
  /** The masher's move choice (default 'strongest'). */
  masher?: 'strongest' | 'first';
  /** The player's team size (default `SKILL_GAP_PARTY`, 8). */
  playerSize?: number;
  /** The player's band position (default the trainer's top band position). */
  playerPos?: number;
  difficulty?: Difficulty;
}

export interface SkillGapResult {
  rows: Partial<Record<SkillGapRow, Tally>>;
  errors: string[];
}

const beliefs = makeBeliefs(BALANCE_DATA, CONTENT.forms);

const aimsAtFoe = (t: string) => t === 'foe' || t === 'anyOther' || t === 'randomFoe';

/**
 * The masher: per slot, the affordable damaging move with the best expected damage on any foe
 * (or the first affordable damaging move), else Rest. Never switches, no items, Calls or combos;
 * replacements in roster order.
 */
export function masherAgent(id: string, mode: 'strongest' | 'first' = 'strongest'): BattleAgent {
  const pick = (view: SideView, slot: SlotIndex): BattleAction => {
    const me = view.own.active[slot];
    if (!me || me.kindrel.hp <= 0) return { kind: 'rest', slot };
    if (me.charging) return me.charging;
    const foeSide = (1 - view.side) as SideId;
    const foes: SlotRef[] = [];
    view.foe.active.forEach((f, s) => {
      if (f && f.hpPct > 0) foes.push({ side: foeSide, slot: s as SlotIndex });
    });
    let best: BattleAction = { kind: 'rest', slot };
    let bestDmg = -1;
    for (const { moveId, cost } of me.moveCosts) {
      if (cost > me.kindrel.stamina) continue;
      const m = CONTENT.moves.get(moveId);
      if (!m || m.category === 'status' || m.power <= 0) continue;
      for (const t of foes.length > 0 ? foes : [null]) {
        const d =
          mode === 'first' || !t
            ? 1
            : expectedDamage(view, { side: view.side, slot }, moveId, t, BALANCE_DATA, beliefs.priors);
        if (d > bestDmg) {
          bestDmg = d;
          best =
            view.format === 'doubles' && aimsAtFoe(m.target) && t
              ? { kind: 'move', slot, moveId, target: t }
              : { kind: 'move', slot, moveId };
        }
      }
      if (mode === 'first' && bestDmg >= 0) break;
    }
    return best;
  };
  return {
    id,
    chooseTurn: (view, req): TurnCommand => {
      const seen = new Set<SlotIndex>();
      return {
        actions: req.slots.map((slot) => {
          const again = seen.has(slot);
          seen.add(slot);
          const a = pick(view, slot);
          return again && a.kind !== 'move' && a.kind !== 'rest' ? { kind: 'rest', slot } : a;
        }),
      };
    },
    chooseReplacements: (view: SideView, req: ReplacementRequest) =>
      replacementOptions(view).slice(0, req.slots.length),
  };
}

/** `inner` with every switch by choice replaced by the masher's best hit for that slot. */
export function noSwitchAgent(inner: BattleAgent): BattleAgent {
  const masher = masherAgent(inner.id);
  return {
    id: inner.id,
    chooseTurn(view, req, rng) {
      const cmd = inner.chooseTurn(view, req, rng);
      const withdraw = cmd.call?.withdraw !== undefined;
      if (!withdraw && !cmd.actions.some((a) => a.kind === 'switch')) return cmd;
      const g = masher.chooseTurn(view, req, rng);
      const out: TurnCommand = {
        ...cmd,
        actions: cmd.actions.map((a, i) => (a.kind === 'switch' ? (g.actions[i] ?? a) : a)),
      };
      if (withdraw) {
        delete out.call;
        out.actions = g.actions;
      }
      return out;
    },
    chooseReplacements: (view, req, rng) => inner.chooseReplacements(view, req, rng),
    observe: (events) => inner.observe?.(events),
  };
}

/** The team with every member `by` levels higher (HP refilled, stats follow the level). */
export function overLevelled(team: NpcTeam, by: number): NpcTeam {
  return {
    ...team,
    kindrels: team.kindrels.map((k) => {
      const form = CONTENT.forms.get(k.formId);
      const level = k.level + by;
      return form ? { ...k, level, hp: maxHpOf(form, level), status: null } : { ...k, level };
    }),
  };
}

const FAMILIES = [...CONTENT.families.values()].sort((a, b) => (a.id < b.id ? -1 : 1));

/**
 * The families the player can field. Hall masters: the families of the trainer's own region (a
 * hall admits only Kindrels caught in its region, `hallParty`), as the difficulty curve builds
 * them. Everyone else: the families of every region played so far.
 */
function playerPool(k: number, def: TrainerDef): FamilyDef[] {
  if (def.role === 'hallMaster' && def.regionId !== 'global') return regionFamilies(def.regionId);
  const seen = new Set<string>(REGION_BY_K.slice(0, k + 1));
  const visited = FAMILIES.filter(
    (f) =>
      seen.has(f.homeRegion) &&
      f.forms.every((id) => {
        const form = CONTENT.forms.get(id);
        return form !== undefined && !form.legendary && form.index <= 800;
      }),
  );
  return visited.length >= 12 ? visited : regionFamilies(REGION_BY_K[k] as RegionId);
}

/**
 * The families a prepared player can bring (the counter team): for a hall master, every family
 * with a form in the region's catalog (the Kindrels catchable there, which the hall admits), not
 * only those whose home is the region; otherwise the same pool as the random team.
 */
function counterPool(k: number, def: TrainerDef): FamilyDef[] {
  const base = playerPool(k, def);
  if (def.role !== 'hallMaster' || def.regionId === 'global') return base;
  const cat = regionPacks().get(def.regionId)?.catalog;
  if (!cat) return base;
  const forms = new Set<string>([...cat.exclusive, ...cat.shared]);
  const inCatalog = FAMILIES.filter(
    (f) =>
      f.forms.some((id) => forms.has(id)) &&
      f.forms.every((id) => {
        const form = CONTENT.forms.get(id);
        return form !== undefined && !form.legendary && form.index <= 800;
      }),
  );
  const seen = new Set(inCatalog.map((f) => f.id));
  return [...inCatalog, ...base.filter((f) => !seen.has(f.id))];
}

/** The types a family shows at a story position: its first stage early (below 400‰), else its last. */
function familyTypes(f: FamilyDef, storyPos: number): readonly TypeId[] {
  const forms = f.forms.map((id) => CONTENT.forms.get(id)).filter((x) => x !== undefined);
  const pick =
    storyPos < 400
      ? forms.reduce((a, b) => (b.stage < a.stage ? b : a))
      : forms.reduce((a, b) => (b.stage > a.stage ? b : a));
  return pick.types;
}

/** At most this many counter-picked families share one type, so a party of eight covers its threats. */
export const COUNTER_TYPE_CAP = 3;
/** Bonus per foe member for a family of a type the trainer's plan names as its counter. */
export const COUNTER_HINT_BONUS = 1;
/** Bonus per foe attack type a family is immune to. */
export const COUNTER_IMMUNITY_BONUS = 0.5;

export interface CounterOptions {
  /** Text naming the counter (the plan's `counter`); type names in it are preferred. */
  counter?: string;
  /** Most families of one type (default `COUNTER_TYPE_CAP`). */
  typeCap?: number;
}

/**
 * The types named in a counter text, as capitalized whole words ("Terra Kindrels ignore Electric"
 * → terra, electric). Only capitalized names count, so prose like "the light" or "dark moves" is
 * not read as a type; the plans write type names capitalized.
 */
export function counterHintTypes(text: string | undefined): TypeId[] {
  if (!text) return [];
  const words = new Set(
    text
      .split(/[^A-Za-z]+/)
      .filter((w) => /^[A-Z][a-z]+$/.test(w))
      .map((w) => w.toLowerCase()),
  );
  return TYPE_IDS.filter((t) => words.has(t));
}

/**
 * A prepared player's team (integrator ruling 2026-12-09; reworked after the region tracks'
 * reports): the `size` families of `pool` that best answer the trainer's built team.
 *
 * Per foe member, a family scores:
 * - offence: its best own-type multiplier on that member (the player's same-type attacks);
 * - minus defence: the member's best multiplier on the family, over the member's own types and
 *   its damaging moves' types (what it can actually hit with);
 * - plus `COUNTER_IMMUNITY_BONUS` per attack type of the member the family is immune to.
 *
 * The scores are summed over the foe team. A family of a type the plan's counter text names
 * (`counterHintTypes`) gets `COUNTER_HINT_BONUS` per foe member. Families are taken best first,
 * with at most `typeCap` (3) of any one type, so the party covers more than one threat. The cap
 * is relaxed only if the pool cannot fill the party otherwise. Ties go to the family id. This is a
 * heuristic: it ignores stats, hazards and abilities.
 */
export function counterFamilies(
  pool: readonly FamilyDef[],
  foe: NpcTeam,
  size: number,
  storyPos: number,
  o: CounterOptions = {},
): FamilyDef[] {
  const chart = CONTENT.typeChart;
  const cap = o.typeCap ?? COUNTER_TYPE_CAP;
  const hints = new Set<TypeId>(counterHintTypes(o.counter));
  const members = foe.kindrels.map((k) => {
    const types = CONTENT.forms.get(k.formId)?.types ?? [];
    const attacks = new Set<TypeId>(types);
    for (const id of k.loadout.moves) {
      const m = id ? CONTENT.moves.get(id) : undefined;
      if (m && m.category !== 'status' && m.power > 0) attacks.add(m.type);
    }
    return { types, attacks: [...attacks] };
  });
  const score = (f: FamilyDef) => {
    const mine = familyTypes(f, storyPos);
    let v = 0;
    for (const m of members) {
      v += Math.max(0, ...mine.map((t) => effectiveness(chart, t, m.types)));
      const hits = m.attacks.map((t) => effectiveness(chart, t, mine));
      v -= Math.max(0, ...hits);
      v += COUNTER_IMMUNITY_BONUS * hits.filter((x) => x === 0).length;
    }
    if (mine.some((t) => hints.has(t))) v += COUNTER_HINT_BONUS * members.length;
    return v;
  };
  const ranked = [...pool]
    .map((f) => ({ f, v: score(f), types: familyTypes(f, storyPos) }))
    .sort((a, b) => b.v - a.v || (a.f.id < b.f.id ? -1 : 1));
  const picked: typeof ranked = [];
  const count = new Map<TypeId, number>();
  for (const r of ranked) {
    if (picked.length >= size) break;
    if (r.types.some((t) => (count.get(t) ?? 0) >= cap)) continue;
    picked.push(r);
    for (const t of r.types) count.set(t, (count.get(t) ?? 0) + 1);
  }
  for (const r of ranked) if (picked.length < size && !picked.includes(r)) picked.push(r);
  return picked.map((x) => x.f);
}

function trainerTeam(def: TrainerDef, k: number, difficulty: Difficulty, seed: number): NpcTeam {
  const keepType = hallOfTrainer(def.id)?.identity;
  return buildNpcTeam(
    def,
    { k, band: bandFor(k), difficulty, saveSeed: seed },
    { db: CONTENT, ...(keepType ? { keepType } : {}) },
  );
}

interface RowPlan {
  row: SkillGapRow;
  player: SkillGapPlayer;
  team: SkillGapTeam;
  def: TrainerDef;
}

/** Plays the skill-gap battles for one trainer. Deterministic for the same options. */
export function skillGap(o: SkillGapOptions): SkillGapResult {
  const out: SkillGapResult = { rows: {}, errors: [] };
  const players = o.players ?? SKILL_GAP_PLAYERS;
  const teams = o.teams ?? SKILL_GAP_TEAMS;
  const over = o.overLevel ?? SKILL_GAP_TARGETS.overLevel;
  const difficulty = o.difficulty ?? 'normal';
  const size = o.playerSize ?? SKILL_GAP_PARTY;
  const pool = playerPool(o.k, o.def);
  const prepared = counterPool(o.k, o.def);
  const base = combine32(o.seed >>> 0, fnv1a32(`skillgap:${o.def.id}:${o.k}`));
  const noPlan: TrainerDef = { ...o.def };
  delete noPlan.plan;
  const rows: RowPlan[] = [];
  for (const team of teams)
    for (const p of players) {
      const name = team === 'counter' ? (`${p}@counter` as const) : p;
      rows.push({ row: name, player: p, team, def: o.def });
      if (o.compareWithoutPlan) rows.push({ row: `${name}:noPlan`, player: p, team, def: noPlan });
    }
  for (const r of rows) out.rows[r.row] = new Tally();

  for (let run = 0; run < o.runs; run++) {
    const s = deriveSeed(base, run);
    const rng = createRng(s);
    let foe: NpcTeam;
    const mine = new Map<SkillGapTeam, NpcTeam>();
    try {
      foe = trainerTeam(o.def, o.k, difficulty, s);
      const left = [...pool];
      const random: FamilyDef[] = [];
      while (random.length < size && left.length > 0)
        random.push(left.splice(rng.int(0, left.length - 1), 1)[0] as FamilyDef);
      for (const team of teams) {
        const fams =
          team === 'random'
            ? random
            : counterFamilies(
                prepared,
                foe,
                size,
                o.def.storyPos,
                o.def.plan?.counter ? { counter: o.def.plan.counter } : {},
              );
        mine.set(
          team,
          npcTeam(
            {
              members: fams.map((f) => ({ family: f.id })),
              k: o.k,
              role: 'story',
              relPos: o.playerPos ?? o.def.relLevel[1],
              storyPos: o.def.storyPos,
              seed: s + 1,
              difficulty: 'normal',
              regionId: REGION_BY_K[o.k] as RegionId,
              format: o.def.format,
              uncut: true,
            },
            `skillgap-player-${team}-${s}`,
          ),
        );
      }
    } catch (e) {
      out.errors.push(`run ${run}: ${e instanceof Error ? e.message : String(e)}`);
      continue;
    }
    const side: SideId = run % 2 === 0 ? 0 : 1;
    for (const r of rows) {
      const own = mine.get(r.team) as NpcTeam;
      const team = r.player === 'masherOver' ? overLevelled(own, over) : own;
      const p = battleRoster(team, 'p');
      const f = battleRoster(foe, 'f');
      const playerAgent =
        r.player === 'masher' || r.player === 'masherOver'
          ? masherAgent('player', o.masher)
          : r.player === 'masterNoSwitch'
            ? noSwitchAgent(agent(4, 'player', s + 2))
            : agent(PERSONA_TIER[r.player], 'player', s + 2);
      const npc = agent(foe.aiTier, 'npc', s + 3, r.def.aiProfile, r.def.plan);
      const agents: [BattleAgent, BattleAgent] = side === 0 ? [playerAgent, npc] : [npc, playerAgent];
      const setup = balanceSetup(side === 0 ? p : f, side === 0 ? f : p, s, {
        format: o.def.format,
        callIds: side === 0 ? [own.callIds, foe.callIds] : [foe.callIds, own.callIds],
      });
      const errs: string[] = [];
      const sim = play(setup, agents, errs);
      for (const e of errs) out.errors.push(`run ${run} ${r.row}: ${e}`);
      if (sim) out.rows[r.row]?.add(outcome(sim.result, side));
    }
  }
  return out;
}

/**
 * Whether the result meets the targets for this trainer: the masher on the random team at most
 * `masherMax`, tier 4 on the counter team at least `masterMin` (hall 1's pair when `hall1`).
 */
export function meetsTargets(res: SkillGapResult, hall1 = false): { masher: boolean; master: boolean } {
  const t = hall1 ? SKILL_GAP_TARGETS_HALL1 : SKILL_GAP_TARGETS;
  return {
    masher: rateOf(res, 'masher') <= t.masherMax,
    master: rateOf(res, 'master@counter') >= t.masterMin,
  };
}

/** The win rate of a row (0 when it was not played). */
export const rateOf = (res: SkillGapResult, row: SkillGapRow): number => res.rows[row]?.rate ?? 0;

/** What over-levelling bought the masher (with the plan, and without it when compared). */
export function overLevelGain(res: SkillGapResult): { withPlan: number; withoutPlan: number | null } {
  const withPlan = rateOf(res, 'masherOver') - rateOf(res, 'masher');
  const np = res.rows['masher:noPlan'] && res.rows['masherOver:noPlan'];
  return {
    withPlan,
    withoutPlan: np ? rateOf(res, 'masherOver:noPlan') - rateOf(res, 'masher:noPlan') : null,
  };
}

/** One line per row, for logs and planning notes. */
export function renderSkillGap(def: TrainerDef, res: SkillGapResult): string {
  const rows = Object.entries(res.rows).map(
    ([k, t]) =>
      `${k.padEnd(18)} ${(t as Tally).wins.toFixed(1).padStart(5)}/${(t as Tally).games} = ${(t as Tally).rate.toFixed(2)}`,
  );
  return [`${def.id} (${def.plan?.archetype ?? 'no plan'})`, ...rows].join('\n');
}
