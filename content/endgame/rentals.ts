/**
 * The Loan Ladder (owner decision 2026-12-09, GDD v0.70; track FRONTIER): the one rental format,
 * run inside the Horizon Spire and nowhere else. The player is loaned three Kindrels drawn at
 * random from a fixed pool and fights four battles at the Spire's level, 420. Their own
 * Kindrels, levels, held items, bag and training stay at home. After each win they may swap one
 * loaned Kindrel for one of the beaten opponent's. Opponents field Kindrels from the same pool,
 * so knowing the pool is the skill the format tests.
 *
 * The pool holds one fully evolved, non-legendary Kindrel per type (by its first type), base
 * totals 490–530, so no draw is far stronger than another. Moves are the last four each form
 * knows at level 420 (the trials' convention); no held items.
 *
 * Rewards follow the facilities' rules: items granted once, the first time a run reaches the
 * streak, never money and never a campaign crest manual.
 */
import type { FacilityDef } from '../../src/contracts/endgame';
import { type FormId, itemId } from '../../src/contracts/ids';
import { HORIZON_SPIRE } from './facilities';

/** One loanable Kindrel: a pool id (stable in saves) and its form. */
export interface LoanKindrelDef {
  readonly id: string;
  readonly formId: FormId;
}

const loan = (formId: string): LoanKindrelDef => Object.freeze({ id: formId, formId: formId as FormId });

/** The fixed loan pool: nineteen Kindrels, one per first type. */
export const LOAN_POOL: readonly LoanKindrelDef[] = Object.freeze([
  loan('aerolumen'),
  loan('arcstilt'),
  loan('aurapuff'),
  loan('axodelve'),
  loan('bitternight'),
  loan('bladehawker'),
  loan('blarehorn'),
  loan('bloomjelly'),
  loan('bogdragoon'),
  loan('boilhorn'),
  loan('boughsage'),
  loan('bowreaper'),
  loan('bristletusk'),
  loan('chimarrow'),
  loan('cindrime'),
  loan('cloakwraith'),
  loan('cragmantle'),
  loan('platefist'),
  loan('cuspecter'),
]);

/** Wins that complete a Loan Ladder run (one short set; the run then ends). */
export const LOAN_STREAK = 4;

/**
 * The Loan Ladder's rules as a facility def. It is not one of the eight venues in
 * `FACILITIES`: it is a format of the Horizon Spire, with its own record under its own id.
 */
export const LOAN_LADDER: FacilityDef = Object.freeze({
  id: 'horizon-spire-loan',
  name: 'Loan Ladder',
  venue: HORIZON_SPIRE.venue,
  format: 'singles',
  entrySize: 3,
  opponentSize: 3,
  levelRule: HORIZON_SPIRE.levelRule,
  setLength: LOAN_STREAK,
  recovery: 'full',
  bansLegendaries: true,
  uniqueFamilies: true,
  aiTierBySet: Object.freeze([3]),
  roleBySet: Object.freeze(['entrantB']),
  rewards: Object.freeze([
    { streak: 2, itemId: itemId('thrift-knot'), count: 1 },
    { streak: LOAN_STREAK, itemId: itemId('bark-vest'), count: 1 },
  ]),
  style: Object.freeze({ kind: 'standard' }),
  blurb:
    'Loaned Kindrels: three drawn from a fixed pool, at level 420, four battles. After a win you may swap one for a Kindrel of the team you beat.',
}) as FacilityDef;

/** The facility that hosts the Loan Ladder. */
export const LOAN_HOST_ID = HORIZON_SPIRE.id;

/** A pool Kindrel by id. */
export function loanById(id: string): LoanKindrelDef | undefined {
  return LOAN_POOL.find((k) => k.id === id);
}
