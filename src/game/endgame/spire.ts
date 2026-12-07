/**
 * The Horizon Spire in the game layer (track I7; engine: T27's `facilities.ts`, content:
 * `HORIZON_SPIRE`). Enter with three party Kindrels (checked and locked), fight generated
 * opponents set by set, collect item rewards into the bag, and leave or suspend at a set's end.
 * Every battle settles with kind `facility`: no money (M6). Player Kindrels fight as battle
 * copies at the Spire's level; the saved party never changes.
 */
import { HORIZON_SPIRE } from '../../../content/endgame/facilities';
import { bandFor } from '../../contracts/bands';
import type { BattleResult } from '../../contracts/battle';
import type { FacilityDef, FacilityReward } from '../../contracts/endgame';
import type { FamilyId } from '../../contracts/ids';
import type { RecoveryRules, RosterFamily } from '../../engine/competition';
import {
  atSetBoundary,
  beginFacilityBattle,
  checkEntry,
  type EntryIssue,
  enterFacility,
  type FacilityEntrant,
  type FacilityHooks,
  type FacilityOpponent,
  type FacilityRecord,
  type FacilityReport,
  facilityLevel,
  facilityRecordOf,
  facilityRecovery,
  leaveFacility,
  nextOpponent,
  reportFacilityBattle,
} from '../../engine/endgame';
import { addItem } from '../../engine/progression/items/inventory';
import type { SliceGame } from '../slice/game';
import { applyEndgameBattle, type EndgameAfter, type EndgameBattle, prepareEndgameBattle } from './battles';
import { ENDGAME_SLICE } from './endgameSlice';
import { rosterFamilies } from './global';

/** The band k facility opponents are scaled at (the World Arena's). */
export const FACILITY_K = 8;

function endgame(g: SliceGame) {
  return g.system.handle(g.save, ENDGAME_SLICE);
}

/** The facility's record (a copy). */
export function spireRecord(g: SliceGame, def: FacilityDef = HORIZON_SPIRE): FacilityRecord {
  return structuredClone(facilityRecordOf(endgame(g).get(), def.id));
}

function setRecord(g: SliceGame, def: FacilityDef, r: FacilityRecord): void {
  const s = endgame(g).get();
  endgame(g).set({ ...s, facilities: { ...s.facilities, [def.id]: r } });
}

/** Party Kindrels as facility entrants, in the order of `uids`. Throws for a uid not in the party. */
export function spireEntrants(g: SliceGame, uids: readonly string[]): FacilityEntrant[] {
  const party = new Map(g.party().map((k) => [k.uid as string, k]));
  return uids.map((u) => {
    const k = party.get(u);
    if (!k) throw new Error(`Kindrel ${u} is not in the party`);
    const form = g.db.forms.get(k.formId);
    return {
      uid: u,
      familyId: (form?.familyId ?? k.formId) as FamilyId,
      legendary: form?.legendary === true,
      level: k.level,
    };
  });
}

/** What keeps an entry out (empty when it may enter). */
export function spireEntryIssues(g: SliceGame, uids: readonly string[], def = HORIZON_SPIRE): EntryIssue[] {
  return checkEntry(def, spireEntrants(g, uids));
}

/** Starts a run, or resumes a suspended one with the same entry. */
export function enterSpire(g: SliceGame, uids: readonly string[], def = HORIZON_SPIRE): FacilityRecord {
  const r = enterFacility(spireRecord(g, def), def, spireEntrants(g, uids));
  setRecord(g, def, r);
  return structuredClone(r);
}

/** The families a facility may field: every non-legendary family of the form db. */
export function spirePool(g: SliceGame): RosterFamily[] {
  return rosterFamilies(g);
}

/** The run's next opponent, or null when no run is under way. */
export function spireOpponent(g: SliceGame, def = HORIZON_SPIRE): FacilityOpponent | null {
  const r = spireRecord(g, def);
  if (!r.run || r.run.suspended) return null;
  return nextOpponent(r, def, g.save.seed, spirePool(g));
}

export interface SpireBattle extends EndgameBattle {
  opponent: FacilityOpponent;
  def: FacilityDef;
}

/** The next battle, ready for the view: the entry as battle copies at the Spire's level. */
export function prepareSpireBattle(g: SliceGame, def = HORIZON_SPIRE): SpireBattle {
  const r = spireRecord(g, def);
  const opponent = spireOpponent(g, def);
  if (!opponent || !r.run) throw new Error('no Spire run is under way');
  const b = prepareEndgameBattle(g, {
    kind: 'trainer',
    origin: 'facility',
    battleKind: 'facility',
    trainer: opponent.trainer,
    k: FACILITY_K,
    band: bandFor(FACILITY_K),
    format: def.format,
    seedLabel: `facility:${def.id}:${r.run.number}:${opponent.battle}`,
    aiTier: opponent.aiTier,
    foeLevel: opponent.level,
    playerUids: r.run.entry,
    playerLevel: (own) => facilityLevel(def, own),
  });
  return { ...b, opponent, def };
}

export interface SpireReport {
  report: FacilityReport;
  /** Rewards added to the bag by this battle. */
  rewards: FacilityReward[];
  after?: EndgameAfter;
}

/** Reports the current battle (won or not); rewards go to the bag. Never moves money. */
export function reportSpire(
  g: SliceGame,
  opponent: FacilityOpponent,
  won: boolean,
  def = HORIZON_SPIRE,
  hooks: FacilityHooks = {},
): SpireReport {
  const report = reportFacilityBattle(beginFacilityBattle(spireRecord(g, def)), def, opponent, won, hooks);
  setRecord(g, def, report.record);
  let items = g.items();
  for (const x of report.rewards) items = addItem(items, x.itemId, x.count);
  g.setItems(items);
  return { report, rewards: report.rewards };
}

/** Applies a played Spire battle (items used; the party is untouched) and reports it. */
export function reportSpireBattle(g: SliceGame, b: SpireBattle, result: BattleResult): SpireReport {
  const after = applyEndgameBattle(g, b, result);
  return { ...reportSpire(g, b.opponent, after.end === 'won', b.def), after };
}

/** True at a run's start or right after a set is cleared. */
export function spireAtBoundary(g: SliceGame, def = HORIZON_SPIRE): boolean {
  return atSetBoundary(spireRecord(g, def), def);
}

/** What the player may do between Spire battles. */
export function spireRecovery(g: SliceGame, def = HORIZON_SPIRE): RecoveryRules {
  return facilityRecovery(spireRecord(g, def), def);
}

/** Leaves the Spire: at a set's end the run is suspended, mid-set it ends. */
export function leaveSpire(g: SliceGame, def = HORIZON_SPIRE): FacilityRecord {
  const r = leaveFacility(spireRecord(g, def), def);
  setRecord(g, def, r);
  return structuredClone(r);
}
