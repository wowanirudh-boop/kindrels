/**
 * The Horizon Spire in the game layer (track I7; engine: T27's `facilities.ts`, content:
 * `HORIZON_SPIRE`). Enter with three party Kindrels (checked and locked), fight generated
 * opponents set by set, collect item rewards into the bag, and leave or suspend at a set's end.
 * Every battle settles with kind `facility`: no money (M6). Player Kindrels fight as battle
 * copies at the Spire's level; the saved party never changes.
 */
import { HORIZON_SPIRE } from '../../../content/endgame/facilities';
import { bandFor } from '../../contracts/bands';
import type { BattleKindrel, BattleResult, BattleRules } from '../../contracts/battle';
import type { FacilityDef, FacilityReward } from '../../contracts/endgame';
import type { FamilyId } from '../../contracts/ids';
import type { RecoveryRules, RosterFamily } from '../../engine/competition';
import {
  atSetBoundary,
  beginFacilityBattle,
  carryAfterBattle,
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
      types: form?.types ?? [],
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

/**
 * Set style in every facility (owner decision 2026-12-09, GDD v0.70): no switch offer when a
 * foe sends in its next Kindrel. It overrides the v0.64 offer inside the facilities only; the
 * campaign, halls, championships, tournaments, trials and expeditions keep it.
 */
export const FACILITY_SET_STYLE: Readonly<Pick<BattleRules, 'switchOffer'>> = Object.freeze({
  switchOffer: false,
});

/** The hub's line for the set-style rule. */
export const SET_STYLE_RULE = 'Set style: no free switch when a foe sends in its next Kindrel.';

/**
 * The rule changes a facility makes (§17 v0.35 formats; track ENDGAME): set style everywhere,
 * then by style the boss's actions per turn, the survive and guard objectives, the endurance
 * carry, a restriction.
 */
export function facilityRules(def: FacilityDef, opponent: FacilityOpponent): Partial<BattleRules> {
  const st = def.style;
  const out: Partial<BattleRules> = { ...FACILITY_SET_STYLE };
  if (st?.kind === 'boss') out.actionsPerTurn = st.actionsPerTurn;
  if (st?.kind === 'survive') out.objective = { kind: 'survive', turns: st.turns, side: 0 };
  if (st?.kind === 'guard')
    out.objective = { kind: 'guardAlly', side: 0, slot: 1, ...(st.cover ? { cover: true } : {}) };
  if (st?.kind === 'endurance') out.carryStamina = true;
  if (opponent.restriction) out.restriction = opponent.restriction;
  return out;
}

/** An endurance run's carried HP, status and stamina applied to a battle copy. */
function carried(g: SliceGame, def: FacilityDef): ((k: BattleKindrel) => BattleKindrel) | undefined {
  const carry = spireRecord(g, def).run?.carry;
  if (def.style?.kind !== 'endurance' || !carry) return undefined;
  return (k) => {
    const c = carry[k.uid];
    if (!c) return k;
    const maxHp = k.stats.hp;
    return {
      ...k,
      hp: c.hpPm === 0 ? 0 : Math.max(1, Math.round((maxHp * c.hpPm) / 1000)),
      status: c.status,
      stamina: Math.round((k.staminaMax * c.staminaPm) / 1000),
    };
  };
}

/** The next battle, ready for the view: the entry as battle copies at the facility's level. */
export function prepareSpireBattle(g: SliceGame, def = HORIZON_SPIRE): SpireBattle {
  const r = spireRecord(g, def);
  const opponent = spireOpponent(g, def);
  if (!opponent || !r.run) throw new Error(`no ${def.name} run is under way`);
  const adjust = carried(g, def);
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
    rules: facilityRules(def, opponent),
    ...(opponent.second ? { second: opponent.second } : {}),
    ...(opponent.ally ? { ally: opponent.ally } : {}),
    ...(adjust ? { adjustPlayer: adjust } : {}),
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
  const out = { ...reportSpire(g, b.opponent, after.end === 'won', b.def), after };
  // An endurance run keeps its entrants' HP, status and stamina until the set ends.
  if (b.def.style?.kind === 'endurance') {
    const maxes = new Map(
      b.setup.sides[0].roster.map((k) => [k.uid as string, { hp: k.stats.hp, stamina: k.staminaMax }]),
    );
    const rec = carryAfterBattle(
      spireRecord(g, b.def),
      b.def,
      result.perKindrel,
      (u) => maxes.get(u) ?? null,
    );
    setRecord(g, b.def, rec);
    out.report = { ...out.report, record: structuredClone(rec) };
  }
  return out;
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

// ---- Every facility (track ENDGAME) ----------------------------------------------------------
// The functions above take any facility's def; these names read better for the others.

/** A facility's record (a copy). */
export const facilityRecord = spireRecord;
/** What keeps an entry out of a facility (empty when it may enter). */
export const facilityEntryIssues = spireEntryIssues;
/** Starts a facility run, or resumes a suspended one with the same entry. */
export const enterFacilityRun = enterSpire;
/** The facility run's next opponent, or null. */
export const facilityOpponent = spireOpponent;
/** The facility's next battle, ready for the view. */
export const prepareFacilityBattle = prepareSpireBattle;
/** Applies a played facility battle and reports it. */
export const reportFacilityRun = reportSpireBattle;
/** Leaves a facility (suspends at a set's end, ends the run mid-set). */
export const leaveFacilityRun = leaveSpire;
