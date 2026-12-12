/**
 * Sky Shelf's skill-gap harness (track LEADERS-sky-shelf; owner decision 2026-12-09, "1+2": the
 * game is skill-based, so a leader must beat a player who only mashes attacks and lose to one who
 * reads its plan). It plays one authored leader against the balance harness's player team, the
 * way `tools/balance/difficulty.ts` does (eight families from the regions played so far, built
 * like a story trainer at the leader's band position, one heal item, every Call of the format),
 * with the player's AI tier as the variable:
 *
 * - **masher**: tier 1, Basic. The best expected damage every turn, type-aware, never switches
 *   by choice, no setup, no status, no Calls beyond Rally. "Bigger numbers" play.
 * - **expert**: tier 3, the curve's expert persona (curve1's hall target: 87–100%).
 * - **smart**: tier 4, Master: the player who reads the plan and answers it.
 *
 * Until LEADERS-CORE's shared harness lands this is the region's own; it reuses the balance
 * tools' team builder, battle setup and agents unchanged, so its numbers are comparable.
 */
import { CONTENT } from '../../../../content/index';
import {
  SKY_SHELF_DOCTRINES,
  SKY_SHELF_FACTION_TRAINERS,
} from '../../../../content/regions/sky-shelf/trainers';
import { bandFor } from '../../../../src/contracts/bands';
import type { BattleAgent, SideId } from '../../../../src/contracts/battle';
import type { FamilyDef } from '../../../../src/contracts/form';
import { REGION_IDS, type RegionId } from '../../../../src/contracts/ids';
import type { NpcTeam } from '../../../../src/contracts/npcTeam';
import type { AiTier, Difficulty, ScalingCtx, TrainerDef } from '../../../../src/contracts/trainer';
import type { Simulation } from '../../../../src/engine/battle/core';
import { doctrineCtx } from '../../../../src/engine/halls';
import { combine32, createRng, deriveSeed, fnv1a32 } from '../../../../src/engine/rng';
import { buildNpcTeam } from '../../../../src/engine/trainers';
import { hallOfTrainer } from '../../../../src/game/campaign/regions';
import { PLAYER_TEAM_SIZE, REGION_BY_K } from '../../../../tools/balance/difficulty';
import { outcome, play, Tally } from '../../../../tools/balance/sims';
import {
  agent,
  balanceSetup,
  battleRoster,
  CATALOG_FORM_IDS,
  npcTeam,
} from '../../../../tools/balance/teams';

export const PLAYER_TIERS = { masher: 1, expert: 3, smart: 4 } as const satisfies Record<string, AiTier>;
export type PlayerKind = keyof typeof PLAYER_TIERS;

/** Sky Shelf is the first advanced region: the curve plays it at k = 5. */
export const SKY_SHELF_K = REGION_BY_K.indexOf('sky-shelf' as RegionId);

const FACTION_OF = new Map(SKY_SHELF_FACTION_TRAINERS.map((t) => [t.id as string, t.factionId as string]));

const FAMILIES = [...CONTENT.families.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
const isLegendary = (f: FamilyDef) => f.forms.some((id) => CONTENT.forms.get(id)?.legendary);
const catalogFamily = (f: FamilyDef) => f.forms.every((id) => CATALOG_FORM_IDS.has(id));

/** The player's pool: catalog families of every region played up to and including k (the curve's rule). */
export function playerPool(k: number): FamilyDef[] {
  const seen = new Set<string>(REGION_BY_K.slice(0, k + 1));
  const visited = FAMILIES.filter((f) => !isLegendary(f) && catalogFamily(f) && seen.has(f.homeRegion));
  return visited.length >= 12 ? visited : FAMILIES.filter((f) => !isLegendary(f) && catalogFamily(f));
}

function pick(rng: ReturnType<typeof createRng>, pool: readonly FamilyDef[], n: number): FamilyDef[] {
  const left = [...pool];
  const out: FamilyDef[] = [];
  while (out.length < n && left.length > 0)
    out.push(left.splice(rng.int(0, left.length - 1), 1)[0] as FamilyDef);
  return out;
}

/** The leader's team as the game builds it (hall identity kept; a faction's doctrine applied). */
export function leaderTeam(def: TrainerDef, k: number, difficulty: Difficulty, seed: number): NpcTeam {
  const base: ScalingCtx = { k, band: bandFor(k), difficulty, saveSeed: seed };
  const f = FACTION_OF.get(def.id) as keyof typeof SKY_SHELF_DOCTRINES | undefined;
  const keepType = hallOfTrainer(def.id)?.identity;
  return buildNpcTeam(def, f ? doctrineCtx(base, SKY_SHELF_DOCTRINES[f]) : base, {
    db: CONTENT,
    ...(keepType ? { keepType } : {}),
  });
}

export interface GapOptions {
  k?: number;
  difficulty?: Difficulty;
  runs: number;
  seed: number;
  /** The player's band position; default the leader's top (`relLevel[1]`): "at band level". */
  playerPos?: number;
  /** Sees every finished battle (the leader's side is `1 - side`), e.g. to print a log. */
  onBattle?: (sim: Simulation, playerSide: SideId, run: number) => void;
}

export interface GapResult {
  trainerId: string;
  kind: PlayerKind;
  tally: Tally;
  errors: string[];
}

/** `runs` battles of one player kind against one leader. Deterministic in its arguments. */
export function skillGap(def: TrainerDef, kind: PlayerKind, o: GapOptions): GapResult {
  const k = o.k ?? SKY_SHELF_K;
  const difficulty = o.difficulty ?? 'normal';
  const errors: string[] = [];
  const tally = new Tally();
  const pool = playerPool(k);
  // The same seeds for every kind, so the kinds meet the same teams.
  const base = combine32(o.seed >>> 0, fnv1a32(`gap:${def.id}`));
  for (let r = 0; r < o.runs; r++) {
    const s = deriveSeed(base, r);
    const rng = createRng(s);
    try {
      const foe = leaderTeam(def, k, difficulty, s);
      const mine = pick(rng, pool, PLAYER_TEAM_SIZE);
      const player = npcTeam(
        {
          members: mine.map((f) => ({ family: f.id })),
          k,
          role: 'story',
          relPos: o.playerPos ?? def.relLevel[1],
          storyPos: def.storyPos,
          seed: s + 1,
          difficulty: 'normal',
          regionId: (REGION_IDS as readonly string[]).includes(def.regionId)
            ? (def.regionId as RegionId)
            : 'sky-shelf',
          format: def.format,
          uncut: true,
        },
        `player-${s}`,
      );
      const p = battleRoster(player, 'p');
      const f = battleRoster(foe, 'f');
      const side: SideId = r % 2 === 0 ? 0 : 1;
      const agents: [BattleAgent, BattleAgent] = [
        agent(PLAYER_TIERS[kind], 'player', s + 2),
        agent(foe.aiTier, 'npc', s + 3, def.aiProfile, def.plan),
      ];
      const setup = balanceSetup(side === 0 ? p : f, side === 0 ? f : p, s, {
        format: def.format,
        callIds: side === 0 ? [player.callIds, foe.callIds] : [foe.callIds, player.callIds],
      });
      const sim = play(setup, side === 0 ? agents : [agents[1], agents[0]], errors);
      if (sim) {
        tally.add(outcome(sim.result, side));
        o.onBattle?.(sim, side, r);
      }
    } catch (e) {
      errors.push(`${def.id} run ${r}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return { trainerId: def.id, kind, tally, errors };
}
