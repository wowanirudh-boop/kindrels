/**
 * The Canopy leaders' plans and hall trials (track LEADERS-canopy; owner decision 2026-12-09
 * "1+2"). Data checks, no battles (the skill gap is `leader-skill.test.ts`):
 * - every hall master, the survey chief and the champion has a plan; no archetype repeats;
 * - the plan's lead is the first member, its win condition and key moves are on the team;
 * - every pinned move is in the member's learnset at or below its level at k = 4, the k the
 *   balance curve plays Canopy at;
 * - each hall has a trial steward in its area with a trigger, one right answer and a real prize.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import {
  CANOPY_CHAMPION,
  CANOPY_FACTION_TRAINERS,
  CANOPY_HALL_TRAINERS,
  CANOPY_HALLS,
} from '../../../../content/regions/canopy/trainers';
import {
  CANOPY_HALL_TRIALS,
  CANOPY_TRIAL_TRIGGERS,
  TRIAL_STEWARD_TILE,
  trialSteward,
} from '../../../../content/regions/canopy/world/hall-trials';
import * as SCRIPTS from '../../../../content/regions/canopy/world/scripts';
import { bandFor } from '../../../../src/contracts/bands';
import type { AreaId } from '../../../../src/contracts/ids';
import { PLAN_ARCHETYPES, type TrainerDef } from '../../../../src/contracts/trainer';
import { buildNpcTeam, teamOnDifficulty } from '../../../../src/engine/trainers';
import { allAreas } from '../../world/allAreas';

/** The k the balance curve plays the Canopy Ruins at (`REGION_BY_K`). */
const CANOPY_K = 4;

const masters = CANOPY_HALL_TRAINERS.filter((t) => t.role === 'hallMaster');
const chief = CANOPY_FACTION_TRAINERS.find((t) => t.role === 'factionAdmin') as TrainerDef;
const LEADERS: readonly TrainerDef[] = [...masters, chief, CANOPY_CHAMPION];

describe('Canopy leaders: plans', () => {
  it('gives every hall master, the survey chief and the champion a distinct plan', () => {
    const kinds = LEADERS.map((t) => t.plan?.archetype);
    for (const [i, k] of kinds.entries()) {
      expect(k, LEADERS[i]?.id).toBeDefined();
      expect(PLAN_ARCHETYPES as readonly unknown[], LEADERS[i]?.id).toContain(k);
    }
    expect(new Set(kinds).size).toBe(kinds.length);
  });

  it('leads with the plan’s lead and fields its win condition and key moves', () => {
    for (const t of LEADERS) {
      const p = t.plan;
      if (!p) continue;
      const fams = t.team.members.map((m) => m.familyId);
      if (p.lead) expect(fams[0], `${t.id} lead`).toBe(p.lead);
      for (const w of p.winCondition ?? []) expect(fams, `${t.id} win condition ${w}`).toContain(w);
      const pinned = new Set(t.team.members.flatMap((m) => m.moves ?? []));
      for (const mv of p.keyMoves ?? []) expect(pinned.has(mv), `${t.id} key move ${mv}`).toBe(true);
      expect(p.counter?.length ?? 0, `${t.id} counter`).toBeGreaterThan(0);
    }
  });

  it('pins only moves the member learns at or below its level at k = 4', () => {
    const issues: string[] = [];
    for (const t of [...CANOPY_HALL_TRAINERS, ...CANOPY_FACTION_TRAINERS, CANOPY_CHAMPION]) {
      if (!t.team.members.some((m) => m.moves)) continue;
      const team = buildNpcTeam(
        t,
        { k: CANOPY_K, band: bandFor(CANOPY_K), difficulty: 'normal', saveSeed: 1 },
        { db: CONTENT, firstLegCut: false },
      );
      team.kindrels.forEach((k, i) => {
        const form = CONTENT.forms.get(k.formId);
        for (const mv of teamOnDifficulty(t, 'normal')[i]?.moves ?? []) {
          if (!CONTENT.moves.has(mv)) issues.push(`${t.id}: unknown move ${mv}`);
          if (!form?.learnset.some((e) => e.moveId === mv && e.level <= k.level))
            issues.push(`${t.id}: ${k.formId} (level ${k.level}) does not learn ${mv} by then`);
        }
      });
    }
    expect(issues).toEqual([]);
  });

  it('gives held items that exist and are held items', () => {
    for (const t of LEADERS)
      for (const m of t.team.members)
        if (m.heldItem) expect(CONTENT.items.get(m.heldItem)?.kind, `${t.id} ${m.heldItem}`).toBe('held');
  });
});

describe('Canopy hall trials', () => {
  const areas = allAreas();

  it('has one trial per hall, in hall order, registered from the region scripts', () => {
    expect(CANOPY_HALL_TRIALS.map((t) => `${t.hall}-hall`)).toEqual(CANOPY_HALLS.map((h) => h.areaId));
    expect((SCRIPTS as Record<string, unknown>).CANOPY_TRIAL_TRIGGERS).toBe(CANOPY_TRIAL_TRIGGERS);
  });

  it('puts each steward in its hall on a free floor tile', () => {
    for (const t of CANOPY_HALL_TRIALS) {
      const a = areas.get(`${t.hall}-hall` as AreaId);
      const o = a?.objects.find((x) => x.id === trialSteward(t.hall));
      expect(o?.kind, t.hall).toBe('npc');
      expect([o?.x, o?.y], t.hall).toEqual([TRIAL_STEWARD_TILE.x, TRIAL_STEWARD_TILE.y]);
    }
  });

  it('asks one question with one right answer and gives a real prize', () => {
    for (const t of CANOPY_HALL_TRIALS) {
      expect(t.options.length, t.hall).toBeGreaterThanOrEqual(2);
      expect(t.answer, t.hall).toBeGreaterThanOrEqual(0);
      expect(t.answer, t.hall).toBeLessThan(t.options.length);
      expect(CONTENT.items.has(t.prize.item as never), `${t.hall} ${t.prize.item}`).toBe(true);
      expect(t.question.length, t.hall).toBeLessThanOrEqual(64);
      for (const box of [...t.lesson, t.right, t.hint, t.after])
        for (const line of box) expect(line.length, `${t.hall}: ${line}`).toBeLessThanOrEqual(64);
    }
    expect(new Set(CANOPY_HALL_TRIALS.map((t) => t.prize.item)).size).toBe(CANOPY_HALL_TRIALS.length);
  });
});
