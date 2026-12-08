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

export type HintPref = 'always' | 'learned' | 'off';
export type TextSpeedPref = 0 | 1 | 2 | 3;
/** Menu and title animation (track NEWGAME): reduced keeps only short fades. */
export type AnimationPref = 'full' | 'reduced';

export interface PlayPrefs {
  hints: HintPref;
  textSpeed: TextSpeedPref;
  animations: AnimationPref;
}

/** Hints default to always (UX1, GDD v0.61: the UI is measured against the MVP, which shows them). */
export const DEFAULT_PREFS: PlayPrefs = { hints: 'always', textSpeed: 1, animations: 'full' };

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
    animations: s.animations === 'reduced' ? 'reduced' : DEFAULT_PREFS.animations,
  };
  applyAnimations(cache.animations);
  return cache;
}

export function setPlayPrefs(patch: Partial<PlayPrefs>): PlayPrefs {
  cache = { ...playPrefs(), ...patch };
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(cache));
  } catch {
    // Storage blocked: the change lasts for this session only.
  }
  applyAnimations(cache.animations);
  return cache;
}

/**
 * Marks the page with the animation preference (`data-kr-anim` on <html>): the kit and the
 * title read it, so reduced motion applies to every screen.
 */
export function applyAnimations(a: AnimationPref): void {
  try {
    globalThis.document?.documentElement?.setAttribute('data-kr-anim', a);
  } catch {
    // No document (unit tests in Node).
  }
}

/** Matchups seen this session ("attack>def1/def2"), for `learned` hints across battles. */
export const learnedMatchups = new Set<string>();
