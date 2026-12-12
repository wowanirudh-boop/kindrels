/**
 * Planned trainers on Master use the standard held items, starting CP and unlocked Calls.
 * Levels still follow the difficulty factors (v0.76: +5% on Hard, +10% on Master).
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import { bandFor } from '../../../src/contracts/bands';
import type { BattleAgent, BattleSetup } from '../../../src/contracts/battle';
import { callId } from '../../../src/contracts/ids';
import type { TrainerDef } from '../../../src/contracts/trainer';
import { simulateBattle } from '../../../src/engine/battle/core';
import { presetIdFor, rulesFor } from '../../../src/engine/battle/features';
import { createRng } from '../../../src/engine/rng';
import { scaleLevel } from '../../../src/engine/scaling';
import { buildNpcTeam, npcCallIds } from '../../../src/engine/trainers';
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
  it('Seren keeps her pivot team without forcing four guards on Master', () => {
    const pack = regionPacks().get('first-wilds');
    const def = pack?.trainers.find((t) => t.id === pack.championId);
    if (!def?.plan) throw new Error('missing First Wilds champion');
    const { masterLevelMoves, ...plan } = def.plan;
    expect(masterLevelMoves).toEqual(plan.keyMoves?.filter((id) => id !== 'hold-fast'));
    const team = (trainer: TrainerDef, difficulty: 'casual' | 'normal' | 'hard' | 'master') =>
      buildNpcTeam(trainer, { k: 7, difficulty, saveSeed: 20261212 }, { db: CONTENT });
    const original = { ...def, plan };
    for (const d of ['casual', 'normal', 'hard'] as const) expect(team(def, d)).toEqual(team(original, d));
    const master = team(def, 'master');
    const before = team(original, 'master');
    const roster = (t: typeof master) => t.kindrels.map((k) => [k.formId, k.level, k.heldItem]);
    expect(roster(master)).toEqual(roster(before));
    expect(master.kindrels).toHaveLength(8);
    expect(master.cpBonus).toBeUndefined();
    expect(master.items).toEqual({});
    expect(master.callIds).toEqual(npcCallIds(master.kitTier, def.format, CONTENT.calls));
    const moves = master.kindrels.flatMap((k) => k.loadout.moves);
    expect(moves).not.toContain('hold-fast');
    expect(moves).toContain('shard-scatter');
    expect(moves).toContain('regal-poise');
    for (const k of master.kindrels) {
      const learned = CONTENT.forms
        .get(k.formId)
        ?.learnset.filter((m) => m.level <= k.level)
        .map((m) => m.moveId);
      for (const id of k.loadout.moves) if (id) expect(learned).toContain(id);
    }
  });

  it('honours authored held items and ordinary CP and Call rules for a planned trainer', () => {
    const def = councillor();
    const master = build(def, 'master');
    const hard = build(def, 'hard');
    const held = (team: typeof master) => team.kindrels.flatMap((k) => (k.heldItem ? [k.heldItem] : []));
    expect(held(master).sort()).toEqual(held(hard).sort());
    expect(master.cpBonus).toBeUndefined();
    expect(master.items).toEqual({});
    expect(master.callIds).toEqual(npcCallIds(master.kitTier, def.format, CONTENT.calls));
  });

  it('does not unlock a plan Call above the trainer’s kit', () => {
    const planned = councillor();
    if (!planned.plan) throw new Error('no planned councillor');
    const def: TrainerDef = {
      ...planned,
      role: 'route',
      storyPos: 100,
      plan: { ...planned.plan, keyCalls: [callId('analyse')] },
    };
    const master = buildNpcTeam(def, { k: 0, difficulty: 'master', saveSeed: 4 }, { db: CONTENT });
    const allowed = npcCallIds(master.kitTier, def.format, CONTENT.calls);
    expect(allowed).not.toContain('analyse');
    expect(master.callIds).toEqual(allowed);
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
