/**
 * Synthetic maximum-size Kindrels for the save size and speed tests (REVIEW.md N12). The
 * caps below are this fixture's assumptions where the design gives none; each is a named
 * constant so a later cap changes one line.
 */
import { BATTLE_KINDS } from '../../../src/contracts/battle';
import type { ExpertisePoints } from '../../../src/contracts/expertise';
import {
  areaId,
  type ComboId,
  classId,
  comboId,
  type FormId,
  formId,
  habitatId,
  itemId,
  type MoveId,
  moveId,
  REGION_IDS,
  TYPE_IDS,
  talentId,
  trainerId,
  variantId,
} from '../../../src/contracts/ids';
import type { History, Kindrel } from '../../../src/contracts/kindrel';
import type { Rng } from '../../../src/contracts/rng';
import { writeStoredKindrel } from '../../../src/engine/progression/kindrel/storageSlice';
import { mintKindrelUid } from '../../../src/engine/save/uid';

/** The collection size REVIEW.md N12 asks the save to carry. */
export const MAX_STORED_KINDRELS = 1500;
/** Notable entries per Kindrel (creatures-progression §3.10 caps them at 64). */
export const MAX_NOTABLE = 64;
/** Library size, as in the architecture draft's size table (§3.5); the design sets no cap. */
export const MAX_LIBRARY = 30;
/** Assumed: owned talent nodes near the useful-spend ceiling (§3.9: about 580–650 points). */
export const MAX_TALENTS = 40;
/** Assumed: stored combos. */
export const MAX_COMBOS = 8;
/** Assumed: moves ready to learn. */
export const MAX_READY = 8;
/** Notable-entry text length, near the 60-byte entries REVIEW.md N12 assumed. */
export const NOTABLE_TEXT = 24;
/** Equipped loadout: 6 moves and 2 combos (§3.6, provisional). */
export const LOADOUT_MOVES = 6;
export const LOADOUT_COMBOS = 2;
/** Assumed: evolutions in one lifetime. */
export const MAX_EVOLUTIONS = 3;
/** Bytes in the forms-met bitset (800 forms). */
export const FORMS_MET_BYTES = 100;
/** Nickname length cap assumed by the fixture. */
export const MAX_NICKNAME = 16;

const ALPHA = 'abcdefghijklmnopqrstuvwxyz';

function word(rng: Rng, len: number): string {
  let s = '';
  for (let i = 0; i < len; i++) s += ALPHA[rng.int(0, 25)];
  return s;
}

function base64Bits(rng: Rng, bytes: number): string {
  let bin = '';
  for (let i = 0; i < bytes; i++) bin += String.fromCharCode(rng.int(0, 255));
  return btoa(bin);
}

const mid = (rng: Rng) => moveId(`move-${word(rng, 6)}-${rng.int(1, 999)}`);
const fid = (rng: Rng) => formId(`form-${word(rng, 8)}-${rng.int(1, 3)}`);

/** One Kindrel with every list at its cap and long values throughout. */
export function maxKindrel(rng: Rng): Kindrel {
  const form: FormId = fid(rng);
  const region = rng.pick(REGION_IDS);
  const library = Array.from({ length: MAX_LIBRARY }, () => ({
    moveId: mid(rng),
    masteryPts: rng.int(0, 9999),
    variantId: variantId(`variant-${word(rng, 5)}`),
  }));
  const combos = Array.from({ length: MAX_COMBOS }, () => ({
    comboId: comboId(`combo-${word(rng, 8)}`) as ComboId,
    name: `${word(rng, 7)} ${word(rng, 7)}`,
    components: [mid(rng), mid(rng)] as [MoveId, MoveId],
    tier: rng.int(1, 4) as 1 | 2 | 3 | 4,
    trigger: { on: 'turn-start', params: { below: rng.int(1, 99) } },
    masteryPts: rng.int(0, 9999),
  }));
  const expertise: ExpertisePoints = {};
  for (const t of TYPE_IDS) expertise[t] = rng.int(0, 100);
  const history: History = {
    battles: Object.fromEntries(
      BATTLE_KINDS.map((k) => [
        k,
        { fought: rng.int(0, 99999), won: rng.int(0, 99999), lost: rng.int(0, 9999) },
      ]),
    ),
    kosDealt: rng.int(0, 999999),
    kosTaken: rng.int(0, 99999),
    regionsVisited: [...REGION_IDS],
    championships: [...REGION_IDS, 'world' as const].map((r) => ({ regionId: r, gameDay: rng.int(1, 9999) })),
    evolutions: Array.from({ length: MAX_EVOLUTIONS }, () => ({
      from: fid(rng),
      to: fid(rng),
      level: rng.int(1, 1000),
      regionId: rng.pick(REGION_IDS),
      gameDay: rng.int(1, 9999),
    })),
    formsMet: base64Bits(rng, FORMS_MET_BYTES),
    combosCreated: combos.map((c) => ({ comboId: c.comboId, gameDay: rng.int(1, 9999) })),
    notable: Array.from({ length: MAX_NOTABLE }, (_, i) => ({
      kind: rng.pick(['hall-win', 'big-ko', 'master-ko', 'final-ko', 'rank-5', 'signature']),
      gameDay: rng.int(1, 9999),
      regionId: rng.pick(REGION_IDS),
      text: word(rng, NOTABLE_TEXT),
      ...(i < 4 ? { pinned: true } : {}),
    })),
  };
  return {
    uid: mintKindrelUid(rng),
    formId: form,
    nickname: word(rng, MAX_NICKNAME),
    level: rng.int(1, 1000),
    xpInLevel: rng.int(0, 9_999_999),
    ep: rng.int(0, 9_999_999),
    hp: rng.int(0, 99_999),
    status: null,
    expertise,
    talents: Array.from({ length: MAX_TALENTS }, () => talentId(`talent-${word(rng, 6)}-${rng.int(1, 9)}`)),
    library,
    ready: Array.from({ length: MAX_READY }, () => mid(rng)),
    combos,
    loadout: {
      moves: library.slice(0, LOADOUT_MOVES).map((l) => l.moveId),
      combos: combos.slice(0, LOADOUT_COMBOS).map((c) => c.comboId),
    },
    capture: {
      method: 'beam',
      regionId: region,
      areaId: areaId(`area-${word(rng, 8)}`),
      habitatId: habitatId(`habitat-${word(rng, 6)}`),
      gameDay: rng.int(1, 9999),
      realTime: 1_800_000_000_000 + rng.int(0, 99_999_999),
      level: rng.int(1, 100),
      formId: form,
      orbId: itemId(`orb-${word(rng, 6)}`),
      classId: classId(`class-${word(rng, 6)}`),
      originalTrainer: trainerId(`trainer-${word(rng, 8)}`),
    },
    history,
    heldItem: itemId(`item-${word(rng, 8)}`),
  };
}

/** `count` maximum-size Kindrels from one seeded stream. */
export function maxKindrels(rng: Rng, count = MAX_STORED_KINDRELS): Kindrel[] {
  return Array.from({ length: count }, () => maxKindrel(rng));
}

/** A full collection as the `storage` slice holds it: the same Kindrels, as stored records. */
export function maxCollection(rng: Rng, count = MAX_STORED_KINDRELS): string[] {
  return maxKindrels(rng, count).map(writeStoredKindrel);
}
