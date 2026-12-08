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
 * With `compareWithoutPlan`, the masher rows are played again against the same trainer with its
 * plan removed (`masher:noPlan`, `masherOver:noPlan`), so a region track can show that the plan,
 * not the levels, is what the masher fails against.
 *
 * Each run builds one player team (random families of the regions played so far, built like the
 * difficulty curve's player at the trainer's band position) and one trainer team, and every
 * player persona plays that same pair with the same battle seed: the comparison is paired.
 *
 * Targets for a hall master (owner decision): masher ≤ 0.25, master ≥ 0.70, and
 * `overLevelGain(result)` (masherOver − masher) smaller with the plan than without it.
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
import type { RegionId } from '../../../src/contracts/ids';
import type { NpcTeam } from '../../../src/contracts/npcTeam';
import type { AiTier, Difficulty, TrainerDef } from '../../../src/contracts/trainer';
import { makeBeliefs } from '../../../src/engine/ai';
import { replacementOptions } from '../../../src/engine/battle/core';
import { expectedDamage } from '../../../src/engine/battle/view';
import { maxHpOf } from '../../../src/engine/progression/kindrel/create';
import { combine32, createRng, deriveSeed, fnv1a32 } from '../../../src/engine/rng';
import { buildNpcTeam } from '../../../src/engine/trainers';
import { hallOfTrainer } from '../../../src/game/campaign/regions';
import { REGION_BY_K, regionFamilies } from '../../../tools/balance/difficulty';
import { outcome, play, Tally } from '../../../tools/balance/sims';
import { agent, BALANCE_DATA, balanceSetup, battleRoster, npcTeam } from '../../../tools/balance/teams';

export const SKILL_GAP_PLAYERS = ['masher', 'masherOver', 'smart', 'master'] as const;
export type SkillGapPlayer = (typeof SKILL_GAP_PLAYERS)[number];
export type SkillGapRow = SkillGapPlayer | 'masher:noPlan' | 'masherOver:noPlan';

/** The owner's targets for a hall master. */
export const SKILL_GAP_TARGETS = Object.freeze({ masherMax: 0.25, masterMin: 0.7, overLevel: 5 });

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
  /** Levels the over-levelled masher gets on every member (default 5). */
  overLevel?: number;
  /** Also play the masher rows against the trainer without its plan. */
  compareWithoutPlan?: boolean;
  /** The masher's move choice (default 'strongest'). */
  masher?: 'strongest' | 'first';
  /** The player's team size (default 6). */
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

function playerPool(k: number): FamilyDef[] {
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

function trainerTeam(def: TrainerDef, k: number, difficulty: Difficulty, seed: number): NpcTeam {
  const keepType = hallOfTrainer(def.id)?.identity;
  return buildNpcTeam(
    def,
    { k, band: bandFor(k), difficulty, saveSeed: seed },
    { db: CONTENT, ...(keepType ? { keepType } : {}) },
  );
}

/** Plays the skill-gap battles for one trainer. Deterministic for the same options. */
export function skillGap(o: SkillGapOptions): SkillGapResult {
  const out: SkillGapResult = { rows: {}, errors: [] };
  const players = o.players ?? SKILL_GAP_PLAYERS;
  const over = o.overLevel ?? SKILL_GAP_TARGETS.overLevel;
  const difficulty = o.difficulty ?? 'normal';
  const size = o.playerSize ?? 6;
  const pool = playerPool(o.k);
  const base = combine32(o.seed >>> 0, fnv1a32(`skillgap:${o.def.id}:${o.k}`));
  const noPlan: TrainerDef = { ...o.def };
  delete noPlan.plan;
  const rowsToPlay: { row: SkillGapRow; player: SkillGapPlayer; def: TrainerDef }[] = players.map((p) => ({
    row: p,
    player: p,
    def: o.def,
  }));
  if (o.compareWithoutPlan)
    for (const p of ['masher', 'masherOver'] as const)
      if (players.includes(p)) rowsToPlay.push({ row: `${p}:noPlan`, player: p, def: noPlan });
  for (const r of rowsToPlay) out.rows[r.row] = new Tally();

  for (let run = 0; run < o.runs; run++) {
    const s = deriveSeed(base, run);
    const rng = createRng(s);
    let foe: NpcTeam;
    let mine: NpcTeam;
    try {
      foe = trainerTeam(o.def, o.k, difficulty, s);
      const left = [...pool];
      const fams: FamilyDef[] = [];
      while (fams.length < size && left.length > 0)
        fams.push(left.splice(rng.int(0, left.length - 1), 1)[0] as FamilyDef);
      mine = npcTeam(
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
        `skillgap-player-${s}`,
      );
    } catch (e) {
      out.errors.push(`run ${run}: ${e instanceof Error ? e.message : String(e)}`);
      continue;
    }
    const side: SideId = run % 2 === 0 ? 0 : 1;
    for (const r of rowsToPlay) {
      const team = r.player === 'masherOver' ? overLevelled(mine, over) : mine;
      const p = battleRoster(team, 'p');
      const f = battleRoster(foe, 'f');
      const playerAgent =
        r.player === 'masher' || r.player === 'masherOver'
          ? masherAgent('player', o.masher)
          : agent(PERSONA_TIER[r.player], 'player', s + 2);
      const npc = agent(foe.aiTier, 'npc', s + 3, r.def.aiProfile, r.def.plan);
      const agents: [BattleAgent, BattleAgent] = side === 0 ? [playerAgent, npc] : [npc, playerAgent];
      const setup = balanceSetup(side === 0 ? p : f, side === 0 ? f : p, s, {
        format: o.def.format,
        callIds: side === 0 ? [mine.callIds, foe.callIds] : [foe.callIds, mine.callIds],
      });
      const errs: string[] = [];
      const sim = play(setup, agents, errs);
      for (const e of errs) out.errors.push(`run ${run} ${r.row}: ${e}`);
      if (sim) out.rows[r.row]?.add(outcome(sim.result, side));
    }
  }
  return out;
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
