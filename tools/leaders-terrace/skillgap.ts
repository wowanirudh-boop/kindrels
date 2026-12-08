/**
 * Skill-gap check for the Terrace Highlands leaders (track LEADERS-terrace): each hall master,
 * the faction leader and the champion against a player team at the leader's band position,
 * played by a "masher" (always its biggest damaging move, never switches, no Calls or items)
 * and by the tier-4 AI. Run: node tools/leaders-terrace/ssr.mjs /tools/leaders-terrace/skillgap.ts [runs] [k]
 */
import { CONTENT } from '../../content/index';
import { TERRACE_HALL_WEATHER } from '../../content/regions/terrace/world/hall-trials';
import { bandFor } from '../../src/contracts/bands';
import type { BattleAgent, BattleFormat, SideView, SlotIndex, TurnCommand } from '../../src/contracts/battle';
import type { FamilyDef } from '../../src/contracts/form';
import type { RegionId } from '../../src/contracts/ids';
import type { AiTier, TrainerDef } from '../../src/contracts/trainer';
import { combine32, createRng, deriveSeed, fnv1a32 } from '../../src/engine/rng';
import { buildNpcTeam } from '../../src/engine/trainers';
import { hallOfTrainer, regionPacks } from '../../src/game/campaign/regions';
import { regionFamilies } from '../balance/difficulty';
import { outcome, play } from '../balance/sims';
import { agent, balanceSetup, battleRoster, npcTeam } from '../balance/teams';

const REGION: RegionId = 'terrace';

/** The masher: the affordable damaging move with the biggest power × own-type bonus. */
export function masherAgent(id: string): BattleAgent {
  const pick = (view: SideView, slot: SlotIndex) => {
    const me = view.own.active[slot];
    if (!me) return { kind: 'rest' as const, slot };
    let best: { moveId: string; v: number } | null = null;
    const types: readonly string[] = CONTENT.forms.get(me.kindrel.formId as never)?.types ?? [];
    for (const { moveId, cost } of me.moveCosts) {
      if (cost > me.kindrel.stamina) continue;
      const m = CONTENT.moves.get(moveId);
      if (!m || m.category === 'status' || m.power <= 0) continue;
      const v = m.power * (types.includes(m.type) ? 1.5 : 1);
      if (!best || v > best.v) best = { moveId, v };
    }
    if (!best) return { kind: 'rest' as const, slot };
    const foe = view.foe.active.findIndex((f) => f && f.hpPct > 0);
    const m = CONTENT.moves.get(best.moveId as never);
    const aims = m && (m.target === 'foe' || m.target === 'anyOther' || m.target === 'randomFoe');
    return view.format === 'doubles' && aims && foe >= 0
      ? {
          kind: 'move' as const,
          slot,
          moveId: best.moveId as never,
          target: { side: (1 - view.side) as 0 | 1, slot: foe as SlotIndex },
        }
      : { kind: 'move' as const, slot, moveId: best.moveId as never };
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

export interface GapRow {
  id: string;
  name: string;
  masher: number;
  smart: number;
  expert: number;
  games: number;
}

export function leaders(): TrainerDef[] {
  const pack = regionPacks().get(REGION);
  if (!pack) throw new Error('no terrace pack');
  const byId = new Map(pack.trainers.map((t) => [t.id as string, t]));
  const ids = [
    ...pack.halls.map((h) => h.hallMasterId as string),
    'te-continuum-ness',
    pack.championId as string,
  ];
  return ids.map((id) => byId.get(id) as TrainerDef);
}

function pickFamilies(seed: number, pool: readonly FamilyDef[], n: number): FamilyDef[] {
  const rng = createRng(seed);
  const left = [...pool];
  const out: FamilyDef[] = [];
  while (out.length < n && left.length > 0)
    out.push(left.splice(rng.int(0, left.length - 1), 1)[0] as FamilyDef);
  return out;
}

export function skillGap(o: {
  runs: number;
  k: number;
  seed?: number;
  size?: number;
  only?: string;
  tiers?: AiTier[];
}): GapRow[] {
  const pool = regionFamilies(REGION);
  const base = combine32((o.seed ?? 20261209) >>> 0, fnv1a32('leaders-terrace'));
  const rows: GapRow[] = [];
  for (const [j, def] of leaders().entries()) {
    if (o.only && !def.id.includes(o.only)) continue;
    const hall = hallOfTrainer(def.id);
    const weather = (hall ? TERRACE_HALL_WEATHER[hall.id as string] : undefined) ?? 'clear';
    const format: BattleFormat = def.format;
    const wins = { masher: 0, smart: 0, expert: 0 };
    const personas = (['masher', 'smart', 'expert'] as const).filter(
      (p) => p === 'masher' || !o.tiers || o.tiers.includes(p === 'smart' ? 4 : 3),
    );
    let games = 0;
    for (let r = 0; r < o.runs; r++) {
      const s = deriveSeed(base, j * 10_000 + r);
      const foe = buildNpcTeam(
        def,
        { k: o.k, band: bandFor(o.k), difficulty: 'normal', saveSeed: s },
        {
          db: CONTENT,
          ...(hall?.identity ? { keepType: hall.identity } : {}),
        },
      );
      const mine = pickFamilies(s + 7, pool, o.size ?? 8);
      const player = npcTeam(
        {
          members: mine.map((f) => ({ family: f.id })),
          k: o.k,
          role: 'story',
          relPos: def.relLevel[1],
          storyPos: def.storyPos,
          seed: s + 1,
          regionId: REGION,
          format,
          uncut: true,
        },
        `ltp-${s}`,
      );
      games++;
      for (const who of personas) {
        const p = battleRoster(player, 'p');
        const f = battleRoster(foe, 'f');
        const side = r % 2 === 0 ? 0 : 1;
        const me = who === 'masher' ? masherAgent('player') : agent(who === 'smart' ? 4 : 3, 'player', s + 2);
        const npc = agent(foe.aiTier, 'npc', s + 3, def.aiProfile);
        const setup = balanceSetup(side === 0 ? p : f, side === 0 ? f : p, s, {
          format,
          callIds: side === 0 ? [player.callIds, foe.callIds] : [foe.callIds, player.callIds],
        });
        const sim = play({ ...setup, environment: { weather } }, side === 0 ? [me, npc] : [npc, me], []);
        if (sim && outcome(sim.result, side) === 'win') wins[who]++;
      }
    }
    rows.push({
      id: def.id,
      name: def.name,
      masher: wins.masher / games,
      smart: wins.smart / games,
      expert: wins.expert / games,
      games,
    });
  }
  return rows;
}

export function main(args: string[]) {
  const runs = Number(args[0] ?? 20);
  const k = Number(args[1] ?? 1);
  const only = args[2];
  const t0 = Date.now();
  const rows = skillGap({ runs, k, ...(only ? { only } : {}) });
  console.log(`k=${k} runs=${runs} (${Math.round((Date.now() - t0) / 1000)} s)`);
  console.log('| leader | masher | tier 4 | tier 3 |');
  for (const r of rows)
    console.log(
      `| ${r.name} | ${Math.round(r.masher * 100)}% | ${Math.round(r.smart * 100)}% | ${Math.round(r.expert * 100)}% |`,
    );
}
