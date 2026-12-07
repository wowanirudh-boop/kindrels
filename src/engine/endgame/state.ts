/**
 * The `endgame` save slice's data (track T27): rare expedition progress and every facility's
 * record. The global championship lives in the `championship` slice under `world`.
 */
import { type ExpeditionsState, initExpeditions, isExpeditionsState } from './expeditions';
import { type FacilityRecord, initFacilityRecord, isFacilityRecord } from './facilities';

export interface EndgameState {
  expeditions: ExpeditionsState;
  /** By facility id. */
  facilities: Record<string, FacilityRecord>;
}

export function initEndgame(): EndgameState {
  return { expeditions: initExpeditions(), facilities: {} };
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
    Object.values(s.facilities).every(isFacilityRecord)
  );
}
