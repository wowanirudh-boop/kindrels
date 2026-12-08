/**
 * A browser-check driver for the regional championship (track CHAMP; `?test=1` builds only):
 * the registrar's real talk over the real dialogue box, with each battle's result scripted
 * instead of played, so a check can walk a whole championship (bracket, High Council, final
 * stage) in seconds and see the checkpoints and the rivals at work.
 */
import type { BattleKind } from '../../contracts/battle';
import type { RegionId } from '../../contracts/ids';
import type { FlagState } from '../../contracts/world';
import { currentBattle } from '../../engine/competition/championship';
import { startExpedition } from '../../engine/world/travel';
import type { SliceGame } from '../slice/game';
import type { WorldUi } from '../world/systems/ui';
import { championshipOf, talkToRegistrar } from './championshipRun';
import { hallWonFlag } from './halls';
import { regionPack } from './regions';

export interface TestChampionshipBattle {
  id: string;
  kind: BattleKind;
  stage: string;
  role: string;
  result: 'won' | 'lost';
}

export interface TestChampionshipLog {
  end: string;
  battles: TestChampionshipBattle[];
  /** Rival trainer ids among the 63 entrants. */
  rivalEntrants: string[];
  /** Championships in the lifetime record of the first party Kindrel. */
  titles: string[];
  /** Every speaker who had a box, in order (the registrar and the trainers with lines). */
  speakers: string[];
}

/**
 * Opens the region (every hall won) and runs the registrar's talk. `loseLastFinalOnce` loses the
 * final stage's last battle the first time it is fought (the rival or champion after at least one
 * final-stage win), so a check sees the checkpoint keep the earlier win.
 */
export async function runTestChampionship(
  g: SliceGame,
  ui: WorldUi,
  regionId: RegionId,
  o: { loseLastFinalOnce?: boolean } = {},
): Promise<TestChampionshipLog> {
  const pack = regionPack(regionId);
  if (!pack) throw new Error(`no region ${regionId}`);
  if (g.world.get().activeRegion !== regionId) g.world.set(startExpedition(g.world.get(), regionId));
  const f = { ...g.flags.get() } as Record<string, boolean | number>;
  for (const id of pack.def.hallIds) f[hallWonFlag(id)] = true;
  g.flags.set(f as FlagState);
  const battles: TestChampionshipBattle[] = [];
  const speakers: string[] = [];
  let lostOnce = false;
  const end = await talkToRegistrar(
    {
      game: g,
      say: (s, lines) => {
        speakers.push(s ?? '');
        return ui.say(s, lines);
      },
      choose: (s, lines, options) => ui.choose(s, lines, options),
      battle: async (id, kind) => {
        g.trainer(id);
        const s = championshipOf(g, regionId);
        const b = s ? currentBattle(s) : null;
        const last =
          !!s && b?.stage === 'finalStage' && s.finalIndex === s.finalOrder.length - 1 && s.finalIndex > 0;
        const result = o.loseLastFinalOnce && last && !lostOnce ? 'lost' : 'won';
        if (result === 'lost') lostOnce = true;
        battles.push({ id, kind, stage: b?.stage ?? '', role: b?.role ?? '', result });
        return result;
      },
      save: () => undefined,
      complete: () => undefined,
    },
    regionId,
  );
  const s = championshipOf(g, regionId);
  return {
    end,
    battles,
    rivalEntrants: (s?.entrants ?? []).filter((e) => e.source === 'rival').map((e) => e.id),
    titles: (g.party()[0]?.history.championships ?? []).map((c) => c.regionId),
    speakers,
  };
}
