/**
 * The playable slice loop, headless (track I4 acceptance): starter → wild battle won → catch
 * → trainer battle → money moves by the prize → heal → save → load → same state. Battles run
 * through the same `BattleDriver` the battle view uses, with a scripted player.
 */
import { describe, expect, test } from 'vitest';
import type { BattleResult, SideView, SlotRef, TurnCommand } from '../../../src/contracts/battle';
import type { AreaId, FormId, HabitatId, ItemId, RegionId } from '../../../src/contracts/ids';
import type { WildEncounter } from '../../../src/contracts/world';
import { greedyAgent } from '../../../src/engine/battle/view';
import { prizeFor } from '../../../src/engine/economy/prizes';
import { createRng } from '../../../src/engine/rng';
import { BattleDriver } from '../../../src/game/battle/driver';
import { standinCatalog } from '../../../src/game/slice/catalog';
import {
  createSliceSaveSystem,
  type PreparedBattle,
  SliceGame,
  STARTER_FORMS,
} from '../../../src/game/slice/game';
import { SLICE_TRAINERS } from '../../../src/game/slice/world';
import { WILD_RULES_PRESET } from '../../../src/game/world/systems/launcher';
import { createMemoryStorage } from '../../../src/platform/storage';

type Player = (view: SideView, turn: number) => TurnCommand | null;

/** Plays a prepared battle to the end; `player` may override the greedy choice. */
function play(p: PreparedBattle, player: Player = () => null): BattleResult {
  const driver = new BattleDriver(p.setup, p.data, {
    createRng,
    features: p.features,
    foe: p.foe,
    playerId: 'player',
  });
  const greedy = greedyAgent('player', p.data);
  const rng = createRng(1);
  let step = driver.start();
  for (let i = 0; i < 400; i++) {
    const pr = step.prompt;
    if (pr.kind === 'end') return pr.result;
    if (pr.kind === 'replace') step = driver.answerReplace(greedy.chooseReplacements(pr.view, pr.req, rng));
    else step = driver.answerTurn(player(pr.view, pr.req.turn) ?? greedy.chooseTurn(pr.view, pr.req, rng));
  }
  throw new Error('battle did not end');
}

const wild = (formId: string, level: number): WildEncounter => ({
  formId: formId as FormId,
  level,
  regionId: 'tidewater' as RegionId,
  areaId: 'glasswater-flats' as AreaId,
  habitatId: 'glasswater-saltgrass' as HabitatId,
  climate: 'coast',
  weather: 'clear',
  period: 'day',
});

const wildRequest = (enc: WildEncounter) => ({
  kind: 'wild' as const,
  format: 'singles' as const,
  wild: enc,
  rulesPreset: WILD_RULES_PRESET,
  environment: { weather: enc.weather },
});

/** Weakens the foe below 40% HP, then throws a Field Orb each turn while any are left. */
const throwOrb: Player = (view) => {
  const foe = view.foe.active.findIndex((f) => f && f.hpPct > 0);
  if (foe < 0 || (view.foe.active[foe]?.hpPct ?? 100) > 40) return null;
  if ((view.own.itemsLeft?.['field-orb' as ItemId] ?? 0) <= 0) return null;
  const target: SlotRef = { side: 1, slot: foe as 0 };
  return { actions: [{ kind: 'capture', orbId: 'field-orb' as ItemId, target, slot: 0 }] };
};

describe('stand-in catalog', () => {
  test('every habitat stand-in and starter has a form', () => {
    const { forms } = standinCatalog();
    for (const id of [...STARTER_FORMS, 'zapsand', 'stiltsprout', 'raggard', 'nutgrub'])
      expect(forms.has(id as FormId), id).toBe(true);
    for (const f of forms.values()) expect(f.learnset.length).toBeGreaterThan(0);
  });
});

describe('the slice loop', () => {
  test('starter → wild win → catch → trainer → prize → heal → save → load', async () => {
    const storage = createMemoryStorage();
    const system = createSliceSaveSystem(storage);
    const game = SliceGame.create(system, 7, { now: () => 1_700_000_000_000 });
    const marks0 = game.marks();

    // Starter.
    const starter = game.chooseStarter(STARTER_FORMS[0] as FormId);
    expect(game.party().map((k) => k.uid)).toEqual([starter.uid]);
    expect(() => game.chooseStarter(STARTER_FORMS[1] as FormId)).toThrow();

    // A wild battle, won.
    const p1 = game.prepare(wildRequest(wild('dropod', 2)));
    const r1 = play(p1);
    const a1 = game.afterBattle(p1, r1);
    expect(a1.end).toBe('won');
    expect(game.marks()).toBe(marks0); // no wild income (M6)
    expect(game.party()[0]?.level ?? 0).toBeGreaterThanOrEqual(starter.level);

    // A catch: weaken it, then throw orbs until one holds.
    game.healAll();
    game.setItems({ ...game.items(), ['field-orb' as ItemId]: 20 });
    const orbs0 = game.items()['field-orb' as ItemId] ?? 0;
    const p2 = game.prepare(wildRequest(wild('puffwick', 2)));
    const r2 = play(p2, throwOrb);
    const a2 = game.afterBattle(p2, r2);
    expect(a2.end).toBe('caught');
    expect(game.party()).toHaveLength(2);
    expect(game.party()[1]?.formId).toBe('puffwick');
    expect(game.party()[1]?.capture.method).toBe('beam');
    expect(game.items()['field-orb' as ItemId]).toBeLessThan(orbs0);

    // A trainer battle; the money moves by exactly the prize.
    game.healAll();
    const def = SLICE_TRAINERS[0];
    if (!def) throw new Error('no slice trainer');
    const before = game.marks();
    const prize = prizeFor(def, { k: game.k() });
    const p3 = game.prepare({
      kind: 'trainer',
      format: 'singles',
      trainerIds: [def.id],
      rulesPreset: 'trainer' as never,
      environment: { weather: 'clear' },
    });
    expect(p3.trainerName).toContain(def.name);
    const r3 = play(p3);
    const a3 = game.afterBattle(p3, r3);
    expect(a3.settlement).toBeDefined();
    if (a3.end === 'won') expect(game.marks()).toBe(before + prize);
    else expect(game.marks()).toBe(Math.max(0, before - prize));

    // Heal: everyone at full HP.
    game.healAll();
    for (const k of game.party()) expect(k.hp).toBe(game.maxHp(k));

    // Save, load, same state.
    await game.saveTo();
    const loaded = await SliceGame.load(createSliceSaveSystem(storage));
    expect(loaded).not.toBeNull();
    expect(loaded?.party()).toEqual(game.party());
    expect(loaded?.items()).toEqual(game.items());
    expect(loaded?.marks()).toBe(game.marks());
    expect(loaded?.world.get()).toEqual(game.world.get());
    expect(loaded?.flags.get()).toEqual(game.flags.get());
  });

  test('losing a trainer battle costs the prize, never below 0, and restores the party', () => {
    const system = createSliceSaveSystem(createMemoryStorage());
    const game = SliceGame.create(system, 3);
    game.chooseStarter(STARTER_FORMS[1] as FormId);
    game.wallet.set({ ...game.wallet.get(), marks: 10 });
    const def = SLICE_TRAINERS[1];
    if (!def) throw new Error('no slice trainer');
    const p = game.prepare({
      kind: 'trainer',
      format: 'singles',
      trainerIds: [def.id],
      rulesPreset: 'trainer' as never,
      environment: { weather: 'clear' },
    });
    // Rest every turn: the player cannot win.
    const r = play(p, () => ({ actions: [{ kind: 'rest', slot: 0 }] }));
    const a = game.afterBattle(p, r);
    expect(a.end).toBe('lost');
    expect(game.marks()).toBe(0);
    for (const k of game.party()) expect(k.hp).toBe(game.maxHp(k));
  });
});
