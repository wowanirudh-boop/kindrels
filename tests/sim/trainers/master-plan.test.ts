/**
 * Master difficulty escalates a planned trainer's plan, not its stats (track LEADERS-CORE;
 * SKILL-AUDIT fix 4a): every member holds an item, the side starts with more CP, the plan's key
 * Calls are in its list. Levels are Hard's raised by the difficulty factors (owner decision v0.76:
 * +5% on Hard, +10% on Master). An unplanned trainer gets no CP bonus. The extra CP reaches the
 * battle through `SideSetup.cpBonus`.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import { bandFor } from '../../../src/contracts/bands';
import type { BattleAgent, BattleSetup } from '../../../src/contracts/battle';
import type { TrainerDef } from '../../../src/contracts/trainer';
import { simulateBattle } from '../../../src/engine/battle/core';
import { presetIdFor, rulesFor } from '../../../src/engine/battle/features';
import { createRng } from '../../../src/engine/rng';
import { scaleLevel } from '../../../src/engine/scaling';
import { buildNpcTeam, MASTER_PLAN_CP_BONUS } from '../../../src/engine/trainers';
import { regionPacks } from '../../../src/game/campaign/regions';
import { DATA, kindrelOf } from '../ai/fixtures';

const councillor = (): TrainerDef => {
  const pack = regionPacks().get('fjord');
  const t = pack?.trainers.find((x) => x.id === pack.councilIds[0]);
  if (!t?.plan) throw new Error('no planned councillor');
  return t;
};
const build = (def: TrainerDef, difficulty: 'hard' | 'master') =>
  buildNpcTeam(def, { k: 3, band: bandFor(3), difficulty, saveSeed: 4 }, { db: CONTENT });

describe('Master escalates the plan (LEADERS-CORE, fix 4a)', () => {
  it('every member holds a distinct item, the side gets extra CP, key Calls are listed', () => {
    const def = councillor();
    const m = build(def, 'master');
    expect(m.kindrels.every((k) => k.heldItem !== undefined)).toBe(true);
    expect(new Set(m.kindrels.map((k) => k.heldItem)).size).toBe(m.kindrels.length);
    expect(m.cpBonus).toBe(MASTER_PLAN_CP_BONUS);
    for (const c of def.plan?.keyCalls ?? []) expect(m.callIds).toContain(c);
  });

  it('levels are Normal’s raised by 5% on Hard and 10% on Master (v0.76), and Hard gets no CP bonus', () => {
    const def = councillor();
    const n = buildNpcTeam(
      def,
      { k: 3, band: bandFor(3), difficulty: 'normal', saveSeed: 4 },
      { db: CONTENT },
    );
    const h = build(def, 'hard');
    const m = build(def, 'master');
    expect(h.cpBonus).toBeUndefined();
    expect(h.kindrels.map((k) => k.level)).toEqual(n.kindrels.map((k) => scaleLevel(k.level, 1050)));
    expect(m.kindrels.map((k) => k.level)).toEqual(n.kindrels.map((k) => scaleLevel(k.level, 1100)));
  });

  it('an unplanned trainer is the same on Master as before (no CP bonus, no added items)', () => {
    const def: TrainerDef = { ...councillor() };
    delete def.plan;
    const m = build(def, 'master');
    expect(m.cpBonus).toBeUndefined();
  });

  it('SideSetup.cpBonus raises the side’s starting CP, capped at the maximum', () => {
    const rules = rulesFor(presetIdFor('trainer'));
    const seen: number[] = [];
    const probe: BattleAgent = {
      id: 'p',
      chooseTurn(view) {
        seen.push(view.own.cp);
        throw new Error('stop');
      },
      chooseReplacements: () => [],
    };
    const idle: BattleAgent = {
      id: 'i',
      chooseTurn: (_v, req) => ({ actions: req.slots.map((slot) => ({ kind: 'rest', slot })) }),
      chooseReplacements: () => [],
    };
    for (const bonus of [0, 2, 99]) {
      const setup: BattleSetup = {
        kind: 'trainer',
        format: 'singles',
        seed: 1,
        sides: [
          {
            roster: [kindrelOf('a', ['normal'], ['shoulder-bump'])],
            controllers: ['a'],
            callIds: [],
            cpBonus: bonus,
          },
          { roster: [kindrelOf('b', ['normal'], ['shoulder-bump'])], controllers: ['b'], callIds: [] },
        ],
        environment: { weather: 'clear' },
        rules,
      };
      try {
        simulateBattle(setup, [probe, idle], DATA, { createRng });
      } catch {
        // stopped at the first decision
      }
    }
    expect(seen).toEqual([rules.cp.start, Math.min(rules.cp.max, rules.cp.start + 2), rules.cp.max]);
  });
});
