/**
 * NPC movesets (creatures-progression draft §3.7): the equipped moves of an NPC form at a
 * level, chosen from the learnset at or below that level. It covers as many attacking types
 * as it can with the strongest move of each (same-type moves count ×1.5), keeps a little
 * room for status moves, and from kit tier `NPC_EXTRA_MIN_KIT_TIER` swaps in one move from
 * the form's `npcExtras`. The count is the loadout's move slot count (owner answer M1a: 4).
 *
 * An attack's rank (T25b, balance proposal P1) is power × own-type bonus × accuracy × the
 * form's matching attacking stat ÷ its higher attacking stat, so a physical form prefers a
 * physical own-type attack to a slightly stronger special one. Ties keep the later-learned move.
 *
 * The status slot (T25b, balance proposal P4) takes the status move the AI is likeliest to use
 * (`npcStatusUse`), and none that the AI never uses: that slot goes to another attack instead.
 */
import type { ContentDb } from '../../../contracts/content';
import type { FormDef } from '../../../contracts/form';
import type { FormId, MoveId } from '../../../contracts/ids';
import type { LevelMoveset } from '../../../contracts/kindrel';
import type { MoveDef } from '../../../contracts/move';
import type { KitTier } from '../../../contracts/trainer';
import { isBattleWeather, isSideConditionId, SIDE_CONDITIONS, WEATHER_TYPE_MUL } from '../../battle/field';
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

/** How well `form` uses a move of `category`: its matching attacking stat ÷ its higher one (0–1). */
export function attackStatFit(form: FormDef, category: MoveDef['category']): number {
  const hi = Math.max(form.base.atk, form.base.spa, 1);
  if (category === 'physical') return form.base.atk / hi;
  if (category === 'special') return form.base.spa / hi;
  return 1;
}

/**
 * How often the AI uses a status move on `form` (T25b, measured in the balance harness's team
 * battles): 2 = often (healing, curing, stamina: 18–100% of battles carried), 1 = sometimes
 * (raising its stronger attacking stat, a screen, a weather that boosts its own type, inflicting
 * a status: 1–5%), 0 = practically never (terrain, defensive raises, Following Wind, hazards,
 * stamina drain, and anything else: under 1%, and a mirror test showed that valuing them more
 * does not win more). Used only to choose an NPC's status move.
 */
export function npcStatusUse(form: FormDef, m: MoveDef): 0 | 1 | 2 {
  let use: 0 | 1 | 2 = 0;
  const strong = form.base.atk >= form.base.spa ? 'atk' : 'spa';
  for (const e of m.effects) {
    const self = e.self === true || m.target === 'self';
    if (e.kind === 'heal' || e.kind === 'cure' || e.kind === 'restoreStamina') return 2;
    if (e.kind === 'stages' && self && (e.by as number) > 0 && e.stat === strong) use = 1;
    else if (e.kind === 'inflict' || e.kind === 'volatile') use = 1;
    else if (
      e.kind === 'sideCondition' &&
      isSideConditionId(e.condition) &&
      SIDE_CONDITIONS[e.condition].screen
    )
      use = 1;
    else if (e.kind === 'weather' && isBattleWeather(e.weather)) {
      const mul = WEATHER_TYPE_MUL[e.weather];
      if (form.types.some((t) => (mul[t] ?? 1) > 1)) use = 1;
    }
  }
  return use;
}

/** The rank of an attack for `form` (see the module note). */
export function attackRankValue(form: FormDef, m: MoveDef): number {
  return (
    m.power *
    (form.types.includes(m.type) ? STAB : 1) *
    ((m.accuracy ?? 100) / 100) *
    attackStatFit(form, m.category)
  );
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
    .map((m, i) => ({ m, v: attackRankValue(form, m), i }))
    .sort((a, b) => b.v - a.v || b.i - a.i)
    .map((x) => x.m);
  // Likeliest to be used first; later-learned first among equals. Unused ones only fill gaps.
  const statuses = known
    .filter((m) => m.category === 'status')
    .map((m, i) => ({ m, u: npcStatusUse(form, m), i }))
    .sort((a, b) => b.u - a.u || b.i - a.i);
  const usable = statuses.filter((x) => x.u > 0).map((x) => x.m);

  const out: MoveDef[] = [];
  const room = slots.moves;
  const attackRoom = Math.max(1, room - Math.min(NPC_MAX_STATUS_MOVES, usable.length));
  for (const m of attacks) if (out.length < attackRoom && !out.some((o) => o.type === m.type)) out.push(m);
  for (const m of usable.slice(0, NPC_MAX_STATUS_MOVES)) if (out.length < room) out.push(m);
  for (const m of attacks) if (out.length < room && !out.includes(m)) out.push(m);
  for (const { m } of statuses) if (out.length < room && !out.includes(m)) out.push(m);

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
