/**
 * The regional championship in the game (track I6), headless: the registrar's talk with a fake
 * battle, on Canopy's data. Creation (64 entrants), the first bracket battle against a
 * registered trainer whose team builds, wins through bracket → High Council → final stage →
 * completion, a bracket loss redraws, and the state survives a save/load round trip.
 */
import { describe, expect, test } from 'vitest';
import type { BattleKind } from '../../../src/contracts/battle';
import type { FlagState } from '../../../src/contracts/world';
import { presetIdFor } from '../../../src/engine/battle/features/presets';
import { currentBattle } from '../../../src/engine/competition/championship';
import { compileArea, flagsAt, TILE_FLAGS } from '../../../src/engine/world/format';
import { startExpedition } from '../../../src/engine/world/travel';
import {
  championshipPlacements,
  championshipTriggers,
  registrarId,
} from '../../../src/game/campaign/championship';
import {
  championshipOf,
  entrantBattleId,
  type RegistrarEnv,
  talkToRegistrar,
} from '../../../src/game/campaign/championshipRun';
import { hallWonFlag } from '../../../src/game/campaign/halls';
import { regionPack } from '../../../src/game/campaign/regions';
import { createSliceSaveSystem, SliceGame, STARTER_FORMS } from '../../../src/game/slice/game';
import { contentAreaSources } from '../../../src/game/world/areas';
import { createMemoryStorage } from '../../../src/platform/storage';

const REGION = 'canopy' as const;

function canopyGame(storage = createMemoryStorage()) {
  const system = createSliceSaveSystem(storage);
  const g = SliceGame.create(system, 11);
  g.chooseStarter(STARTER_FORMS[0] as never);
  g.world.set(startExpedition(g.world.get(), REGION));
  return { g, storage };
}

function winHalls(g: SliceGame): void {
  const pack = regionPack(REGION);
  if (!pack) throw new Error('no canopy pack');
  const f = g.flags.get() as Record<string, boolean | number>;
  for (const id of pack.def.hallIds) f[hallWonFlag(id)] = true;
  g.flags.set(f as FlagState);
}

interface Log {
  battles: { id: string; kind: BattleKind }[];
  lines: string[];
  completed: string[];
}

/** A registrar env whose battles return `results` in turn (then `won`), and whose choices follow `picks`. */
function env(
  g: SliceGame,
  results: ('won' | 'lost')[] = [],
  picks: number[] = [],
): RegistrarEnv & { log: Log } {
  const log: Log = { battles: [], lines: [], completed: [] };
  return {
    game: g,
    log,
    say: async (_s, lines) => {
      log.lines.push(...lines);
    },
    choose: async () => picks.shift() ?? 0,
    battle: async (id, kind) => {
      g.trainer(id); // the trainer must be registered
      log.battles.push({ id, kind });
      return results.shift() ?? 'won';
    },
    save: () => undefined,
    complete: (r) => log.completed.push(r),
  };
}

describe('the regional championship', () => {
  test('the registrar refuses before every hall is won', async () => {
    const { g } = canopyGame();
    const e = env(g);
    expect(await talkToRegistrar(e, REGION)).toBe('refused');
    expect(championshipOf(g, REGION)).toBeUndefined();
    expect(e.log.battles).toHaveLength(0);
  });

  test('a region without its High Council is not ready', async () => {
    const { g } = canopyGame();
    winHalls(g);
    // Tidewater has no championship staff yet; if it gains them, this check no longer applies.
    if ((regionPack('tidewater')?.councilIds.length ?? 0) > 0) return;
    const f = g.flags.get() as Record<string, boolean | number>;
    for (const id of regionPack('tidewater')?.def.hallIds ?? []) f[hallWonFlag(id)] = true;
    g.flags.set(f as FlagState);
    expect(await talkToRegistrar(env(g), 'tidewater')).toBe('notReady');
  });

  test('creation, the first bracket battle, and wins through to completion', async () => {
    const { g } = canopyGame();
    winHalls(g);
    const e = env(g, [], [1]); // leave after the first battle
    // Check the first battle before it is fought.
    const first = env(g);
    first.battle = async (id, kind) => {
      const s = championshipOf(g, REGION);
      if (!s) throw new Error('no championship');
      expect(s.entrants).toHaveLength(63);
      expect(s.bracket?.slots).toHaveLength(64);
      const b = currentBattle(s);
      expect(b?.stage).toBe('bracket');
      expect(b?.label).toBe('r64');
      expect(kind).toBe('championship');
      const p = g.prepare({
        kind: 'championship',
        format: 'singles',
        trainerIds: [id as never],
        rulesPreset: presetIdFor('championship'),
        environment: { weather: 'clear' },
      });
      expect(p.setup.sides[1]?.roster.length ?? 0).toBeGreaterThan(0);
      return e.battle(id, kind, 'singles');
    };
    first.choose = e.choose;
    first.say = e.say;
    expect(await talkToRegistrar(first, REGION)).toBe('left');
    expect(e.log.battles).toHaveLength(1);

    // Win everything from here.
    const rest = env(g);
    expect(await talkToRegistrar(rest, REGION)).toBe('complete');
    const s = championshipOf(g, REGION);
    expect(s?.stage).toBe('complete');
    expect(rest.log.completed).toEqual([REGION]);
    const pack = regionPack(REGION);
    const ids = rest.log.battles.map((b) => b.id);
    // 5 more bracket rounds, the council in order, then the champion last.
    expect(ids.slice(5, 5 + (pack?.councilIds.length ?? 0))).toEqual(pack?.councilIds);
    expect(ids.at(-1)).toBe(pack?.championId);
    expect(await talkToRegistrar(env(g), REGION)).toBe('complete');
  });

  test('a bracket loss redraws the bracket with the same field', async () => {
    const { g } = canopyGame();
    winHalls(g);
    const e = env(g, ['lost'], [1]);
    expect(await talkToRegistrar(e, REGION)).toBe('left');
    const s = championshipOf(g, REGION);
    expect(s?.attempt).toBe(2);
    expect(s?.stage).toBe('bracket');
    expect(e.log.lines.some((l) => l.includes('new draw'))).toBe(true);
  });

  test('the championship survives a save and load; entrants are registered again', async () => {
    const { g, storage } = canopyGame();
    winHalls(g);
    expect(await talkToRegistrar(env(g, [], [0, 0, 1]), REGION)).toBe('left');
    const before = championshipOf(g, REGION);
    await g.saveTo();
    const loaded = await SliceGame.load(createSliceSaveSystem(storage));
    if (!loaded) throw new Error('load failed');
    expect(championshipOf(loaded, REGION)).toEqual(before);
    const next = before ? currentBattle(before) : null;
    const entrant = before?.entrants.find((x) => x.id === next?.trainerId);
    if (!entrant) throw new Error('no next entrant');
    expect(() => loaded.trainer(entrantBattleId(entrant))).toThrow();
    const e = env(loaded, [], [1]);
    expect(await talkToRegistrar(e, REGION)).toBe('left');
    expect(e.log.battles[0]?.id).toBe(entrantBattleId(entrant));
    expect(championshipOf(loaded, REGION)?.attempt).toBe(1);
  });

  test('the registrar stands on a free, plain tile at every venue', () => {
    const sources = contentAreaSources();
    const placed = championshipPlacements(sources);
    const triggers = championshipTriggers();
    const pack = regionPack(REGION);
    const venue = pack?.def.venueArea as string;
    const npc = placed.get(venue)?.find((o) => o.id === registrarId(REGION));
    expect(npc).toBeDefined();
    expect(triggers.find((t) => t.target === registrarId(REGION))?.areaId).toBe(venue);
    const src = sources.get(venue);
    if (!src || !npc) throw new Error('no venue');
    const area = compileArea(src).area;
    if (!area) throw new Error('venue does not compile');
    const flags = flagsAt(area, npc.x, npc.y);
    expect(flags & (TILE_FLAGS.SOLID | TILE_FLAGS.ENCOUNTER | TILE_FLAGS.WATER)).toBe(0);
    expect(area.warps.some((w) => w.x === npc.x && w.y === npc.y)).toBe(false);
    expect(area.objects.some((o) => o.x === npc.x && o.y === npc.y)).toBe(false);
    for (const [, list] of placed) for (const o of list) expect(o.kind).toBe('npc');
  });
});
