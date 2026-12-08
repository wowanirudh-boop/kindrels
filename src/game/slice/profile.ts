/**
 * The player's profile (track NEWGAME): the name chosen at new game, the difficulty and the
 * play time. It rides in the `trainer` save slice as a `profile` field next to the trainer
 * ledger, as the shell screens' provisional profile does (src/game/ui/screens/shell/saves.ts),
 * until the trainer contract carries one; the slice stays at version 1.
 *
 * Old saves: a save written before this slice was part of the playable game has no `trainer`
 * slice, and loads with `init()`: the name "Traveller", Normal, no play time, and `named` false,
 * so the title offers once to set the name on Continue (`needsName`).
 */

import type { SaveSlice } from '../../contracts/save';
import { DIFFICULTIES, type Difficulty, type TrainerState } from '../../contracts/trainer';
import type { WalkTracker } from '../../engine/progression/ep/ep';
import { emptyLedger } from '../../engine/trainers/ledger';
import { isPlayerClasses, type PlayerClasses } from '../trainer/playerClass';
import { isTrainerState, TRAINER_SLICE } from '../trainer/trainerSlice';
import { isWalkTracker } from './exploreEp';

/** A player name is at most this many characters. */
export const NAME_MAX = 12;
/** The name an old save (or a skipped new-game flow) gets. */
export const DEFAULT_PLAYER_NAME = 'Traveller';
/** The difficulty recommended on the new-game step, and an old save's. */
export const DEFAULT_DIFFICULTY: Difficulty = 'normal';

export interface PlayerProfile {
  name: string;
  /** False until the player has chosen the name (an old save's default "Traveller"). */
  named: boolean;
  difficulty: Difficulty;
  /** Play time in whole seconds, folded in at every save. */
  playSeconds: number;
}

/**
 * The trainer slice as the game keeps it: T19's ledger, the player's profile (track NEWGAME) and
 * the walking-EP tracker of the current region visit (track EVO; absent in older saves).
 */
export type TrainerWithPlayer = TrainerState & {
  profile?: PlayerProfile;
  explore?: WalkTracker;
  /** Track CLASS: the player's class choices. */
  classes?: PlayerClasses;
};

export const DEFAULT_PROFILE: Readonly<PlayerProfile> = Object.freeze({
  name: DEFAULT_PLAYER_NAME,
  named: false,
  difficulty: DEFAULT_DIFFICULTY,
  playSeconds: 0,
});

export function isPlayerProfile(x: unknown): x is PlayerProfile {
  const p = x as PlayerProfile | null;
  return (
    typeof p === 'object' &&
    p !== null &&
    typeof p.name === 'string' &&
    p.name.length > 0 &&
    p.name.length <= NAME_MAX &&
    typeof p.named === 'boolean' &&
    (DIFFICULTIES as readonly unknown[]).includes(p.difficulty) &&
    Number.isInteger(p.playSeconds) &&
    p.playSeconds >= 0
  );
}

/** The profile of a trainer slice: the stored one, or the defaults when it has none. */
export function profileOf(t: TrainerWithPlayer): PlayerProfile {
  return isPlayerProfile(t.profile) ? { ...t.profile } : { ...DEFAULT_PROFILE };
}

/**
 * The `trainer` slice as the playable game registers it: the trainer ledger with the profile.
 * Same key and version as T19's `TRAINER_SLICE`; the profile is optional, so its saves load.
 */
export const PLAYER_SLICE: SaveSlice<TrainerWithPlayer> = {
  ...TRAINER_SLICE,
  init: () => ({ ledger: emptyLedger(), profile: { ...DEFAULT_PROFILE } }),
  validate: (x: unknown): x is TrainerWithPlayer =>
    isTrainerState(x) &&
    ((x as TrainerWithPlayer).profile === undefined || isPlayerProfile((x as TrainerWithPlayer).profile)) &&
    ((x as TrainerWithPlayer).explore === undefined || isWalkTracker((x as TrainerWithPlayer).explore)) &&
    ((x as TrainerWithPlayer).classes === undefined || isPlayerClasses((x as TrainerWithPlayer).classes)),
};

// ---- Names --------------------------------------------------------------------------------

/** The names offered as chips on the name step. */
export const NAME_SUGGESTIONS: readonly string[] = [
  'Juniper',
  'Tomas',
  'Amara',
  'Kenji',
  'Priya',
  'Rowan',
  'Leilani',
  'Idris',
];

/** "Surprise me" rolls from these: given names from many languages and places. */
export const SURPRISE_NAMES: readonly string[] = [
  'Aiyana',
  'Bodhi',
  'Chidi',
  'Dalia',
  'Eamon',
  'Farida',
  'Gaspard',
  'Hana',
  'Inti',
  'Jarrah',
  'Kofi',
  'Lumi',
  'Mateo',
  'Nalani',
  'Oskar',
  'Paloma',
  'Quinn',
  'Rania',
  'Soren',
  'Tala',
  'Uri',
  'Valentina',
  'Wiremu',
  'Xiomara',
  'Yusuf',
  'Zuri',
  'Anouk',
  'Bastian',
  'Celeste',
  'Darius',
  'Esme',
  'Femi',
  'Greta',
  'Hiro',
  'Imani',
  'Joaquin',
  'Lior',
  'Mireille',
  'Nikhil',
  'Odalys',
  'Pania',
  'Ravi',
  'Saoirse',
  'Tendai',
  'Yara',
  'Zeynep',
];

/** Letters (any script), digits, spaces and a few marks; anything else is dropped. */
const NAME_CHAR = /[\p{L}\p{M}\p{N} '’.-]/u;

/** A typed name tidied: unknown characters dropped, spaces collapsed, at most `NAME_MAX`. */
export function cleanName(raw: string): string {
  const kept = [...raw].filter((c) => NAME_CHAR.test(c)).join('');
  return [...kept.replace(/\s+/g, ' ').trimStart()].slice(0, NAME_MAX).join('');
}

/** A small guard against the commonest English swear words (whole words only). */
const BLOCKED = new Set(['fuck', 'shit', 'cunt', 'bitch', 'whore', 'slut', 'nazi', 'cock', 'piss', 'twat']);

/** Why a name cannot be used, or null when it can. The name is trimmed first. */
export function nameProblem(raw: string): string | null {
  const name = cleanName(raw).trim();
  if (!name) return 'Type a name or pick one.';
  if (!/[\p{L}\p{N}]/u.test(name)) return 'A name needs at least one letter.';
  const words = name.toLowerCase().split(/[^\p{L}\p{N}]+/u);
  if (words.some((w) => BLOCKED.has(w))) return 'Please choose another name.';
  return null;
}

/** A name from `SURPRISE_NAMES` other than `not`, picked with `random` (0 ≤ r < 1). */
export function surpriseName(random: () => number, not = ''): string {
  const pool = SURPRISE_NAMES.filter((n) => n !== not);
  return pool[Math.floor(random() * pool.length) % pool.length] as string;
}

/** Play time as "12 min" or "3 h 05 min". */
export function formatPlayTime(seconds: number): string {
  const m = Math.floor(Math.max(0, seconds) / 60);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
}

// ---- Difficulty ---------------------------------------------------------------------------

export const DIFFICULTY_INFO: Readonly<Record<Difficulty, { name: string; about: string }>> = {
  casual: {
    name: 'Casual',
    about: 'Trainers battle simply and bring plainer teams. For the story and exploring.',
  },
  normal: {
    name: 'Normal',
    about: 'A fair challenge: trainers plan their moves and build sensible teams.',
  },
  hard: {
    name: 'Hard',
    about: 'Trainers think a step ahead and bring better-built teams.',
  },
  master: {
    name: 'Master',
    about: 'Trainers use their best tactics and strongest builds. Mistakes cost.',
  },
};
