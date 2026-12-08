/**
 * The in-world menu's Team, Storage, Kindrel and Bag (track UX-W1): T20's shell screens, opened
 * over the playable loop on its live save data. A `ShellModel` is filled from the game when a
 * screen opens; every change the screens make (reorder, deposit, withdraw, swap, rename, moves,
 * talents, evolution, items) is written straight back to the game's save slices, so closing the
 * screen or saving keeps it. The loop's party holds `PARTY_MAX` Kindrels. Team presets
 * (expedition and championship, §3 v0.49) live in the `presets` slice (track CHAMP); the
 * championship context comes from the active region's championship, so a team locked inside an
 * endurance stage shows its locks.
 */
import type { KindrelUid, RegionId } from '../../contracts/ids';
import type { EvoContext } from '../../engine/progression/evolution';
import { championshipShellCtx } from '../campaign/championshipRun';
import { PRESETS_MAX, PRESETS_SLICE } from '../competition/presetsSlice';
import type { Kit } from '../ui/kit';
import { openScreenOver } from '../ui/screens/catalog/standalone';
import type { ShellScreenId } from '../ui/screens/host';
import { evolutionScreen } from '../ui/screens/kindrel/evolution';
import { kindrelScreen } from '../ui/screens/kindrel/kindrel';
import { emptyState, ShellModel } from '../ui/screens/model';
import { bagScreen } from '../ui/screens/shell/menus';
import { storageScreen } from '../ui/screens/team/storage';
import { teamScreen } from '../ui/screens/team/team';
import type { SliceGame } from './game';
import { PARTY_MAX } from './slices';

export type SliceShellScreen = 'team' | 'storage' | 'bag' | 'kindrel';

/** Where the player stands, for the evolution checks (track EVO); nothing outside the world. */
export function placeOf(g: SliceGame): { place?: Omit<EvoContext, 'inventory'> } {
  const { inventory: _bag, ...place } = g.evoContext();
  return Object.keys(place).length > 0 ? { place } : {};
}

/** A shell model over the game's party, storage, bag and wallet; edits write back at once. */
export function sliceShellModel(g: SliceGame): ShellModel {
  const world = g.world.get();
  const region = world.activeRegion;
  const presets = g.system.handle(g.save, PRESETS_SLICE);
  const model = new ShellModel(
    {
      ...emptyState(g.db),
      party: g.party(),
      storage: g.stored(),
      presets: structuredClone(presets.get()),
      inventory: g.items(),
      wallet: g.wallet.get(),
      gameDay: world.gameDay,
      // Track CLASS: the classes the talent and combo screens read.
      profile: {
        ...emptyState(g.db).profile,
        primaryClass: g.classes().primary,
        secondaryClass: g.classes().secondary,
        designated: (g.designatedKindrel() as KindrelUid | null) ?? null,
      },
      ...placeOf(g),
      ctx: {
        inBattle: false,
        championship: championshipShellCtx(g),
        regionId: (region as RegionId) ?? 'hub',
        hallRegion: null,
      },
    },
    { partySize: PARTY_MAX, presets: true },
  );
  let last = model.state;
  model.onChange(() => {
    const s = model.state;
    if (s.party !== last.party) g.setParty(s.party);
    if (s.storage !== last.storage) g.setStored(s.storage);
    if (s.inventory !== last.inventory) g.setItems(s.inventory);
    if (s.presets !== last.presets)
      presets.set({
        expedition: s.presets.expedition.slice(-PRESETS_MAX),
        championship: s.presets.championship.slice(-PRESETS_MAX),
      });
    last = s;
  });
  return model;
}

const FACTORIES = [
  ['team', teamScreen],
  ['storage', storageScreen],
  ['kindrel', kindrelScreen],
  ['evolution', evolutionScreen],
  ['bag', bagScreen],
] as const;

/** Opens one of the screens over the world; resolves when the player backs out of it. */
export function openSliceScreen(
  kit: Kit,
  g: SliceGame,
  id: SliceShellScreen,
  params?: unknown,
): Promise<void> {
  const model = sliceShellModel(g);
  const factory = FACTORIES.find(([k]) => k === id)?.[1] ?? teamScreen;
  return openScreenOver(kit, {
    db: g.db,
    id: id as ShellScreenId,
    factory,
    model,
    more: FACTORIES.filter(([k]) => k !== id),
    regionId: g.world.get().activeRegion ?? 'hub',
    ...(params !== undefined ? { params } : {}),
  });
}
