/**
 * Excavation (world-regions draft §3.7, decision D6). With the Survey Pick (`dig`), a DIG spot
 * rolls a seeded table: minerals, catalysts, fossils, Astra stones and rare dig encounters.
 * A dug spot refills after `DIG_REFILL_STEPS` steps walked, never by clock time. The first
 * dig of each spot counts as a discovery.
 */
import type { ItemId } from '../../../contracts/ids';
import type { Rng } from '../../../contracts/rng';
import type { Capability } from '../../../contracts/world';

export const DIG_KINDS = ['mineral', 'catalyst', 'fossil', 'astra', 'encounter'] as const;
export type DigKind = (typeof DIG_KINDS)[number];

export interface DigEntry {
  kind: DigKind;
  weight: number;
  /** Items of this kind, one picked uniformly; none for `encounter`. */
  itemIds?: readonly ItemId[];
}
export type DigTable = readonly DigEntry[];

/** Steps walked before a dug spot can be dug again. */
export const DIG_REFILL_STEPS = 400;

/** The draft's example table, without item ids (the items track fills them). */
export const DEFAULT_DIG_WEIGHTS: DigTable = [
  { kind: 'mineral', weight: 70 },
  { kind: 'catalyst', weight: 18 },
  { kind: 'fossil', weight: 8 },
  { kind: 'astra', weight: 4 },
];

/** The saved step count of each spot's last dig; a spot never dug has none. */
export interface DigLedger {
  lastDug(spot: string): number | undefined;
  record(spot: string, atStep: number): void;
}

/** The ledger key of a dig spot: `dig-<area>-<object>`, a content id when both are. */
export function digSpotKey(areaId: string, objectId: string): string {
  return `dig-${areaId}-${objectId}`;
}

/** Steps still to walk before a spot refills; 0 when it can be dug. */
export function stepsUntilRefill(lastDug: number | undefined, stepsWalked: number): number {
  if (lastDug === undefined) return 0;
  return Math.max(0, DIG_REFILL_STEPS - (stepsWalked - lastDug));
}

export function rollDigTable(table: DigTable, rng: Rng): { kind: DigKind; itemId?: ItemId } {
  const open = table.filter((e) => e.weight > 0);
  const total = open.reduce((s, e) => s + e.weight, 0);
  if (total <= 0) throw new Error('a dig table needs a positive total weight');
  let r = rng.int(0, total - 1);
  for (const e of open) {
    if (r < e.weight) {
      const items = e.itemIds ?? [];
      return items.length > 0 ? { kind: e.kind, itemId: rng.pick(items) } : { kind: e.kind };
    }
    r -= e.weight;
  }
  throw new Error('unreachable');
}

export type DigResult =
  | { ok: true; kind: DigKind; itemId?: ItemId; firstDig: boolean }
  | { ok: false; reason: 'no-capability' }
  | { ok: false; reason: 'not-ready'; stepsLeft: number };

/** Digs a spot: checks the capability and the refill, rolls the table and records the dig. */
export function digSpot(
  spot: string,
  ledger: DigLedger,
  stepsWalked: number,
  table: DigTable,
  caps: ReadonlySet<Capability>,
  rng: Rng,
): DigResult {
  if (!caps.has('dig')) return { ok: false, reason: 'no-capability' };
  const last = ledger.lastDug(spot);
  const left = stepsUntilRefill(last, stepsWalked);
  if (left > 0) return { ok: false, reason: 'not-ready', stepsLeft: left };
  const roll = rollDigTable(table, rng);
  ledger.record(spot, stepsWalked);
  return { ok: true, ...roll, firstDig: last === undefined };
}
