/**
 * What an agent believes about foes it cannot fully see (trainers-competition draft §3.2):
 * the revealed moves, plus guessed moves — the strongest same-type attack per type from the
 * form's learnset at its level. A form missing from the catalog (synthetic test forms, or a
 * catalog still being written) falls back to the strongest catalog attack of each of its
 * types within the learn tier its level reaches. Base stats come from the form when it is
 * known (a public fact of the field index), else the view's default prior.
 *
 * Everything here reads only public information: form, level, types and revealed moves.
 */
import type { BattleData, PublicKindrelView } from '../../contracts/battle';
import type { FormDef, StatKey } from '../../contracts/form';
import type { FormId, MoveId, TypeId } from '../../contracts/ids';
import type { MoveDef } from '../../contracts/move';
import { PRIOR_BASE_STAT, type ViewPriors } from '../battle/view';
import { learnTierAt } from '../progression/learnsets/tiers';
import { LOADOUT_SLOTS } from '../progression/library/loadout';
import { statsAt } from '../progression/stats';

/** Most moves a foe is believed to have (the loadout's move slots). */
export const BELIEVED_MOVES_MAX = LOADOUT_SLOTS.moves;

/** A move's rank for guessing: power × same-type bonus × accuracy. */
function rank(m: MoveDef, types: readonly TypeId[]): number {
  return m.power * (types.includes(m.type) ? 1.5 : 1) * ((m.accuracy ?? 100) / 100);
}

export interface Beliefs {
  /** Priors for the view helpers (`forecast`, previews, `determinize`). */
  readonly priors: ViewPriors;
  /** Revealed moves first, then guesses; at most `BELIEVED_MOVES_MAX`. */
  foeMoves(v: PublicKindrelView): readonly MoveId[];
  /** The guess alone (no revealed moves), for tests and the UI. */
  guessedMoves(formId: FormId, level: number, types: readonly TypeId[]): readonly MoveId[];
}

/**
 * Builds the belief model. `forms` is the form catalog (the game passes `CONTENT.forms`);
 * without it every foe uses the type fallback.
 */
export function makeBeliefs(data: BattleData, forms?: ReadonlyMap<FormId, FormDef>): Beliefs {
  const attacks = [...data.moves.values()].filter((m) => m.category !== 'status' && m.power > 0);
  const guessCache = new Map<string, readonly MoveId[]>();
  const statCache = new Map<string, Readonly<Record<StatKey, number>>>();
  /** Types seen per form, for `priors.moves` (which is given only the form and level). */
  const seenTypes = new Map<FormId, readonly TypeId[]>();

  const guessedMoves = (formId: FormId, level: number, types: readonly TypeId[]): readonly MoveId[] => {
    const key = `${formId}@${level}@${types.join('/')}`;
    const hit = guessCache.get(key);
    if (hit) return hit;
    const form = forms?.get(formId);
    const pool: MoveDef[] = [];
    if (form) {
      for (const e of form.learnset) {
        const m = data.moves.get(e.moveId);
        if (m && e.level <= level && m.category !== 'status' && m.power > 0) pool.push(m);
      }
    } else {
      const tier = learnTierAt(level);
      for (const m of attacks) if (m.learnTier <= tier) pool.push(m);
    }
    const ts = form ? form.types : types;
    const out: MoveId[] = [];
    for (const t of ts) {
      let best: MoveDef | null = null;
      for (const m of pool)
        if (
          m.type === t &&
          (best === null ||
            rank(m, ts) > rank(best, ts) ||
            (rank(m, ts) === rank(best, ts) && m.id < best.id))
        )
          best = m;
      if (best && !out.includes(best.id)) out.push(best.id);
    }
    guessCache.set(key, out);
    return out;
  };

  const priors: ViewPriors = {
    stats(formId, level) {
      const key = `${formId}@${level}`;
      let s = statCache.get(key);
      if (!s) {
        const b = PRIOR_BASE_STAT;
        s = statsAt(forms?.get(formId)?.base ?? { hp: b, atk: b, def: b, spa: b, spd: b, spe: b }, level);
        statCache.set(key, s);
      }
      return s;
    },
    moves(formId, level) {
      return guessedMoves(formId, level, forms?.get(formId)?.types ?? seenTypes.get(formId) ?? []);
    },
  };

  return {
    priors,
    guessedMoves,
    foeMoves(v) {
      if (!seenTypes.has(v.formId)) seenTypes.set(v.formId, v.types);
      const out: MoveId[] = v.revealedMoves.filter((m) => data.moves.has(m));
      if (out.length >= BELIEVED_MOVES_MAX) return out.slice(0, BELIEVED_MOVES_MAX);
      for (const m of guessedMoves(v.formId, v.level, v.types))
        if (!out.includes(m) && out.length < BELIEVED_MOVES_MAX) out.push(m);
      return out;
    },
  };
}
