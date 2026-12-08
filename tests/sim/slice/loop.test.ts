/**
 * The playable slice loop, headless (track I4 acceptance): starter → wild battle won → catch
 * → trainer battle → money moves by the prize → heal → save → load → same state. Battles run
 * through the same `BattleDriver` the battle view uses, with a scripted player.
 */
import { describe, expect, test } from 'vitest';
import type { FormId, ItemId } from '../../../src/contracts/ids';
import { prizeFor } from '../../../src/engine/economy/prizes';
import { lossFeeCap } from '../../../src/engine/economy/settle';
import { newWallet } from '../../../src/engine/economy/wallet';
import { regionPack } from '../../../src/game/campaign/regions';
import { standinCatalog } from '../../../src/game/slice/catalog';
import { createSliceSaveSystem, SliceGame, STARTER_FORMS } from '../../../src/game/slice/game';
import { createMemoryStorage } from '../../../src/platform/storage';
import { play, throwOrb, wild, wildRequest } from './helpers';

/**
 * Tidewater's singles route trainers, weakest first (track I6: the region's T24 trainers
 * replaced the slice's stand-ins Wren and Pell).
 */
const TRAINERS = (regionPack('tidewater')?.trainers ?? [])
  .filter((t) => t.role === 'route' && t.format === 'singles')
  .sort((a, b) => a.relLevel[0] - b.relLevel[0]);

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
    const p1 = game.prepare(wildRequest(wild('dripseed', 2)));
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
    const def = TRAINERS[0];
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
    // A loss costs the prize, capped (owner direction v0.62: a gentle whiteout).
    else expect(game.marks()).toBe(before - Math.min(prize, lossFeeCap(newWallet(before))));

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

  test('losing a trainer battle costs a small capped fee, never below 0, and restores the party', () => {
    const system = createSliceSaveSystem(createMemoryStorage());
    const game = SliceGame.create(system, 3);
    game.chooseStarter(STARTER_FORMS[1] as FormId);
    game.wallet.set({ ...game.wallet.get(), marks: 10 });
    const def = TRAINERS[1];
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
    // A tenth of a 10-mark wallet is 1 mark (v0.62); never below 0.
    expect(game.marks()).toBe(9);
    expect(a.lines.at(-1)).toMatch(/mending house/);
    // The line names the defeat and its cost, not an escape (speedrun-g bug 8).
    expect(a.lines.at(-1)).toBe(
      'Your team is worn out. You lose 1 mark and hurry back to the mending house.',
    );
    expect(a.lines.join(' ')).not.toMatch(/getting away/);
    for (const k of game.party()) expect(k.hp).toBe(game.maxHp(k));
  });
});

describe('the player look', () => {
  test('a new game wears the default look; the chosen look is saved and loaded', async () => {
    const system = createSliceSaveSystem(createMemoryStorage());
    const game = SliceGame.create(system, 3);
    expect(game.playerLook()).toBe('player-a');
    game.setPlayerLook('player-c');
    await game.saveTo();
    const back = await SliceGame.load(system);
    expect(back?.playerLook()).toBe('player-c');
  });
});
