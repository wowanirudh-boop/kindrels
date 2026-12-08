/**
 * A skill-gap probe for the Starwell leaders (track LEADERS-starwell), until LEADERS-CORE's
 * shared harness lands. It plays one authored trainer against a player-like team the way the
 * difficulty curve does (`tools/balance/difficulty.ts`: eight families drawn from the regions
 * played so far, built like a story trainer at the opponent's band position; championship staff
 * meet the player at its championship position), but lets the caller pick the AI tier that
 * stands in for the player: tier 1 (Basic, "the masher": the strongest type-aware attack, never
 * switches by choice) or tier 4 (Master, "the smart player").
 *
 * Two differences from the curve, both rules of the game: hall battles admit only Kindrels caught
 * in the region (GDD §3), so a hall's player team is drawn from the Starwell catalog's families;
 * and the player's Kindrels are as evolved as the opponent's (stage parity, below).
 */
import { CONTENT } from '../../../../content/index';
import { STARWELL_CATALOG } from '../../../../content/regions/starwell/habitats/catalog';
import { bandFor } from '../../../../src/contracts/bands';
import type { BattleAgent, SideId } from '../../../../src/contracts/battle';
import type { RegionId } from '../../../../src/contracts/ids';
import type { AiTier, Difficulty, TrainerDef } from '../../../../src/contracts/trainer';
import { combine32, createRng, deriveSeed, fnv1a32 } from '../../../../src/engine/rng';
import { ROLE_SCALING } from '../../../../src/engine/scaling';
import { buildNpcTeam } from '../../../../src/engine/trainers';
import { hallOfTrainer } from '../../../../src/game/campaign/regions';
import {
  PLAYER_CHAMPIONSHIP_POS,
  PLAYER_TEAM_SIZE,
  REGION_BY_K,
  regionFamilies,
} from '../../../../tools/balance/difficulty';
import { outcome, play, Tally } from '../../../../tools/balance/sims';
import { agent, balanceSetup, battleRoster, npcTeam } from '../../../../tools/balance/teams';

export const MASHER: AiTier = 1;
export const SMART: AiTier = 4;

export interface GapOptions {
  trainer: TrainerDef;
  k: number;
  tier: AiTier;
  runs: number;
  seed: number;
  difficulty?: Difficulty;
  /** The player's band position; default the trainer's (halls) or the championship's. */
  playerPos?: number;
}

export interface GapResult {
  rate: number;
  games: number;
  errors: string[];
}

const FAMILIES = [...CONTENT.families.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
const legendary = (id: string) =>
  CONTENT.families.get(id as never)?.forms.some((f) => CONTENT.forms.get(f)?.legendary) ?? true;
const catalog = (id: string) =>
  CONTENT.families.get(id as never)?.forms.every((f) => (CONTENT.forms.get(f)?.index ?? 9999) <= 800) ??
  false;

/** The player's pool at k: every region played so far (as the difficulty curve draws it). */
export function playerPool(k: number): string[] {
  const seen = new Set(REGION_BY_K.slice(0, k + 1));
  const visited = FAMILIES.filter((f) => !legendary(f.id) && catalog(f.id) && seen.has(f.homeRegion)).map(
    (f) => f.id as string,
  );
  return visited.length >= 12 ? visited : regionFamilies(REGION_BY_K[k] as RegionId).map((f) => f.id);
}

/** Families whose every form is in the Starwell catalog: what a hall admits. */
export function hallPool(): string[] {
  const ids = new Set<string>([...STARWELL_CATALOG.exclusive, ...STARWELL_CATALOG.shared]);
  return FAMILIES.filter((f) => !legendary(f.id) && f.forms.every((id) => ids.has(id))).map(
    (f) => f.id as string,
  );
}

export function skillGap(o: GapOptions): GapResult {
  const errors: string[] = [];
  const tally = new Tally();
  const difficulty = o.difficulty ?? 'normal';
  const base = combine32(o.seed >>> 0, fnv1a32(`gap:${o.trainer.id}:${o.k}`));
  const staff = o.trainer.role === 'champion' || o.trainer.role === 'councillor';
  const pool = o.trainer.role === 'hallMaster' ? hallPool() : playerPool(o.k);
  const keepType = hallOfTrainer(o.trainer.id)?.identity;
  for (let r = 0; r < o.runs; r++) {
    const s = deriveSeed(base, r);
    const rng = createRng(s);
    const foe = buildNpcTeam(
      o.trainer,
      { k: o.k, band: bandFor(o.k), difficulty, saveSeed: s },
      { db: CONTENT, ...(keepType ? { keepType } : {}) },
    );
    const left = [...pool];
    const mine: string[] = [];
    while (mine.length < PLAYER_TEAM_SIZE && left.length > 0)
      mine.push(left.splice(rng.int(0, left.length - 1), 1)[0] as string);
    const pos = o.playerPos ?? (staff ? PLAYER_CHAMPIONSHIP_POS : o.trainer.relLevel[1]);
    const player = npcTeam(
      {
        members: mine.map((family) => ({ family })),
        k: o.k,
        role: 'story',
        relPos: pos,
        // Stage parity: the player's Kindrels are as evolved as the opponent's (a role's stage
        // bonus would otherwise give the leader final forms against the player's first stages).
        storyPos: Math.min(1000, o.trainer.storyPos + ROLE_SCALING[o.trainer.role].stageBonus),
        seed: s + 1,
        difficulty: 'normal',
        regionId: o.trainer.regionId as RegionId,
        format: o.trainer.format,
        uncut: true,
      },
      `player-${s}`,
    );
    const p = battleRoster(player, 'p');
    const f = battleRoster(foe, 'f');
    const side: SideId = r % 2 === 0 ? 0 : 1;
    const agents: [BattleAgent, BattleAgent] = [
      agent(o.tier, 'player', s + 2),
      agent(foe.aiTier, 'npc', s + 3, o.trainer.aiProfile),
    ];
    const setup = balanceSetup(side === 0 ? p : f, side === 0 ? f : p, s, {
      format: o.trainer.format,
      callIds: side === 0 ? [player.callIds, foe.callIds] : [foe.callIds, player.callIds],
    });
    const sim = play(setup, side === 0 ? agents : [agents[1], agents[0]], errors);
    if (!sim) continue;
    tally.add(outcome(sim.result, side));
  }
  return { rate: tally.rate, games: tally.games, errors };
}
