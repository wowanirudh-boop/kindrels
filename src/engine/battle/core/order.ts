/**
 * Action order (§3.1): brackets (switches, Calls, items/capture/run, moves), then priority
 * (high first), then effective Speed (high first), then a tie roll from the `order` stream.
 * The queue is built once when resolution starts; mid-turn Speed changes do not re-sort (D3).
 */
import type { BattleAction, SideId, SlotIndex, SlotRef } from '../../../contracts/battle';
import type { CallId, KindrelUid } from '../../../contracts/ids';
import type { Rng } from '../../../contracts/rng';
import { EXHAUSTED_SPEED_MUL, PARALYSIS_SPEED_MUL } from './constants';
import { stageMul } from './damage';
import type { KindrelState } from './state';

export const BRACKET = { switch: 0, call: 1, item: 2, move: 3 } as const;

export function bracketOf(action: BattleAction): number {
  switch (action.kind) {
    case 'switch':
      return BRACKET.switch;
    case 'item':
    case 'capture':
    case 'run':
      return BRACKET.item;
    default:
      return BRACKET.move;
  }
}

/** What effective Speed reads from a Kindrel's state. */
export type SpeedInput = Pick<KindrelState, 'k' | 'stages' | 'exhausted'>;

/**
 * Speed × stage × paralysis × exhausted × `fieldMul` (weather, terrain, Following Wind and
 * talents, from the effect runtime's `speedMul`).
 */
export function effectiveSpeed(ks: SpeedInput, fieldMul = 1): number {
  let s = ks.k.stats.spe * stageMul(ks.stages.spe);
  if (ks.k.status === 'paralysis') s *= PARALYSIS_SPEED_MUL;
  if (ks.exhausted) s *= EXHAUSTED_SPEED_MUL;
  if (fieldMul !== 1) s *= fieldMul;
  return s;
}

/** A command Call as the queue carries it (Call bracket; track T13). */
export interface CallAction {
  kind: 'call';
  callId: CallId;
  target?: SlotRef;
}

export interface QueueEntry {
  side: SideId;
  slot: SlotIndex;
  uid: KindrelUid;
  action: BattleAction | CallAction;
  /** Set on a Withdraw switch: the Call that pays for it. */
  via?: CallId;
  bracket: number;
  priority: number;
  speed: number;
}

function compare(a: QueueEntry, b: QueueEntry): number {
  return a.bracket - b.bracket || b.priority - a.priority || b.speed - a.speed;
}

/** Sorts the entries; each run of exact ties is shuffled with `rng` (one draw per swap position). */
export function orderQueue(entries: readonly QueueEntry[], rng: Rng): QueueEntry[] {
  const sorted = [...entries].sort((a, b) => compare(a, b) || a.side - b.side || a.slot - b.slot);
  let start = 0;
  while (start < sorted.length) {
    let end = start + 1;
    while (end < sorted.length && compare(sorted[start] as QueueEntry, sorted[end] as QueueEntry) === 0)
      end++;
    for (let i = end - 1; i > start; i--) {
      const j = rng.int(start, i);
      const t = sorted[i] as QueueEntry;
      sorted[i] = sorted[j] as QueueEntry;
      sorted[j] = t;
    }
    start = end;
  }
  return sorted;
}
