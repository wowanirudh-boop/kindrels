/**
 * Evolution (design document §12 v0.21–v0.27; creatures-progression draft §3.5).
 *
 * An edge is eligible when the Kindrel has at least the edge's EP and every condition holds.
 * Evolution is always the player's choice (v0.24): nothing here evolves on its own, and EP
 * keeps accruing while the player postpones. Evolving spends the edge's EP and keeps the
 * surplus (v0.23). A branch, once taken, is permanent: the new form's edges never lead back.
 */
import type { ContentDb } from '../../../contracts/content';
import type { EvoCondition, EvolutionEdge, FormDef } from '../../../contracts/form';
import type { FormId, HabitatId, MoveId, RegionId, TalentId } from '../../../contracts/ids';
import type { Inventory } from '../../../contracts/item';
import type { Kindrel } from '../../../contracts/kindrel';
import type { Climate, FieldWeather } from '../../../contracts/world';
import { roundEp } from '../ep/ep';
import { recordEvolution } from '../history/history';
import { canUseMove, formOf, formTalentNodes, learnsetUpTo, maxHpOf } from '../kindrel/create';
import { masteryRank } from '../kindrel/mastery';

/** Where the Kindrel is when evolution is checked (world-regions supplies it). */
export interface EvoContext {
  habitatId?: HabitatId;
  climate?: Climate;
  underground?: boolean;
  weather?: FieldWeather;
  inventory: Inventory;
}

/** True when one condition holds for the Kindrel in this context. */
export function conditionMet(k: Kindrel, c: EvoCondition, ctx: EvoContext): boolean {
  switch (c.kind) {
    case 'catalyst':
      return (ctx.inventory[c.itemId] ?? 0) > 0;
    case 'habitat':
      return (
        (c.habitatId === undefined || c.habitatId === ctx.habitatId) &&
        (c.climate === undefined || c.climate === ctx.climate) &&
        (c.underground === undefined || c.underground === (ctx.underground ?? false))
      );
    case 'weather':
      return c.weather === ctx.weather;
    case 'technique': {
      const entry = k.library.find((l) => l.moveId === c.moveId);
      return entry !== undefined && masteryRank(entry.masteryPts) >= c.minMasteryRank;
    }
    case 'talent':
      return k.talents.includes(c.talentId);
    case 'expertise':
      return (k.expertise[c.type] ?? 0) >= c.minPoints;
  }
}

/** The conditions of an edge that do not hold (EP aside). */
export function unmetConditions(k: Kindrel, edge: EvolutionEdge, ctx: EvoContext): EvoCondition[] {
  return edge.conditions.filter((c) => !conditionMet(k, c, ctx));
}

/** The edges the Kindrel may take now: enough EP and every condition met. */
export function eligibleEdges(k: Kindrel, db: Pick<ContentDb, 'forms'>, ctx: EvoContext): EvolutionEdge[] {
  const form = formOf(db, k.formId);
  return form.evolutions.filter((e) => k.ep >= e.ep && unmetConditions(k, e, ctx).length === 0);
}

export class EvolutionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EvolutionError';
  }
}

/** Where the evolution happens, for the lifetime record. */
export interface EvolvePlace {
  regionId: RegionId;
  gameDay: number;
}

export interface EvolveResult {
  kindrel: Kindrel;
  /** The inventory with the catalysts consumed. */
  inventory: Inventory;
  /** Library moves the new form cannot use: kept, greyed out, and unequipped (v0.27). */
  unusableMoves: MoveId[];
  /** Owned talent nodes the new form does not offer; their points return to the pool. */
  refundedTalents: TalentId[];
  /** New-form learnset moves at levels already passed, now ready to learn. */
  newlyReady: MoveId[];
}

/**
 * Evolves along the edge to `to`, which must be eligible now. The transaction: set the form;
 * spend the edge's EP, keeping the surplus; consume catalysts; keep the HP ratio, expertise
 * and library; unequip moves the new anatomy cannot use; refund talents the new form does
 * not offer; queue missed learnset moves; and append the milestone to the history.
 */
export function evolve(
  k: Kindrel,
  to: FormId,
  db: Pick<ContentDb, 'forms' | 'moves' | 'archetypes'>,
  ctx: EvoContext,
  place: EvolvePlace,
): EvolveResult {
  const from = formOf(db, k.formId);
  const edge = from.evolutions.find((e) => e.to === to);
  if (!edge) throw new EvolutionError(`${from.id} has no evolution to ${to}`);
  if (k.ep < edge.ep) throw new EvolutionError(`${edge.ep} EP needed, ${k.ep} held`);
  const unmet = unmetConditions(k, edge, ctx);
  if (unmet.length > 0)
    throw new EvolutionError(`conditions not met: ${unmet.map((c) => c.kind).join(', ')}`);
  const next: FormDef = formOf(db, to);

  const inventory: Inventory = { ...ctx.inventory };
  for (const c of edge.conditions)
    if (c.kind === 'catalyst') {
      const left = (inventory[c.itemId] ?? 0) - 1;
      if (left > 0) inventory[c.itemId] = left;
      else delete inventory[c.itemId];
    }

  const oldMax = maxHpOf(from, k.level);
  const newMax = maxHpOf(next, k.level);
  const hp = k.hp <= 0 ? 0 : Math.max(1, Math.min(newMax, Math.round((k.hp * newMax) / oldMax)));

  const unusableMoves = k.library
    .map((l) => l.moveId)
    .filter((id) => {
      const def = db.moves.get(id);
      return def !== undefined && !canUseMove(next, def);
    });
  const moves = k.loadout.moves.map((m) => (m !== null && unusableMoves.includes(m) ? null : m));
  const combos = k.loadout.combos.map((id) => {
    const c = id === null ? undefined : k.combos.find((x) => x.comboId === id);
    return c?.components.some((m) => unusableMoves.includes(m)) ? null : id;
  });

  const offered = formTalentNodes(db, next);
  const refundedTalents = k.talents.filter((t) => !offered.has(t));
  const known = new Set<MoveId>([...k.library.map((l) => l.moveId), ...k.ready]);
  const newlyReady = learnsetUpTo(next, k.level).filter((m) => !known.has(m));

  const kindrel: Kindrel = {
    ...k,
    formId: to,
    ep: roundEp(k.ep - edge.ep),
    hp,
    talents: k.talents.filter((t) => offered.has(t)),
    ready: [...k.ready, ...newlyReady],
    loadout: { moves, combos },
    history: recordEvolution(k.history, {
      from: k.formId,
      to,
      level: k.level,
      regionId: place.regionId,
      gameDay: place.gameDay,
    }),
  };
  return { kindrel, inventory, unusableMoves, refundedTalents, newlyReady };
}
