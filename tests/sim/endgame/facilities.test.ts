/**
 * Battle facilities (P7; design document §23 v0.45): the engine and the Horizon Spire end to
 * end: entry rules, generated opponents, sets and recovery, streak rewards, no money.
 */
import { describe, expect, it } from 'vitest';
import { HORIZON_SPIRE } from '../../../content/endgame/facilities';
import { type FamilyId, familyId } from '../../../src/contracts/ids';
import { createBattleSettledHub } from '../../../src/engine/competition';
import { newWallet, settleBattle } from '../../../src/engine/economy';
import {
  beginFacilityBattle,
  checkEntry,
  enterFacility,
  type FacilityEntrant,
  FacilityError,
  type FacilityRecord,
  facilityLevel,
  facilityRecovery,
  initFacilityRecord,
  isFacilityRecord,
  leaveFacility,
  nextOpponent,
  reportFacilityBattle,
} from '../../../src/engine/endgame';
import { POOL } from '../competition/fixtures';

const DEF = HORIZON_SPIRE;
const SEED = 4242;
const entrant = (n: number, o: Partial<FacilityEntrant> = {}): FacilityEntrant => ({
  uid: `k${n}`,
  familyId: familyId(`fam-${n}`),
  legendary: false,
  level: 300 + n,
  ...o,
});
const ENTRY = [entrant(1), entrant(2), entrant(3)];

/** Plays `wins` wins in a row (then stops, or loses when `thenLose`). */
function play(r0: FacilityRecord, wins: number, thenLose = false) {
  let r = r0;
  const rewards: number[] = [];
  const effects: string[] = [];
  for (let i = 0; i < wins + (thenLose ? 1 : 0); i++) {
    const opp = nextOpponent(r, DEF, SEED, POOL);
    const rep = reportFacilityBattle(beginFacilityBattle(r), DEF, opp, i < wins);
    r = rep.record;
    rewards.push(...rep.rewards.map((x) => x.streak));
    effects.push(rep.effect);
  }
  return { record: r, rewards, effects };
}

describe('facility entry', () => {
  it('takes exactly three distinct, non-legendary families', () => {
    expect(checkEntry(DEF, ENTRY)).toEqual([]);
    expect(checkEntry(DEF, ENTRY.slice(0, 2)).map((i) => i.code)).toEqual(['size']);
    expect(
      checkEntry(DEF, [entrant(1), entrant(2), entrant(3, { legendary: true })]).map((i) => i.code),
    ).toEqual(['legendary']);
    const dup = [entrant(1), entrant(2), entrant(3, { familyId: 'fam-1' as FamilyId })];
    expect(checkEntry(DEF, dup).map((i) => i.code)).toEqual(['duplicateFamily']);
    expect(() => enterFacility(initFacilityRecord(), DEF, dup)).toThrow(FacilityError);
  });

  it('fights at a fixed level 420 inside the global band', () => {
    expect(facilityLevel(DEF, 10)).toBe(420);
    expect(facilityLevel(DEF, 999)).toBe(420);
    expect(facilityLevel({ ...DEF, levelRule: { kind: 'cap', level: 420 } }, 300)).toBe(300);
    expect(facilityLevel({ ...DEF, levelRule: { kind: 'cap', level: 420 } }, 500)).toBe(420);
  });
});

describe('a Horizon Spire run end to end', () => {
  const start = enterFacility(initFacilityRecord(), DEF, ENTRY);

  it('generates the same opponent for the same save, run and battle, and rising sets', () => {
    const a = nextOpponent(start, DEF, SEED, POOL);
    expect(nextOpponent(start, DEF, SEED, POOL)).toEqual(a);
    expect(nextOpponent(start, DEF, SEED + 1, POOL).trainer.team).not.toEqual(a.trainer.team);
    expect(a).toMatchObject({ battle: 0, setIndex: 0, kind: 'facility', level: 420, aiTier: 2 });
    expect(a.trainer.role).toBe('entrantC');
    const fams = a.trainer.team.members.map((m) => m.familyId);
    expect(fams).toHaveLength(3);
    expect(new Set(fams).size).toBe(3);
    const late = play(start, 21).record;
    const opp = nextOpponent(late, DEF, SEED, POOL);
    expect(opp).toMatchObject({ battle: 21, setIndex: 3, aiTier: 4 });
    expect(opp.trainer.role).toBe('entrantS');
    expect(nextOpponent(play(start, 6).record, DEF, SEED, POOL).setEnd).toBe(true);
  });

  it('clears sets of seven, grants each reward once, and a loss ends the run', () => {
    const run = play(start, 15, true);
    expect(run.effects.filter((e) => e === 'setCleared')).toHaveLength(2);
    expect(run.effects.at(-1)).toBe('runEnded');
    expect(run.rewards).toEqual([7, 14]);
    expect(run.record).toMatchObject({ runs: 1, bestStreak: 15, totalWins: 15, claimed: [7, 14], run: null });
    // A second run reaching 14 earns nothing new; 21 is new.
    const again = play(enterFacility(run.record, DEF, ENTRY), 21);
    expect(again.rewards).toEqual([21]);
    expect(again.record.runs).toBe(2);
    expect(again.record.bestStreak).toBe(21);
  });

  it('heals fully between battles; moves change only at a set boundary', () => {
    const mid = play(start, 3).record;
    expect(facilityRecovery(mid, DEF)).toEqual({
      itemHealing: true,
      freeRecovery: true,
      reconfigure: false,
      leaveVenue: true,
    });
    expect(facilityRecovery(play(start, 7).record, DEF).reconfigure).toBe(true);
    expect(facilityRecovery(beginFacilityBattle(mid), DEF).itemHealing).toBe(false);
    const itemsOnly = { ...DEF, recovery: 'items' as const };
    expect(facilityRecovery(mid, itemsOnly).freeRecovery).toBe(false);
  });

  it('leaving at a set boundary suspends the streak; leaving mid-set ends the run', () => {
    const atSeven = play(start, 7).record;
    const away = leaveFacility(atSeven, DEF);
    expect(away.run).toMatchObject({ streak: 7, suspended: true });
    expect(() => nextOpponent(away, DEF, SEED, POOL)).toThrow(FacilityError);
    expect(() => enterFacility(away, DEF, [entrant(4), entrant(5), entrant(6)])).toThrow(/same entry/);
    const back = enterFacility(away, DEF, ENTRY);
    expect(back.run).toMatchObject({ streak: 7, suspended: false });
    expect(back.runs).toBe(1);
    expect(nextOpponent(back, DEF, SEED, POOL).battle).toBe(7);

    const ended = leaveFacility(play(start, 9).record, DEF);
    expect(ended.run).toBeNull();
    expect(ended.bestStreak).toBe(9);
  });

  it('never moves money: every outcome is a facility battle the economy leaves alone', () => {
    const hub = createBattleSettledHub();
    let wallet = newWallet();
    const before = wallet.marks;
    hub.onBattleSettled((o) => {
      wallet = settleBattle(wallet, o, { k: 8 }).wallet;
    });
    let r = start;
    for (let i = 0; i < 4; i++) {
      const opp = nextOpponent(r, DEF, SEED, POOL);
      r = reportFacilityBattle(beginFacilityBattle(r), DEF, opp, i < 3, {
        onBattleSettled: hub.settle,
      }).record;
    }
    expect(wallet.marks).toBe(before);
    expect(wallet.paid).toEqual([]);
  });

  it('every record along the way is a valid slice value', () => {
    expect(isFacilityRecord(JSON.parse(JSON.stringify(play(start, 5).record)))).toBe(true);
    expect(isFacilityRecord({ ...initFacilityRecord(), claimed: [-1] })).toBe(false);
  });
});
