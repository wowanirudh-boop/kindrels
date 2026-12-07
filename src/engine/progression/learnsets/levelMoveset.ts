/**
 * NPC movesets (creatures-progression draft §3.7): the equipped moves of an NPC form at a
 * level, chosen from the learnset at or below that level. It covers as many attacking types
 * as it can with the strongest move of each (same-type moves count ×1.5), keeps a little
 * room for status moves, and from kit tier `NPC_EXTRA_MIN_KIT_TIER` swaps in one move from
 * the form's `npcExtras`. The count is the loadout's move slot count (owner answer M1a: 4).
 */
import type { ContentDb } from '../../../contracts/content';
import type { FormDef } from '../../../contracts/form';
import type { FormId, MoveId } from '../../../contracts/ids';
import type { LevelMoveset } from '../../../contracts/kindrel';
import type { MoveDef } from '../../../contracts/move';
import type { KitTier } from '../../../contracts/trainer';
import { canUse } from '../library/library';
import { LOADOUT_SLOTS, type LoadoutSlots } from '../library/loadout';

/** From this kit tier an NPC adds one move from the form's `npcExtras`. */
export const NPC_EXTRA_MIN_KIT_TIER: KitTier = 3;
/**
 * At most this many status moves in an NPC moveset (1 of the 4 slots, owner answer M1a, so
 * the set stays mostly attacks; it was 2 of 6).
 */
export const NPC_MAX_STATUS_MOVES = 1;
/** Same-type bonus used when ranking moves (combat's STAB). */
const STAB = 1.5;

function rankValue(form: FormDef, m: MoveDef): number {
  return m.power * (form.types.includes(m.type) ? STAB : 1) * ((m.accuracy ?? 100) / 100);
}

/** The moveset of `form` at `level` for an NPC of `kitTier`. */
export function levelMovesetFor(
  form: FormDef,
  level: number,
  kitTier: KitTier,
  moves: ReadonlyMap<string, MoveDef>,
  slots: LoadoutSlots = LOADOUT_SLOTS,
): MoveId[] {
  const known: MoveDef[] = [];
  for (const e of form.learnset) {
    const m = moves.get(e.moveId);
    if (e.level <= level && m && canUse(form, m) && !known.includes(m)) known.push(m);
  }
  // Strongest first; later-learned first among equals (newer moves are usually better).
  const attacks = known
    .filter((m) => m.category !== 'status')
    .map((m, i) => ({ m, v: rankValue(form, m), i }))
    .sort((a, b) => b.v - a.v || b.i - a.i)
    .map((x) => x.m);
  const statuses = known.filter((m) => m.category === 'status').reverse();

  const out: MoveDef[] = [];
  const room = slots.moves;
  const attackRoom = Math.max(1, room - Math.min(NPC_MAX_STATUS_MOVES, statuses.length));
  for (const m of attacks) if (out.length < attackRoom && !out.some((o) => o.type === m.type)) out.push(m);
  for (const m of statuses.slice(0, NPC_MAX_STATUS_MOVES)) if (out.length < room) out.push(m);
  for (const m of attacks) if (out.length < room && !out.includes(m)) out.push(m);

  if (kitTier >= NPC_EXTRA_MIN_KIT_TIER) {
    const extra = (form.npcExtras ?? [])
      .map((id) => moves.get(id))
      .find((m): m is MoveDef => m !== undefined && canUse(form, m) && !out.includes(m));
    if (extra) {
      if (out.length >= room) out.pop();
      out.push(extra);
    }
  }
  return out.map((m) => m.id);
}

/** Binds `LevelMoveset` to a content database (the contract's factory). */
export function makeLevelMoveset(
  db: Pick<ContentDb, 'forms' | 'moves'>,
  slots: LoadoutSlots = LOADOUT_SLOTS,
): LevelMoveset {
  return (formId: FormId, level: number, kitTier: KitTier) => {
    const form = db.forms.get(formId);
    if (!form) throw new RangeError(`unknown form "${formId}"`);
    return levelMovesetFor(form, level, kitTier, db.moves, slots);
  };
}
