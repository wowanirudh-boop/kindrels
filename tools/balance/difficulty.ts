/**
 * The difficulty curve (track T25 goal 4; TC9): a player-like team plays each region's halls
 * and championship at k = 0..7, and the simulation reports the win rate of every battle and
 * the chance to clear each stage within a number of tries.
 *
 * No region trainer data is merged yet (T24), so every opponent is generated: hall masters field
 * a one-type team from the region's catalog families, championship entrants random families.
 * The assumptions below are the simulation's own and are listed in the report.
 */
import { HALLS_BY_K } from '../../content/economy/expected';
import { CONTENT } from '../../content/index';
import type { BattleAgent, SideId } from '../../src/contracts/battle';
import type { FamilyDef } from '../../src/contracts/form';
import {
  ADVANCED_REGION_IDS,
  type RegionId,
  STANDARD_REGION_IDS,
  TYPE_IDS,
  type TypeId,
} from '../../src/contracts/ids';
import type { AiTier, Difficulty, TrainerRole } from '../../src/contracts/trainer';
import {
  CHAMPION_BAND_POS,
  CHAMPIONSHIP_STORY_POS,
  COUNCIL_BAND_POS,
  ENTRANT_BAND_POS,
  ENTRANT_TEAM_SIZE,
} from '../../src/engine/competition';
import { combine32, createRng, deriveSeed, fnv1a32 } from '../../src/engine/rng';
import { outcome, play, Tally } from './sims';
import { agent, balanceSetup, battleRoster, npcTeam } from './teams';

/** The region played at each k: the five standard regions, then the three advanced ones. */
export const REGION_BY_K: readonly RegionId[] = [...STANDARD_REGION_IDS, ...ADVANCED_REGION_IDS];

/** A player persona: the AI tier that stands in for the player's play. */
export const PERSONAS = { expert: 3, strategist: 2, casual: 1 } as const satisfies Record<string, AiTier>;
export type Persona = keyof typeof PERSONAS;

/** Assumption: hall h of H sits at band position 300 + 550·h/(H−1) and story position 100 + 700·h/(H−1). */
export function hallPlacement(h: number, halls: number): { relPos: number; storyPos: number; size: number } {
  const t = halls > 1 ? h / (halls - 1) : 0;
  return {
    relPos: Math.round(300 + 550 * t),
    storyPos: Math.round(100 + 700 * t),
    /** Leader teams grow from 4 to 6 through the region (rules allow 4–8). */
    size: 4 + Math.round(2 * t),
  };
}

/** Assumption: the player's ace sits at the hall's position, and at 900 for the championship. */
export const PLAYER_CHAMPIONSHIP_POS = 900;
/** GDD §17: a party of eight, and up to eight in a championship. */
export const PLAYER_TEAM_SIZE = 8;
/** Assumption: High Council, champion and rival field six. */
export const STAFF_TEAM_SIZE = 6;
/** Assumption: the rival meets the player at the champion's band position. */
export const RIVAL_BAND_POS = CHAMPION_BAND_POS;

export type Stage = 'halls' | 'bracket' | 'council' | 'final';

export interface Opponent {
  label: string;
  stage: Stage;
  role: TrainerRole;
  relPos: number;
  storyPos: number;
  size: number;
}

/** The battles of region k in order: its halls, six bracket rounds, the High Council, champion and rival. */
export function regionOpponents(k: number): Opponent[] {
  const halls = HALLS_BY_K[k] ?? 0;
  const out: Opponent[] = [];
  for (let h = 0; h < halls; h++) {
    const p = hallPlacement(h, halls);
    out.push({ label: `hall ${h + 1}`, stage: 'halls', role: 'hallMaster', ...p });
  }
  const bracket = ['D', 'C', 'B', 'A', 'S', 'S'] as const;
  for (const [i, t] of bracket.entries())
    out.push({
      label: `round ${i + 1} (${t})`,
      stage: 'bracket',
      role: `entrant${t}`,
      relPos: ENTRANT_BAND_POS[t],
      storyPos: CHAMPIONSHIP_STORY_POS,
      size: ENTRANT_TEAM_SIZE[t],
    });
  for (const [i, pos] of COUNCIL_BAND_POS.entries())
    out.push({
      label: `council ${i + 1}`,
      stage: 'council',
      role: 'councillor',
      relPos: pos,
      storyPos: CHAMPIONSHIP_STORY_POS,
      size: STAFF_TEAM_SIZE,
    });
  out.push({
    label: 'champion',
    stage: 'final',
    role: 'champion',
    relPos: CHAMPION_BAND_POS,
    storyPos: CHAMPIONSHIP_STORY_POS,
    size: STAFF_TEAM_SIZE,
  });
  out.push({
    label: 'rival',
    stage: 'final',
    role: 'rival',
    relPos: RIVAL_BAND_POS,
    storyPos: CHAMPIONSHIP_STORY_POS,
    size: STAFF_TEAM_SIZE,
  });
  return out;
}

const FAMILIES = [...CONTENT.families.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
const typesOf = (f: FamilyDef): Set<TypeId> =>
  new Set(f.forms.flatMap((id) => [...(CONTENT.forms.get(id)?.types ?? [])]));
const isLegendary = (f: FamilyDef) => f.forms.some((id) => CONTENT.forms.get(id)?.legendary);
const catalogFamily = (f: FamilyDef) => f.forms.every((id) => (CONTENT.forms.get(id)?.index ?? 9999) <= 800);

/** Non-legendary catalog families whose home is the region (all of them when fewer than 12). */
export function regionFamilies(region: RegionId): FamilyDef[] {
  const all = FAMILIES.filter((f) => !isLegendary(f) && catalogFamily(f));
  const home = all.filter((f) => f.homeRegion === region);
  return home.length >= 12 ? home : all;
}

function pickFamilies(rng: ReturnType<typeof createRng>, pool: readonly FamilyDef[], n: number): FamilyDef[] {
  const out: FamilyDef[] = [];
  const left = [...pool];
  while (out.length < n && left.length > 0)
    out.push(left.splice(rng.int(0, left.length - 1), 1)[0] as FamilyDef);
  return out;
}

/** A hall's element: a type with at least `size` region families, drawn by the hall's seed. */
function hallFamilies(
  rng: ReturnType<typeof createRng>,
  pool: readonly FamilyDef[],
  size: number,
): FamilyDef[] {
  const types = TYPE_IDS.filter((t) => pool.filter((f) => typesOf(f).has(t)).length >= size);
  if (types.length === 0) return pickFamilies(rng, pool, size);
  const t = rng.pick(types);
  return pickFamilies(
    rng,
    pool.filter((f) => typesOf(f).has(t)),
    size,
  );
}

export interface CurveOptions {
  ks: readonly number[];
  persona: Persona;
  difficulty: Difficulty;
  /** Battles per opponent (each with a fresh player team and opponent team). */
  runs: number;
  seed: number;
}

export interface CurveRow {
  k: number;
  label: string;
  stage: Stage;
  aiTier: AiTier;
  /** Player ace level and opponent ace level. */
  levels: [number, number];
  result: Tally;
}

export interface CurveRun {
  options: CurveOptions;
  rows: CurveRow[];
  errors: string[];
}

export function difficultyCurve(o: CurveOptions): CurveRun {
  const out: CurveRun = { options: o, rows: [], errors: [] };
  const base = combine32(o.seed >>> 0, fnv1a32(`curve:${o.persona}:${o.difficulty}`));
  for (const k of o.ks) {
    const region = REGION_BY_K[k] as RegionId;
    const pool = regionFamilies(region);
    // The player's team draws on every region played so far.
    const seen = new Set(REGION_BY_K.slice(0, k + 1));
    const visited = FAMILIES.filter((f) => !isLegendary(f) && catalogFamily(f) && seen.has(f.homeRegion));
    const playerPool = visited.length >= 12 ? visited : pool;
    for (const [j, opp] of regionOpponents(k).entries()) {
      const row: CurveRow = {
        k,
        label: opp.label,
        stage: opp.stage,
        aiTier: 0,
        levels: [0, 0],
        result: new Tally(),
      };
      for (let r = 0; r < o.runs; r++) {
        const s = deriveSeed(base, k * 100_000 + j * 1000 + r);
        const rng = createRng(s);
        const foeFamilies =
          opp.stage === 'halls'
            ? hallFamilies(rng, pool, opp.size)
            : pickFamilies(
                rng,
                FAMILIES.filter((f) => !isLegendary(f) && catalogFamily(f)),
                opp.size,
              );
        const mine = pickFamilies(rng, playerPool, PLAYER_TEAM_SIZE);
        const playerPos = opp.stage === 'halls' ? opp.relPos : PLAYER_CHAMPIONSHIP_POS;
        try {
          const foe = npcTeam(
            {
              members: foeFamilies.map((f) => ({ family: f.id })),
              k,
              role: opp.role,
              relPos: opp.relPos,
              storyPos: opp.storyPos,
              seed: s,
              difficulty: o.difficulty,
              regionId: region,
            },
            `foe-${s}`,
          );
          // The player's team is built like a story trainer's (kit and talents by k) at the player's position.
          const player = npcTeam(
            {
              members: mine.map((f) => ({ family: f.id })),
              k,
              role: 'story',
              relPos: playerPos,
              storyPos: opp.storyPos,
              seed: s + 1,
              difficulty: 'normal',
              regionId: region,
            },
            `player-${s}`,
          );
          const p = battleRoster(player, 'p');
          const f = battleRoster(foe, 'f');
          row.aiTier = foe.aiTier;
          row.levels = [p[0]?.level ?? 0, f[0]?.level ?? 0];
          const side: SideId = r % 2 === 0 ? 0 : 1;
          const agents: [BattleAgent, BattleAgent] = [
            agent(PERSONAS[o.persona], 'player', s + 2),
            agent(foe.aiTier, 'npc', s + 3),
          ];
          const setup = balanceSetup(side === 0 ? p : f, side === 0 ? f : p, s, {
            callIds: side === 0 ? [player.callIds, foe.callIds] : [foe.callIds, player.callIds],
          });
          const sim = play(setup, side === 0 ? agents : [agents[1], agents[0]], out.errors);
          if (!sim) continue;
          const res = outcome(sim.result, side);
          row.result.add(res);
        } catch (e) {
          out.errors.push(`k${k} ${opp.label} run ${r}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
      out.rows.push(row);
    }
  }
  return out;
}

/** The chance to win a run of battles in a row (a stage restarts on a loss). */
export function streak(rows: readonly CurveRow[]): number {
  return rows.reduce((p, r) => p * r.result.rate, 1);
}

/** The chance to clear with success chance `p` per try within `tries` tries. */
export const withinTries = (p: number, tries: number) => 1 - (1 - p) ** tries;

export interface StageSummary {
  k: number;
  stage: Stage;
  /** Halls: the lowest single-hall win rate; other stages: the chance to clear the stage in one try. */
  perTry: number;
  /** Expected tries (1 / perTry; Infinity at 0). */
  tries: number;
}

export function stageSummaries(run: CurveRun): StageSummary[] {
  const out: StageSummary[] = [];
  for (const k of run.options.ks) {
    const rows = run.rows.filter((r) => r.k === k);
    for (const stage of ['halls', 'bracket', 'council', 'final'] as const) {
      const sr = rows.filter((r) => r.stage === stage);
      if (sr.length === 0) continue;
      const perTry = stage === 'halls' ? Math.min(...sr.map((r) => r.result.rate)) : streak(sr);
      out.push({ k, stage, perTry, tries: perTry > 0 ? 1 / perTry : Number.POSITIVE_INFINITY });
    }
  }
  return out;
}
