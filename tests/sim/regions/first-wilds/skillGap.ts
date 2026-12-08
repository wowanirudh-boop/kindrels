/**
 * The skill-gap harness for the First Wilds leaders (track LEADERS-first-wilds; owner decision
 * 2026-12-09 "1+2": the player wins by understanding, not by bigger numbers). LEADERS-CORE's
 * shared harness has not landed yet, so this is the track's own, built on the balance tools.
 *
 * One battle: the leader's real team (`buildNpcTeam`, k = 7, Normal, its own AI tier and
 * profile) against a player team of eight random catalog families from every region played so
 * far, built like a story trainer's at the leader's own band position ("band level"), as the
 * difficulty curve builds it (`tools/balance/difficulty.ts`). Only the player's AI tier changes
 * between personas, on the same seeds and teams, so the difference is skill alone:
 *
 * - `masher`: tier 1 (Basic): the best expected damage every turn, type-aware, never switches by
 *   choice; what a player does who presses the strongest attack;
 * - `expert`: tier 3, the difficulty curve's expert persona;
 * - `smart`: tier 4 (Master): look-ahead, switching, Calls and planning across the roster.
 */
import { CONTENT } from '../../../../content/index';
import { bandFor } from '../../../../src/contracts/bands';
import type { BattleAgent, BattleResult, SideId } from '../../../../src/contracts/battle';
import type { FamilyDef } from '../../../../src/contracts/form';
import type { RegionId, TrainerId } from '../../../../src/contracts/ids';
import type { AiTier, TrainerDef } from '../../../../src/contracts/trainer';
import { combine32, createRng, deriveSeed, fnv1a32 } from '../../../../src/engine/rng';
import { buildNpcTeam } from '../../../../src/engine/trainers';
import { hallOfTrainer, regionPacks } from '../../../../src/game/campaign/regions';
import { REGION_BY_K } from '../../../../tools/balance/difficulty';
import { outcome, play, Tally } from '../../../../tools/balance/sims';
import { agent, balanceSetup, battleRoster, npcTeam } from '../../../../tools/balance/teams';

/** First Wilds is the eighth region: seven completed before it. */
export const FIRST_WILDS_K = 7;
export const PERSONA_TIERS = { masher: 1, expert: 3, smart: 4 } as const satisfies Record<string, AiTier>;
export type SkillPersona = keyof typeof PERSONA_TIERS;
/** The player's party (GDD §17). */
const PLAYER_TEAM = 8;

const FAMILIES = [...CONTENT.families.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
const legendary = (f: FamilyDef) => f.forms.some((id) => CONTENT.forms.get(id)?.legendary);
const catalogFamily = (f: FamilyDef) => f.forms.every((id) => (CONTENT.forms.get(id)?.index ?? 9999) <= 800);
const SEEN = new Set<string>(REGION_BY_K.slice(0, FIRST_WILDS_K + 1));
/** The player's pool: every non-legendary catalog family of the regions played so far. */
const PLAYER_POOL = FAMILIES.filter((f) => !legendary(f) && catalogFamily(f) && SEEN.has(f.homeRegion));

/** A First Wilds trainer as the game fields it (the champion filled to eight by the region pack). */
export function firstWildsTrainer(id: string): TrainerDef {
  const pack = regionPacks().get('first-wilds' as RegionId);
  const t = pack?.trainers.find((x) => x.id === (id as TrainerId));
  if (!t) throw new Error(`no First Wilds trainer "${id}"`);
  return t;
}

export interface GapOptions {
  trainer: TrainerDef;
  persona: SkillPersona;
  runs: number;
  seed: number;
  /** The player's band position; defaults to the leader's own (band level). */
  playerPos?: number;
  /** Keeps every battle's result (diagnostics). */
  keepResults?: boolean;
}

export interface GapResult {
  tally: Tally;
  errors: string[];
  /** Mean turns of the battles played. */
  turns: number;
  /** One line per battle: result, how it ended, turns, Kindrels left on each side. */
  detail: string[];
  /** With `keepResults`: each battle's result and the player's side. */
  results: { result: BattleResult; side: SideId; formOf: ReadonlyMap<string, string> }[];
}

export function skillGap(o: GapOptions): GapResult {
  const k = FIRST_WILDS_K;
  const def = o.trainer;
  const errors: string[] = [];
  const tally = new Tally();
  let turns = 0;
  const detail: string[] = [];
  const results: GapResult['results'] = [];
  const base = combine32(o.seed >>> 0, fnv1a32(`gap:${def.id}`));
  const keepType = hallOfTrainer(def.id)?.identity;
  for (let r = 0; r < o.runs; r++) {
    const s = deriveSeed(base, r);
    const rng = createRng(s);
    const foe = buildNpcTeam(
      def,
      { k, band: bandFor(k), difficulty: 'normal', saveSeed: s },
      { db: CONTENT, ...(keepType ? { keepType } : {}) },
    );
    const left = [...PLAYER_POOL];
    const mine: FamilyDef[] = [];
    while (mine.length < PLAYER_TEAM && left.length > 0)
      mine.push(left.splice(rng.int(0, left.length - 1), 1)[0] as FamilyDef);
    const player = npcTeam(
      {
        members: mine.map((f) => ({ family: f.id })),
        k,
        role: 'story',
        relPos: o.playerPos ?? def.relLevel[1],
        storyPos: def.storyPos,
        seed: s + 1,
        difficulty: 'normal',
        regionId: 'first-wilds' as RegionId,
        format: def.format,
        uncut: true,
      },
      `gap-player-${s}`,
    );
    const p = battleRoster(player, 'p');
    const f = battleRoster(foe, 'f');
    const side: SideId = r % 2 === 0 ? 0 : 1;
    const agents: [BattleAgent, BattleAgent] = [
      agent(PERSONA_TIERS[o.persona], 'player', s + 2),
      agent(foe.aiTier, 'npc', s + 3, def.aiProfile),
    ];
    const setup = balanceSetup(side === 0 ? p : f, side === 0 ? f : p, s, {
      format: def.format,
      callIds: side === 0 ? [player.callIds, foe.callIds] : [foe.callIds, player.callIds],
    });
    const sim = play(setup, side === 0 ? agents : [agents[1], agents[0]], errors);
    if (!sim) continue;
    if (o.keepResults)
      results.push({
        result: sim.result,
        side,
        formOf: new Map([...p, ...f].map((x) => [String(x.uid), String(x.formId)])),
      });
    const res = outcome(sim.result, side);
    tally.add(res);
    turns += sim.result.turns;
    const alive = (sd: SideId) => sim.result.perKindrel.filter((x) => x.side === sd && !x.fainted).length;
    detail.push(
      `${res} ${sim.result.endReason} t${sim.result.turns} left ${alive(side)}-${alive((1 - side) as SideId)} vs ${mine.map((x) => x.id).join(',')}`,
    );
  }
  return { tally, errors, turns: tally.games > 0 ? turns / tally.games : 0, detail, results };
}
