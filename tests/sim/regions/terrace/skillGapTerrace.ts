/**
 * The Terrace leaders' skill gap (track LEADERS-terrace): LEADERS-CORE's harness
 * (tests/sim/balance/skillGap.ts: the same personas, player teams, seeds and pairing), with one
 * addition: a hall master's battles are fought in the hall's standing weather
 * (`TERRACE_HALL_WEATHER`), as the game fights them. For a trainer outside a weather hall the
 * battles are the same as LEADERS-CORE's.
 *
 * Run: node tools/leaders-terrace/ssr.mjs /tests/sim/regions/terrace/skillGapTerrace.ts [runs] [k] [only] [noplan]
 */
import { CONTENT } from '../../../../content/index';
import { TERRACE_HALL_WEATHER } from '../../../../content/regions/terrace/world/hall-trials';
import { bandFor } from '../../../../src/contracts/bands';
import type { BattleAgent, SideId } from '../../../../src/contracts/battle';
import type { FamilyDef } from '../../../../src/contracts/form';
import type { RegionId } from '../../../../src/contracts/ids';
import type { NpcTeam } from '../../../../src/contracts/npcTeam';
import type { AiTier, TrainerDef } from '../../../../src/contracts/trainer';
import { combine32, createRng, deriveSeed, fnv1a32 } from '../../../../src/engine/rng';
import { buildNpcTeam } from '../../../../src/engine/trainers';
import { hallOfTrainer, regionPacks } from '../../../../src/game/campaign/regions';
import { REGION_BY_K, regionFamilies } from '../../../../tools/balance/difficulty';
import { outcome, play, Tally } from '../../../../tools/balance/sims';
import {
  agent,
  balanceSetup,
  battleRoster,
  CATALOG_FORM_IDS,
  npcTeam,
} from '../../../../tools/balance/teams';
import {
  counterFamilies,
  masherAgent,
  noSwitchAgent,
  overLevelled,
  SKILL_GAP_PARTY,
  SKILL_GAP_PLAYERS,
  SKILL_GAP_TARGETS,
  SKILL_GAP_TEAMS,
  type SkillGapPlayer,
  type SkillGapResult,
  type SkillGapRow,
  type SkillGapTeam,
} from '../../balance/skillGap';

/** The Terrace leaders: the six hall masters in hall order, Halvard Ness and the champion. */
export function leaders(): TrainerDef[] {
  const pack = regionPacks().get('terrace');
  if (!pack) throw new Error('no terrace pack');
  const byId = new Map(pack.trainers.map((t) => [t.id as string, t]));
  const ids = [
    ...pack.halls.map((h) => h.hallMasterId as string),
    'te-continuum-ness',
    pack.championId as string,
  ];
  return ids.map((id) => byId.get(id) as TrainerDef);
}

const PERSONA_TIER: Readonly<Record<'smart' | 'master', AiTier>> = { smart: 2, master: 4 };
const FAMILIES = [...CONTENT.families.values()].sort((a, b) => (a.id < b.id ? -1 : 1));

/** LEADERS-CORE's player pool: a hall master's own region, else the regions played so far. */
function playerPool(k: number, def: TrainerDef): FamilyDef[] {
  if (def.role === 'hallMaster' && def.regionId !== 'global') return regionFamilies(def.regionId);
  const seen = new Set<string>(REGION_BY_K.slice(0, k + 1));
  const visited = FAMILIES.filter(
    (f) =>
      seen.has(f.homeRegion) &&
      f.forms.every((id) => {
        const form = CONTENT.forms.get(id);
        return form !== undefined && !form.legendary && CATALOG_FORM_IDS.has(id);
      }),
  );
  return visited.length >= 12 ? visited : regionFamilies(REGION_BY_K[k] as RegionId);
}

export interface TerraceGapOptions {
  def: TrainerDef;
  k: number;
  runs: number;
  seed: number;
  players?: readonly SkillGapPlayer[];
  teams?: readonly SkillGapTeam[];
  compareWithoutPlan?: boolean;
}

/**
 * LEADERS-CORE's `skillGap` (harness convention of 2026-12-09: party of 8, a random and a
 * counter-picked team, paired), in the hall's standing weather. Deterministic.
 */
export function terraceSkillGap(o: TerraceGapOptions): SkillGapResult {
  const out: SkillGapResult = { rows: {}, errors: [] };
  const players = o.players ?? SKILL_GAP_PLAYERS;
  const teams = o.teams ?? SKILL_GAP_TEAMS;
  const size = SKILL_GAP_PARTY;
  const pool = playerPool(o.k, o.def);
  const hall = hallOfTrainer(o.def.id);
  const weather = (hall ? TERRACE_HALL_WEATHER[hall.id as string] : undefined) ?? 'clear';
  const base = combine32(o.seed >>> 0, fnv1a32(`skillgap:${o.def.id}:${o.k}`));
  const noPlan: TrainerDef = { ...o.def };
  delete noPlan.plan;
  const rows: { row: SkillGapRow; player: SkillGapPlayer; team: SkillGapTeam; def: TrainerDef }[] = [];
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
    const foe = buildNpcTeam(
      o.def,
      { k: o.k, band: bandFor(o.k), difficulty: 'normal', saveSeed: s },
      { db: CONTENT, ...(hall?.identity ? { keepType: hall.identity } : {}) },
    );
    const left = [...pool];
    const random: FamilyDef[] = [];
    while (random.length < size && left.length > 0)
      random.push(left.splice(rng.int(0, left.length - 1), 1)[0] as FamilyDef);
    const mine = new Map<SkillGapTeam, NpcTeam>();
    for (const team of teams) {
      const fams = team === 'random' ? random : counterFamilies(pool, foe, size, o.def.storyPos);
      mine.set(
        team,
        npcTeam(
          {
            members: fams.map((f) => ({ family: f.id })),
            k: o.k,
            role: 'story',
            relPos: o.def.relLevel[1],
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
    const side: SideId = run % 2 === 0 ? 0 : 1;
    for (const r of rows) {
      const own = mine.get(r.team) as NpcTeam;
      const team = r.player === 'masherOver' ? overLevelled(own, SKILL_GAP_TARGETS.overLevel) : own;
      const p = battleRoster(team, 'p');
      const f = battleRoster(foe, 'f');
      const playerAgent =
        r.player === 'masher' || r.player === 'masherOver'
          ? masherAgent('player')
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
      const sim = play({ ...setup, environment: { weather } }, agents, errs);
      for (const e of errs) out.errors.push(`run ${run} ${r.row}: ${e}`);
      if (sim) out.rows[r.row]?.add(outcome(sim.result, side));
    }
  }
  return out;
}

const pct = (x: number | undefined) => `${Math.round((x ?? 0) * 100)}%`;

export function main(args: string[]) {
  const runs = Number(args[0] ?? 12);
  const k = Number(args[1] ?? 1);
  const only = args[2] && args[2] !== '-' ? args[2] : undefined;
  const noPlan = args[3] === 'noplan';
  const t0 = Date.now();
  const out: string[] = [];
  const cols = ['masher', 'masherOver', 'master', 'masher@counter', 'master@counter'];
  for (const def of leaders()) {
    if (only && !def.id.includes(only)) continue;
    const r = terraceSkillGap({
      def,
      k,
      runs,
      seed: 20261209,
      players: ['masher', 'masherOver', 'master'],
      compareWithoutPlan: noPlan,
    });
    const rate = (row: string) => r.rows[row as SkillGapRow]?.rate;
    const cells = cols.map((c) => pct(rate(c)));
    const np = noPlan ? ['masher:noPlan', 'master@counter:noPlan'].map((c) => pct(rate(c))) : [];
    out.push(
      `| ${def.name} | ${[...cells, ...np].join(' | ')} |${r.errors.length ? ` errors ${r.errors.length}` : ''}`,
    );
  }
  console.log(`k=${k} runs=${runs} (${Math.round((Date.now() - t0) / 1000)} s)`);
  console.log(
    `| Leader | Masher (random) | Masher +5 | Tier 4 (random) | Masher (counter) | Tier 4 (counter) |${noPlan ? ' Masher, no plan | Tier 4 counter, no plan |' : ''}`,
  );
  for (const l of out) console.log(l);
}
