/**
 * Skill-gap check for the Iron Capital leaders (track LEADERS-iron-capital), until LEADERS-CORE's
 * shared harness lands: the same opponent, the same player teams and seeds, played by two player
 * AIs. The masher is AI tier 1 (best expected damage every turn, never switches by choice); the
 * smart player is AI tier 4 (lookahead, switching, Calls, mixed strategy). Only the player's
 * play differs, so the gap between the two win rates is what the leader's plan rewards.
 *
 * The player's team follows the difficulty curve's (`tools/balance/difficulty.ts`): eight
 * non-legendary catalog families from the regions played so far, built like a story trainer's
 * at the leader's band position (the band top of the leader's `relLevel`).
 */
import { CONTENT } from '../../../../content/index';
import { bandFor } from '../../../../src/contracts/bands';
import type { BattleAgent, SideId } from '../../../../src/contracts/battle';
import type { FamilyDef } from '../../../../src/contracts/form';
import type { RegionId } from '../../../../src/contracts/ids';
import type { AiTier, Difficulty, TrainerDef } from '../../../../src/contracts/trainer';
import { combine32, createRng, deriveSeed, fnv1a32 } from '../../../../src/engine/rng';
import { buildNpcTeam } from '../../../../src/engine/trainers';
import { hallOfTrainer } from '../../../../src/game/campaign/regions';
import { REGION_BY_K } from '../../../../tools/balance/difficulty';
import { outcome, play, Tally } from '../../../../tools/balance/sims';
import {
  agent,
  balanceSetup,
  battleRoster,
  CATALOG_FORM_IDS,
  npcTeam,
} from '../../../../tools/balance/teams';

/** The masher and the smart player (the brief's "tier-4 smart player"). */
export const MASHER: AiTier = 1;
export const SMART: AiTier = 4;
/** The second advanced region is played at k = 6 (`ADVANCED_REGION_IDS`). */
export const IRON_CAPITAL_K = 6;

const FAMILIES = [...CONTENT.families.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
const isLegendary = (f: FamilyDef) => f.forms.some((id) => CONTENT.forms.get(id)?.legendary);
const catalogFamily = (f: FamilyDef) => f.forms.every((id) => CATALOG_FORM_IDS.has(id));

function playerPool(k: number): FamilyDef[] {
  const seen = new Set(REGION_BY_K.slice(0, k + 1));
  return FAMILIES.filter((f) => !isLegendary(f) && catalogFamily(f) && seen.has(f.homeRegion as RegionId));
}

function pick(seed: number, pool: readonly FamilyDef[], n: number): FamilyDef[] {
  const rng = createRng(seed);
  const left = [...pool];
  const out: FamilyDef[] = [];
  while (out.length < n && left.length > 0)
    out.push(left.splice(rng.int(0, left.length - 1), 1)[0] as FamilyDef);
  return out;
}

export interface GapOptions {
  tier: AiTier;
  runs: number;
  seed: number;
  k?: number;
  difficulty?: Difficulty;
  /** The player's band position; default the leader's band top. */
  playerPos?: number;
  /** Player team size (default 8, the party). */
  size?: number;
}

export interface GapResult {
  tally: Tally;
  errors: string[];
  turns: number;
}

/** Win rate of the player persona against one authored leader. */
export function leaderWinRate(def: TrainerDef, o: GapOptions): GapResult {
  const k = o.k ?? IRON_CAPITAL_K;
  const difficulty = o.difficulty ?? 'normal';
  const region = REGION_BY_K[k] as RegionId;
  const pool = playerPool(k);
  const tally = new Tally();
  const errors: string[] = [];
  let turns = 0;
  const base = combine32(o.seed >>> 0, fnv1a32(`gap:${def.id}`));
  const keepType = hallOfTrainer(def.id)?.identity;
  for (let r = 0; r < o.runs; r++) {
    // The run's seed does not depend on the tier: both personas meet the same teams.
    const s = deriveSeed(base, r);
    const foe = buildNpcTeam(
      def,
      { k, band: bandFor(k), difficulty, saveSeed: s },
      { db: CONTENT, ...(keepType ? { keepType } : {}) },
    );
    const mine = pick(s + 7, pool, o.size ?? 8);
    const player = npcTeam(
      {
        members: mine.map((f) => ({ family: f.id })),
        k,
        role: 'story',
        relPos: o.playerPos ?? def.relLevel[1],
        storyPos: def.storyPos,
        seed: s + 1,
        difficulty: 'normal',
        regionId: region,
        format: def.format,
        uncut: true,
      },
      `player-${s}`,
    );
    const p = battleRoster(player, 'p');
    const f = battleRoster(foe, 'f');
    const side: SideId = r % 2 === 0 ? 0 : 1;
    const agents: [BattleAgent, BattleAgent] = [
      agent(o.tier, 'player', s + 2),
      agent(foe.aiTier, 'npc', s + 3, def.aiProfile),
    ];
    const setup = balanceSetup(side === 0 ? p : f, side === 0 ? f : p, s, {
      format: def.format,
      callIds: side === 0 ? [player.callIds, foe.callIds] : [foe.callIds, player.callIds],
    });
    const sim = play(setup, side === 0 ? agents : [agents[1], agents[0]], errors);
    if (!sim) continue;
    turns += sim.result.turns;
    tally.add(outcome(sim.result, side));
  }
  return { tally, errors, turns };
}
