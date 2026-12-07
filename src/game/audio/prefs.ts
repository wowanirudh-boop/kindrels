/**
 * The player's sound levels (track A1): music and effects volume (0..100) and mute. The
 * playable slice has no settings save slice, so the levels are kept in their own small
 * localStorage entry; the shell's Options screen writes the same levels (and its own Settings
 * slice keeps music and effects there too). Every access is guarded: private windows and
 * blocked storage fall back to the defaults.
 */
import { DEFAULT_LEVELS, type MixLevels } from '../../platform/audio/mixer';

export const PREFS_KEY = 'kindrels.audio.v1';

export interface PrefStore {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}

function store(): PrefStore | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

const clamp = (v: unknown, d: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : d;

export function readPrefs(s: PrefStore | null = store()): MixLevels {
  try {
    const raw = s?.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_LEVELS };
    const x = JSON.parse(raw) as Partial<MixLevels>;
    return {
      music: clamp(x.music, DEFAULT_LEVELS.music),
      sfx: clamp(x.sfx, DEFAULT_LEVELS.sfx),
      muted: x.muted === true,
    };
  } catch {
    return { ...DEFAULT_LEVELS };
  }
}

export function writePrefs(levels: MixLevels, s: PrefStore | null = store()): void {
  try {
    s?.setItem(PREFS_KEY, JSON.stringify(levels));
  } catch {
    // Storage full or blocked: the levels still apply for this session.
  }
}
