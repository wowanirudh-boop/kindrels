/**
 * Play preferences for screens without the shell's Settings (track UX1): the in-world menu's
 * Options. Effectiveness hints follow owner decision m12 (shown once learned, with a setting
 * for always or never); text speed follows the kit's `TEXT_CPS` (3 is instant).
 *
 * Kept per browser in localStorage under one key; any storage failure falls back to the
 * defaults, so a private window still plays. `learnedMatchups` is the matchups the player has
 * seen this session, shared by every battle, so a hint learned in one battle shows in the next.
 */

export type HintPref = 'always' | 'learned' | 'off';
export type TextSpeedPref = 0 | 1 | 2 | 3;

export interface PlayPrefs {
  hints: HintPref;
  textSpeed: TextSpeedPref;
}

export const DEFAULT_PREFS: PlayPrefs = { hints: 'learned', textSpeed: 1 };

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
