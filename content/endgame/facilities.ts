/**
 * Post-game battle facilities (design document §23 v0.45: original dedicated venues with their
 * own competitive formats and rules; §17 v0.35: the formats). Each venue runs one format:
 *
 * | Venue            | Format                  | Rule set                                           |
 * |------------------|-------------------------|----------------------------------------------------|
 * | Horizon Spire    | singles knockout        | 3 entrants, level 420, full heal                   |
 * | Twin Span        | doubles knockout        | 4 entrants, level 420, full heal                   |
 * | Colossus Court   | boss                    | one titan acting twice a turn, 20 levels above     |
 * | Hourglass Keep   | survive                 | last 6 turns against a team 30 levels above        |
 * | Warden Ring      | guard an ally           | doubles; the ward must never fall; foes cannot     |
 *                                                 | focus it two turns running (cover)                 |
 * | Long Road        | endurance               | HP, status, stamina carry through a set; items only|
 * | Lantern Archive  | restricted              | entrants share a type; a move rule per set         |
 * | Kindred Bridge   | cooperative             | doubles beside a rival, against two trainers       |
 *
 * The formats, rewards and identities were OPEN in the design document; these are the track
 * ENDGAME readings (planning/gap-endgame/STATUS.md). Facility battles never move money (owner
 * answer M6; T28); rewards are items that cannot be sold (held items are shop goods, manuals
 * are never traded), granted the first time a run reaches each streak.
 */
import type { BattleRestriction } from '../../src/contracts/battle';
import type { FacilityDef } from '../../src/contracts/endgame';
import { itemId } from '../../src/contracts/ids';

const NO_LEGENDS = { bansLegendaries: true, uniqueFamilies: true } as const;

/**
 * The Horizon Spire: a singles streak. Three Kindrels, no legendaries, no family twice, all at
 * level 420 (inside the global band, 380–460), a full heal between battles. Sets of seven; the
 * opponents grow from contender to world-class every set.
 */
export const HORIZON_SPIRE: FacilityDef = Object.freeze({
  id: 'horizon-spire',
  name: 'Horizon Spire',
  venue: null,
  format: 'singles',
  entrySize: 3,
  opponentSize: 3,
  levelRule: Object.freeze({ kind: 'fixed', level: 420 }),
  setLength: 7,
  recovery: 'full',
  ...NO_LEGENDS,
  aiTierBySet: Object.freeze([2, 3, 3, 4]),
  roleBySet: Object.freeze(['entrantC', 'entrantB', 'entrantA', 'entrantS']),
  rewards: Object.freeze([
    { streak: 7, itemId: itemId('weighted-band'), count: 1 },
    { streak: 14, itemId: itemId('focus-prism'), count: 1 },
    { streak: 21, itemId: itemId('manual-wildwood-rite'), count: 1 },
    { streak: 35, itemId: itemId('manual-radiant-mend'), count: 1 },
    { streak: 49, itemId: itemId('manual-canopy-beam'), count: 1 },
  ]),
  style: Object.freeze({ kind: 'standard' }),
  blurb: 'Singles, three Kindrels at level 420, a full heal between battles. Sets of seven.',
}) as FacilityDef;

/** The Twin Span: the doubles streak. Four Kindrels, two on the field at once. */
export const TWIN_SPAN: FacilityDef = Object.freeze({
  id: 'twin-span',
  name: 'Twin Span',
  venue: null,
  format: 'doubles',
  entrySize: 4,
  opponentSize: 4,
  levelRule: Object.freeze({ kind: 'fixed', level: 420 }),
  setLength: 7,
  recovery: 'full',
  ...NO_LEGENDS,
  aiTierBySet: Object.freeze([2, 3, 4]),
  roleBySet: Object.freeze(['entrantC', 'entrantB', 'entrantA', 'entrantS']),
  rewards: Object.freeze([
    { streak: 7, itemId: itemId('bark-vest'), count: 1 },
    { streak: 14, itemId: itemId('calm-pendant'), count: 1 },
    { streak: 21, itemId: itemId('manual-charged-field'), count: 1 },
    { streak: 35, itemId: itemId('manual-thread-trap'), count: 1 },
  ]),
  style: Object.freeze({ kind: 'standard' }),
  blurb: 'Doubles, four Kindrels at level 420, two on the field at once. Sets of seven.',
}) as FacilityDef;

/**
 * Colossus Court: boss battles. Each opponent fields two titans, 20 levels above the entry,
 * whose active Kindrel acts twice every turn (the boss format's two actions).
 */
export const COLOSSUS_COURT: FacilityDef = Object.freeze({
  id: 'colossus-court',
  name: 'Colossus Court',
  venue: null,
  format: 'singles',
  entrySize: 3,
  opponentSize: 2,
  levelRule: Object.freeze({ kind: 'fixed', level: 400 }),
  setLength: 5,
  recovery: 'full',
  ...NO_LEGENDS,
  aiTierBySet: Object.freeze([2, 3, 4]),
  roleBySet: Object.freeze(['entrantB', 'entrantA', 'entrantS']),
  rewards: Object.freeze([
    { streak: 5, itemId: itemId('whetstone-chip'), count: 1 },
    { streak: 10, itemId: itemId('manual-hold-fast'), count: 1 },
    { streak: 20, itemId: itemId('manual-storm-call'), count: 1 },
  ]),
  style: Object.freeze({ kind: 'boss', actionsPerTurn: 2, foeLevelBonus: 20 }),
  blurb: 'Boss battles: two titans, 20 levels above you, each acting twice a turn. Sets of five.',
}) as FacilityDef;

/** Hourglass Keep: survival. Last six turns against a team 30 levels above the entry. */
export const HOURGLASS_KEEP: FacilityDef = Object.freeze({
  id: 'hourglass-keep',
  name: 'Hourglass Keep',
  venue: null,
  format: 'singles',
  entrySize: 3,
  opponentSize: 3,
  levelRule: Object.freeze({ kind: 'fixed', level: 400 }),
  setLength: 5,
  recovery: 'full',
  ...NO_LEGENDS,
  aiTierBySet: Object.freeze([2, 3, 4]),
  roleBySet: Object.freeze(['entrantB', 'entrantA', 'entrantS']),
  rewards: Object.freeze([
    { streak: 5, itemId: itemId('breath-bead'), count: 1 },
    { streak: 10, itemId: itemId('manual-steady-breath'), count: 1 },
    { streak: 20, itemId: itemId('manual-snow-song'), count: 1 },
  ]),
  style: Object.freeze({ kind: 'survive', turns: 6, foeLevelBonus: 30 }),
  blurb: 'Survival: keep a Kindrel standing for six turns against a team 30 levels above you.',
}) as FacilityDef;

/** Warden Ring: guard an ally. Doubles; the entry's second Kindrel is the ward. */
export const WARDEN_RING: FacilityDef = Object.freeze({
  id: 'warden-ring',
  name: 'Warden Ring',
  venue: null,
  format: 'doubles',
  entrySize: 4,
  opponentSize: 4,
  levelRule: Object.freeze({ kind: 'fixed', level: 420 }),
  setLength: 5,
  recovery: 'full',
  ...NO_LEGENDS,
  aiTierBySet: Object.freeze([2, 3, 4]),
  roleBySet: Object.freeze(['entrantB', 'entrantA', 'entrantS']),
  rewards: Object.freeze([
    { streak: 5, itemId: itemId('sight-lens'), count: 1 },
    { streak: 10, itemId: itemId('manual-whistling-wind'), count: 1 },
    { streak: 20, itemId: itemId('manual-rain-chant'), count: 1 },
  ]),
  style: Object.freeze({ kind: 'guard', foeLevelBonus: 0, cover: true }),
  blurb:
    'Guard an ally: doubles; your second Kindrel is the ward. Foes cannot focus it two turns running; if it falls, you lose.',
}) as FacilityDef;

/** The Long Road: endurance. HP, status and stamina carry through a set; item healing only. */
export const LONG_ROAD: FacilityDef = Object.freeze({
  id: 'long-road',
  name: 'Long Road',
  venue: null,
  format: 'singles',
  entrySize: 3,
  opponentSize: 3,
  levelRule: Object.freeze({ kind: 'fixed', level: 420 }),
  setLength: 5,
  recovery: 'items',
  ...NO_LEGENDS,
  aiTierBySet: Object.freeze([2, 3, 3, 4]),
  roleBySet: Object.freeze(['entrantC', 'entrantB', 'entrantA', 'entrantS']),
  rewards: Object.freeze([
    { streak: 5, itemId: itemId('thrift-knot'), count: 1 },
    { streak: 10, itemId: itemId('manual-echo-burst'), count: 1 },
    { streak: 20, itemId: itemId('manual-sun-call'), count: 1 },
  ]),
  style: Object.freeze({ kind: 'endurance' }),
  blurb: 'Endurance: HP, status and stamina carry from battle to battle; heal only with items. Sets of five.',
}) as FacilityDef;

/** The Lantern Archive's rule per set (the last repeats). */
export const ARCHIVE_RULES: readonly BattleRestriction[] = Object.freeze([
  Object.freeze({ id: 'low-power', label: 'Moves of power 80 or less', maxMovePower: 80 }),
  Object.freeze({ id: 'plain-orders', label: 'No combos and no Calls', noCombos: true, noCalls: true }),
  Object.freeze({
    id: 'bare-hands',
    label: 'Physical and status moves only, no items',
    categories: Object.freeze(['physical', 'status']),
    noItems: true,
  }),
  Object.freeze({
    id: 'old-ways',
    label: 'Power 80 or less, no combos, no Calls, no items',
    maxMovePower: 80,
    noCombos: true,
    noCalls: true,
    noItems: true,
  }),
]) as readonly BattleRestriction[];

/** The Lantern Archive: restricted battles. Entrants share a type; each set has a move rule. */
export const LANTERN_ARCHIVE: FacilityDef = Object.freeze({
  id: 'lantern-archive',
  name: 'Lantern Archive',
  venue: null,
  format: 'singles',
  entrySize: 3,
  opponentSize: 3,
  levelRule: Object.freeze({ kind: 'cap', level: 420 }),
  setLength: 7,
  recovery: 'full',
  ...NO_LEGENDS,
  aiTierBySet: Object.freeze([2, 3, 3, 4]),
  roleBySet: Object.freeze(['entrantC', 'entrantB', 'entrantA', 'entrantS']),
  rewards: Object.freeze([
    { streak: 7, itemId: itemId('kite-feather'), count: 1 },
    { streak: 14, itemId: itemId('manual-sand-call'), count: 1 },
    { streak: 28, itemId: itemId('manual-drowsy-pollen'), count: 1 },
  ]),
  style: Object.freeze({ kind: 'restricted', bySet: ARCHIVE_RULES }),
  entryRule: Object.freeze({ kind: 'sharedType' }),
  blurb: 'Restricted: three Kindrels that share a type, capped at 420, and a new rule every set.',
}) as FacilityDef;

/**
 * The Kindred Bridge: cooperative battles. Doubles beside a rival (one per run, in turn), each
 * of you with two Kindrels, against two trainers.
 */
export const KINDRED_BRIDGE: FacilityDef = Object.freeze({
  id: 'kindred-bridge',
  name: 'Kindred Bridge',
  venue: null,
  format: 'doubles',
  entrySize: 2,
  opponentSize: 2,
  levelRule: Object.freeze({ kind: 'fixed', level: 420 }),
  setLength: 5,
  recovery: 'full',
  ...NO_LEGENDS,
  aiTierBySet: Object.freeze([2, 3, 4]),
  roleBySet: Object.freeze(['entrantB', 'entrantA', 'entrantS']),
  rewards: Object.freeze([
    { streak: 5, itemId: itemId('wool-scarf'), count: 1 },
    { streak: 10, itemId: itemId('manual-shard-scatter'), count: 1 },
    { streak: 20, itemId: itemId('bell-earring'), count: 1 },
  ]),
  style: Object.freeze({
    kind: 'coop',
    partners: Object.freeze([
      { name: 'Cassia', title: 'Rival' },
      { name: 'Theo', title: 'Rival' },
      { name: 'Nadia', title: 'Rival' },
      { name: 'Kasimir', title: 'Rival' },
      { name: 'Rafe', title: 'Rival' },
    ]),
  }),
  blurb: 'Co-op: two Kindrels beside a rival against two trainers. Your partner changes every run.',
}) as FacilityDef;

/** Every facility, by id, in the order the hub lists them. */
export const FACILITIES: readonly FacilityDef[] = Object.freeze([
  HORIZON_SPIRE,
  TWIN_SPAN,
  COLOSSUS_COURT,
  HOURGLASS_KEEP,
  WARDEN_RING,
  LONG_ROAD,
  LANTERN_ARCHIVE,
  KINDRED_BRIDGE,
]);

/** A facility by id. */
export function facilityById(id: string): FacilityDef | undefined {
  return FACILITIES.find((f) => f.id === id);
}
