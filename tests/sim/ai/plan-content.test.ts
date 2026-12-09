/**
 * Authored game plans (track LEADERS-CORE) are well formed: every id they name exists, the lead and
 * the win condition are on the team, and the plan is playable, so at the trainer's own band at
 * least one key move is in some member's kit and the lead goes out first. The High Council's four
 * plans in a region are all different. Covers every planned trainer in the region packs (hall
 * masters, faction leaders, councillors, champions) and the five rivals' story slots.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import { COUNCIL_PLANS } from '../../../content/story/councilPlans';
import { RIVAL_TEAMS, rivalTrainerDefs } from '../../../content/story/rivalTeams';
import { bandFor } from '../../../src/contracts/bands';
import { STANDARD_REGION_IDS } from '../../../src/contracts/ids';
import {
  PLAN_ARCHETYPES,
  PLAN_BOSS_ROLES,
  PLAN_HALL_TRIAL_FIELDS,
  PLAN_SWITCH_RULES,
  PLAN_TAG_FIELDS,
  type TrainerDef,
} from '../../../src/contracts/trainer';
import { buildNpcTeam } from '../../../src/engine/trainers';
import { hallOfTrainer, regionPacks } from '../../../src/game/campaign/regions';
import { REGION_BY_K } from '../../../tools/balance/difficulty';

interface Case {
  def: TrainerDef;
  k: number;
}

const regionCases: Case[] = REGION_BY_K.flatMap((r, k) =>
  (regionPacks().get(r)?.trainers ?? []).filter((t) => t.plan !== undefined).map((def) => ({ def, k })),
);
const rivalCases: Case[] = STANDARD_REGION_IDS.flatMap((r, k) =>
  rivalTrainerDefs(r).map((def) => ({ def, k })),
);
const all = [...regionCases, ...rivalCases];

describe('authored game plans (LEADERS-CORE)', () => {
  it('every councillor in the region packs has a plan', () => {
    for (const r of REGION_BY_K) {
      const pack = regionPacks().get(r);
      if (!pack) continue;
      for (const id of pack.councilIds)
        expect(pack.trainers.find((t) => t.id === id)?.plan, `${id} has no plan`).toBeDefined();
    }
    expect(Object.keys(COUNCIL_PLANS).length).toBeGreaterThanOrEqual(32);
  });

  it('every rival has a plan for each career stage', () => {
    for (const r of RIVAL_TEAMS)
      for (const stage of ['arrival', 'mid', 'preChampionship', 'championship'] as const)
        expect(r.plans[stage], `${r.rivalId} ${stage}`).toBeDefined();
  });

  it.each(all.map((c) => [c.def.id, c] as const))(
    '%s: ids exist, lead and win condition are on the team',
    (_, c) => {
      const p = c.def.plan;
      if (!p) throw new Error('no plan');
      expect(PLAN_ARCHETYPES).toContain(p.archetype);
      if (p.switchRule) expect(PLAN_SWITCH_RULES).toContain(p.switchRule);
      for (const m of p.keyMoves ?? []) expect(CONTENT.moves.has(m), `move ${m}`).toBe(true);
      for (const x of p.keyCalls ?? []) expect(CONTENT.calls.has(x), `call ${x}`).toBe(true);
      for (const x of p.keyCombos ?? []) expect(CONTENT.combos.has(x), `combo ${x}`).toBe(true);
      const families = c.def.team.members.map((m) => m.familyId as string);
      if (p.lead) expect(families, `lead ${p.lead}`).toContain(p.lead);
      for (const w of p.winCondition ?? []) expect(families, `win condition ${w}`).toContain(w);
      // A non-boss trainer carries a light plan tag only (SKILL-AUDIT fix 1b); a hall trial
      // trainer may also preview its master's win condition and switch rule (integrator ruling).
      if (!PLAN_BOSS_ROLES.includes(c.def.role))
        for (const field of Object.keys(p))
          expect(
            (hallOfTrainer(c.def.id) ? PLAN_HALL_TRIAL_FIELDS : PLAN_TAG_FIELDS) as readonly string[],
            `${c.def.role} plan tag field ${field}`,
          ).toContain(field);
    },
  );

  it.each(all.filter((c) => (c.def.plan?.keyMoves ?? []).length > 0).map((c) => [c.def.id, c] as const))(
    '%s: is playable at its band (a key move is in a kit, the lead goes first)',
    (_, c) => {
      const p = c.def.plan;
      if (!p) throw new Error('no plan');
      const team = buildNpcTeam(
        c.def,
        { k: c.k, band: bandFor(c.k), difficulty: 'normal', saveSeed: 7 },
        { db: CONTENT },
      );
      const keys = new Set<string>(p.keyMoves);
      const kits = team.kindrels.flatMap((x) => x.loadout.moves).filter((m) => m !== null && keys.has(m));
      expect(kits.length, 'no key move in any kit').toBeGreaterThan(0);
      const first = team.kindrels[0];
      const leadIn = team.kindrels.some((x) => CONTENT.forms.get(x.formId)?.familyId === p.lead);
      if (p.lead && first && leadIn) expect(CONTENT.forms.get(first.formId)?.familyId).toBe(p.lead);
    },
  );

  it('the four plans of a High Council are all different', () => {
    for (const r of REGION_BY_K) {
      const pack = regionPacks().get(r);
      if (!pack) continue;
      const keys = pack.councilIds.map((id) => {
        const p = pack.trainers.find((t) => t.id === id)?.plan;
        return `${p?.archetype}:${p?.keyMoves?.[0] ?? ''}`;
      });
      expect(new Set(keys).size, `${r}: ${keys.join(', ')}`).toBe(keys.length);
    }
  });
});
