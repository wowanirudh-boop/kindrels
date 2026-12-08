/**
 * Track CHAMP: the regional championship's GDD rules in the game, headless on Canopy's data.
 *
 * - §5 v0.9: the five persistent rivals enter the bracket; a rival meets the player in the
 *   final stage, before or after the champion.
 * - §5 v0.51: the champion and each rival are separate checkpoints; a loss to a rival after the
 *   champion does not bring the champion back.
 * - §5 v0.10 and v0.56: inside an endurance stage there is no free recovery; leaving between two
 *   battles (or closing the game, or healing at a mending house) forfeits the run; items heal.
 * - §23 v0.46: a won title goes into the lifetime record of each Kindrel that won it.
 */
import { describe, expect, test } from 'vitest';
import type { FlagState } from '../../../src/contracts/world';
import { currentBattle, midEnduranceStage } from '../../../src/engine/competition/championship';
import { startExpedition } from '../../../src/engine/world/travel';
import {
  championshipOf,
  championshipShellCtx,
  forfeitOpenRuns,
  type RegistrarEnv,
  talkToRegistrar,
} from '../../../src/game/campaign/championshipRun';
import { hallWonFlag } from '../../../src/game/campaign/halls';
import { regionPack } from '../../../src/game/campaign/regions';
import { createSliceSaveSystem, SliceGame, STARTER_FORMS } from '../../../src/game/slice/game';
import { createMemoryStorage } from '../../../src/platform/storage';

const REGION = 'canopy' as const;

function canopyGame(seed = 11, storage = createMemoryStorage()) {
  const system = createSliceSaveSystem(storage);
  const g = SliceGame.create(system, seed);
  g.chooseStarter(STARTER_FORMS[0] as never);
  g.world.set(startExpedition(g.world.get(), REGION));
  const pack = regionPack(REGION);
  const f = g.flags.get() as Record<string, boolean | number>;
  for (const id of pack?.def.hallIds ?? []) f[hallWonFlag(id)] = true;
  g.flags.set(f as FlagState);
  return { g, storage };
}

interface Fought {
  id: string;
  stage: string;
  role: string;
  index: number;
}

/**
 * A registrar env: `result` decides each battle (default: won); `pick` answers each choice by
 * its question and options (default: the first option).
 */
function env(
  g: SliceGame,
  o: {
    result?: (b: Fought, n: number) => 'won' | 'lost';
    pick?: (lines: readonly string[], options: readonly string[]) => number;
  } = {},
): RegistrarEnv & { fought: Fought[]; lines: string[]; completed: string[] } {
  const fought: Fought[] = [];
  const lines: string[] = [];
  const completed: string[] = [];
  return {
    game: g,
    fought,
    lines,
    completed,
    say: async (_s, l) => {
      lines.push(...l);
    },
    choose: async (_s, l, options) => {
      lines.push(...l);
      return o.pick?.(l, options) ?? 0;
    },
    battle: async (id) => {
      g.trainer(id);
      const s = championshipOf(g, REGION);
      const b = s ? currentBattle(s) : null;
      const f = { id, stage: b?.stage ?? '', role: b?.role ?? '', index: b?.index ?? -1 };
      fought.push(f);
      return o.result?.(f, fought.length - 1) ?? 'won';
    },
    save: () => undefined,
    complete: (r) => completed.push(r),
  };
}

/** Plays (all won) until the championship's next battle is in `stage`, then leaves. */
async function playUntil(g: SliceGame, stage: string, extraWins = 0): Promise<void> {
  let wins = -1;
  const e = env(g, {
    pick: (_l, options) => {
      const s = championshipOf(g, REGION);
      if (s?.stage === stage) wins++;
      return s?.stage === stage && wins >= extraWins ? options.indexOf('Leave for now') : 0;
    },
  });
  // A leave inside a run asks again: answer "Stay" there, so the test controls the forfeit.
  const pick = e.choose;
  e.choose = async (s, l, options) =>
    options.includes('Leave anyway') ? options.indexOf('Leave anyway') : pick(s, l, options);
  await talkToRegistrar(e, REGION);
}

describe('rivals in the regional championship (§5 v0.9)', () => {
  test('the five story rivals enter the bracket, and at least one meets the player in the final stage', async () => {
    const { g } = canopyGame();
    await playUntil(g, 'council');
    const s = championshipOf(g, REGION);
    if (!s) throw new Error('no championship');
    const rivals = s.entrants.filter((e) => e.source === 'rival');
    expect(rivals).toHaveLength(5);
    expect(new Set(rivals.map((r) => r.rivalId))).toEqual(
      new Set(['cassia', 'theo', 'nadia', 'kasimir', 'rafe']),
    );
    expect(s.finalOrder.some((f) => f.role === 'rival')).toBe(true);
    expect(s.finalOrder.filter((f) => f.role === 'champion')).toHaveLength(1);
    // Each rival entrant battles under a registered trainer whose team builds.
    for (const f of s.finalOrder.filter((x) => x.role === 'rival')) {
      const p = g.prepare({
        kind: 'rival',
        format: 'singles',
        trainerIds: [f.trainerId],
        rulesPreset: 'championship' as never,
        environment: { weather: 'clear' },
      });
      expect(p.setup.sides[1]?.roster.length ?? 0).toBeGreaterThan(0);
    }
  });

  test('over many saves, rivals appear both before and after the champion', async () => {
    let before = 0;
    let after = 0;
    for (let seed = 1; seed <= 12 && !(before && after); seed++) {
      const { g } = canopyGame(seed);
      await playUntil(g, 'council');
      const order = championshipOf(g, REGION)?.finalOrder ?? [];
      const ci = order.findIndex((f) => f.role === 'champion');
      if (order.slice(0, ci).some((f) => f.role === 'rival')) before++;
      if (order.slice(ci + 1).some((f) => f.role === 'rival')) after++;
    }
    expect(before).toBeGreaterThan(0);
    expect(after).toBeGreaterThan(0);
  });
});

describe('final-stage checkpoints (§5 v0.51)', () => {
  test('a loss to the final battle after a win keeps the earlier win: the champion is fought once', async () => {
    for (let seed = 1; seed <= 30; seed++) {
      const { g } = canopyGame(seed);
      await playUntil(g, 'finalStage');
      const s = championshipOf(g, REGION);
      if (!s) throw new Error('no championship');
      const ci = s.finalOrder.findIndex((f) => f.role === 'champion');
      if (ci < 0 || ci === s.finalOrder.length - 1) continue; // need a rival after the champion
      let lost = false;
      const e = env(g, {
        result: (b) => {
          if (!lost && b.stage === 'finalStage' && b.role === 'rival' && b.index > ci) {
            lost = true;
            return 'lost';
          }
          return 'won';
        },
      });
      expect(await talkToRegistrar(e, REGION)).toBe('complete');
      const finals = e.fought.filter((f) => f.stage === 'finalStage');
      expect(finals.filter((f) => f.role === 'champion')).toHaveLength(1);
      const lossAt = finals.findIndex((f) => f.index > ci && f.role === 'rival');
      expect(finals[lossAt + 1]?.id).toBe(finals[lossAt]?.id);
      expect(e.lines.some((l) => l.includes('final stage starts over'))).toBe(false);
      return;
    }
    throw new Error('no save put a rival after the champion');
  });
});

describe('endurance stages (§5 v0.10, v0.56)', () => {
  test('leaving between two High Council battles forfeits the stage (after a warning)', async () => {
    const { g } = canopyGame();
    await playUntil(g, 'council', 2);
    const s = championshipOf(g, REGION);
    expect(s?.stage).toBe('council');
    expect(s?.councilIndex).toBe(0);
    expect(s?.councilRestarts).toBe(1);
    expect(s?.lockedRoster).toBeNull();
  });

  test('"Stay" at the warning keeps the run; there is no free recovery inside it', async () => {
    const { g } = canopyGame();
    await playUntil(g, 'council');
    const hpAtStart: number[] = [];
    let mid = 0;
    let warnings = 0;
    const e = env(g, {
      result: () => {
        // Each battle costs HP; nothing heals inside the run.
        hpAtStart.push(g.party()[0]?.hp ?? 0);
        g.setParty(g.party().map((k) => ({ ...k, hp: Math.max(1, k.hp - 3) })));
        return 'won';
      },
    });
    e.choose = async (_s, _l, options) => {
      if (options.includes('Leave anyway'))
        return warnings++ === 0 ? options.indexOf('Stay') : options.indexOf('Leave anyway');
      const s = championshipOf(g, REGION);
      if (!s || !midEnduranceStage(s)) return 0;
      return mid++ === 0 ? 0 : options.indexOf('Leave for now');
    };
    await talkToRegistrar(e, REGION);
    expect(warnings).toBe(2);
    const council = e.fought.filter((f) => f.stage === 'council');
    expect(council.map((f) => f.index)).toEqual([0, 1]);
    // The second council battle started with the HP the first one left.
    expect(hpAtStart[1]).toBe(Math.max(1, (hpAtStart[0] ?? 0) - 3));
    expect(championshipOf(g, REGION)?.councilIndex).toBe(0);
  });

  test('closing the game between two endurance battles forfeits the run on the next talk', async () => {
    const { g } = canopyGame();
    await playUntil(g, 'council');
    // Win one council battle, then "close the game" at the choice: the talk never returns.
    const e = env(g);
    e.choose = (_s, _l, _o) => {
      const s = championshipOf(g, REGION);
      return s && midEnduranceStage(s) ? new Promise<number>(() => undefined) : Promise.resolve(0);
    };
    void talkToRegistrar(e, REGION);
    for (let i = 0; i < 50 && !midEnduranceStage(championshipOf(g, REGION) as never); i++)
      await new Promise((r) => setTimeout(r, 0));
    expect(championshipShellCtx(g)?.locked).toBe(true);
    const again = env(g, {
      pick: (_l, options) =>
        options.includes('Leave anyway') ? options.indexOf('Leave anyway') : options.indexOf('Leave for now'),
    });
    await talkToRegistrar(again, REGION);
    expect(again.lines.some((l) => l.includes('starts over from its first seat'))).toBe(true);
    expect(championshipOf(g, REGION)?.councilIndex).toBe(0);
  });

  test('a mending house heal ends an open run', async () => {
    const { g } = canopyGame();
    await playUntil(g, 'council');
    const e = env(g);
    e.choose = () => new Promise<number>(() => undefined); // closed at the choice
    void talkToRegistrar(e, REGION);
    for (let i = 0; i < 50 && !midEnduranceStage(championshipOf(g, REGION) as never); i++)
      await new Promise((r) => setTimeout(r, 0));
    expect(forfeitOpenRuns(g)).toBe(true);
    expect(championshipOf(g, REGION)?.councilIndex).toBe(0);
    expect(championshipShellCtx(g)?.locked).toBe(false);
    expect(forfeitOpenRuns(g)).toBe(false);
  });

  test('items heal between battles, inside an endurance stage too', async () => {
    const { g } = canopyGame();
    await playUntil(g, 'council');
    g.setItems({ ...g.items(), ['mending-salve' as never]: 2 });
    let healed = false;
    let hpBefore = 0;
    const e = env(g, {
      result: () => {
        g.setParty(g.party().map((k) => ({ ...k, hp: 1 })));
        return 'won';
      },
    });
    e.choose = async (_s, l, options) => {
      const s = championshipOf(g, REGION);
      if (l[0] === 'Which Kindrel?') return healed ? options.length - 1 : 0;
      if (l[0] === 'Which item?') {
        healed = true;
        hpBefore = g.party()[0]?.hp ?? 0;
        return options.findIndex((x) => x.startsWith(g.db.items.get('mending-salve' as never)?.name ?? '?'));
      }
      if (options.includes('Leave anyway')) return options.indexOf('Leave anyway');
      if (s && midEnduranceStage(s))
        return healed ? options.indexOf('Leave for now') : options.indexOf('Heal with items');
      return 0;
    };
    await talkToRegistrar(e, REGION);
    expect(healed).toBe(true);
    expect(hpBefore).toBe(1);
    expect(g.items()['mending-salve' as never]).toBe(1);
  });
});

describe('lifetime record (§23 v0.46)', () => {
  test('the winning team records the title once', async () => {
    const { g } = canopyGame();
    expect(await talkToRegistrar(env(g), REGION)).toBe('complete');
    const k = g.party()[0];
    expect(k?.history.championships.map((c) => c.regionId)).toEqual([REGION]);
  });
});
