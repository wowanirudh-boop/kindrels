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
/** Battle pacing (UX-W1): normal, twice as fast, or skip the staged animations (and run at 4×). */
export type BattleSpeedPref = 1 | 2 | 'skip';
/** Text size (UX-W1): the kit's `textScale`. */
export type TextScalePref = 1 | 1.25 | 1.5;
/** Menu and title animation (track NEWGAME): reduced keeps only short fades. */
export type AnimationPref = 'full' | 'reduced';

export interface PlayPrefs {
  hints: HintPref;
  textSpeed: TextSpeedPref;
  battleSpeed: BattleSpeedPref;
  /** Staged battle animations (moves, hits); off draws the battle with `motion: 'minimal'`. */
  battleAnims: boolean;
  textScale: TextScalePref;
  animations: AnimationPref;
  /** The switch offer in trainer battles (owner direction v0.64; on by default). */
  switchOffer: boolean;
  /**
   * The per-battle combo cap (GDD v0.57, v0.60: a switch, off by default): the most combos
   * each side may resolve in one battle; 0 is off (no cap).
   */
  comboCap: ComboCapPref;
  /**
   * Always run on the overworld (track FIX-MOVEMENT; off by default): the player runs without
   * holding Run, and holding Run walks.
   */
  alwaysRun: boolean;
  /**
   * After a catch, open the name editor every time (FIX-DIALOGUE; off by default: the catch
   * summary offers a Nickname button and Continue skips it).
   */
  nicknameAsk: boolean;
}

/** Combo cap choices: 0 is off. */
export const COMBO_CAP_CHOICES = [0, 1, 2, 3] as const;
export type ComboCapPref = (typeof COMBO_CAP_CHOICES)[number];

/** The battle feature option for a combo cap preference (none when off). */
export function comboCapOption(cap: ComboCapPref): { comboCap?: number } {
  return cap > 0 ? { comboCap: cap } : {};
}

/**
 * Hints default to always (UX1, GDD v0.61: the UI is measured against the MVP, which shows them).
 * Difficulty is not a device preference: it lives in the save (MERGE-NG ruling 1).
 */
export const DEFAULT_PREFS: PlayPrefs = {
  hints: 'always',
  textSpeed: 1,
  battleSpeed: 1,
  battleAnims: true,
  textScale: 1,
  animations: 'full',
  switchOffer: true,
  comboCap: 0,
  alwaysRun: false,
  nicknameAsk: false,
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
    battleSpeed:
      s.battleSpeed === 1 || s.battleSpeed === 2 || s.battleSpeed === 'skip'
        ? s.battleSpeed
        : DEFAULT_PREFS.battleSpeed,
    battleAnims: typeof s.battleAnims === 'boolean' ? s.battleAnims : DEFAULT_PREFS.battleAnims,
    textScale:
      s.textScale === 1 || s.textScale === 1.25 || s.textScale === 1.5
        ? s.textScale
        : DEFAULT_PREFS.textScale,
    animations: s.animations === 'reduced' ? 'reduced' : DEFAULT_PREFS.animations,
    switchOffer: typeof s.switchOffer === 'boolean' ? s.switchOffer : DEFAULT_PREFS.switchOffer,
    comboCap: (COMBO_CAP_CHOICES as readonly unknown[]).includes(s.comboCap)
      ? (s.comboCap as ComboCapPref)
      : DEFAULT_PREFS.comboCap,
    alwaysRun: typeof s.alwaysRun === 'boolean' ? s.alwaysRun : DEFAULT_PREFS.alwaysRun,
    nicknameAsk: typeof s.nicknameAsk === 'boolean' ? s.nicknameAsk : DEFAULT_PREFS.nicknameAsk,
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
