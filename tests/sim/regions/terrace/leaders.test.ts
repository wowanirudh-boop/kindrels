/**
 * The Terrace leaders' plans and hall trials (track LEADERS-terrace; owner decision 2026-12-09;
 * planning/leaders-terrace/PLAN.md):
 *
 * - every authored move is one the form learns, and every held item is a held item;
 * - each leader carries its plan's moves once its level allows them, and none it cannot learn yet;
 * - the halls' standing weather is a climate zone over the whole hall floor;
 * - each hall has a trial keeper whose quiz teaches the counter and rewards a held item;
 * - a CI-sized skill-gap sample: the masher loses to every leader, the tier-4 AI mostly wins.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import {
  TERRACE_CHAMPION,
  TERRACE_FACTION_TRAINERS,
  TERRACE_HALL_TRAINERS,
  TERRACE_HALLS,
} from '../../../../content/regions/terrace/trainers';
import {
  TERRACE_HALL_TRIALS,
  TERRACE_HALL_WEATHER,
  TERRACE_TRIAL_FACTS,
  TRIAL_KEEPER_ID,
  trialPassedFlag,
} from '../../../../content/regions/terrace/world/hall-trials';
import { STORY_BANNED_WORDS } from '../../../../content/story/tone';
import { bandFor } from '../../../../src/contracts/bands';
import type { AreaId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { lintScriptTone } from '../../../../src/engine/story/tone';
import { buildNpcTeam } from '../../../../src/engine/trainers';
import { regionPacks } from '../../../../src/game/campaign/regions';
import { rateOf, SKILL_GAP_TARGETS, SKILL_GAP_TARGETS_HALL1 } from '../../balance/skillGap';
import { allAreas } from '../../world/allAreas';
import { leaders, terraceSkillGap } from './skillGapTerrace';

const MASTERS = TERRACE_HALL_TRAINERS.map((h) => h.master);
const NESS = TERRACE_FACTION_TRAINERS.find((t) => t.role === 'factionLeader') as TrainerDef;
const LEADERS: readonly TrainerDef[] = [...MASTERS, NESS, TERRACE_CHAMPION];
const ALL: readonly TrainerDef[] = [
  ...TERRACE_HALL_TRAINERS.flatMap((h) => [h.master, ...h.juniors]),
  ...TERRACE_FACTION_TRAINERS,
  TERRACE_CHAMPION,
];

function build(t: TrainerDef, k: number) {
  return buildNpcTeam(
    t,
    { k, band: bandFor(k), difficulty: 'normal', saveSeed: 1 },
    { db: CONTENT, firstLegCut: false },
  );
}

describe('Terrace leaders: authored kits', () => {
  it('plan only moves some member learns, and hold items that exist', () => {
    const problems: string[] = [];
    for (const t of ALL) {
      const learnable = new Set(
        build(t, 4).kindrels.flatMap(
          (kd) => CONTENT.forms.get(kd.formId)?.learnset.map((e) => e.moveId) ?? [],
        ),
      );
      for (const id of t.plan?.keyMoves ?? [])
        if (!learnable.has(id)) problems.push(`${t.id}: no member learns ${id}`);
      for (const m of t.team.members)
        if (m.heldItem && CONTENT.items.get(m.heldItem)?.kind !== 'held')
          problems.push(`${t.id}: ${m.heldItem} is not a held item`);
    }
    expect(problems).toEqual([]);
  });

  it('equip no move above the Kindrel’s level at any k, and four moves each from kit 2', () => {
    for (const k of [0, 1, 2, 3, 4])
      for (const t of ALL)
        for (const kd of build(t, k).kindrels) {
          const form = CONTENT.forms.get(kd.formId);
          const moves = kd.loadout.moves.filter((x) => x !== null);
          for (const id of moves) {
            const at = form?.learnset.find((e) => e.moveId === id)?.level ?? 0;
            expect(at, `${t.id} k${k} ${kd.formId} L${kd.level} ${id}`).toBeLessThanOrEqual(kd.level);
          }
          expect(moves.length, `${t.id} k${k} ${kd.formId}`).toBe(new Set(moves).size);
        }
  });

  it('every hall trainer, Ness and the champion has a plan; the eight leaders’ plans all differ', () => {
    for (const t of [...ALL.filter((x) => x.role !== 'factionGrunt' && x.role !== 'factionAdmin')])
      expect(t.plan, t.id).toBeDefined();
    const archetypes = LEADERS.map((t) => t.plan?.archetype);
    expect(new Set(archetypes).size).toBe(LEADERS.length);
    // Hall trainers build up to their master's plan: each junior shares the master's archetype or
    // one of its key moves.
    for (const h of TERRACE_HALL_TRAINERS)
      for (const j of h.juniors) {
        const shared =
          j.plan?.archetype === h.master.plan?.archetype ||
          (j.plan?.keyMoves ?? []).some((m) => h.master.plan?.keyMoves?.includes(m));
        expect(shared, j.id).toBe(true);
      }
  });

  it('carry their plan once the level allows it: two key moves in the kits at k = 4, one at k = 0', () => {
    for (const t of LEADERS)
      for (const [k, want] of [
        [4, 2],
        [0, 1],
      ] as const) {
        const keys = new Set<string>(t.plan?.keyMoves ?? []);
        const kit = new Set(
          build(t, k)
            .kindrels.flatMap((kd) => kd.loadout.moves)
            .filter((m) => m && keys.has(m)),
        );
        expect(kit.size, `${t.id} k${k}: ${[...kit].join(', ')}`).toBeGreaterThanOrEqual(want);
      }
  });

  it('give each hall master a different AI profile or format, and the champion and Ness their own', () => {
    const keys = MASTERS.map((m) => `${m.aiProfile}|${m.format}`);
    expect(new Set(keys).size).toBe(keys.length);
    expect(NESS.aiProfile).toBe('disruptor');
    expect(TERRACE_CHAMPION.aiProfile).toBe('comboSpecialist');
  });
});

describe('Terrace halls: standing weather', () => {
  const areas = allAreas();
  it('covers each weather hall’s whole floor with one climate zone of that weather', () => {
    expect(Object.keys(TERRACE_HALL_WEATHER).length).toBe(3);
    for (const h of TERRACE_HALLS) {
      const a = areas.get(h.areaId as AreaId);
      const want = TERRACE_HALL_WEATHER[h.id as string];
      const zones = a?.meta.climateZones ?? [];
      if (!want) {
        expect(zones, h.id).toEqual([]);
        continue;
      }
      expect(zones, h.id).toHaveLength(1);
      expect(zones[0]?.rect, h.id).toEqual([0, 0, a?.width, a?.height]);
      expect(zones[0]?.weather, h.id).toEqual([{ weather: want, weight: 1 }]);
    }
  });
});

/** Every box a script says, `choose` prompts and branches included. */
function boxes(script: readonly EventCmd[]): string[][] {
  const out: string[][] = [];
  for (const c of script) {
    if (c.cmd === 'say' || c.cmd === 'choose') out.push(c.lines as string[]);
    for (const k of ['then', 'else'] as const)
      if (Array.isArray(c[k])) out.push(...boxes(c[k] as EventCmd[]));
    if (Array.isArray(c.branches)) for (const b of c.branches as EventCmd[][]) out.push(...boxes(b));
  }
  return out;
}

describe('Terrace halls: the trials', () => {
  const areas = allAreas();
  it('put a trial keeper in every hall, by the door and off the trainers’ tiles', () => {
    expect(TERRACE_HALL_TRIALS.map((t) => t.areaId).sort()).toEqual(
      TERRACE_HALLS.map((h) => h.areaId).sort(),
    );
    const placements = regionPacks().get('terrace')?.placements ?? [];
    for (const t of TERRACE_HALL_TRIALS) {
      const a = areas.get(t.areaId as AreaId);
      const keeper = a?.objects.find((o) => o.kind === 'npc' && o.id === TRIAL_KEEPER_ID);
      expect(keeper, t.areaId).toBeDefined();
      expect(t.target).toBe(TRIAL_KEEPER_ID);
      expect(placements.some((p) => p.areaId === t.areaId && p.x === keeper?.x && p.y === keeper?.y)).toBe(
        false,
      );
    }
  });

  it('ask a question whose right answer sets the region flag and gives a held item', () => {
    for (const [i, t] of TERRACE_HALL_TRIALS.entries()) {
      const fact = TERRACE_TRIAL_FACTS[i];
      expect(CONTENT.items.get(fact?.reward as never)?.kind, t.id).toBe('held');
      const top = t.script[0] as EventCmd;
      expect(top.cmd).toBe('if');
      expect(top.when).toBe(trialPassedFlag(fact?.slug ?? ''));
      const choose = (top.else as EventCmd[]).find((c) => c.cmd === 'choose') as EventCmd;
      const options = choose.options as string[];
      const branches = choose.branches as EventCmd[][];
      expect(branches).toHaveLength(options.length);
      for (const [j, b] of branches.entries()) {
        const right = options[j] === fact?.right;
        expect(
          b.some((c) => c.cmd === 'give' && c.item === fact?.reward),
          `${t.id} option ${j}`,
        ).toBe(right);
        expect(
          b.some((c) => c.cmd === 'setFlag'),
          `${t.id} option ${j}`,
        ).toBe(right);
      }
    }
  });

  it('speak in short boxes that pass the tone lint', () => {
    for (const t of TERRACE_HALL_TRIALS) {
      expect(lintScriptTone(t.script, { banned: STORY_BANNED_WORDS }), t.id).toEqual([]);
      for (const b of boxes(t.script)) {
        expect(b.length, t.id).toBeLessThanOrEqual(2);
        for (const line of b) expect([...line].length, `${t.id}: ${line}`).toBeLessThanOrEqual(75);
      }
    }
  });

  it('reach the game through the region’s world scripts', () => {
    const ids = new Set((regionPacks().get('terrace')?.triggers ?? []).map((t) => t.id));
    for (const t of TERRACE_HALL_TRIALS) expect(ids.has(t.id), t.id).toBe(true);
  });
});

/**
 * A CI-sized skill-gap sample (the full measurement is in planning/leaders-terrace/STATUS.md):
 * LEADERS-CORE's harness convention (party of 8; the masher on a random team, tier 4 on a
 * counter-picked team; hall 1's own pair of targets) with each hall's standing weather, k = 1
 * (the band the balance harness plays this region at), 8 paired battles per row.
 *
 * Leaders that miss a target in this sample are pinned as expected failures, not loosened:
 * STATUS.md reports them as open, and a change that meets one turns its case red until it
 * moves to `MEETS`.
 */
// te-hall-cinder-master moved to MEETS (2026-12-10, owner-approved) after thematic learnsets.
const MEETS = new Set<string>([
  'te-hall-cinder-master',
  'te-hall-icefall-master',
  'te-hall-ropehang-master',
  'te-continuum-ness',
]);

function meetsTargets(def: TrainerDef): void {
  const r = terraceSkillGap({ def, k: 1, runs: 8, seed: 20261209, players: ['masher', 'master'] });
  expect(r.errors).toEqual([]);
  const t = def.id === 'te-hall-stepvale-master' ? SKILL_GAP_TARGETS_HALL1 : SKILL_GAP_TARGETS;
  expect(rateOf(r, 'masher')).toBeLessThanOrEqual(t.masherMax);
  expect(rateOf(r, 'master@counter')).toBeGreaterThanOrEqual(t.masterMin);
}

describe('Terrace leaders: skill over numbers (CI sample)', () => {
  // The game's own leaders: the champion as the region pack fields it (eight, spread).
  for (const def of leaders()) {
    const name = `${def.id}: the masher (random team) and tier 4 (counter team) meet the targets`;
    if (MEETS.has(def.id)) it(name, () => meetsTargets(def), 120_000);
    else it.fails(`${name} (open, STATUS.md)`, () => meetsTargets(def), 120_000);
  }
});
