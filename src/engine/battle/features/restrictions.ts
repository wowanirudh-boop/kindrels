/**
 * Restricted battles (§17 v0.35 "restricted roster/moves"; track ENDGAME). A restriction in
 * `BattleRules.restriction` limits both sides the same way, before the first turn:
 *
 * - **Moves.** Equipped moves above `maxMovePower`, or outside `categories`, are sealed: they
 *   leave the battle copy's equipped list. A Kindrel whose every attack would be sealed keeps
 *   its weakest attack, so no battle stalls with only status moves on the field.
 * - **Combos.** `noCombos` removes every equipped combo; otherwise a combo using a sealed move
 *   is removed with it.
 * - **Calls.** `noCalls` empties both sides' Call lists.
 * - **Items.** `noItems` sets the item policy to none and empties both sides' bags.
 *
 * Applying it twice changes nothing more (the game applies it to show the sealed moves; the
 * engine applies it again in `simulateBattle`).
 *
 * Roster limits (which Kindrels may enter) belong to whoever builds the roster (a facility's
 * entry check); the battle only sees the copies it is given.
 */
import type {
  BattleData,
  BattleKindrel,
  BattleRestriction,
  BattleSetup,
  SideSetup,
} from '../../../contracts/battle';
import type { MoveId } from '../../../contracts/ids';

/** True when the restriction lets this move stay equipped. */
export function moveAllowed(r: BattleRestriction, data: Pick<BattleData, 'moves'>, moveId: MoveId): boolean {
  const def = data.moves.get(moveId);
  if (!def) return false;
  if (r.maxMovePower !== undefined && def.power > r.maxMovePower) return false;
  if (r.categories !== undefined && !r.categories.includes(def.category)) return false;
  return true;
}

function restrictKindrel(
  k: BattleKindrel,
  r: BattleRestriction,
  data: Pick<BattleData, 'moves'>,
): BattleKindrel {
  let moves = k.moves.filter((m) => moveAllowed(r, data, m.moveId));
  if (!moves.some((m) => (data.moves.get(m.moveId)?.power ?? 0) > 0)) {
    // Every attack sealed: the weakest attack stays, so the Kindrel can still fight.
    const power = (id: MoveId) => data.moves.get(id)?.power ?? 0;
    const weakest = k.moves
      .filter((m) => power(m.moveId) > 0)
      .sort((a, b) => power(a.moveId) - power(b.moveId))[0];
    if (weakest) moves = [...moves, weakest];
  }
  const kept = new Set(moves.map((m) => m.moveId));
  const combos = r.noCombos ? [] : k.combos.filter((c) => c.components.every((id) => kept.has(id)));
  return { ...k, moves, combos };
}

function restrictSide(side: SideSetup, r: BattleRestriction, data: Pick<BattleData, 'moves'>): SideSetup {
  const out: SideSetup = {
    ...side,
    roster: side.roster.map((k) => restrictKindrel(k, r, data)),
    callIds: r.noCalls ? [] : [...side.callIds],
  };
  if (r.noItems) delete out.items;
  return out;
}

/** The setup with its restriction applied to both sides; unchanged when it has none. */
export function restrictSetup(setup: BattleSetup, data: Pick<BattleData, 'moves'>): BattleSetup {
  const r = setup.rules.restriction;
  if (!r) return setup;
  return {
    ...setup,
    sides: [restrictSide(setup.sides[0], r, data), restrictSide(setup.sides[1], r, data)],
    rules: r.noItems ? { ...setup.rules, itemPolicy: { kind: 'none' } } : setup.rules,
  };
}
