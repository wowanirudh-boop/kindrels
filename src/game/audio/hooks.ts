/**
 * One-call hooks for the scenes (track A1), so each call site in shared files is one line.
 */
import type { BattleEvent } from '../../contracts/battle';
import type { AreaKind } from '../../contracts/world';
import { gameAudio } from '.';
import { LOW_HP_FRACTION, type RegionOrHub } from './themes';

// ---- overworld ----------------------------------------------------------------------------

/** Minimum gap between two bump sounds while the player keeps walking into a wall, ms. */
export const BUMP_GAP_MS = 320;
let lastBump = Number.NEGATIVE_INFINITY;

export const worldAudio = {
  /** The area shown now (scene start, every transition): its theme; a door sound off seams. */
  area(meta: { regionId: RegionOrHub; kind: AreaKind }, via?: 'seam' | 'warp' | 'gate'): void {
    if (via === 'warp' || via === 'gate') gameAudio().sfx('door');
    gameAudio().area(meta);
  },
  step(e: { kind: string }): void {
    if (e.kind === 'ledge') gameAudio().sfx('ledge');
  },
  blocked(e: { reason: string }, nowMs: number = performance.now()): void {
    // A boarding prompt (PERFBAL) is a question, not a bump.
    if (e.reason === 'edge' || e.reason === 'board' || nowMs - lastBump < BUMP_GAP_MS) return;
    lastBump = nowMs;
    gameAudio().sfx('bump');
  },
};

// ---- battle -------------------------------------------------------------------------------

/** The effect a battle event makes, if any (pure; tests use it). */
export function battleEventSfx(
  e: BattleEvent,
): { kind: 'hit'; eff: number } | { kind: 'faint' } | { kind: 'capture'; caught: boolean } | null {
  if (e.kind === 'damage')
    return { kind: 'hit', eff: typeof e.effectiveness === 'number' ? e.effectiveness : 1 };
  if (e.kind === 'immune') return { kind: 'hit', eff: 0 };
  if (e.kind === 'faint') return { kind: 'faint' };
  if (e.kind === 'capture') return { kind: 'capture', caught: e.caught === true };
  return null;
}

/** Plays a battle event's effect (called as each event is shown). */
export function battleEventAudio(e: BattleEvent): void {
  const s = battleEventSfx(e);
  if (!s) return;
  const a = gameAudio();
  if (s.kind === 'hit') a.hit(s.eff);
  else if (s.kind === 'faint') a.sfx('faint');
  else a.capture(s.caught);
}

/** Whether any of the player's active Kindrels is low (alive, at or under the warning share). */
export function isLowHp(slots: readonly ({ hp: number; maxHp: number } | null | undefined)[]): boolean {
  return slots.some((d) => !!d && d.hp > 0 && d.maxHp > 0 && d.hp / d.maxHp <= LOW_HP_FRACTION);
}

/** Turns the low-HP loop on or off from the player's active slots. */
export function lowHpAudio(slots: readonly ({ hp: number; maxHp: number } | null | undefined)[]): void {
  gameAudio().lowHp(isLowHp(slots));
}

// ---- after a battle -----------------------------------------------------------------------

/** The level-up sound when the post-battle report says a Kindrel grew. */
export function afterBattleAudio(after: { lines: readonly string[] }): void {
  if (after.lines.some((l) => / grew to level \d+/.test(l))) gameAudio().sfx('levelUp');
}

// ---- growth (track UX-W2) -----------------------------------------------------------------

/** Minimum gap between two XP ticks, ms (a fast fill stays a patter, not a buzz). */
export const XP_TICK_GAP_MS = 45;
let lastTick = Number.NEGATIVE_INFINITY;

/** The growth moments' sounds: the XP bar's tick, the level-up and the evolution swell. */
export const growthAudio = {
  tick(nowMs: number = performance.now()): void {
    if (nowMs - lastTick < XP_TICK_GAP_MS) return;
    lastTick = nowMs;
    gameAudio().sfx('menuMove');
  },
  levelUp(): void {
    gameAudio().sfx('levelUp');
  },
  evolution(): void {
    gameAudio().sfx('evolution');
  },
  /** A new catalog entry: the capture chime. */
  newEntry(): void {
    gameAudio().sfx('captureSuccess');
  },
};
