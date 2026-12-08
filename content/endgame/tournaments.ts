/**
 * Endgame tournaments (design document §23 v0.45: "dedicated endgame battle facilities and
 * tournaments"; track ENDGAME). A tournament venue runs cups: single-elimination brackets on the
 * World Arena's bracket engine, against generated entrants. Rewards are first-time items by
 * finish; no money (owner answer M6).
 */
import type { TournamentDef } from '../../src/contracts/endgame';
import { itemId } from '../../src/contracts/ids';

/**
 * The Crown Circuit: a sixteen-trainer cup, singles, three Kindrels at level 420. Four rounds
 * (round of 16, quarter-final, semi-final, final); the semi-final losers play for third. The
 * entrants fight at 330, 355, 385 and 420 by round (the third-place match as a semi-final).
 */
export const CROWN_CIRCUIT: TournamentDef = Object.freeze({
  id: 'crown-circuit',
  name: 'Crown Circuit',
  size: 16,
  format: 'singles',
  entrySize: 3,
  level: 420,
  // The field grows stronger each round; the final is fought level with the player. Equal
  // levels throughout made a cup four near coin-flips (about one smart win in 24 saves).
  foeLevelByRound: Object.freeze([330, 355, 385, 420]),
  aiTierByRound: Object.freeze([2, 3, 3, 4, 4]),
  names: Object.freeze([
    'Ardis',
    'Belen',
    'Corvin',
    'Dalia',
    'Eskil',
    'Fenna',
    'Galen',
    'Hesper',
    'Ivo',
    'Jessa',
    'Kellan',
    'Liesl',
    'Marek',
    'Noor',
    'Oswyn',
    'Pella',
    'Quill',
    'Rosalind',
    'Soren',
    'Talia',
  ]),
  rewards: Object.freeze([
    { finish: 3, itemId: itemId('whetstone-chip'), count: 1 },
    { finish: 2, itemId: itemId('breath-bead'), count: 1 },
    { finish: 1, itemId: itemId('manual-radiant-mend'), count: 1 },
  ]),
  blurb:
    'A sixteen-trainer cup: singles, three Kindrels at level 420, the field stronger every round. Lose once and you are out.',
}) as TournamentDef;

/** Every tournament venue. */
export const TOURNAMENTS: readonly TournamentDef[] = Object.freeze([CROWN_CIRCUIT]);

export function tournamentById(id: string): TournamentDef | undefined {
  return TOURNAMENTS.find((t) => t.id === id);
}
