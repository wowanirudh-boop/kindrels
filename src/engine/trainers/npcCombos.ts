/**
 * NPC combo kits (trainers-competition draft §3.1; design document §15 and v0.51 rule 2: NPC
 * use of combos scales with the number of completed regions through the kit tier). Track
 * gap-combos wires the kit thresholds of `KIT_UNLOCK` that were listed but unused:
 *
 * | Kit tier from | Combos added (best first, at most `LOADOUT_SLOTS.combos` equipped) |
 * |---|---|
 * | `predefinedCombos` (4) | tier-1 recipes whose two moves are both equipped |
 * | `customCombos` (6) | one tier-2 custom combo: the strongest allowed pair of equipped moves |
 * | `signatureCombos` (7) | a tier-4 signature combo on a final form, else a tier-3 conditional one |
 *
 * NPC combos follow the same pairing limits as the player's (`comboPairProblem`) but skip the
 * mastery and talent gates: an NPC's kit is authored by its tier, as its talents are. The
 * choice is deterministic (no randomness): power, then move ids, break ties.
 */
import type { ContentDb } from '../../contracts/content';
import type { FormDef } from '../../contracts/form';
import type { ComboId, MoveId } from '../../contracts/ids';
import type { Kindrel } from '../../contracts/kindrel';
import type { ComboTier, MoveDef, PlayerCombo, TriggerSpec } from '../../contracts/move';
import { COMBO_NAME_MAX, comboPairProblem, playerComboId } from '../progression/combos/rules';
import { LOADOUT_SLOTS } from '../progression/library/loadout';
import { KIT_UNLOCK, type NpcKitTier } from '../scaling';

/** The condition an NPC's tier-3 combo checks: the target already has a major status. */
export const NPC_CONDITIONAL_TRIGGER: TriggerSpec = Object.freeze({ on: 'foeStatus' });

type Db = Pick<ContentDb, 'moves'> & Partial<Pick<ContentDb, 'combos'>>;

/** The equipped move definitions, in slot order. */
function equippedDefs(k: Kindrel, db: Db): MoveDef[] {
  const out: MoveDef[] = [];
  for (const id of k.loadout.moves) {
    const def = id === null ? undefined : db.moves.get(id);
    if (def && !out.some((d) => d.id === def.id)) out.push(def);
  }
  return out;
}

/** The allowed ordered pairs of equipped moves, strongest first. */
function rankedPairs(moves: readonly MoveDef[]): [MoveDef, MoveDef][] {
  const pairs: [MoveDef, MoveDef][] = [];
  for (const a of moves)
    for (const b of moves) if (a.id !== b.id && comboPairProblem(a, b) === null) pairs.push([a, b]);
  const score = ([a, b]: [MoveDef, MoveDef]) => a.power + b.power;
  return pairs.sort(
    (x, y) => score(y) - score(x) || x[0].id.localeCompare(y[0].id) || x[1].id.localeCompare(y[1].id),
  );
}

/** A name of at most `COMBO_NAME_MAX` characters from the two moves' first words. */
export function npcComboName(a: Pick<MoveDef, 'name'>, b: Pick<MoveDef, 'name'>): string {
  const first = (s: string) => s.split(/\s+/)[0] ?? s;
  const last = (s: string) => s.split(/\s+/).at(-1) ?? s;
  const name = `${first(a.name)} ${last(b.name)}`;
  return name.length <= COMBO_NAME_MAX ? name : name.slice(0, COMBO_NAME_MAX).trimEnd();
}

const samePair = (c: PlayerCombo, a: MoveId, b: MoveId) =>
  (c.components[0] === a && c.components[1] === b) || (c.components[0] === b && c.components[1] === a);

/** The combos an NPC Kindrel of this kit tier owns and equips (see the table above). */
export function npcCombos(
  k: Kindrel,
  form: Pick<FormDef, 'name' | 'final'>,
  kit: NpcKitTier,
  db: Db,
): Kindrel {
  if (kit < KIT_UNLOCK.predefinedCombos) return k;
  const moves = equippedDefs(k, db);
  const pairs = rankedPairs(moves);
  const out: PlayerCombo[] = [];
  const room = () => out.length < LOADOUT_SLOTS.combos;
  const free = (a: MoveDef, b: MoveDef) => !out.some((c) => samePair(c, a.id, b.id));
  const made = (
    tier: ComboTier,
    a: MoveDef,
    b: MoveDef,
    name: string,
    trigger?: TriggerSpec,
  ): PlayerCombo => ({
    comboId: playerComboId(tier, a.id, b.id),
    name,
    components: [a.id, b.id],
    tier,
    masteryPts: 0,
    ...(trigger ? { trigger: { ...trigger } } : {}),
  });

  if (kit >= KIT_UNLOCK.signatureCombos) {
    const best = pairs.find(([a, b]) => free(a, b));
    if (best) {
      const [a, b] = best;
      out.push(
        form.final
          ? made(4, a, b, npcComboName(a, b))
          : made(3, a, b, npcComboName(a, b), NPC_CONDITIONAL_TRIGGER),
      );
    }
  }
  if (kit >= KIT_UNLOCK.customCombos && room()) {
    const best = pairs.find(([a, b]) => free(a, b));
    if (best) out.push(made(2, best[0], best[1], npcComboName(best[0], best[1])));
  }
  if (db.combos)
    for (const recipe of [...db.combos.values()].sort((x, y) => x.id.localeCompare(y.id))) {
      if (!room()) break;
      const [a, b] = recipe.components;
      const ma = moves.find((m) => m.id === a);
      const mb = moves.find((m) => m.id === b);
      if (!ma || !mb || !free(ma, mb) || comboPairProblem(ma, mb) !== null) continue;
      out.push({ comboId: recipe.id, name: recipe.name, components: [a, b], tier: 1, masteryPts: 0 });
    }
  if (out.length === 0) return k;
  const slots: (ComboId | null)[] = out.map((c) => c.comboId);
  while (slots.length < LOADOUT_SLOTS.combos) slots.push(null);
  return { ...k, combos: [...k.combos, ...out], loadout: { ...k.loadout, combos: slots } };
}
