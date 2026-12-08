import { CONTENT } from '../../content/index';
import { TERRACE_HALL_WEATHER } from '../../content/regions/terrace/world/hall-trials';
import { bandFor } from '../../src/contracts/bands';
import { deriveSeed } from '../../src/engine/rng';
import { buildNpcTeam } from '../../src/engine/trainers';
import { hallOfTrainer } from '../../src/game/campaign/regions';
import { regionFamilies } from '../balance/difficulty';
import { outcome, play } from '../balance/sims';
import { agent, balanceSetup, battleRoster, npcTeam } from '../balance/teams';
import { leaders, masherAgent } from './skillgap';
/** Counts the leader's and the player's move use over a few battles. */
export function main(args: string[]) {
  const who = args[0] ?? 'stepvale';
  const persona = args[1] ?? 'masher';
  const k = Number(args[2] ?? 1);
  const n = Number(args[3] ?? 6);
  const def = leaders().find((d) => d.id.includes(who))!;
  const hall = hallOfTrainer(def.id);
  const weather = (hall ? TERRACE_HALL_WEATHER[hall.id as string] : undefined) ?? 'clear';
  const pool = regionFamilies('terrace');
  const use = [new Map<string, number>(), new Map<string, number>()];
  let wins = 0,
    turns = 0;
  for (let r = 0; r < n; r++) {
    const s = deriveSeed(777, r);
    const foe = buildNpcTeam(
      def,
      { k, band: bandFor(k), difficulty: 'normal', saveSeed: s },
      { db: CONTENT, ...(hall?.identity ? { keepType: hall.identity } : {}) },
    );
    const fams = [...pool]
      .sort(() => 0)
      .filter((_, i) => (i * 7 + r * 13) % pool.length < 8)
      .slice(0, 8);
    const player = npcTeam(
      {
        members: fams.map((f) => ({ family: f.id })),
        k,
        role: 'story',
        relPos: def.relLevel[1],
        storyPos: def.storyPos,
        seed: s + 1,
        regionId: 'terrace',
        format: def.format,
        uncut: true,
      },
      `tr-${s}`,
    );
    const me = persona === 'masher' ? masherAgent('player') : agent(Number(persona) as 3, 'player', s + 2);
    const sim = play(
      {
        ...balanceSetup(battleRoster(player, 'p'), battleRoster(foe, 'f'), s, {
          format: def.format,
          callIds: [player.callIds, foe.callIds],
        }),
        environment: { weather },
      },
      [me, agent(foe.aiTier, 'npc', s + 3, def.aiProfile)],
      [],
    );
    if (!sim) continue;
    if (outcome(sim.result, 0) === 'win') wins++;
    turns += sim.result.turns;
    for (const pair of sim.result.commandLog)
      pair.forEach((c, side) => {
        for (const a of c.actions) {
          const key = a.kind === 'move' ? (a as { moveId: string }).moveId : a.kind;
          use[side]!.set(key, (use[side]!.get(key) ?? 0) + 1);
        }
        if ((c as any).call)
          use[side]!.set(
            `call:${(c as any).call.callId}`,
            (use[side]!.get(`call:${(c as any).call.callId}`) ?? 0) + 1,
          );
      });
  }
  console.log(`${def.name} vs ${persona}: player won ${wins}/${n}, mean turns ${(turns / n).toFixed(1)}`);
  for (const [i, m] of use.entries())
    console.log(
      i === 0 ? 'player:' : 'leader:',
      [...m]
        .sort((a, b) => b[1] - a[1])
        .map(([k2, v]) => `${k2} ${v}`)
        .join(', '),
    );
}
