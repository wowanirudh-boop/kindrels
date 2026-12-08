/**
 * The compact stored form of a Kindrel (creatures-progression draft §3.11, short keys;
 * REVIEW.md N12) and its migration from the verbose form.
 *
 * Version 0 is the contract `Kindrel` written as plain JSON. Version 1 (current) uses
 * one-letter keys and positional tuples, replaces closed-set names (regions, statuses,
 * capture methods, types, battle kinds, known notable kinds) by their index in the
 * contract lists, and replaces loadout and combo references by indices into the
 * Kindrel's own library and combos. `decodeKindrel(encodeKindrel(k))` deep-equals `k`.
 *
 * Layout of version 1 (absent optional strings are 0; empty lists and trailing absent
 * entries are left out):
 *   u uid, f form, n nickname?, l level, x xpInLevel, e ep, h hp, s status index?,
 *   X expertise by TYPE_IDS index (null = absent)?, t talents?, i heldItem?,
 *   L library [move, points, variant?][]?, r ready?, c combos [id, name, a, b, tier, points, trigger?][]?,
 *   o loadout [moves, combos], each entry a library/combo index, an id, or null,
 *   C capture [method, region, day, realTime, level, form (0 = current), trainer, area, habitat, orb, class],
 *   H history [battles (by BATTLE_KINDS, 0 = absent, else [fought, won, lost]), kosDealt, kosTaken,
 *     regions, championships [region, day, ...], evolutions [from, to, level, region, day][],
 *     formsMet, combosCreated [combo ref, day][], notable [kind, day, region, text, pinned?][],
 *     movesMastered [move, day][]? (left out when absent)].
 */
import { BATTLE_KINDS } from '../../../contracts/battle';
import type { ExpertisePoints } from '../../../contracts/expertise';
import {
  type ComboId,
  type FormId,
  type KindrelUid,
  type MoveId,
  REGION_IDS,
  type RegionId,
  TYPE_IDS,
} from '../../../contracts/ids';
import { CAPTURE_METHODS, type CaptureRecord, type History, type Kindrel } from '../../../contracts/kindrel';
import type { LibraryEntry, PlayerCombo, TriggerSpec } from '../../../contracts/move';
import { MAJOR_STATUS_IDS } from '../../../contracts/statuses';
import { NOTABLE_KINDS } from '../history/history';

/** The stored-record version this build writes. */
export const KINDREL_RECORD_VERSION = 1;

type Ref = number | string | null;
type Opt = string | 0;
type LibTuple = [string, number] | [string, number, string];
type ComboTuple =
  | [string, string, string, string, number, number]
  | [string, string, string, string, number, number, TriggerSpec];
type BattleTuple = 0 | [number, number, number];
type NotableTuple =
  | [number | string, number, number, string]
  | [number | string, number, number, string, 0 | 1];

/** A Kindrel as stored (version 1). */
export interface StoredKindrel {
  u: string;
  f: string;
  n?: string;
  l: number;
  x: number;
  e: number;
  h: number;
  s?: number;
  X?: (number | null)[];
  t?: string[];
  i?: string;
  L?: LibTuple[];
  r?: string[];
  c?: ComboTuple[];
  o: [Ref[], Ref[]];
  C: (number | string)[];
  H: unknown[];
}

const WORLD = REGION_IDS.length;

function regionIndex(r: RegionId | 'world'): number {
  if (r === 'world') return WORLD;
  const i = REGION_IDS.indexOf(r);
  if (i < 0) throw new Error(`unknown region "${r}"`);
  return i;
}

function regionAt(i: unknown): RegionId {
  const r = REGION_IDS[i as number];
  if (r === undefined) throw new Error(`bad region index ${String(i)}`);
  return r;
}

function regionOrWorldAt(i: unknown): RegionId | 'world' {
  return i === WORLD ? 'world' : regionAt(i);
}

function indexIn<T>(list: readonly T[], v: T, what: string): number {
  const i = list.indexOf(v);
  if (i < 0) throw new Error(`unknown ${what} "${String(v)}"`);
  return i;
}

function at<T>(list: readonly T[], i: unknown, what: string): T {
  const v = list[i as number];
  if (v === undefined) throw new Error(`bad ${what} index ${String(i)}`);
  return v;
}

function opt(s: string | undefined): Opt {
  return s === undefined ? 0 : s;
}

/** Drops trailing entries equal to `empty`. */
function trim<T>(xs: T[], empty: T): T[] {
  let n = xs.length;
  while (n > 0 && xs[n - 1] === empty) n--;
  return n === xs.length ? xs : xs.slice(0, n);
}

function ref(id: string | null, list: readonly { id: string }[]): Ref {
  if (id === null) return null;
  const i = list.findIndex((x) => x.id === id);
  return i < 0 ? id : i;
}

function deref(r: unknown, list: readonly string[]): string | null {
  if (r === null) return null;
  if (typeof r === 'string') return r;
  return at(list, r, 'reference');
}

export function encodeKindrel(k: Kindrel): StoredKindrel {
  const out: StoredKindrel = {
    u: k.uid,
    f: k.formId,
    l: k.level,
    x: k.xpInLevel,
    e: k.ep,
    h: k.hp,
    o: [[], []],
    C: [],
    H: [],
  };
  if (k.nickname !== undefined) out.n = k.nickname;
  if (k.status !== null) out.s = indexIn(MAJOR_STATUS_IDS, k.status, 'status');
  const types = Object.keys(k.expertise);
  if (types.length > 0) {
    for (const t of types) indexIn(TYPE_IDS, t as never, 'type');
    out.X = trim(
      TYPE_IDS.map((t) => k.expertise[t] ?? null),
      null,
    );
  }
  if (k.talents.length > 0) out.t = [...k.talents];
  if (k.heldItem !== undefined) out.i = k.heldItem;
  if (k.library.length > 0)
    out.L = k.library.map((l) =>
      l.variantId === undefined ? [l.moveId, l.masteryPts] : [l.moveId, l.masteryPts, l.variantId],
    );
  if (k.ready.length > 0) out.r = [...k.ready];
  if (k.combos.length > 0)
    out.c = k.combos.map((c) => {
      const t: ComboTuple = [c.comboId, c.name, c.components[0], c.components[1], c.tier, c.masteryPts];
      return c.trigger === undefined ? t : [...t, structuredClone(c.trigger)];
    });
  const lib = k.library.map((l) => ({ id: l.moveId as string }));
  const combos = k.combos.map((c) => ({ id: c.comboId as string }));
  out.o = [k.loadout.moves.map((m) => ref(m, lib)), k.loadout.combos.map((c) => ref(c, combos))];
  out.C = encodeCapture(k.capture, k.formId);
  out.H = encodeHistory(k.history, combos);
  return out;
}

function encodeCapture(c: CaptureRecord, current: FormId): (number | string)[] {
  return trim<number | string>(
    [
      indexIn(CAPTURE_METHODS, c.method, 'capture method'),
      regionIndex(c.regionId),
      c.gameDay,
      c.realTime,
      c.level,
      c.formId === current ? 0 : c.formId,
      c.originalTrainer,
      opt(c.areaId),
      opt(c.habitatId),
      opt(c.orbId),
      opt(c.classId),
    ],
    0,
  );
}

function encodeHistory(h: History, combos: readonly { id: string }[]): unknown[] {
  const battles: BattleTuple[] = trim(
    BATTLE_KINDS.map((kind): BattleTuple => {
      const b = h.battles[kind];
      return b === undefined ? 0 : [b.fought, b.won, b.lost];
    }),
    0,
  );
  const known = NOTABLE_KINDS as readonly string[];
  return [
    battles,
    h.kosDealt,
    h.kosTaken,
    h.regionsVisited.map(regionIndex),
    h.championships.flatMap((c) => [regionIndex(c.regionId), c.gameDay]),
    h.evolutions.map((e) => [e.from, e.to, e.level, regionIndex(e.regionId), e.gameDay]),
    h.formsMet,
    h.combosCreated.map((c) => [ref(c.comboId, combos), c.gameDay]),
    h.notable.map((n): NotableTuple => {
      const kind = known.indexOf(n.kind);
      const t: NotableTuple = [kind < 0 ? n.kind : kind, n.gameDay, regionIndex(n.regionId), n.text];
      return n.pinned === undefined ? t : [...t, n.pinned ? 1 : 0];
    }),
    ...(h.movesMastered ? [h.movesMastered.map((m) => [m.moveId, m.gameDay])] : []),
  ];
}

function arr(x: unknown, what: string): unknown[] {
  if (x === undefined) return [];
  if (!Array.isArray(x)) throw new Error(`stored Kindrel: ${what} is not a list`);
  return x;
}

function num(x: unknown, what: string): number {
  if (typeof x !== 'number' || !Number.isFinite(x))
    throw new Error(`stored Kindrel: ${what} is not a number`);
  return x;
}

function str(x: unknown, what: string): string {
  if (typeof x !== 'string') throw new Error(`stored Kindrel: ${what} is not text`);
  return x;
}

/** Throws on a malformed record. */
export function decodeKindrel(s: StoredKindrel): Kindrel {
  const library: LibraryEntry[] = arr(s.L, 'library').map((x) => {
    const t = arr(x, 'library entry');
    const e: LibraryEntry = { moveId: str(t[0], 'move') as MoveId, masteryPts: num(t[1], 'mastery') };
    if (t.length > 2) e.variantId = str(t[2], 'variant') as never;
    return e;
  });
  const combos: PlayerCombo[] = arr(s.c, 'combos').map((x) => {
    const t = arr(x, 'combo');
    const c: PlayerCombo = {
      comboId: str(t[0], 'combo id') as ComboId,
      name: str(t[1], 'combo name'),
      components: [str(t[2], 'combo move') as MoveId, str(t[3], 'combo move') as MoveId],
      tier: num(t[4], 'combo tier') as PlayerCombo['tier'],
      masteryPts: num(t[5], 'combo mastery'),
    };
    if (t.length > 6) c.trigger = t[6] as TriggerSpec;
    return c;
  });
  const libIds = library.map((l) => l.moveId as string);
  const comboIds = combos.map((c) => c.comboId as string);
  const expertise: ExpertisePoints = {};
  arr(s.X, 'expertise').forEach((p, i) => {
    if (p !== null) expertise[at(TYPE_IDS, i, 'type')] = num(p, 'expertise');
  });
  const o = arr(s.o, 'loadout');
  const k: Kindrel = {
    uid: str(s.u, 'uid') as KindrelUid,
    formId: str(s.f, 'form') as FormId,
    level: num(s.l, 'level'),
    xpInLevel: num(s.x, 'xp'),
    ep: num(s.e, 'ep'),
    hp: num(s.h, 'hp'),
    status: s.s === undefined ? null : at(MAJOR_STATUS_IDS, s.s, 'status'),
    expertise,
    talents: arr(s.t, 'talents').map((t) => str(t, 'talent') as never),
    library,
    ready: arr(s.r, 'ready').map((m) => str(m, 'ready move') as MoveId),
    combos,
    loadout: {
      moves: arr(o[0], 'loadout moves').map((r) => deref(r, libIds) as MoveId | null),
      combos: arr(o[1], 'loadout combos').map((r) => deref(r, comboIds) as ComboId | null),
    },
    capture: decodeCapture(arr(s.C, 'capture'), s.f as FormId),
    history: decodeHistory(arr(s.H, 'history'), comboIds),
  };
  if (s.n !== undefined) k.nickname = str(s.n, 'nickname');
  if (s.i !== undefined) k.heldItem = str(s.i, 'held item') as never;
  return k;
}

function decodeCapture(t: unknown[], current: FormId): CaptureRecord {
  const c: CaptureRecord = {
    method: at(CAPTURE_METHODS, t[0], 'capture method'),
    regionId: regionAt(t[1]),
    gameDay: num(t[2], 'capture day'),
    realTime: num(t[3], 'capture time'),
    level: num(t[4], 'capture level'),
    formId: !t[5] ? current : (str(t[5], 'capture form') as FormId),
    originalTrainer: str(t[6], 'original trainer') as never,
  };
  if (t[7]) c.areaId = str(t[7], 'area') as never;
  if (t[8]) c.habitatId = str(t[8], 'habitat') as never;
  if (t[9]) c.orbId = str(t[9], 'orb') as never;
  if (t[10]) c.classId = str(t[10], 'class') as never;
  return c;
}

function decodeHistory(t: unknown[], comboIds: readonly string[]): History {
  const battles: History['battles'] = {};
  arr(t[0], 'battles').forEach((b, i) => {
    if (b === 0) return;
    const x = arr(b, 'battle counts');
    battles[at(BATTLE_KINDS, i, 'battle kind')] = {
      fought: num(x[0], 'fought'),
      won: num(x[1], 'won'),
      lost: num(x[2], 'lost'),
    };
  });
  const champ = arr(t[4], 'championships');
  const championships: History['championships'] = [];
  for (let i = 0; i < champ.length; i += 2)
    championships.push({ regionId: regionOrWorldAt(champ[i]), gameDay: num(champ[i + 1], 'day') });
  return {
    battles,
    kosDealt: num(t[1], 'kos dealt'),
    kosTaken: num(t[2], 'kos taken'),
    regionsVisited: arr(t[3], 'regions').map(regionAt),
    championships,
    evolutions: arr(t[5], 'evolutions').map((x) => {
      const e = arr(x, 'evolution');
      return {
        from: str(e[0], 'from') as FormId,
        to: str(e[1], 'to') as FormId,
        level: num(e[2], 'level'),
        regionId: regionAt(e[3]),
        gameDay: num(e[4], 'day'),
      };
    }),
    formsMet: str(t[6], 'forms met'),
    combosCreated: arr(t[7], 'combos created').map((x) => {
      const e = arr(x, 'combo created');
      return { comboId: deref(e[0], comboIds) as ComboId, gameDay: num(e[1], 'day') };
    }),
    notable: arr(t[8], 'notable').map((x) => {
      const e = arr(x, 'notable entry');
      const n: History['notable'][number] = {
        kind: typeof e[0] === 'number' ? at(NOTABLE_KINDS, e[0], 'notable kind') : str(e[0], 'notable kind'),
        gameDay: num(e[1], 'day'),
        regionId: regionAt(e[2]),
        text: str(e[3], 'text'),
      };
      if (e.length > 4) n.pinned = e[4] === 1;
      return n;
    }),
    ...(t.length > 9
      ? {
          movesMastered: arr(t[9], 'moves mastered').map((x) => {
            const e = arr(x, 'move mastered');
            return { moveId: str(e[0], 'move') as MoveId, gameDay: num(e[1], 'day') };
          }),
        }
      : {}),
  };
}

/** A cheap shape check, fast enough for the save validator over 1,500 records. */
export function isStoredKindrel(x: unknown): x is StoredKindrel {
  if (typeof x !== 'object' || x === null) return false;
  const r = x as Record<string, unknown>;
  return (
    typeof r.u === 'string' &&
    typeof r.f === 'string' &&
    Number.isInteger(r.l) &&
    typeof r.x === 'number' &&
    typeof r.e === 'number' &&
    typeof r.h === 'number' &&
    Array.isArray(r.o) &&
    Array.isArray(r.C) &&
    Array.isArray(r.H) &&
    (r.v === undefined || r.v === KINDREL_RECORD_VERSION)
  );
}

/** A cheap shape check of the verbose version-0 form (the contract `Kindrel` as JSON). */
export function isKindrelV0(x: unknown): x is Kindrel {
  if (typeof x !== 'object' || x === null) return false;
  const r = x as Record<string, unknown>;
  return (
    typeof r.uid === 'string' &&
    typeof r.formId === 'string' &&
    Number.isInteger(r.level) &&
    Array.isArray(r.library) &&
    Array.isArray(r.talents) &&
    typeof r.capture === 'object' &&
    r.capture !== null &&
    typeof r.history === 'object' &&
    r.history !== null
  );
}

/**
 * Upgrades a stored Kindrel of any known version to the current record. Version 0 is the
 * verbose form; a record carrying `v` newer than this build reads is refused. Throws on
 * anything else, so the slice migration fails and the save layer falls back to the backup.
 */
export function migrateKindrel(raw: unknown): StoredKindrel {
  if (isStoredKindrel(raw)) return raw;
  if (isKindrelV0(raw)) return encodeKindrel(raw);
  const v = typeof raw === 'object' && raw !== null ? (raw as { v?: unknown }).v : undefined;
  throw new Error(
    v === undefined ? 'not a stored Kindrel' : `stored Kindrel version ${String(v)} is not readable`,
  );
}

/** Reads any known version straight to a `Kindrel`. */
export function loadKindrel(raw: unknown): Kindrel {
  return decodeKindrel(migrateKindrel(raw));
}
