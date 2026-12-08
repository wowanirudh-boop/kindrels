/**
 * The `endgame` save slice's data (track T27): rare expedition progress and every facility's
 * record. The global championship lives in the `championship` slice under `world`.
 */
import { type ExpeditionsState, initExpeditions, isExpeditionsState } from './expeditions';
import { type FacilityRecord, initFacilityRecord, isFacilityRecord } from './facilities';
import { isTournamentRecord, type TournamentRecord } from './tournaments';
import { initTrialsRecord, isTrialsRecord, type TrialsRecord } from './trials';

export interface EndgameState {
  expeditions: ExpeditionsState;
  /** By facility id. */
  facilities: Record<string, FacilityRecord>;
  /**
   * Grandmaster trials (track ENDGAME). Optional: a save written before trials existed has
   * none and reads as `initTrialsRecord()` (no slice version change needed).
   */
  trials?: TrialsRecord;
  /** Tournament venues' records by id (track ENDGAME); optional like `trials`. */
  tournaments?: Record<string, TournamentRecord>;
}

export function initEndgame(): EndgameState {
  return { expeditions: initExpeditions(), facilities: {}, trials: initTrialsRecord() };
}

/** The trials record, or a fresh one. */
export function trialsRecordOf(s: EndgameState): TrialsRecord {
  return s.trials ?? initTrialsRecord();
}

/** A facility's record, or a fresh one. */
export function facilityRecordOf(s: EndgameState, facilityId: string): FacilityRecord {
  return s.facilities[facilityId] ?? initFacilityRecord();
}

export function isEndgameState(x: unknown): x is EndgameState {
  if (typeof x !== 'object' || x === null || Array.isArray(x)) return false;
  const s = x as EndgameState;
  return (
    isExpeditionsState(s.expeditions) &&
    typeof s.facilities === 'object' &&
    s.facilities !== null &&
    !Array.isArray(s.facilities) &&
    Object.values(s.facilities).every(isFacilityRecord) &&
    (s.trials === undefined || isTrialsRecord(s.trials)) &&
    (s.tournaments === undefined ||
      (typeof s.tournaments === 'object' &&
        s.tournaments !== null &&
        Object.values(s.tournaments).every(isTournamentRecord)))
  );
}
