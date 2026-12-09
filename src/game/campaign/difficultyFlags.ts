/**
 * Difficulty-only trainers in the world (owner decision v0.76, GDD §20; track DIFFICULTY). A
 * trainer with `TrainerDef.difficulties` stands in the world only on those difficulties. The game
 * mirrors the chosen difficulty into flags (`difficulty-<d>`, exactly one true), so the world's
 * existing presence rule (an NPC's `when`, track TOWNLIFE-CORE) and the trainer's triggers hide it
 * on every other difficulty, and a difficulty change outside battle applies at once.
 */
import type { FlagId } from '../../contracts/ids';
import { DIFFICULTIES, type Difficulty, type TrainerDef } from '../../contracts/trainer';
import type { FlagState } from '../../contracts/world';

/** The flag that is true while the game plays on `d`. */
export function difficultyFlag(d: Difficulty): FlagId {
  return `difficulty-${d}` as FlagId;
}

/** The flags for playing on `d`: its own true, the other three false. */
export function difficultyFlags(d: Difficulty): Record<FlagId, boolean> {
  const out = {} as Record<FlagId, boolean>;
  for (const x of DIFFICULTIES) out[difficultyFlag(x)] = x === d;
  return out;
}

/** True when `flags` already say the game plays on `d`. */
export function difficultyFlagsMatch(flags: FlagState, d: Difficulty): boolean {
  return DIFFICULTIES.every((x) => Boolean(flags[difficultyFlag(x)]) === (x === d));
}

/**
 * The flag expression under which a trainer is in the world: undefined (always) without
 * `difficulties`, else true on any of its difficulties.
 */
export function trainerWhen(def: Pick<TrainerDef, 'difficulties'>): string | undefined {
  if (def.difficulties === undefined) return undefined;
  if (def.difficulties.length === 0) return 'false';
  return def.difficulties.map((d) => difficultyFlag(d)).join(' || ');
}
