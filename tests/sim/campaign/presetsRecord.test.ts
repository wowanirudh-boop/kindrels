/**
 * Track CHAMP: team presets in the game (§3 v0.49) and the lifetime record's mastered moves
 * (§23 v0.46).
 */
import { describe, expect, test } from 'vitest';
import type { MoveId } from '../../../src/contracts/ids';
import { emptyHistory, recordMoveMastered } from '../../../src/engine/progression/history/history';
import { decodeKindrel, encodeKindrel } from '../../../src/engine/progression/kindrel';
import { PRESETS_MAX, PRESETS_SLICE } from '../../../src/game/competition';
import { createSliceSaveSystem, SliceGame, STARTER_FORMS } from '../../../src/game/slice/game';
import { sliceShellModel } from '../../../src/game/slice/shellScreens';
import { createMemoryStorage } from '../../../src/platform/storage';

function game(storage = createMemoryStorage()) {
  const g = SliceGame.create(createSliceSaveSystem(storage), 3);
  g.chooseStarter(STARTER_FORMS[0] as never);
  return g;
}

describe('team presets (§3 v0.49)', () => {
  test('the menu’s Team keeps separate expedition and championship presets in the save', async () => {
    const storage = createMemoryStorage();
    const g = game(storage);
    const model = sliceShellModel(g);
    expect(model.presets).toBe(true);
    expect(model.savePreset('expedition', 'Wilds').ok).toBe(true);
    expect(model.savePreset('championship', 'Finals').ok).toBe(true);
    const saved = g.system.handle(g.save, PRESETS_SLICE).get();
    expect(saved.expedition.map((p) => p.name)).toEqual(['Wilds']);
    expect(saved.championship.map((p) => p.name)).toEqual(['Finals']);
    expect(saved.expedition[0]?.uids).toEqual(g.party().map((k) => k.uid));
    await g.saveTo();
    const loaded = await SliceGame.load(createSliceSaveSystem(storage));
    if (!loaded) throw new Error('load failed');
    expect(sliceShellModel(loaded).state.presets).toEqual(saved);
  });

  test('loading a preset swaps party and storage, never past the party size', () => {
    const g = game();
    const model = sliceShellModel(g);
    const first = g.party()[0];
    if (!first) throw new Error('no starter');
    model.savePreset('expedition', 'Solo');
    model.update((s) => ({ ...s, party: [], storage: [first] }));
    expect(g.party()).toHaveLength(0);
    const r = model.loadPreset('expedition', 0);
    expect(r.ok).toBe(true);
    expect(g.party().map((k) => k.uid)).toEqual([first.uid]);
    expect(g.party().length).toBeLessThanOrEqual(model.partySize);
  });

  test('presets are kept to the newest few per kind', () => {
    const g = game();
    const model = sliceShellModel(g);
    for (let i = 0; i < PRESETS_MAX + 2; i++) model.savePreset('championship', `P${i}`);
    const saved = g.system.handle(g.save, PRESETS_SLICE).get().championship;
    expect(saved).toHaveLength(PRESETS_MAX);
    expect(saved.at(-1)?.name).toBe(`P${PRESETS_MAX + 1}`);
  });

  test('presets are locked inside a championship endurance stage', () => {
    const g = game();
    const model = sliceShellModel(g);
    model.setContext({ championship: { stage: 'council', locked: true } });
    expect(model.savePreset('championship', 'X').ok).toBe(false);
    expect(model.loadPreset('expedition', 0).ok).toBe(false);
  });

  test('the slice is additive and validated', () => {
    expect(PRESETS_SLICE.validate(PRESETS_SLICE.init())).toBe(true);
    expect(PRESETS_SLICE.validate({ expedition: [{ name: 'a', uids: [1] }], championship: [] })).toBe(false);
  });
});

describe('mastered moves in the lifetime record (§23 v0.46)', () => {
  test('a move is recorded once, in order', () => {
    let h = emptyHistory();
    expect(h.movesMastered).toBeUndefined();
    h = recordMoveMastered(h, 'ember' as MoveId, 4);
    h = recordMoveMastered(h, 'ember' as MoveId, 9);
    h = recordMoveMastered(h, 'gust' as MoveId, 12);
    expect(h.movesMastered).toEqual([
      { moveId: 'ember', gameDay: 4 },
      { moveId: 'gust', gameDay: 12 },
    ]);
  });

  test('the stored record keeps it, and a record without it reads back unchanged', () => {
    const g = game();
    const k = g.party()[0];
    if (!k) throw new Error('no starter');
    expect(decodeKindrel(encodeKindrel(k))).toEqual(k);
    const move = k.library[0]?.moveId ?? ('ember' as MoveId);
    const m = { ...k, history: recordMoveMastered(k.history, move, 7) };
    expect(decodeKindrel(encodeKindrel(m))).toEqual(m);
  });
});
