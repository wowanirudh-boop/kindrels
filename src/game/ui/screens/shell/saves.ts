/**
 * Saving the shell's state (ui-ux §3.5: 3 manual slots, 1 autosave, export and import) through
 * T2's save system. The `settings` slice is ui-ux's own. `party` and `presets` have no slice yet
 * (creatures-progression owns them): the two here are provisional and named so the integrator can
 * move them; the player profile (name, look, classes) rides in the `trainer` slice as an extra
 * `profile` field until the trainer contract carries it (reported as a contract proposal).
 */
import type { ContentDb } from '../../../../contracts/content';
import type { Kindrel } from '../../../../contracts/kindrel';
import type { PartyPreset, SaveSlice, SaveStorage } from '../../../../contracts/save';
import type { TrainerState } from '../../../../contracts/trainer';
import { DIFFICULTIES } from '../../../../contracts/trainer';
import type { Settings } from '../../../../contracts/ui';
import {
  readStoredKindrel,
  type StorageState,
  storageSlice,
  writeStoredKindrel,
} from '../../../../engine/progression/kindrel';
import { createSaveSystem, type SaveGame, type SaveSystem } from '../../../../engine/save';
import { WALLET_SLICE } from '../../../economy/walletSlice';
import { ENDGAME_SLICE } from '../../../endgame/endgameSlice';
import { TRAINER_SLICE } from '../../../trainer/trainerSlice';
import { DEFAULT_PROFILE, DEFAULT_SETTINGS, type Presets, type Profile, type ShellState } from '../model';

/** Slot 0 is the autosave; 1–3 are the manual slots. */
export const AUTOSAVE_SLOT = 0;
export const MANUAL_SLOTS = [1, 2, 3] as const;
export const SAVE_SLOTS = [AUTOSAVE_SLOT, ...MANUAL_SLOTS] as const;
/** The build's version string written into saves. */
export const SHELL_GAME_VERSION = '0.0.1';

const isObj = (x: unknown): x is Record<string, unknown> =>
  typeof x === 'object' && x !== null && !Array.isArray(x);

export function isSettings(x: unknown): x is Settings {
  if (!isObj(x)) return false;
  return (
    (DIFFICULTIES as readonly unknown[]).includes(x.difficulty) &&
    [0, 1, 2, 3].includes(x.textSpeed as number) &&
    [1, 1.25, 1.5].includes(x.textScale as number) &&
    ['full', 'reduced', 'minimal'].includes(x.motion as string) &&
    typeof x.music === 'number' &&
    typeof x.sfx === 'number'
  );
}

/** The `settings` slice (owner ui-ux). Version 1. */
export const SETTINGS_SLICE: SaveSlice<Settings> = {
  key: 'settings',
  version: 1,
  init: () => ({ ...DEFAULT_SETTINGS }),
  migrations: [],
  validate: isSettings,
};

/** Provisional `party` slice: compact Kindrel records, as the storage slice keeps them. */
export const PARTY_SLICE: SaveSlice<StorageState> = {
  ...storageSlice,
  key: 'party',
  version: 1,
  migrations: [],
};

/** Provisional `presets` slice. */
export const PRESETS_SLICE: SaveSlice<Presets> = {
  key: 'presets',
  version: 1,
  init: () => ({ expedition: [], championship: [] }),
  migrations: [],
  validate: (x): x is Presets => isObj(x) && Array.isArray(x.expedition) && Array.isArray(x.championship),
};

/** The trainer slice with the provisional profile field. */
export type TrainerWithProfile = TrainerState & { profile?: Profile };

export const SHELL_SLICES = [
  SETTINGS_SLICE,
  PARTY_SLICE,
  storageSlice,
  PRESETS_SLICE,
  TRAINER_SLICE,
  WALLET_SLICE,
  ENDGAME_SLICE,
] as const;

export function shellSaveSystem(storage: SaveStorage): SaveSystem {
  return createSaveSystem({ storage, slices: [...SHELL_SLICES], gameVersion: SHELL_GAME_VERSION });
}

/** Writes the shell state into a save game. */
export function writeGame(sys: SaveSystem, game: SaveGame, s: ShellState): void {
  sys.handle(game, SETTINGS_SLICE).set({ ...s.settings });
  sys.handle(game, PARTY_SLICE).set({ kindrels: s.party.map(writeStoredKindrel) });
  sys.handle(game, storageSlice).set({ kindrels: s.storage.map(writeStoredKindrel) });
  sys.handle(game, PRESETS_SLICE).set(structuredClone(s.presets));
  const trainer: TrainerWithProfile = { ...s.trainer, profile: { ...s.profile } };
  sys.handle(game, TRAINER_SLICE).set(trainer);
  sys.handle(game, WALLET_SLICE).set(structuredClone(s.wallet));
}

/** Reads a save game back into shell state (Kindrel records that fail to decode are skipped). */
export function readGame(sys: SaveSystem, game: SaveGame, db: ContentDb, base: ShellState): ShellState {
  const decode = (list: readonly string[]): Kindrel[] => {
    const out: Kindrel[] = [];
    for (const text of list) {
      try {
        const k = readStoredKindrel(text);
        if (db.forms.has(k.formId)) out.push(k);
      } catch {
        // A damaged record stays in the file; the screens skip it.
      }
    }
    return out;
  };
  const trainer = sys.handle(game, TRAINER_SLICE).get() as TrainerWithProfile;
  const { profile, ...ledger } = trainer;
  return {
    ...base,
    settings: { ...DEFAULT_SETTINGS, ...sys.handle(game, SETTINGS_SLICE).get() },
    wallet: sys.handle(game, WALLET_SLICE).get(),
    party: decode(sys.handle(game, PARTY_SLICE).get().kindrels),
    storage: decode(sys.handle(game, storageSlice).get().kindrels),
    presets: sys.handle(game, PRESETS_SLICE).get() as {
      expedition: PartyPreset[];
      championship: PartyPreset[];
    },
    trainer: ledger,
    profile: { ...DEFAULT_PROFILE, ...(profile ?? {}) },
  };
}

/** What a slot shows: trainer, region, play time, crests. */
export interface SlotSummary {
  slot: number;
  empty: boolean;
  failed?: boolean;
  name?: string;
  savedAt?: string;
  playMinutes?: number;
  crests?: number;
  party?: number;
}

export async function slotSummary(sys: SaveSystem, slot: number): Promise<SlotSummary> {
  const r = await sys.load(slot);
  if (r.status === 'empty') return { slot, empty: true };
  if (r.status === 'failed') return { slot, empty: false, failed: true };
  const t = sys.handle(r.game, TRAINER_SLICE).get() as TrainerWithProfile;
  return {
    slot,
    empty: false,
    name: t.profile?.name || '—',
    savedAt: r.envelope.savedAt,
    playMinutes: t.profile?.playMinutes ?? 0,
    crests: t.profile?.crests ?? 0,
    party: sys.handle(r.game, PARTY_SLICE).get().kindrels.length,
  };
}
