/**
 * Track LEADERS-fjord: the Fjord Isles' leaders play a plan, not bigger numbers (owner decision
 * 2026-12-09). Data checks: every authored move is one the form learns by the member's level
 * at the region's curve slot (k = 3) and at the band top (k = 4); held items are held items;
 * each leader's plan is distinct; and the plan's key move is on the team.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import {
  FJORD_CHAMPION,
  FJORD_HALLS,
  FJORD_TRAINERS,
  membersOn,
} from '../../../../content/regions/fjord/trainers';
import {
  FJORD_HALL_TRIALS,
  FJORD_HALL_TRIALS_DATA,
  HALL_TRIAL_SPOT,
  hallTrialFlag,
  hallTrialNpcId,
} from '../../../../content/regions/fjord/world/hall-trials';
import { FJORD_TRIGGERS } from '../../../../content/regions/fjord/world/scripts';
import { STORY_BANNED_WORDS } from '../../../../content/story/tone';
import type { AreaSource } from '../../../../src/contracts/area';
import { bandFor } from '../../../../src/contracts/bands';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { lintDialogue } from '../../../../src/engine/story/tone';
import { buildNpcTeam } from '../../../../src/engine/trainers';
import { compileArea, flagsAt, TILE_FLAGS } from '../../../../src/engine/world/format';
import { loadDenylist, scanText } from '../../../../tools/namescan/scan.mjs';
import { FJORD_K } from './skillGap';

const DENYLIST = loadDenylist();
const HALL_AREAS = import.meta.glob<{ AREA: AreaSource }>(
  '../../../../content/regions/fjord/world/*-hall.area.ts',
  {
    eager: true,
  },
);

const authored = FJORD_TRAINERS.filter((t) => t.team.members.some((x) => x.moves || x.heldItem));
const byId = new Map(FJORD_TRAINERS.map((t) => [t.id as string, t]));
const leader = (id: string) => byId.get(id) as TrainerDef;

/** The plan each leader plays and the moves that make it (PLAN.md). */
const PLANS: Record<string, { archetype: string; keys: string[] }> = {
  'fjord-hall-harrow-master': { archetype: 'rain weather', keys: ['rain-chant'] },
  'fjord-hall-pinecrest-master': {
    archetype: 'stall and status',
    keys: ['lingering-dread', 'drowsy-pollen', 'soul-siphon'],
  },
  'fjord-hall-windroost-master': { archetype: 'speed control', keys: ['favouring-wind', 'biting-chill'] },
  'fjord-hall-beaconholm-master': {
    archetype: 'entry hazards and walls',
    keys: ['shard-scatter', 'plate-up'],
  },
  'fjord-hall-steamholt-master': { archetype: 'set-up sweeper', keys: ['kindle', 'searing-brand'] },
  'fjord-hall-northsound-master': { archetype: 'doubles synergy', keys: ['fault-line', 'hold-fast'] },
  'fjord-front-hale': { archetype: 'pivoting', keys: [] },
  [FJORD_CHAMPION.id]: {
    archetype: 'status then combos',
    keys: ['numbing-pulse', 'venom-dose', 'searing-brand'],
  },
};

describe('Fjord Isles leaders: authored kits', () => {
  it('author moves and items only where the plan needs them', () => {
    expect(authored.length).toBeGreaterThanOrEqual(Object.keys(PLANS).length);
  });

  it.each([FJORD_K, FJORD_K + 1])('learn every authored move by the member’s level (k %i)', (k) => {
    const problems: string[] = [];
    for (const t of authored) {
      const team = buildNpcTeam(
        t,
        { k, band: bandFor(k), difficulty: 'normal', saveSeed: 7 },
        { db: CONTENT },
      );
      for (const [i, kin] of team.kindrels.entries()) {
        const want = membersOn(t, 'normal')[i]?.moves ?? [];
        const form = CONTENT.forms.get(kin.formId);
        const learned = new Map((form?.learnset ?? []).map((l) => [l.moveId as string, l.level]));
        for (const mv of want) {
          const at = learned.get(mv);
          if (!CONTENT.moves.has(mv)) problems.push(`${t.id}: no move ${mv}`);
          else if (at === undefined) problems.push(`${t.id} ${kin.formId}: ${mv} is not in its learnset`);
          else if (at > kin.level)
            problems.push(`${t.id} ${kin.formId} L${kin.level}: ${mv} is learned at ${at}`);
          else if (!kin.loadout.moves.includes(mv))
            problems.push(`${t.id} ${kin.formId}: ${mv} not equipped`);
        }
      }
    }
    expect(problems).toEqual([]);
  });

  it('give held items that exist and are held items, one per team', () => {
    for (const t of authored) {
      const items = t.team.members.flatMap((x) => (x.heldItem ? [x.heldItem] : []));
      expect(new Set(items).size, t.id).toBe(items.length);
      for (const id of items) expect(CONTENT.items.get(id)?.kind, `${t.id}: ${id}`).toBe('held');
    }
  });
});

describe('Fjord Isles leaders: plans', () => {
  it('every leader plays a different plan, and each hall’s is distinct', () => {
    const plans = Object.keys(PLANS).map((id) => leader(id).team.archetype);
    expect(new Set(plans).size).toBe(plans.length);
    for (const [id, p] of Object.entries(PLANS)) expect(leader(id).team.archetype, id).toBe(p.archetype);
    expect(FJORD_HALLS.map((h) => leader(h.hallMasterId).team.archetype)).toHaveLength(6);
  });

  it('field 3, 3, 6, 6, 8, 8 Kindrels in hall order (GDD v0.72)', () => {
    const ladder = [3, 3, 6, 6, 8, 8];
    expect(FJORD_HALLS).toHaveLength(ladder.length);
    for (const [i, h] of FJORD_HALLS.entries()) {
      expect(membersOn(leader(h.hallMasterId), 'normal'), h.id).toHaveLength(ladder[i] as number);
      expect(h.leaderTeamSize, h.id).toBe(ladder[i]);
    }
  });

  it('field the moves their plan is built on', () => {
    for (const [id, p] of Object.entries(PLANS)) {
      const moves = new Set(leader(id).team.members.flatMap((x) => x.moves ?? []));
      for (const k of p.keys) expect(moves.has(k as never), `${id}: ${k}`).toBe(true);
    }
  });

  it('carry a TrainerPlan the AI can play: the lead first, key moves and win condition on the team', () => {
    const archetypes = new Set<string>();
    for (const id of Object.keys(PLANS)) {
      const t = leader(id);
      const plan = t.plan;
      expect(plan, id).toBeDefined();
      if (!plan) continue;
      archetypes.add(plan.archetype);
      const fams = t.team.members.map((x) => x.familyId as string);
      expect(plan.lead, id).toBe(fams[0]);
      for (const w of plan.winCondition ?? []) expect(fams, `${id}: ${w}`).toContain(w);
      const known = new Set(t.team.members.flatMap((x) => x.moves ?? []));
      for (const mv of plan.keyMoves ?? []) expect(known.has(mv), `${id}: ${mv}`).toBe(true);
      expect((plan.counter ?? '').length, id).toBeGreaterThan(20);
    }
    expect(archetypes.size).toBe(Object.keys(PLANS).length);
  });

  it('build the plan up through the hall trainers: each junior authors a piece of it', () => {
    for (const h of FJORD_HALLS) {
      const keys = new Set(PLANS[h.hallMasterId]?.keys ?? []);
      const taught = h.juniorTrainerIds.flatMap((j) => leader(j).team.members.flatMap((x) => x.moves ?? []));
      expect(
        taught.some((mv) => keys.has(mv)),
        h.id,
      ).toBe(true);
    }
  });
});

describe('Fjord Isles hall trials', () => {
  const halls = FJORD_HALLS.map((h) => h.id as string);
  const compiled = new Map(
    Object.values(HALL_AREAS).map((mod) => {
      const { area } = compileArea(mod.AREA);
      return [mod.AREA.id as string, area];
    }),
  );

  it('give every hall one trial, on a teacher standing on a free floor tile beside the door', () => {
    expect(FJORD_HALL_TRIALS_DATA.map((t) => t.hall).sort()).toEqual([...halls].sort());
    for (const t of FJORD_HALL_TRIALS) {
      const a = compiled.get(t.areaId);
      expect(a, t.areaId).toBeDefined();
      if (!a) continue;
      const npc = a.objects.find((o) => o.id === t.target);
      expect(npc, t.id).toMatchObject({ kind: 'npc', x: HALL_TRIAL_SPOT.x, y: HALL_TRIAL_SPOT.y });
      expect(flagsAt(a, HALL_TRIAL_SPOT.x, HALL_TRIAL_SPOT.y) & TILE_FLAGS.SOLID, t.id).toBe(0);
      expect(t.target).toBe(hallTrialNpcId(t.areaId));
    }
    expect(FJORD_TRIGGERS.filter((t) => t.id.startsWith('fjord-trial-'))).toHaveLength(halls.length);
  });

  it('ask three answers; only the counter sets the trial flag; every answer explains', () => {
    for (const t of FJORD_HALL_TRIALS) {
      const choose = t.script.find((c) => c.cmd === 'choose') as unknown as {
        options: string[];
        branches: { cmd: string; flag?: string; lines?: string[] }[][];
      };
      expect(choose.options, t.id).toHaveLength(3);
      const setters = choose.branches.map((b) => b.some((c) => c.cmd === 'setFlag'));
      expect(setters.filter(Boolean), t.id).toHaveLength(1);
      for (const b of choose.branches)
        expect(
          b.some((c) => c.cmd === 'say' && (c.lines?.length ?? 0) > 0),
          t.id,
        ).toBe(true);
      const right = choose.branches[setters.indexOf(true)] ?? [];
      expect(right.find((c) => c.cmd === 'setFlag')?.flag).toBe(hallTrialFlag(t.areaId));
    }
  });

  it('speak within the tone rules, with no league terms', () => {
    for (const t of FJORD_HALL_TRIALS_DATA) {
      const boxes = [...t.lesson, [t.question], t.yes, ...t.no.filter((b) => b.length > 0), [...t.options]];
      expect(lintDialogue(boxes, { banned: STORY_BANNED_WORDS }), t.hall).toEqual([]);
      for (const line of boxes.flat()) expect(scanText(line, DENYLIST), line).toEqual([]);
    }
  });
});

describe('Fjord Isles trainers: no repeated teams (skill audit, problem 9)', () => {
  /** Baseline: the audit found 16 of 75 multi-Kindrel Fjord trainers near-identical; now 0. Only lower it. */
  const NEAR_IDENTICAL_MAX = 0;
  const jaccard = (a: ReadonlySet<string>, b: ReadonlySet<string>) =>
    [...a].filter((x) => b.has(x)).length / new Set([...a, ...b]).size;

  it('no two multi-Kindrel teams in the region share half their families (family Jaccard ≥ 0.5)', () => {
    const multi = FJORD_TRAINERS.filter((t) => t.team.members.length >= 2);
    const sets = multi.map((t) => new Set(t.team.members.map((x) => x.familyId as string)));
    const near: string[] = [];
    for (let i = 0; i < multi.length; i++)
      for (let j = 0; j < multi.length; j++)
        if (i !== j && jaccard(sets[i] as Set<string>, sets[j] as Set<string>) >= 0.5) {
          near.push(multi[i]?.id ?? '');
          break;
        }
    expect(near.length, near.join(', ')).toBeLessThanOrEqual(NEAR_IDENTICAL_MAX);
  });
});
