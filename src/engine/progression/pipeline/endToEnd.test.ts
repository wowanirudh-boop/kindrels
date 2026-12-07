import { describe, expect, it } from 'vitest';
import { agent, RULES, setup } from '../../../../tests/sim/battles/helpers/fixtures';
import type { BattleAction, BattleData } from '../../../contracts/battle';
import type { Kindrel } from '../../../contracts/kindrel';
import { legalActionsFromView, simulateBattle } from '../../battle/core';
import { createRng } from '../../rng';
import { createKindrel, toBattleKindrel } from '../kindrel/create';
import { F, lifecycleDb, testCapture, uid } from '../kindrel/lifecycle.fixture';
import { applyBattle } from './applyBattle';

const db = lifecycleDb();
const data: BattleData = { moves: db.moves, combos: db.combos, calls: db.calls, typeChart: db.typeChart };
const attacker = (id: string) =>
  agent(id, (view) => legalActionsFromView(view).find((a) => a.kind === 'move') as BattleAction);

describe('persistent Kindrel → battle → pipeline', () => {
  it('runs a real battle on derived copies and feeds the result back', () => {
    const mine: Kindrel[] = [
      createKindrel({ uid: uid(1), formId: F.seed, level: 30, capture: testCapture(F.seed, 30) }, db),
      createKindrel({ uid: uid(2), formId: F.seed, level: 30, capture: testCapture(F.seed, 30) }, db),
    ];
    const foe = createKindrel(
      { uid: uid(50), formId: F.kite, level: 28, capture: testCapture(F.kite, 28) },
      db,
    );
    const s = {
      ...setup([toBattleKindrel(mine[0] as Kindrel, db)], [toBattleKindrel(foe, db)], 7),
      rules: RULES,
    };
    const { result } = simulateBattle(s, [attacker('a'), attacker('b')], data, { createRng });
    const { party, report } = applyBattle(mine, result, db, { side: 0, regionId: 'tidewater', gameDay: 2 });
    const [a, bench] = party as [Kindrel, Kindrel];
    expect(report[0]?.participant).toBe(true);
    expect(report[1]?.participant).toBe(false);
    expect(a.history.battles.trainer?.fought).toBe(1);
    expect(a.expertise.fire).toBeGreaterThan(0);
    expect(a.expertise.air).toBe(a.expertise.fire);
    expect(a.library.reduce((sum, l) => sum + l.masteryPts, 0)).toBeGreaterThan(0);
    expect(bench.expertise).toEqual({});
    expect(bench.ep).toBe(0);
    if (result.winner === 0) expect(report[1]?.xp).toBeGreaterThan(0);
  });
});
