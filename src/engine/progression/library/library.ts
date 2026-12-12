/**
 * The permanent move library and the equipped loadout (design document §14 v0.27, v0.30;
 * creatures-progression draft §3.7; REVIEW.md C6).
 *
 * Moves stay in the library for good; incompatible ones (after an evolution changed the
 * anatomy) stay but cannot be equipped. Equip changes happen outside battle only and are
 * refused while a championship stage lock is set (§5 v0.10). Every function returns a new
 * Kindrel; none mutates its input.
 */
import type { ContentDb } from '../../../contracts/content';
import type { FormDef } from '../../../contracts/form';
import type { ComboId, MoveId } from '../../../contracts/ids';
import type { Kindrel, Loadout } from '../../../contracts/kindrel';
import type { EquippedMove, LibraryEntry, MoveDef } from '../../../contracts/move';
import type { ChampionshipProgress } from '../../../contracts/trainer';
import type { LockReason, Result } from '../../../contracts/ui';
import { dragonTerraCompatible } from '../ability';
import { COMBO_MIN_COMPONENT_RANK, comboPairProblem } from '../combos/rules';
import { LOADOUT_SLOTS, type LoadoutSlots } from './loadout';
import { masteryRank, toEquippedMove } from './mastery';

/** Where a library change is being made. */
export interface LibraryContext {
  /** True during a battle: no library or loadout changes. */
  inBattle: boolean;
  /** True inside an endurance stage (High Council, final stage): loadouts are locked. */
  stageLocked: boolean;
}

/** The context outside battle, from the championship progress (null when not in one). */
export function libraryContext(
  championship: Pick<ChampionshipProgress, 'locked'> | null,
  inBattle = false,
): LibraryContext {
  return { inBattle, stageLocked: championship?.locked ?? false };
}

const refuse = <T>(code: LockReason['code'], text: string): Result<T, LockReason> => ({
  ok: false,
  error: { code, text },
});

/** The first lock that forbids changing the loadout, or null. */
export function loadoutLock(ctx: LibraryContext): LockReason | null {
  if (ctx.stageLocked)
    return { code: 'championshipStage', text: 'Moves are locked until this stage is over.' };
  if (ctx.inBattle) return { code: 'inBattle', text: 'Moves cannot be changed during a battle.' };
  return null;
}

/** C21: a form can use a move when it has every anatomy tag the move requires. */
export function canUse(
  form: Pick<FormDef, 'anatomy'> & Partial<Pick<FormDef, 'types' | 'familyId'>>,
  move: Pick<MoveDef, 'requires'> & Partial<Pick<MoveDef, 'type'>>,
): boolean {
  return (
    !(move.type === 'terra' && !dragonTerraCompatible(form)) &&
    move.requires.every((tag) => form.anatomy.includes(tag))
  );
}

export function libraryEntry(k: Pick<Kindrel, 'library'>, moveId: MoveId): LibraryEntry | undefined {
  return k.library.find((e) => e.moveId === moveId);
}

/**
 * Adds a move to the library at mastery 0 and drops it from `ready`. A move already known is
 * left as it is (mastery is never reset). Learning is a library change, so it is refused in
 * battle; the championship lock applies to the loadout only.
 */
export function learnMove(k: Kindrel, moveId: MoveId, ctx: LibraryContext): Result<Kindrel, LockReason> {
  if (ctx.inBattle) return refuse('inBattle', 'Moves cannot be learned during a battle.');
  const ready = k.ready.filter((id) => id !== moveId);
  if (libraryEntry(k, moveId)) return { ok: true, value: { ...k, ready } };
  return { ok: true, value: { ...k, ready, library: [...k.library, { moveId, masteryPts: 0 }] } };
}

/** The loadout padded or checked to exactly the slot counts (trailing nulls). */
export function emptyLoadout(slots: LoadoutSlots = LOADOUT_SLOTS): Loadout {
  return { moves: Array(slots.moves).fill(null), combos: Array(slots.combos).fill(null) };
}

function pad<T>(list: readonly (T | null)[], n: number): (T | null)[] {
  return [...list, ...Array(Math.max(0, n - list.length)).fill(null)];
}

type Db = Pick<ContentDb, 'forms' | 'moves'>;

/**
 * Why a combo the Kindrel owns cannot be equipped by its current form, or null: both
 * components in the library at the combo tier's mastery rank and usable by the form, and an
 * allowed pair (owner answer M1b; a combo made under older rules stays owned but cannot be
 * equipped).
 */
export function comboUsableProblem(k: Kindrel, comboId: ComboId, db: Db): string | null {
  const combo = k.combos.find((c) => c.comboId === comboId);
  if (!combo) return `it does not know the combo "${comboId}"`;
  const form = db.forms.get(k.formId);
  const minRank = COMBO_MIN_COMPONENT_RANK[combo.tier];
  for (const id of combo.components) {
    const move = db.moves.get(id);
    const entry = libraryEntry(k, id);
    if (!move || !entry) return `${combo.name} needs ${move?.name ?? id} in its library`;
    if (form && !canUse(form, move)) return `${combo.name} needs ${move.name}, which this form cannot use`;
    if (masteryRank(entry.masteryPts) < minRank)
      return `${combo.name} needs ${move.name} at mastery rank ${minRank}`;
  }
  const [a, b] = combo.components.map((id) => db.moves.get(id) as MoveDef);
  const pair = comboPairProblem(a as MoveDef, b as MoveDef);
  return pair ? `${combo.name}: ${pair}` : null;
}

/**
 * Sets the equipped loadout. Refused under a stage lock or in battle; every move must be in
 * the library, usable by the current form and equipped once; every combo must be owned and
 * usable; neither list may exceed its slot count. The stored loadout always has exactly the
 * slot counts, padded with nulls.
 */
export function equip(
  k: Kindrel,
  loadout: Loadout,
  ctx: LibraryContext,
  db: Db,
  slots: LoadoutSlots = LOADOUT_SLOTS,
): Result<Kindrel, LockReason> {
  const lock = loadoutLock(ctx);
  if (lock) return { ok: false, error: lock };
  if (loadout.moves.length > slots.moves)
    return refuse('insufficient', `Only ${slots.moves} moves can be equipped.`);
  if (loadout.combos.length > slots.combos)
    return refuse('insufficient', `Only ${slots.combos} combos can be equipped.`);
  const form = db.forms.get(k.formId);
  if (!form) return refuse('incompatible', `Unknown form "${k.formId}".`);

  const seen = new Set<string>();
  for (const id of loadout.moves) {
    if (id === null) continue;
    if (seen.has(id)) return refuse('incompatible', 'A move can be equipped only once.');
    seen.add(id);
    const move = db.moves.get(id);
    if (!move) return refuse('incompatible', `Unknown move "${id}".`);
    if (!libraryEntry(k, id)) return refuse('incompatible', `${move.name} is not in its library.`);
    if (!canUse(form, move)) return refuse('incompatible', `${form.name} cannot use ${move.name}.`);
  }
  const combos = new Set<string>();
  for (const id of loadout.combos) {
    if (id === null) continue;
    if (combos.has(id)) return refuse('incompatible', 'A combo can be equipped only once.');
    combos.add(id);
    const problem = comboUsableProblem(k, id, db);
    if (problem) return refuse('incompatible', `Cannot equip: ${problem}.`);
  }
  return {
    ok: true,
    value: {
      ...k,
      loadout: { moves: pad(loadout.moves, slots.moves), combos: pad(loadout.combos, slots.combos) },
    },
  };
}

/**
 * The equipped moves as the battle sees them (mastery and variant applied), in slot order.
 * Moves the current form cannot use, or that left the library, are skipped.
 */
export function equippedMoves(k: Kindrel, db: Db): EquippedMove[] {
  const form = db.forms.get(k.formId);
  const out: EquippedMove[] = [];
  for (const id of k.loadout.moves) {
    if (id === null) continue;
    const move = db.moves.get(id);
    const entry = libraryEntry(k, id);
    if (!move || !entry || (form && !canUse(form, move))) continue;
    out.push(toEquippedMove(entry, move));
  }
  return out;
}

/** The equipped combos the current form can use, in slot order. */
export function equippedCombos(k: Kindrel, db: Db): ComboId[] {
  return k.loadout.combos.filter(
    (id): id is ComboId => id !== null && comboUsableProblem(k, id, db) === null,
  );
}
