/**
 * Play preferences for screens without the shell's Settings (track UX1): the in-world menu's
 * Options. Effectiveness hints: the setting m12 asked for (always, once learned, never), with
 * "always" as the default since GDD v0.61 (the UI is measured against the MVP's, which always
 * shows them); text speed follows the kit's `TEXT_CPS` (3 is instant).
 *
 * Kept per browser in localStorage under one key; any storage failure falls back to the
 * defaults, so a private window still plays. `learnedMatchups` is the matchups the player has
 * seen this session, shared by every battle, so a hint learned in one battle shows in the next.
 */

import { DIFFICULTIES, type Difficulty } from '../../contracts/trainer';

export type HintPref = 'always' | 'learned' | 'off';
export type TextSpeedPref = 0 | 1 | 2 | 3;
/** Battle pacing (UX-W1): normal, twice as fast, or skip the staged animations (and run at 4×). */
export type BattleSpeedPref = 1 | 2 | 'skip';
/** Text size (UX-W1): the kit's `textScale`. */
export type TextScalePref = 1 | 1.25 | 1.5;

export interface PlayPrefs {
  hints: HintPref;
  textSpeed: TextSpeedPref;
  /** GDD R01: chosen before starting, changeable any time outside a battle. */
  difficulty: Difficulty;
  battleSpeed: BattleSpeedPref;
  /** Staged battle animations (moves, hits); off draws the battle with `motion: 'minimal'`. */
  battleAnims: boolean;
  textScale: TextScalePref;
}

/** Hints default to always (UX1, GDD v0.61: the UI is measured against the MVP, which shows them). */
export const DEFAULT_PREFS: PlayPrefs = {
  hints: 'always',
  textSpeed: 1,
  difficulty: 'normal',
  battleSpeed: 1,
  battleAnims: true,
  textScale: 1,
};

/** The battle's speed multiplier for a pacing preference (skip runs the lines at 4×). */
export function battleSpeedFactor(p: BattleSpeedPref): number {
  return p === 'skip' ? 4 : p;
}

/** The battle's motion for the preferences: skip or animations off draw no staged effects. */
export function battleMotion(p: Pick<PlayPrefs, 'battleSpeed' | 'battleAnims'>): 'full' | 'minimal' {
  return p.battleSpeed === 'skip' || !p.battleAnims ? 'minimal' : 'full';
}

const KEY = 'kindrels.prefs.v1';

let cache: PlayPrefs | null = null;

function readStored(): Partial<PlayPrefs> {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    return raw ? (JSON.parse(raw) as Partial<PlayPrefs>) : {};
  } catch {
    return {};
  }
}

/** The current preferences (defaults for anything missing or invalid). */
export function playPrefs(): PlayPrefs {
  if (cache) return cache;
  const s = readStored();
  cache = {
    hints: s.hints === 'always' || s.hints === 'off' || s.hints === 'learned' ? s.hints : DEFAULT_PREFS.hints,
    textSpeed:
      s.textSpeed === 0 || s.textSpeed === 1 || s.textSpeed === 2 || s.textSpeed === 3
        ? s.textSpeed
        : DEFAULT_PREFS.textSpeed,
    difficulty: DIFFICULTIES.includes(s.difficulty as Difficulty)
      ? (s.difficulty as Difficulty)
      : DEFAULT_PREFS.difficulty,
    battleSpeed:
      s.battleSpeed === 1 || s.battleSpeed === 2 || s.battleSpeed === 'skip'
        ? s.battleSpeed
        : DEFAULT_PREFS.battleSpeed,
    battleAnims: typeof s.battleAnims === 'boolean' ? s.battleAnims : DEFAULT_PREFS.battleAnims,
    textScale:
      s.textScale === 1 || s.textScale === 1.25 || s.textScale === 1.5
        ? s.textScale
        : DEFAULT_PREFS.textScale,
  };
  return cache;
}

export function setPlayPrefs(patch: Partial<PlayPrefs>): PlayPrefs {
  cache = { ...playPrefs(), ...patch };
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(cache));
  } catch {
    // Storage blocked: the change lasts for this session only.
  }
  return cache;
}

/** Matchups seen this session ("attack>def1/def2"), for `learned` hints across battles. */
export const learnedMatchups = new Set<string>();
