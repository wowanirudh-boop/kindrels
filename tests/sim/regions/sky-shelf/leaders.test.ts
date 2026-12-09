/**
 * Sky Shelf leaders' plans and hall trials (track LEADERS-sky-shelf; owner decision 2026-12-09,
 * "1+2"): every hall master, faction boss and the champion has a distinct, authored plan; every
 * authored move is one the form already learns at its level when the region is first entered
 * (k = 5); every hall has a trial whose guide stands in the hall and whose partner is a valid,
 * lower-levelled trainer the game holds.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import {
  SKY_SHELF_HALLS,
  SKY_SHELF_TRAINERS,
  SKY_SHELF_TRIAL_TRAINERS,
} from '../../../../content/regions/sky-shelf/trainers';
import {
  SKY_SHELF_HALL_TRIALS,
  SKY_SHELF_TRIAL_SPECS,
  TRIAL_GUIDE_SPOT,
  trialPassed,
} from '../../../../content/regions/sky-shelf/world/hall-trials';
import { bandFor, levelAt } from '../../../../src/contracts/bands';
import { PLAN_ARCHETYPES, type TrainerDef } from '../../../../src/contracts/trainer';
import { teamOnDifficulty } from '../../../../src/engine/trainers';
import { regionPack } from '../../../../src/game/campaign/regions';
import { AREA_SOURCES, CATALOG_FORMS } from './fixture';
import { leaderTeam, SKY_SHELF_K } from './skillGap';

const ALL: readonly TrainerDef[] = [...SKY_SHELF_TRAINERS, ...SKY_SHELF_TRIAL_TRAINERS];
const BY_ID = new Map(ALL.map((t) => [t.id as string, t]));
const HALL_MASTERS = new Set(SKY_SHELF_HALLS.map((h) => h.hallMasterId as string));

/** The leaders the owner's decision covers: hall masters, faction bosses and the champion. */
const SKY_SHELF_LEADER_IDS: readonly string[] = [
  ...SKY_SHELF_HALLS.map((h) => h.hallMasterId as string),
  'sky-shelf-asc-provost-liesl',
  'sky-shelf-asc-strand',
  'sky-shelf-dom-captain-brask',
  'sky-shelf-champion-aurel',
];

describe('Sky Shelf leader plans', () => {
  const leaders = SKY_SHELF_LEADER_IDS.map((id) => BY_ID.get(id) as TrainerDef);

  it('gives every hall master, faction boss and the champion a plan', () => {
    for (const t of leaders) {
      expect(t, 'leader exists').toBeDefined();
      expect(PLAN_ARCHETYPES, t.id).toContain(t.plan?.archetype);
      expect(t.plan?.counter?.length ?? 0, `${t.id} names its counter`).toBeGreaterThan(20);
    }
  });

  it('gives no two halls the same plan, and no two leaders at all', () => {
    const halls = leaders.filter((t) => HALL_MASTERS.has(t.id)).map((t) => t.plan?.archetype);
    expect(new Set(halls).size).toBe(halls.length);
    const all = leaders.map((t) => t.plan?.archetype);
    expect(new Set(all).size).toBe(all.length);
  });

  it('carries each plan in the team: authored kits, the lead first, key moves known', () => {
    for (const t of leaders) {
      const p = t.plan as NonNullable<TrainerDef['plan']>;
      for (const m of t.team.members) expect(m.moves?.length, `${t.id} ${m.familyId}`).toBe(4);
      if (p.lead !== undefined) expect(t.team.members[0]?.familyId, `${t.id} lead`).toBe(p.lead);
      const fams = new Set(t.team.members.map((m) => m.familyId as string));
      for (const f of p.winCondition ?? []) expect(fams.has(f), `${t.id} win condition ${f}`).toBe(true);
      const moves = new Set(t.team.members.flatMap((m) => m.moves ?? []).map(String));
      for (const k of p.keyMoves ?? []) expect(moves.has(k), `${t.id}: ${k}`).toBe(true);
      for (const c of p.keyCalls ?? []) expect(CONTENT.calls.has(c), `${t.id}: ${c}`).toBe(true);
    }
  });
});

describe('authored kits use what the forms already learn', () => {
  const authored = ALL.filter((t) => t.team.members.some((m) => m.moves || m.heldItem));

  it('every authored move is in the form’s learnset at or below its level at k = 5', () => {
    const problems: string[] = [];
    for (const t of authored) {
      const team = leaderTeam(t, SKY_SHELF_K, 'normal', 1);
      // The members Normal fields (Hard and Master alternates: difficulty.test.ts).
      teamOnDifficulty(t, 'normal').forEach((m, i) => {
        const k = team.kindrels[i];
        if (!k || !m.moves) return;
        const form = CONTENT.forms.get(k.formId);
        if (!form) {
          problems.push(`${t.id}: no form ${k.formId}`);
          return;
        }
        for (const mv of m.moves) {
          const at = form.learnset.find((l) => l.moveId === mv)?.level;
          const extra = (form.npcExtras ?? []).includes(mv);
          if (at === undefined && !extra) problems.push(`${t.id} ${form.id}: never learns ${mv}`);
          else if (at !== undefined && at > k.level)
            problems.push(`${t.id} ${form.id}: learns ${mv} at ${at}, fields level ${k.level}`);
        }
      });
    }
    expect(problems).toEqual([]);
  });

  it('every held item is a held item, and a team holds each at most once', () => {
    for (const t of authored) {
      const items = t.team.members.flatMap((m) => (m.heldItem ? [m.heldItem] : []));
      expect(new Set(items).size, t.id).toBe(items.length);
      for (const id of items) expect(CONTENT.items.get(id)?.kind, `${t.id}: ${id}`).toBe('held');
    }
  });

  it('the built teams equip the authored moves (kit tier ≥ 2 at k = 5)', () => {
    for (const t of authored) {
      const team = leaderTeam(t, SKY_SHELF_K, 'normal', 1);
      // The members Normal fields (Hard and Master alternates: difficulty.test.ts).
      teamOnDifficulty(t, 'normal').forEach((m, i) => {
        if (!m.moves) return;
        expect(team.kindrels[i]?.loadout.moves.filter(Boolean), `${t.id} ${m.familyId}`).toEqual(m.moves);
      });
    }
  });
});

describe('Sky Shelf hall trials', () => {
  const pack = regionPack('sky-shelf');

  it('one trial per hall, each teaching its master’s plan', () => {
    expect(SKY_SHELF_TRIAL_SPECS.map((t) => t.hallId)).toEqual(SKY_SHELF_HALLS.map((h) => h.id as string));
    for (const t of SKY_SHELF_TRIAL_SPECS) {
      expect(t.answer).toBeGreaterThanOrEqual(0);
      expect(t.answer).toBeLessThan(t.options.length);
      for (let i = 0; i < t.options.length; i++)
        if (i !== t.answer) expect(t.wrong[i], `${t.hallId} ${i}`).toBeDefined();
      for (const box of [...t.lesson, t.question, ...Object.values(t.wrong), ...t.after]) {
        expect(box.length).toBeGreaterThan(0);
        expect(box.length).toBeLessThanOrEqual(2);
        for (const line of box) expect(line.length, line).toBeLessThanOrEqual(64);
      }
      expect(CONTENT.items.has(t.reward.item as never), t.reward.item).toBe(true);
    }
  });

  it('places each guide on the hall floor and registers its trigger with the region', () => {
    for (const t of SKY_SHELF_TRIAL_SPECS) {
      const src = AREA_SOURCES.get(t.areaId);
      const npc = src?.objects?.find((o) => o.kind === 'npc' && o.id === t.guideId);
      expect(npc, t.areaId).toMatchObject({ x: TRIAL_GUIDE_SPOT.x, y: TRIAL_GUIDE_SPOT.y });
      expect(src?.ground[TRIAL_GUIDE_SPOT.y]?.[TRIAL_GUIDE_SPOT.x], t.areaId).toBe('_');
    }
    const ids = pack?.triggers.map((x) => x.id) ?? [];
    for (const tr of SKY_SHELF_HALL_TRIALS) expect(ids, tr.id).toContain(tr.id);
  });

  it('battles a trainer the game holds, after the right answer only, and sets the trial flag', () => {
    const held = new Set(pack?.trainers.map((x) => x.id as string));
    for (const t of SKY_SHELF_TRIAL_SPECS) {
      expect(held.has(t.trainerId), t.trainerId).toBe(true);
      const script = JSON.stringify(SKY_SHELF_HALL_TRIALS.find((x) => x.areaId === t.areaId)?.script);
      expect(script.split('"cmd":"battle"').length - 1, t.hallId).toBe(1);
      expect(script).toContain(trialPassed(t.hallId));
      expect(BY_ID.get(t.trainerId)?.format).toBe(t.format);
    }
  });

  it('keeps each trial partner below its hall: catalog forms, a lower top level, the hall’s story position', () => {
    const band = bandFor(SKY_SHELF_K);
    for (const t of SKY_SHELF_TRIAL_SPECS) {
      const hall = SKY_SHELF_HALLS.find((h) => h.id === t.hallId);
      const partner = BY_ID.get(t.trainerId) as TrainerDef;
      const master = BY_ID.get(hall?.hallMasterId as string) as TrainerDef;
      expect(levelAt(band, partner.relLevel[1])).toBeLessThanOrEqual(levelAt(band, master.relLevel[0]));
      expect(partner.storyPos).toBe(hall?.storyPos);
      for (const k of leaderTeam(partner, SKY_SHELF_K, 'normal', 1).kindrels)
        expect(CATALOG_FORMS.has(k.formId), `${partner.id} ${k.formId}`).toBe(true);
      for (const m of partner.team.members) {
        const fam = CONTENT.families.get(m.familyId);
        const legendary = fam?.forms.some((f) => CONTENT.forms.get(f)?.legendary) ?? true;
        expect(legendary, `${partner.id} ${m.familyId} is legendary`).toBe(false);
      }
    }
  });
});
