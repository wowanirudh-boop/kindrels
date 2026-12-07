/**
 * The whole-game acceptance sim (track I6), headless and with real battles throughout:
 *
 *   new game → book Tidewater at the desk → the first partner → Tidewater's first hall
 *   → the rest of its halls → its championship to the end (the region completes, k = 1)
 *   → book a second region → its first hall → its championship's first stage battle,
 *
 * with a save and a reload between every step. The battles are played by the greedy agent, in
 * one engine pass each (`simulate`).
 *
 * Test setup, not game behaviour: after the partner is chosen the party is topped up with
 * Kindrels caught in the region at the top of its band (`strengthen`), so the greedy agent
 * wins reliably; the sim checks the campaign's wiring, not battle balance.
 */
import { describe, expect, test } from 'vitest';
import type { BattleFormat, BattleKind } from '../../../src/contracts/battle';
import type { FormId, RegionId, TrainerId } from '../../../src/contracts/ids';
import { presetIdFor } from '../../../src/engine/battle/features/presets';
import { createKindrel } from '../../../src/engine/progression/kindrel';
import {
  championshipFlag,
  regionStatus,
  trainerDefeatedFlag,
  tryCompleteRegion,
} from '../../../src/engine/world/travel';
import {
  championshipOf,
  type RegistrarEnv,
  talkToRegistrar,
} from '../../../src/game/campaign/championshipRun';
import { applyDeskAction, deskOptions } from '../../../src/game/campaign/desk';
import { crestsOf, hallDef, hallRefusal, hallWonFlag, nextHallOf } from '../../../src/game/campaign/halls';
import { regionPack } from '../../../src/game/campaign/regions';
import { regionForms } from '../../../src/game/campaign/testStart';
import { createSliceSaveSystem, PLAYER_ID, SliceGame, STARTER_FORMS } from '../../../src/game/slice/game';
import { PARTY_MAX } from '../../../src/game/slice/slices';
import { createMemoryStorage } from '../../../src/platform/storage';
import { simulate } from '../slice/helpers';

const storage = createMemoryStorage();
const system = createSliceSaveSystem(storage);

/** Saves and loads the game back (every step goes through the save). */
async function reload(g: SliceGame): Promise<SliceGame> {
  await g.saveTo();
  const back = await SliceGame.load(system);
  if (!back) throw new Error('the save did not load');
  return back;
}

function setFlag(g: SliceGame, flag: string, v: boolean): void {
  const f = g.flags.get() as Record<string, boolean | number>;
  f[flag] = v;
  g.flags.set(f as never);
}

/** A real battle, as the world's `trainerBattle` runs it: prepare, play, settle, mark beaten. */
function battle(g: SliceGame, id: string, kind: BattleKind, format: BattleFormat): 'won' | 'lost' {
  const prepared = g.prepare({
    kind,
    format,
    trainerIds: [id as TrainerId],
    rulesPreset: presetIdFor(kind),
    environment: { weather: 'clear' },
  });
  const after = g.afterBattle(prepared, simulate(prepared));
  if (after.end === 'won') setFlag(g, trainerDefeatedFlag(id), true);
  g.healAll();
  return after.end === 'won' ? 'won' : 'lost';
}

/** Test setup: a full party caught in the region at the top of its band (see the header). */
function strengthen(g: SliceGame, region: RegionId): void {
  const band = g.world.get().regions[region]?.band;
  if (!band) throw new Error(`${region} not entered`);
  const forms = regionForms(region, (id) => g.db.forms.has(id)).filter((id) => g.db.forms.get(id)?.final);
  const level = band.hi;
  const party = forms.slice(0, PARTY_MAX).map((formId: FormId, i) =>
    createKindrel(
      {
        uid: `strong-${region}-${i}` as never,
        formId,
        level,
        capture: {
          method: 'beam',
          regionId: region,
          gameDay: 0,
          realTime: 0,
          level,
          formId,
          originalTrainer: PLAYER_ID,
        },
      },
      g.db,
    ),
  );
  g.setParty(party);
}

/** The hall master's battle as `campaign.hall` runs it; returns the crest flag afterwards. */
function takeHall(g: SliceGame, hallId: string): boolean {
  const hall = hallDef(hallId);
  if (!hall) throw new Error(`no hall ${hallId}`);
  expect(hallRefusal(hall, g.flags.get(), g.party(), String)).toBeNull();
  for (let tries = 0; tries < 3; tries++)
    if (battle(g, hall.hallMasterId, 'hall', hall.format) === 'won') {
      setFlag(g, hallWonFlag(hall.id), true);
      return true;
    }
  return false;
}

/** The registrar with real battles; `stopAfter` leaves after that many battles. */
function registrar(g: SliceGame, stopAfter = Number.POSITIVE_INFINITY): RegistrarEnv & { battles: number } {
  const env = {
    game: g,
    battles: 0,
    say: async () => {},
    choose: async () => (env.battles >= stopAfter ? 1 : 0),
    battle: async (id: string, kind: BattleKind, format: BattleFormat) => {
      env.battles++;
      return battle(g, id, kind, format);
    },
    save: () => {},
    complete: (r: RegionId) => {
      setFlag(g, championshipFlag(r), true);
      g.world.set(tryCompleteRegion(g.world.get(), r, g.flags.get(), []));
    },
  };
  return env;
}

describe('the whole game', () => {
  test('new game → Tidewater → halls → championship → a second region → its hall → its championship', async () => {
    // New game, the desk books Tidewater, the partner chooses the player.
    let g = SliceGame.create(system, 2026);
    const book = deskOptions(g.world.get()).find(
      (o) => o.action.kind === 'book' && o.action.region === 'tidewater',
    );
    expect(book).toBeDefined();
    g.world.set(applyDeskAction(g.world.get(), book?.action ?? { kind: 'leave' }).world);
    expect(g.world.get().activeRegion).toBe('tidewater');
    g.chooseStarter(STARTER_FORMS[0] as FormId);
    g = await reload(g);
    expect(g.hasStarter()).toBe(true);
    expect(g.k()).toBe(0);

    // Tidewater's first hall, in story order.
    strengthen(g, 'tidewater' as RegionId);
    const tide = regionPack('tidewater');
    const first = tide?.def.hallIds[0];
    expect(first).toBeDefined();
    expect(nextHallOf(g.flags.get(), 'tidewater')).toBe(first);
    const second = tide?.def.hallIds[1];
    if (second) {
      const h2 = hallDef(second);
      if (h2) expect(hallRefusal(h2, g.flags.get(), g.party(), String)).toMatch(/order/);
    }
    expect(takeHall(g, first as string)).toBe(true);
    g = await reload(g);
    expect(crestsOf(g.flags.get(), 'tidewater')).toEqual([first]);

    // The rest of Tidewater's halls, then its championship to the end.
    for (const id of tide?.def.hallIds.slice(1) ?? []) expect(takeHall(g, id)).toBe(true);
    g = await reload(g);
    let end = '';
    for (let talks = 0; talks < 6 && end !== 'complete'; talks++) {
      end = await talkToRegistrar(registrar(g), 'tidewater' as RegionId);
      g = await reload(g);
    }
    expect(end).toBe('complete');
    expect(championshipOf(g, 'tidewater')?.stage).toBe('complete');
    expect(regionStatus(g.world.get(), 'tidewater' as RegionId)).toBe('complete');
    expect(g.world.get().activeRegion).toBeNull();

    // A second region: k = 1 is fixed at entry.
    const options = deskOptions(g.world.get());
    expect(options.some((o) => o.action.kind === 'revisit' && o.action.region === 'tidewater')).toBe(true);
    const next = options.find((o) => o.action.kind === 'book' && o.action.region === 'canopy');
    expect(next).toBeDefined();
    g.world.set(applyDeskAction(g.world.get(), next?.action ?? { kind: 'leave' }).world);
    g = await reload(g);
    expect(g.world.get().activeRegion).toBe('canopy');
    expect(g.k()).toBe(1);

    // Its first hall. Tidewater's Kindrels are not eligible here: only Canopy catches battle.
    const canopy = regionPack('canopy');
    const c1 = canopy?.def.hallIds[0] as string;
    const c1def = hallDef(c1);
    if (!c1def) throw new Error('no canopy hall');
    expect(hallRefusal(c1def, g.flags.get(), g.party(), String)).toMatch(/caught in/);
    strengthen(g, 'canopy' as RegionId);
    expect(takeHall(g, c1)).toBe(true);
    g = await reload(g);
    expect(crestsOf(g.flags.get(), 'canopy')).toEqual([c1]);

    // Its championship: closed until every hall is won, then its first stage battle.
    expect(await talkToRegistrar(registrar(g), 'canopy' as RegionId)).toBe('refused');
    for (const id of canopy?.def.hallIds.slice(1) ?? []) expect(takeHall(g, id)).toBe(true);
    const env = registrar(g, 1);
    expect(await talkToRegistrar(env, 'canopy' as RegionId)).toBe('left');
    expect(env.battles).toBe(1);
    g = await reload(g);
    const champ = championshipOf(g, 'canopy');
    expect(champ?.k).toBe(1);
    expect(champ?.entrants.length).toBe(63);
    expect(champ?.stage).toBe('bracket');
  }, 600_000);
});
