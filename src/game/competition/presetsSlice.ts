/**
 * The `presets` save slice (track CHAMP; design document §3 v0.49): the player's saved team
 * presets, regional expedition and lifetime championship, kept apart. A preset is a list of
 * Kindrel uids; loading one never grows the party past its size and is refused inside a
 * championship endurance stage (the Team screen's `partyLock`). Additive: an old save loads
 * with no presets.
 */
import type { PartyPreset, SaveSlice } from '../../contracts/save';

/** Presets kept per kind. */
export const PRESETS_MAX = 8;

export interface PresetsState {
  expedition: PartyPreset[];
  championship: PartyPreset[];
}

const isPreset = (p: unknown): p is PartyPreset =>
  typeof p === 'object' &&
  p !== null &&
  typeof (p as PartyPreset).name === 'string' &&
  Array.isArray((p as PartyPreset).uids) &&
  (p as PartyPreset).uids.every((u) => typeof u === 'string');

const isList = (x: unknown): x is PartyPreset[] =>
  Array.isArray(x) && x.length <= PRESETS_MAX && x.every(isPreset);

export const PRESETS_SLICE: SaveSlice<PresetsState> = {
  key: 'presets',
  version: 1,
  init: () => ({ expedition: [], championship: [] }),
  migrations: [],
  validate: (x: unknown): x is PresetsState =>
    typeof x === 'object' &&
    x !== null &&
    isList((x as PresetsState).expedition) &&
    isList((x as PresetsState).championship),
};
