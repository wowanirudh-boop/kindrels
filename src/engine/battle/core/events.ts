/**
 * The core's battle events. Combat owns the kinds; the UI and art play them in order. Every
 * event is plain JSON, so the log hashes and replays.
 */
import type { BattleEvent, EndReason, SideId, SlotIndex } from '../../../contracts/battle';
import type { ComboId, KindrelUid, MoveId } from '../../../contracts/ids';

export interface Who {
  side: SideId;
  slot: SlotIndex;
  uid: KindrelUid;
}

export type CoreEvent =
  | { kind: 'ability'; who: Who; ability: string }
  | { kind: 'battleStart'; seed: number; format: string; battleKind: string }
  | { kind: 'turnStart'; turn: number }
  | { kind: 'switchIn'; who: Who; rosterIndex: number; hp: number; stamina: number; reason: SwitchReason }
  | { kind: 'switchOut'; who: Who }
  | { kind: 'move'; who: Who; moveId: MoveId; combo?: ComboId }
  | { kind: 'tooTired'; who: Who; moveId: MoveId }
  | { kind: 'hits'; who: Who; target: Who; count: number }
  | { kind: 'strain'; who: Who }
  | { kind: 'rest'; who: Who }
  | { kind: 'stamina'; who: Who; cost: number; stamina: number }
  | { kind: 'exhausted'; who: Who }
  | { kind: 'recovered'; who: Who }
  | { kind: 'noTarget'; who: Who }
  | { kind: 'miss'; who: Who; target: Who }
  | { kind: 'immune'; who: Who; target: Who }
  | {
      kind: 'damage';
      who: Who;
      target: Who;
      amount: number;
      hp: number;
      effectiveness: number;
      crit: boolean;
    }
  | { kind: 'recoil'; who: Who; amount: number; hp: number }
  | { kind: 'faint'; who: Who }
  | { kind: 'regen'; side: SideId; uid: KindrelUid; amount: number; stamina: number }
  | { kind: 'turnEnd'; turn: number }
  | { kind: 'battleEnd'; winner: SideId | 'draw'; reason: EndReason; turns: number };

/** 'offer': taken from the switch offer (v0.64), free and not voluntary. */
export type SwitchReason = 'lead' | 'switch' | 'replacement' | 'offer';

/** FNV-1a (32-bit) over the JSON of each event, as 8 hex digits. */
export function hashEvents(events: readonly BattleEvent[]): string {
  let h = 0x811c9dc5;
  for (const e of events) {
    const s = JSON.stringify(e);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    h ^= 0x0a;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}
