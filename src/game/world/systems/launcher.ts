/**
 * The battle launcher port (REVIEW.md C9). The world asks for battles with a `BattleRequest`;
 * the real launcher (`src/game/battle/launcher.ts`, built by the battle tracks) builds the
 * setup and runs the battle scene. Until it lands, the overworld uses the fake below, which
 * records each request and answers with a win after a short pause.
 */
import type { BattleRequest, BattleResult, StartBattle } from '../../../contracts/battle';
import { rulesPresetId } from '../../../contracts/ids';

/** The rules preset a wild battle asks for (the battle tracks define the presets). */
export const WILD_RULES_PRESET = rulesPresetId('wild');
/** The rules preset of an ordinary trainer battle started by a script. */
export const TRAINER_RULES_PRESET = rulesPresetId('trainer');

export type BattleLauncherPort = StartBattle;

export interface FakeLauncher {
  readonly start: BattleLauncherPort;
  readonly requests: BattleRequest[];
  /** The outcome of the next battles, in order; then wins. */
  readonly outcomes: ('won' | 'lost' | 'captured')[];
}

/** A result with nothing in it but who won; enough for the world, which reads only that. */
export function fakeResult(req: BattleRequest, outcome: 'won' | 'lost' | 'captured', seed = 0): BattleResult {
  const report = { callsUsed: [], cpSpent: 0, switches: 0 };
  return {
    kind: req.kind,
    format: req.format,
    winner: outcome === 'lost' ? 1 : 0,
    endReason: outcome === 'captured' ? 'capture' : 'allFainted',
    turns: 1,
    seed,
    commandLog: [],
    replacementLog: [],
    perKindrel: [],
    perSide: [report, { ...report }],
    ...(outcome === 'captured' && req.wild
      ? { captured: { formId: req.wild.formId, level: req.wild.level, orbId: 'basic-orb' as never } }
      : {}),
  };
}

/** The fake launcher; `pause` is how a battle "takes time" (the scene passes its timer). */
export function createFakeLauncher(pause: (ms: number) => Promise<void>, ms = 400): FakeLauncher {
  const requests: BattleRequest[] = [];
  const outcomes: ('won' | 'lost' | 'captured')[] = [];
  return {
    requests,
    outcomes,
    start: async (req) => {
      requests.push(req);
      await pause(ms);
      return fakeResult(req, outcomes.shift() ?? 'won');
    },
  };
}
