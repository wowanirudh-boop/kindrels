/**
 * Track FIX-GUIDANCE, items 6 and 7: honest capture labels, the Run chance, and a practice catch
 * whose highlighted Move keeps the foe catchable.
 *
 * - The capture label is the band of the real formula's chance for that orb on that foe, so a
 *   label can no longer say "Low" for a throw the formula gives 60%, or "Fair" for 5%.
 * - Run: the engine's rule (faster side always escapes, else 50% + 25% per earlier try).
 * - Practice: in every region, for every first partner, the gentle highlight is never more likely
 *   to knock the practice Kindrel out than the best-move highlight, and the foe survives it.
 */
import { describe, expect, it } from 'vitest';
import type { BattleKindrel, SideView, SlotIndex } from '../../../src/contracts/battle';
import { type ItemId, type MoveId, REGION_IDS, type RegionId } from '../../../src/contracts/ids';
import { previewDamage } from '../../../src/engine/battle/view/forecast';
import { CAPTURE_ODDS_SCALE, captureOdds } from '../../../src/engine/progression/capture/odds';
import { createRng } from '../../../src/engine/rng';
import { BattleDriver } from '../../../src/game/battle/driver';
import { defaultMoveId } from '../../../src/game/battle/hints';
import { PLAYER_CONTROLLER } from '../../../src/game/battle/launcher';
import {
  CATCH_FAIR_FROM,
  CATCH_GOOD_FROM,
  catchBand,
  catchChance,
  gentleMoveId,
  pct,
  runOdds,
} from '../../../src/game/battle/odds';
import { regionPack, regionStarters } from '../../../src/game/campaign/regions';
import { createSliceSaveSystem, SliceGame } from '../../../src/game/slice/game';
import { practiceEncounter, WELCOME_ORB } from '../../../src/game/slice/welcome';
import { WILD_RULES_PRESET } from '../../../src/game/world/systems/launcher';
import { createMemoryStorage } from '../../../src/platform/storage';

describe('capture labels follow the formula', () => {
  const fixed = {
    resistance: 50,
    orbQuality: 1,
    orbSpecialtyFits: false,
    classBonus: 0,
    trainerCapability: 100,
    knowledge: 0 as const,
  };
  const target = {} as BattleKindrel;
  const features = { capture: () => fixed };
  const at = (hpPct: number, status: 'sleep' | null = null, staminaPct = 100) =>
    catchChance(features, target, { hpPct, staminaPct, status, level: 10 }, WELCOME_ORB) as number;

  it('is exactly the formula on the screen’s shares', () => {
    const p = at(50);
    const f = captureOdds({
      ...fixed,
      hp: 50,
      maxHp: 100,
      stamina: 100,
      staminaMax: 100,
      status: null,
      foeLevel: 10,
    });
    expect(p).toBeCloseTo(f / CAPTURE_ODDS_SCALE, 9);
  });

  it('bands by the chance itself, and rises as the foe weakens', () => {
    expect(catchBand(0.1)).toBe('low');
    expect(catchBand(CATCH_FAIR_FROM)).toBe('fair');
    expect(catchBand(CATCH_GOOD_FROM)).toBe('good');
    expect(at(10)).toBeGreaterThan(at(50));
    expect(at(50)).toBeGreaterThan(at(100));
    expect(at(50, 'sleep')).toBeGreaterThan(at(50));
    expect(pct(0.004)).toBe(1);
    expect(pct(0.999)).toBe(99);
  });

  it('a strong orb on an easy foe reads Good at full HP (the old label said Low for every full-HP foe)', () => {
    const easy = { capture: () => ({ ...fixed, resistance: 5, orbQuality: 3 }) };
    const p = catchChance(
      easy,
      target,
      { hpPct: 100, staminaPct: 100, status: null, level: 10 },
      WELCOME_ORB,
    );
    expect(catchBand(p as number)).toBe('good');
  });

  it('no odds when the orb cannot be used', () => {
    expect(
      catchChance(
        { capture: () => null },
        target,
        { hpPct: 1, staminaPct: 1, status: null, level: 1 },
        WELCOME_ORB,
      ),
    ).toBeNull();
    expect(
      catchChance({}, target, { hpPct: 1, staminaPct: 1, status: null, level: 1 }, WELCOME_ORB),
    ).toBeNull();
  });
});

function newGame(seed = 3): SliceGame {
  const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), seed, { now: () => 1 });
  g.flags.set({ ...g.flags.get(), 'hub-chapter-0-done': true } as never);
  return g;
}

/** The first turn's view of a practice catch with `starter` in region `r`. */
function practiceView(r: RegionId, starter: string) {
  const g = newGame();
  g.chooseStarter(starter as never, r);
  const hub = regionPack(r)?.def.hubArea ?? 'town';
  const enc = practiceEncounter(g, r, String(hub));
  if (!enc) throw new Error(`${r}: no practice encounter`);
  g.setItems({ ...g.items(), [WELCOME_ORB]: 5 });
  const prepared = g.prepare({
    kind: 'wild',
    format: 'singles',
    wild: enc,
    rulesPreset: WILD_RULES_PRESET,
    environment: { weather: enc.weather },
  });
  const driver = new BattleDriver(prepared.setup, prepared.data, {
    createRng,
    features: prepared.features,
    foe: prepared.foe,
    playerId: PLAYER_CONTROLLER,
  });
  const step = driver.start();
  if (step.prompt.kind !== 'turn') throw new Error('no first turn');
  return { g, prepared, view: step.prompt.view as SideView };
}

describe('the Run chance', () => {
  it('follows the engine: 75%, then 25% more per failed try, capped at 100 (v0.81)', () => {
    const { view } = practiceView(
      'tidewater' as RegionId,
      regionStarters('tidewater' as RegionId).choices[0],
    );
    expect(runOdds(view, 0).pct).toBe(75);
    expect(runOdds(view, 1).pct).toBe(100);
    expect(runOdds(view, 5).pct).toBe(100);
  });
});

describe('the practice catch highlight', () => {
  it('in every region, for every first partner, the gentle Move leaves the foe catchable', () => {
    const rows: string[] = [];
    for (const r of REGION_IDS) {
      if (!regionPack(r)) continue;
      for (const starter of regionStarters(r).choices) {
        const { prepared, view } = practiceView(r, starter);
        const me = view.own.active[0];
        if (!me) throw new Error('no lead');
        const moves = me.moveCosts
          .map((m) => ({ id: `move:${m.moveId}`, moveId: m.moveId as MoveId }))
          .filter((m) => {
            const d = prepared.data.moves.get(m.moveId);
            return d && d.category !== 'status' && d.power > 0;
          });
        const user = { side: 0 as const, slot: 0 as SlotIndex };
        const foe = { side: 1 as const, slot: 0 as SlotIndex };
        const ko = (id: string | undefined) => {
          const m = moves.find((x) => x.id === id);
          return m ? previewDamage(view, user, m.moveId, foe, prepared.data).koChance : 0;
        };
        const gentle = gentleMoveId(view, 0 as SlotIndex, moves, prepared.data);
        const best = defaultMoveId(
          moves.map((m) => ({ id: m.id, power: prepared.data.moves.get(m.moveId)?.power ?? 0 })),
        );
        rows.push(
          `${r} ${starter}: best ${best} ko ${ko(best).toFixed(2)}, gentle ${gentle} ko ${ko(gentle).toFixed(2)}`,
        );
        expect(gentle, `${r} ${starter}`).toBeDefined();
        expect(ko(gentle), `${r} ${starter}`).toBeLessThanOrEqual(ko(best) + 1e-9);
        expect(ko(gentle), `${r} ${starter}: the gentle Move should not knock it out`).toBeLessThan(0.5);
        // After a first hit (the foe at 55%), the gentle pick is still no likelier to finish it.
        const hurt = {
          ...view,
          foe: { ...view.foe, active: view.foe.active.map((f) => (f ? { ...f, hpPct: 55 } : f)) },
        } as SideView;
        const koHurt = (id: string | undefined) => {
          const m = moves.find((x) => x.id === id);
          return m ? previewDamage(hurt, user, m.moveId, foe, prepared.data).koChance : 0;
        };
        const gentleHurt = gentleMoveId(hurt, 0 as SlotIndex, moves, prepared.data);
        expect(koHurt(gentleHurt), `${r} ${starter} at 55%`).toBeLessThanOrEqual(koHurt(best) + 1e-9);
      }
    }
    console.info(rows.join('\n'));
  });

  it('the practice orb on the practice foe has an honest label at full HP and when weakened', () => {
    const r = 'starwell' as RegionId;
    const { prepared, view } = practiceView(r, regionStarters(r).choices[0]);
    const foe = view.foe.active[0];
    if (!foe) throw new Error('no foe');
    const target = prepared.setup.sides[1].roster[0] as BattleKindrel;
    const full = catchChance(prepared.features, target, foe, WELCOME_ORB as ItemId) as number;
    const half = catchChance(
      prepared.features,
      target,
      { ...foe, hpPct: 40 },
      WELCOME_ORB as ItemId,
    ) as number;
    console.info(
      `practice orb: full HP ${pct(full)}% (${catchBand(full)}), 40% HP ${pct(half)}% (${catchBand(half)})`,
    );
    expect(half).toBeGreaterThan(full);
  });
});
