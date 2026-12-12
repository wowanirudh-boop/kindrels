/**
 * Track LEADERS-fjord: the skill-gap harness for the Fjord Isles' leaders (hall masters, the
 * faction leader and the champion), until LEADERS-CORE's shared harness lands.
 *
 * One battle: the leader's authored team (built by the game's own `buildNpcTeam`, with its AI
 * tier and profile) against a player team of `PLAYER_TEAM_SIZE` families drawn from the regions
 * played so far, built like a story trainer's at the leader's band position (the curve's player,
 * `tools/balance/difficulty.ts`). The same seed gives the same player team to every persona, so
 * the personas differ only in play:
 *
 * - **masher**: AI tier 1 (Basic): the best expected damage, type-aware, never switches by choice,
 *   no set-up and no status moves. It stands in for a player who only presses the strongest move.
 * - **expert**: AI tier 3, the curve's expert persona.
 * - **smart**: AI tier 4 (Master), the player who reads the plan.
 */
import { CONTENT } from '../../../../content/index';
import { bandFor } from '../../../../src/contracts/bands';
import type { BattleAgent, BattleFormat, SideId } from '../../../../src/contracts/battle';
import type { FamilyDef } from '../../../../src/contracts/form';
import type { RegionId } from '../../../../src/contracts/ids';
import type { AiTier, TrainerDef } from '../../../../src/contracts/trainer';
import { combine32, createRng, deriveSeed, fnv1a32 } from '../../../../src/engine/rng';
import { buildNpcTeam } from '../../../../src/engine/trainers';
import { hallOfTrainer } from '../../../../src/game/campaign/regions';
import { PLAYER_TEAM_SIZE, REGION_BY_K } from '../../../../tools/balance/difficulty';
import { outcome, play, Tally } from '../../../../tools/balance/sims';
import { agent, balanceSetup, battleRoster, npcTeam } from '../../../../tools/balance/teams';

export const SKILL_PERSONAS = { masher: 1, expert: 3, smart: 4 } as const satisfies Record<string, AiTier>;
export type SkillPersona = keyof typeof SKILL_PERSONAS;

/** The Fjord Isles are the fourth standard region: the curve plays them at k = 3. */
export const FJORD_K = REGION_BY_K.indexOf('fjord' as RegionId);

const FAMILIES = [...CONTENT.families.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
const isLegendary = (f: FamilyDef) => f.forms.some((id) => CONTENT.forms.get(id)?.legendary);
const cataloged = new Set([...CONTENT.catalogs.values()].flatMap((c) => [...c.exclusive, ...c.shared]));

function playerPool(k: number): FamilyDef[] {
  const seen = new Set(REGION_BY_K.slice(0, k + 1));
  return FAMILIES.filter(
    (f) => !isLegendary(f) && f.forms.every((id) => cataloged.has(id)) && seen.has(f.homeRegion),
  );
}

export interface GapOptions {
  leader: TrainerDef;
  persona: SkillPersona;
  runs: number;
  seed: number;
  k?: number;
  /** The player's band position; default the leader's top position. */
  playerPos?: number;
  playerSize?: number;
}

export interface GapResult {
  tally: Tally;
  /** How often the leader's side used each move (plan checks: is the plan played?). */
  leaderMoves: Map<string, number>;
  errors: string[];
  levels: [number, number];
}

export function skillGap(o: GapOptions): GapResult {
  const k = o.k ?? FJORD_K;
  const errors: string[] = [];
  const tally = new Tally();
  const leaderMoves = new Map<string, number>();
  const pool = playerPool(k);
  const base = combine32(o.seed >>> 0, fnv1a32(`gap:${o.leader.id}`));
  const keepType = hallOfTrainer(o.leader.id)?.identity;
  const format: BattleFormat = o.leader.format;
  let levels: [number, number] = [0, 0];
  for (let r = 0; r < o.runs; r++) {
    const s = deriveSeed(base, r);
    const rng = createRng(s);
    const left = [...pool];
    const mine: FamilyDef[] = [];
    while (mine.length < (o.playerSize ?? PLAYER_TEAM_SIZE) && left.length > 0)
      mine.push(left.splice(rng.int(0, left.length - 1), 1)[0] as FamilyDef);
    try {
      const foe = buildNpcTeam(
        o.leader,
        { k, band: bandFor(k), difficulty: 'normal', saveSeed: s },
        { db: CONTENT, ...(keepType ? { keepType } : {}) },
      );
      const player = npcTeam(
        {
          members: mine.map((f) => ({ family: f.id })),
          k,
          role: 'story',
          relPos: o.playerPos ?? o.leader.relLevel[1],
          storyPos: o.leader.storyPos,
          seed: s + 1,
          difficulty: 'normal',
          regionId: 'fjord' as RegionId,
          format,
          uncut: true,
        },
        `player-${s}`,
      );
      const p = battleRoster(player, 'p');
      const f = battleRoster(foe, 'f');
      levels = [p[0]?.level ?? 0, f[0]?.level ?? 0];
      const side: SideId = r % 2 === 0 ? 0 : 1;
      const agents: [BattleAgent, BattleAgent] = [
        agent(SKILL_PERSONAS[o.persona], 'player', s + 2),
        agent(foe.aiTier, 'npc', s + 3, o.leader.aiProfile, o.leader.plan),
      ];
      const setup = balanceSetup(side === 0 ? p : f, side === 0 ? f : p, s, {
        format,
        callIds: side === 0 ? [player.callIds, foe.callIds] : [foe.callIds, player.callIds],
      });
      const sim = play(setup, side === 0 ? agents : [agents[1], agents[0]], errors);
      if (!sim) continue;
      tally.add(outcome(sim.result, side));
      const foeSide = side === 0 ? 1 : 0;
      for (const ev of sim.events) {
        if (ev.kind !== 'move') continue;
        const e = ev as unknown as { who: { side: number }; moveId: string };
        if (e.who.side === foeSide) leaderMoves.set(e.moveId, (leaderMoves.get(e.moveId) ?? 0) + 1);
      }
    } catch (e) {
      errors.push(`${o.leader.id} run ${r}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return { tally, errors, levels, leaderMoves };
}
