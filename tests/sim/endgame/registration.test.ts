/**
 * The endgame slice is registered in the game's save systems (the playable slice and the shell),
 * and an expedition and a facility run survive a save and a load through each.
 */
import { describe, expect, it } from 'vitest';
import { FACILITIES } from '../../../content/endgame/facilities';
import { LEGENDARY_SITES } from '../../../content/endgame/legendaries';
import { familyId } from '../../../src/contracts/ids';
import type { SaveStorage } from '../../../src/contracts/save';
import {
  type EndgameState,
  enterFacility,
  facilityRecordOf,
  initEndgame,
  startExpedition,
} from '../../../src/engine/endgame';
import type { SaveSystem } from '../../../src/engine/save';
import { createMapSaveStorage } from '../../../src/engine/save/testing';
import { ENDGAME_SLICE } from '../../../src/game/endgame';
import { createSliceSaveSystem, SLICE_SLICES } from '../../../src/game/slice/game';
import { SHELL_SLICES, shellSaveSystem } from '../../../src/game/ui/screens/shell/saves';

function sample(): EndgameState {
  const fac = FACILITIES[0];
  if (!fac) throw new Error('no facility');
  const ctx = { globalChampionshipComplete: true, hasFlag: () => false, hasRegionTitle: () => true };
  const base = initEndgame();
  return {
    expeditions: startExpedition(base.expeditions, 'fw-leg-02', LEGENDARY_SITES, ctx),
    facilities: {
      [fac.id]: enterFacility(
        facilityRecordOf(base, fac.id),
        fac,
        ['fa', 'fb', 'fc'].map((f) => ({ uid: `k-${f}`, familyId: familyId(f), legendary: false, level: 1 })),
      ),
    },
  };
}

const systems: [string, (s: SaveStorage) => SaveSystem, readonly { key: string }[]][] = [
  ['playable slice', createSliceSaveSystem, SLICE_SLICES],
  ['shell', shellSaveSystem, SHELL_SLICES],
];

describe.each(systems)('the %s save system', (_name, make, slices) => {
  it('registers the endgame slice', () => {
    expect(slices.map((s) => s.key)).toContain('endgame');
    expect(make(createMapSaveStorage()).registry.get('endgame')).toBe(ENDGAME_SLICE);
  });

  it('saves and loads endgame progress', async () => {
    const storage = createMapSaveStorage();
    const sys = make(storage);
    const game = sys.newGame(5);
    expect(sys.handle(game, ENDGAME_SLICE).get()).toEqual(initEndgame());
    const data = sample();
    sys.handle(game, ENDGAME_SLICE).set(data);
    await sys.save(1, game, '2026-12-07T00:00:00Z');
    const back = await make(storage).load(1);
    expect(back.status).toBe('ok');
    if (back.status === 'ok') expect(make(storage).handle(back.game, ENDGAME_SLICE).get()).toEqual(data);
  });
});
