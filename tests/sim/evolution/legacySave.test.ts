import { expect, it } from 'vitest';
import { flagId, formId } from '../../../src/contracts/ids';
import {
  createSliceSaveSystem,
  SLICE_SAVE_SLOT,
  SliceGame,
  STARTER_FLAG,
} from '../../../src/game/slice/game';
import { createMemoryStorage } from '../../../src/platform/storage';
import preThreeStage from '../../fixtures/saves/preThreeStage.json';

it('keeps old party, storage, progress and discoveries when loading and saving again', async () => {
  // Exported by the game before any families were converted to v0.83.
  const system = createSliceSaveSystem(createMemoryStorage());
  expect((await system.importText(SLICE_SAVE_SLOT, JSON.stringify(preThreeStage))).status).toBe('ok');

  async function checkSave() {
    const game = await SliceGame.load(system);
    if (!game) throw new Error('Could not load the pre-v0.83 save');
    expect(game.party().map((k) => k.formId)).toEqual(['chimarrow', 'aerofuzz']);
    expect(game.party()[1]).toMatchObject({
      level: 24,
      ep: 199.4,
      xpInLevel: 99,
      library: expect.arrayContaining([{ moveId: 'breeze-cut', masteryPts: 42 }]),
    });
    expect(game.stored()).toMatchObject([
      { formId: 'aerolumen', ep: 58, history: { evolutions: [{ from: 'aerofuzz', to: 'aerolumen' }] } },
      { formId: 'bathyseer', capture: { method: 'legendary' } },
    ]);
    expect([...game.db.forms.keys()].filter((id) => game.hasSeenForm(id)).sort()).toEqual([
      'aerofuzz',
      'aerolumen',
      'aerosilk',
      'bathyseer',
      'chimarrow',
    ]);
    expect(game.flags.get()[flagId(STARTER_FLAG)]).toBe(true);
    expect(game.flags.get()[flagId('terrace-elder-calmed')]).toBe(true);
    for (const id of ['chimarrow', 'aerolumen', 'bathyseer']) {
      expect(game.db.forms.get(formId(id))).toMatchObject({ stage: 3, final: true });
    }
    return game;
  }

  const game = await checkSave();
  await game.saveTo();
  const reloaded = await checkSave();
  expect(reloaded.party()).toEqual(game.party());
  expect(reloaded.stored()).toEqual(game.stored());
});
