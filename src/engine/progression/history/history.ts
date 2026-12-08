/**
 * The lifetime record (design document §23 v0.46; creatures-progression draft §3.10). It
 * never feeds evolution or stats. Every function returns a new record.
 */
import type { BattleKind } from '../../../contracts/battle';
import type { ComboId, MoveId, RegionId } from '../../../contracts/ids';
import type { History, NotableEntry } from '../../../contracts/kindrel';

/** Notable entries kept per Kindrel (REVIEW.md N12); the oldest unpinned go first. */
export const MAX_NOTABLE_ENTRIES = 64;

/** The notable-entry kinds the engine writes (draft §3.10). Other kinds may be added by other areas. */
export const NOTABLE_KINDS = ['hall-win', 'big-ko', 'master-ko', 'final-ko', 'rank-5', 'signature'] as const;
export type NotableKind = (typeof NOTABLE_KINDS)[number];

export function emptyHistory(): History {
  return {
    battles: {},
    kosDealt: 0,
    kosTaken: 0,
    regionsVisited: [],
    championships: [],
    evolutions: [],
    formsMet: '',
    combosCreated: [],
    notable: [],
  };
}

export type BattleOutcome = 'won' | 'lost' | 'none';

/** Counts one battle of a kind; 'none' (a draw or a retreat) counts as fought only. */
export function recordBattle(h: History, kind: BattleKind, outcome: BattleOutcome): History {
  const prev = h.battles[kind] ?? { fought: 0, won: 0, lost: 0 };
  return {
    ...h,
    battles: {
      ...h.battles,
      [kind]: {
        fought: prev.fought + 1,
        won: prev.won + (outcome === 'won' ? 1 : 0),
        lost: prev.lost + (outcome === 'lost' ? 1 : 0),
      },
    },
  };
}

export function recordKos(h: History, dealt: number, taken: number): History {
  if (dealt === 0 && taken === 0) return h;
  return { ...h, kosDealt: h.kosDealt + dealt, kosTaken: h.kosTaken + taken };
}

/** Adds a region where the Kindrel was in the party (once). */
export function visitRegion(h: History, regionId: RegionId): History {
  return h.regionsVisited.includes(regionId) ? h : { ...h, regionsVisited: [...h.regionsVisited, regionId] };
}

export function recordChampionship(h: History, regionId: RegionId | 'world', gameDay: number): History {
  return { ...h, championships: [...h.championships, { regionId, gameDay }] };
}

/** A move reaches the top mastery rank (§23 v0.46); once per move. */
export function recordMoveMastered(h: History, moveId: MoveId, gameDay: number): History {
  if (h.movesMastered?.some((m) => m.moveId === moveId)) return h;
  return { ...h, movesMastered: [...(h.movesMastered ?? []), { moveId, gameDay }] };
}

export function recordEvolution(h: History, e: History['evolutions'][number]): History {
  return { ...h, evolutions: [...h.evolutions, { ...e }] };
}

export function recordComboCreated(h: History, comboId: ComboId, gameDay: number): History {
  return { ...h, combosCreated: [...h.combosCreated, { comboId, gameDay }] };
}

/**
 * Appends a notable entry. Past the cap the oldest unpinned entry is dropped; when every
 * entry is pinned the new entry is not kept.
 */
export function addNotable(h: History, entry: NotableEntry, cap = MAX_NOTABLE_ENTRIES): History {
  const notable = [...h.notable, { ...entry }];
  while (notable.length > cap) {
    const i = notable.findIndex((n) => !n.pinned);
    if (i < 0) return h;
    notable.splice(i, 1);
  }
  return { ...h, notable };
}

/** Pins or unpins the entry at an index. */
export function pinNotable(h: History, index: number, pinned: boolean): History {
  const target = h.notable[index];
  if (!target) throw new RangeError(`no notable entry at ${index}`);
  const notable = h.notable.map((n, i) => {
    if (i !== index) return n;
    const { pinned: _old, ...rest } = n;
    return pinned ? { ...rest, pinned: true } : rest;
  });
  return { ...h, notable };
}

// Forms met: a base64 bitset by form index (bit i of byte ⌊i/8⌋ is form index 8·byte + i).

function bytesOf(bits: string): Uint8Array {
  const bin = atob(bits);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function base64Of(bytes: Uint8Array): string {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function assertIndex(index: number): void {
  if (!Number.isInteger(index) || index < 0)
    throw new RangeError(`form index must be a whole number, got ${index}`);
}

/** True when the bitset holds the form index. */
export function hasBit(bits: string, index: number): boolean {
  assertIndex(index);
  if (bits === '') return false;
  const bytes = bytesOf(bits);
  const byte = bytes[index >> 3];
  return byte !== undefined && (byte & (1 << (index & 7))) !== 0;
}

/** The bitset with the given form indices added. */
export function withBits(bits: string, indices: Iterable<number>): string {
  let bytes = bits === '' ? new Uint8Array(0) : bytesOf(bits);
  let changed = false;
  for (const index of indices) {
    assertIndex(index);
    const at = index >> 3;
    if (at >= bytes.length) {
      const grown = new Uint8Array(at + 1);
      grown.set(bytes);
      bytes = grown;
    }
    const mask = 1 << (index & 7);
    if (((bytes[at] as number) & mask) === 0) {
      bytes[at] = (bytes[at] as number) | mask;
      changed = true;
    }
  }
  return changed ? base64Of(bytes) : bits;
}

/** Marks forms (by index) as met. */
export function meetForms(h: History, indices: Iterable<number>): History {
  const formsMet = withBits(h.formsMet, indices);
  return formsMet === h.formsMet ? h : { ...h, formsMet };
}

/** True when the Kindrel has met the form with this index. */
export function hasMetForm(h: Pick<History, 'formsMet'>, index: number): boolean {
  return hasBit(h.formsMet, index);
}
