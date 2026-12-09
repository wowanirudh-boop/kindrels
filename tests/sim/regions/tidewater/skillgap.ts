/**
 * The Tidewater skill-gap harness (track LEADERS-tidewater; owner decision 2026-12-09 "1+2": the
 * game is skill-based, every leader has a game plan, and the player wins by understanding it, not
 * by bigger numbers). Until LEADERS-CORE's shared harness lands, this one measures each leader
 * (the six hall masters, the faction lieutenant and the champion) against three players:
 *
 * - **masher:** the "bigger numbers" player. Each turn it uses the move with the highest expected
 *   damage on the foe in front of it (power × own-type bonus × type matchup × accuracy × its
 *   matching attacking stat), and rests when it cannot pay for one. It never switches by choice,
 *   never uses a Call or an item, and sends in its next Kindrel in party order. It reads type
 *   matchups, so it is not a button presser: it loses only to a plan it does not see.
 * - **expert:** the AI at tier 3, the persona the difficulty curve calls "expert".
 * - **smart:** the AI at tier 4 (Master), the "tier-4 smart player" of the brief.
 *
 * The player fields eight Kindrels drawn from the region's families (as the difficulty curve
 * does), built like a story trainer at the leader's own band position ("at band level"). The
 * leader is built exactly as the game builds it (`buildNpcTeam`, the hall's identity kept).
 */
import { CONTENT } from '../../../../content/index';
import { bandFor } from '../../../../src/contracts/bands';
import type { BattleAgent, SideId, SideView, SlotIndex, TurnCommand } from '../../../../src/contracts/battle';
import type { FamilyDef, FormDef } from '../../../../src/contracts/form';
import type { MoveDef } from '../../../../src/contracts/move';
import type { AiTier, Difficulty, TrainerDef } from '../../../../src/contracts/trainer';
import { matchup } from '../../../../src/contracts/typechart';
import { championOfEight, championSpread } from '../../../../src/engine/competition/championTeam';
import { combine32, createRng, deriveSeed, fnv1a32 } from '../../../../src/engine/rng';
import { buildNpcTeam } from '../../../../src/engine/trainers';
import { hallOfTrainer, regionPacks } from '../../../../src/game/campaign/regions';
import { regionFamilies } from '../../../../tools/balance/difficulty';
import { outcome, play } from '../../../../tools/balance/sims';
import { agent, balanceSetup, battleRoster, npcTeam } from '../../../../tools/balance/teams';

export type Player = 'masher' | 'expert' | 'smart';
export const PLAYER_TIER: Readonly<Record<Exclude<Player, 'masher'>, AiTier>> = { expert: 3, smart: 4 };

const STAB = 1.5;

function moveScore(view: SideView, slot: SlotIndex, m: MoveDef, foeTypes: readonly string[]): number {
  const me = view.own.active[slot];
  if (!me || m.category === 'status' || m.power <= 0) return 0;
  const form = CONTENT.forms.get(me.formId) as FormDef;
  const stab = form.types.includes(m.type) ? STAB : 1;
  const eff = foeTypes.reduce((x, t) => x * matchup(CONTENT.typeChart, m.type, t as never), 1);
  const stat = m.category === 'physical' ? me.kindrel.stats.atk : me.kindrel.stats.spa;
  return m.power * stab * eff * ((m.accuracy ?? 100) / 100) * stat;
}

/** The masher (see the module note). */
export function masherAgent(id: string): BattleAgent {
  const pick = (view: SideView, slot: SlotIndex) => {
    const me = view.own.active[slot];
    if (!me) return { kind: 'rest' as const, slot };
    const foeIdx = view.foe.active.findIndex((f) => f !== null && f.hpPct > 0);
    const foe = foeIdx >= 0 ? view.foe.active[foeIdx] : null;
    let best: { moveId: MoveDef['id']; score: number; target: string } | null = null;
    for (const { moveId, cost } of me.moveCosts) {
      if (cost > me.kindrel.stamina) continue;
      const m = CONTENT.moves.get(moveId);
      if (!m) continue;
      const s = moveScore(view, slot, m, foe?.types ?? []);
      if (s > 0 && (!best || s > best.score)) best = { moveId, score: s, target: m.target };
    }
    if (!best) return { kind: 'rest' as const, slot };
    const aims = best.target === 'foe' || best.target === 'anyOther' || best.target === 'randomFoe';
    return view.format === 'doubles' && aims && foeIdx >= 0
      ? {
          kind: 'move' as const,
          slot,
          moveId: best.moveId,
          target: { side: (1 - view.side) as SideId, slot: foeIdx as SlotIndex },
        }
      : { kind: 'move' as const, slot, moveId: best.moveId };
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

export interface GapOptions {
  k: number;
  runs: number;
  seed: number;
  difficulty?: Difficulty;
  /** Band position of the player's ace; defaults to the leader's own (band level). */
  playerPos?: number;
  /** Party size (GDD §17: eight). */
  partySize?: number;
  /**
   * The player's families: `random` (the masher target, integrator ruling) or `counter`, the
   * eight with the best type matchups against the leader's fielded team (the tier-4 target: a
   * skilled player prepares).
   */
  team?: 'random' | 'counter';
}

export interface GapResult {
  wins: number;
  games: number;
  rate: number;
  errors: string[];
  /** The leader's AI tier and ace level, and the player's ace level (last run). */
  foeTier: number;
  levels: [number, number];
}

/**
 * The trainer as the game fields it: a regional champion goes through the campaign's eight-member
 * rule (`championOfEight`, then `championSpread`), as `regionPacks` does; everyone else as authored.
 */
export function asFielded(def: TrainerDef): TrainerDef {
  if (def.role !== 'champion') return def;
  const pack = regionPacks().get('tidewater');
  if (!pack) throw new Error('no tidewater pack');
  const council = new Set(
    pack.trainers
      .filter((x) => pack.councilIds.includes(x.id))
      .flatMap((x) => x.team.members.map((m) => m.familyId)),
  );
  const pool = (pack.rosterFamilies?.(CONTENT) ?? []).map((f) => ({
    familyId: f.familyId,
    types: [...f.types],
  }));
  const typesOf = (f: string) => {
    const fam = CONTENT.families.get(f as never);
    return fam ? CONTENT.forms.get(fam.root)?.types : undefined;
  };
  return championSpread(
    championOfEight(def, pool as never, typesOf as never, council),
    def.team.members.length,
  );
}

/**
 * The families a prepared player brings: each scored by its root form's types against the foe's
 * fielded forms, +2 per foe it hits super-effectively with an own type, −1 per foe of whose own
 * types it is weak to; the top `n` (ties by id).
 */
export function counterFamilies(
  pool: readonly FamilyDef[],
  foeTypes: readonly (readonly string[])[],
  n: number,
): FamilyDef[] {
  const eff = (a: string, d: readonly string[]) =>
    d.reduce((x, t) => x * matchup(CONTENT.typeChart, a as never, t as never), 1);
  const score = (f: FamilyDef): number => {
    const types = CONTENT.forms.get(f.root)?.types ?? [];
    let s = 0;
    for (const foe of foeTypes) {
      if (types.some((t) => eff(t, foe) > 1)) s += 2;
      if (foe.some((t) => eff(t, types) > 1)) s -= 1;
    }
    return s;
  };
  return [...pool].sort((a, b) => score(b) - score(a) || (a.id < b.id ? -1 : 1)).slice(0, n);
}

function pickFamilies(rng: ReturnType<typeof createRng>, pool: readonly FamilyDef[], n: number): FamilyDef[] {
  const left = [...pool];
  const out: FamilyDef[] = [];
  while (out.length < n && left.length > 0)
    out.push(left.splice(rng.int(0, left.length - 1), 1)[0] as FamilyDef);
  return out;
}

/** Win rate of `player` against the trainer `def`. */
export function skillGap(authored: TrainerDef, player: Player, o: GapOptions): GapResult {
  const def = asFielded(authored);
  const out: GapResult = { wins: 0, games: 0, rate: 0, errors: [], foeTier: 0, levels: [0, 0] };
  const pool = regionFamilies('tidewater');
  const base = combine32(o.seed >>> 0, fnv1a32(`gap:${def.id}:${o.k}`));
  const keepType = hallOfTrainer(def.id)?.identity;
  for (let r = 0; r < o.runs; r++) {
    const s = deriveSeed(base, r);
    const rng = createRng(s);
    try {
      const foe = buildNpcTeam(
        def,
        { k: o.k, band: bandFor(o.k), difficulty: o.difficulty ?? 'normal', saveSeed: s },
        { db: CONTENT, ...(keepType ? { keepType } : {}) },
      );
      const foeTypes = foe.kindrels.map((x) => CONTENT.forms.get(x.formId)?.types ?? []);
      const mine =
        o.team === 'counter'
          ? counterFamilies(pool, foeTypes, o.partySize ?? 8)
          : pickFamilies(rng, pool, o.partySize ?? 8);
      const me = npcTeam(
        {
          members: mine.map((f) => ({ family: f.id })),
          k: o.k,
          role: 'story',
          relPos: o.playerPos ?? def.relLevel[1],
          storyPos: def.storyPos,
          seed: s + 1,
          difficulty: 'normal',
          regionId: 'tidewater',
          format: def.format,
          uncut: true,
        },
        `gap-player-${s}`,
      );
      const p = battleRoster(me, 'p');
      const f = battleRoster(foe, 'f');
      out.foeTier = foe.aiTier;
      out.levels = [p[0]?.level ?? 0, Math.max(...f.map((x) => x.level))];
      const side: SideId = r % 2 === 0 ? 0 : 1;
      const mineAgent =
        player === 'masher' ? masherAgent('player') : agent(PLAYER_TIER[player], 'player', s + 2);
      const agents: [BattleAgent, BattleAgent] = [
        mineAgent,
        agent(foe.aiTier, 'npc', s + 3, def.aiProfile, def.plan),
      ];
      const playerCalls = player === 'masher' ? [] : me.callIds;
      const setup = balanceSetup(side === 0 ? p : f, side === 0 ? f : p, s, {
        format: def.format,
        callIds: side === 0 ? [playerCalls, foe.callIds] : [foe.callIds, playerCalls],
      });
      const sim = play(setup, side === 0 ? agents : [agents[1], agents[0]], out.errors);
      if (!sim) continue;
      out.games++;
      if (outcome(sim.result, side) === 'win') out.wins++;
    } catch (e) {
      out.errors.push(`${def.id} run ${r}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  out.rate = out.games > 0 ? out.wins / out.games : 0;
  return out;
}
