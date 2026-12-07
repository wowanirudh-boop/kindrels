import { describe, expect, it } from 'vitest';
import { bandFor, levelAt } from '../../../src/contracts/bands';
import { type FormId, itemId, type MoveId, moveId, trainerId } from '../../../src/contracts/ids';
import type { KitTier } from '../../../src/contracts/trainer';
import { makeLevelMoveset } from '../../../src/engine/progression/learnsets';
import {
  aiTierFor,
  DRAFT_CASUAL_LEVEL_FACTOR,
  KIT0_MOVE_COUNT,
  kitTierFor,
  memberPosition,
  movesetKitTier,
  npcExpertisePoints,
  npcStage,
} from '../../../src/engine/scaling';
import {
  buildNpcTeam,
  familyStageCount,
  NpcTeamError,
  type ScalingCtx,
  teamSeed,
  threatsTo,
} from '../../../src/engine/trainers';
import { fixtureDb, fullTeam, member, trainer } from './fixture';

const db = fixtureDb();
const HEAL = itemId('fx-tonic');

/** A fixture moves provider: records its calls and returns two fixed moves. */
function fixtureProvider() {
  const calls: [FormId, number, KitTier][] = [];
  const provider = (formId: FormId, level: number, kit: KitTier): MoveId[] => {
    calls.push([formId, level, kit]);
    return [
      moveId('normal-attack-1'),
      moveId('normal-attack-2'),
      moveId('normal-status-4'),
      moveId('fire-attack-1'),
      moveId('water-attack-1'),
    ];
  };
  return { calls, provider };
}

const ctx = (o: Partial<ScalingCtx> = {}): ScalingCtx => ({
  k: 0,
  difficulty: 'normal',
  saveSeed: 1234,
  ...o,
});

describe('buildNpcTeam (TC4)', () => {
  it('resolves levels from the band, relLevel and team spread', () => {
    const t = trainer('councillor', fullTeam(), { relLevel: [970, 970] });
    const team = buildNpcTeam(t, ctx({ k: 2 }), { db });
    expect(team.kindrels.map((k) => k.level)).toEqual(
      [0, 1, 2, 3, 4, 5].map((i) => levelAt(bandFor(2), memberPosition(970, i))),
    );
    const offset = trainer('route', [member('fx-solo', { offset: 100 })], { relLevel: [200, 200] });
    expect(buildNpcTeam(offset, ctx({ k: 3 }), { db }).kindrels[0]?.level).toBe(levelAt(bandFor(3), 300));
  });

  it('uses the stored band when given', () => {
    const t = trainer('route', [member('fx-solo')], { relLevel: [1000, 1000] });
    expect(buildNpcTeam(t, ctx({ band: { lo: 10, hi: 20 } }), { db }).kindrels[0]?.level).toBe(20);
  });

  it('draws the ace position inside relLevel', () => {
    const t = trainer('route', [member('fx-solo')], { relLevel: [100, 400] });
    for (let seed = 0; seed < 50; seed++) {
      const l = buildNpcTeam(t, ctx({ k: 4, saveSeed: seed }), { db }).kindrels[0]?.level ?? 0;
      expect(l).toBeGreaterThanOrEqual(levelAt(bandFor(4), 100));
      expect(l).toBeLessThanOrEqual(levelAt(bandFor(4), 400));
    }
  });

  it('picks the stage from story position and role', () => {
    for (const storyPos of [0, 250, 500, 750, 1000])
      for (const role of ['route', 'hallMaster', 'entrantA', 'champion'] as const) {
        const t = trainer(role, fullTeam(), { storyPos });
        const team = buildNpcTeam(t, ctx(), { db });
        team.kindrels.forEach((k, i) => {
          const m = t.team.members[i] as (typeof t.team.members)[0];
          expect(db.forms.get(k.formId)?.stage, `${role} s${storyPos} ${m.familyId}`).toBe(
            npcStage(familyStageCount(db, m), storyPos, role),
          );
        });
      }
  });

  it('honours a form override and a doctrine stage bias', () => {
    const over = trainer('route', [member('fx-tri', { formOverride: 'tri-3' as FormId })], { storyPos: 0 });
    expect(buildNpcTeam(over, ctx(), { db }).kindrels[0]?.formId).toBe('tri-3');
    const t = trainer('route', [member('fx-tri')], { storyPos: 0 });
    expect(buildNpcTeam(t, ctx({ stageBias: 1 }), { db }).kindrels[0]?.formId).toBe('tri-2');
  });

  it('draws a branch deterministically for branching families', () => {
    const t = trainer('champion', [member('fx-fork')], { storyPos: 1000 });
    const seen = new Set<string>();
    for (let seed = 0; seed < 40; seed++) {
      const a = buildNpcTeam(t, ctx({ saveSeed: seed }), { db }).kindrels[0]?.formId as string;
      expect(buildNpcTeam(t, ctx({ saveSeed: seed }), { db }).kindrels[0]?.formId).toBe(a);
      seen.add(a);
    }
    expect([...seen].sort()).toEqual(['fork-2a', 'fork-2b']);
  });

  it('never fields a form twice', () => {
    const t = trainer('route', [member('fx-solo'), member('fx-solo')]);
    expect(() => buildNpcTeam(t, ctx(), { db })).toThrow(NpcTeamError);
    const team = buildNpcTeam(trainer('champion', fullTeam()), ctx(), { db });
    expect(new Set(team.kindrels.map((k) => k.formId)).size).toBe(team.kindrels.length);
  });

  it('never gives two members the same held item', () => {
    const team = buildNpcTeam(trainer('champion', fullTeam()), ctx(), { db });
    const held = team.kindrels.map((k) => k.heldItem).filter((h) => h !== undefined);
    expect(held).toEqual(['fx-shell-charm', 'fx-ember-ring']);
    expect(new Set(held).size).toBe(held.length);
  });

  it('kit tier 0: provider moves (at most 4), no talents, items, Calls or class', () => {
    const { calls, provider } = fixtureProvider();
    const t = trainer('route', fullTeam());
    const team = buildNpcTeam(t, ctx(), { db, moveset: provider, healItemId: HEAL });
    expect(team.kitTier).toBe(kitTierFor('route', 0, 'normal'));
    expect(team.kitTier).toBe(0);
    expect(team.aiTier).toBe(aiTierFor('route', 0, 'normal'));
    expect(calls).toHaveLength(6);
    for (const [, , kit] of calls) expect(kit).toBe(0);
    for (const k of team.kindrels) {
      expect(k.loadout.moves.filter((m) => m !== null)).toHaveLength(KIT0_MOVE_COUNT);
      expect(k.talents).toEqual([]);
      expect(k.heldItem).toBeUndefined();
      for (const m of k.loadout.moves) if (m) expect(k.library.map((l) => l.moveId)).toContain(m);
    }
    expect(team.callIds).toEqual([]);
    expect(team.items).toEqual({});
    expect(team.classId).toBeUndefined();
  });

  it('kit tier 1: one authored talent and one heal item', () => {
    const t = trainer('entrantD', fullTeam(), { relLevel: [1000, 1000] });
    const team = buildNpcTeam(t, ctx(), { db, healItemId: HEAL });
    expect(team.kitTier).toBe(1);
    expect(team.kindrels[0]?.talents).toEqual(['flamekeeper-kindle']);
    expect(team.items).toEqual({ [HEAL]: 1 });
    expect(team.kindrels.every((k) => k.heldItem === undefined)).toBe(true);
  });

  it('kit tier 2: authored moves, Rally and Recover, the class', () => {
    const t = trainer('hallMaster', fullTeam(), { relLevel: [1000, 1000] });
    const team = buildNpcTeam(t, ctx(), { db });
    expect(team.kitTier).toBe(2);
    expect(team.kindrels[0]?.loadout.moves.filter((m) => m !== null)).toEqual([
      'water-attack-2',
      'ice-attack-1',
      'water-status-2',
    ]);
    expect(team.callIds).toEqual(['rally', 'recover']);
    expect(team.classId).toBe('warden');
    expect(team.kindrels[0]?.capture.classId).toBe('warden');
  });

  it('kit tier 4+: held items, talents up to the cap, every legal Call', () => {
    const t = trainer('champion', fullTeam(), { relLevel: [1000, 1000] });
    const team = buildNpcTeam(t, ctx({ k: 1 }), { db });
    expect(team.kitTier).toBe(7);
    expect(team.kindrels[0]?.talents).toEqual([
      'flamekeeper-kindle',
      'stoneguard-pebble-hide',
      'skydancer-updraft',
    ]);
    expect(team.kindrels[3]?.talents).toEqual(['stoneguard-bedrock', 'stoneguard-pebble-hide']);
    expect(team.callIds).toHaveLength(7);
    expect(team.callIds).not.toContain('coordinate');
    const doubles = buildNpcTeam({ ...t, format: 'doubles' }, ctx({ k: 1 }), { db });
    expect(doubles.callIds).toContain('coordinate');
  });

  it('keeps talents within the level budget', () => {
    const t = trainer(
      'champion',
      [member('fx-solo', { talents: ['flamekeeper-banked-coals' as never, 'flamekeeper-kindle' as never] })],
      {
        relLevel: [0, 0],
      },
    );
    const k = buildNpcTeam(t, ctx({ k: 0 }), { db }).kindrels[0];
    expect(k?.level).toBe(1);
    expect(k?.talents).toEqual([]);
  });

  it('uses T9 learnsets by default and passes the contract kit tier', () => {
    const t = trainer(
      'route',
      fullTeam().map((m) => ({ ...m, moves: [] })),
    );
    for (const k of [0, 5]) {
      const team = buildNpcTeam(t, ctx({ k }), { db });
      const provider = makeLevelMoveset(db);
      for (const kin of team.kindrels) {
        const want = provider(kin.formId, kin.level, movesetKitTier(team.kitTier)).slice(
          0,
          k === 0 ? KIT0_MOVE_COUNT : 6,
        );
        expect(kin.loadout.moves.filter((m) => m !== null)).toEqual(want);
      }
    }
  });

  it('seeds expertise per the role formula against the types that threaten the team', () => {
    for (const [role, k] of [
      ['champion', 0],
      ['hallMaster', 3],
      ['rival', 7],
    ] as const) {
      const team = buildNpcTeam(trainer(role, fullTeam()), ctx({ k }), { db });
      const forms = team.kindrels.map(
        (x) => db.forms.get(x.formId) as NonNullable<ReturnType<typeof db.forms.get>>,
      );
      expect(team.threats).toEqual(threatsTo(forms, db.typeChart));
      expect(team.threats.length).toBeGreaterThan(0);
      expect(team.expertisePoints).toBe(npcExpertisePoints(role, k));
      for (const x of team.kindrels) {
        expect(Object.keys(x.expertise).sort()).toEqual([...team.threats].sort());
        for (const t of team.threats) expect(x.expertise[t]).toBe(team.expertisePoints);
      }
    }
    const route = buildNpcTeam(trainer('route', fullTeam()), ctx(), { db });
    expect(route.expertisePoints).toBe(0);
    for (const x of route.kindrels) expect(x.expertise).toEqual({});
  });

  it('is deterministic for a save seed and varies with it', () => {
    const t = trainer('champion', fullTeam(), { relLevel: [0, 1000] });
    const a = buildNpcTeam(t, ctx({ saveSeed: 77 }), { db });
    expect(buildNpcTeam(t, ctx({ saveSeed: 77 }), { db })).toEqual(a);
    const b = buildNpcTeam(t, ctx({ saveSeed: 78 }), { db });
    expect(b.kindrels.map((k) => k.uid)).not.toEqual(a.kindrels.map((k) => k.uid));
    expect(teamSeed(77, t.id)).not.toBe(teamSeed(77, trainerId('someone-else')));
    expect(new Set(a.kindrels.map((k) => k.uid)).size).toBe(6);
  });

  it('applies a difficulty level factor only to built teams', () => {
    const t = trainer('councillor', fullTeam(), { relLevel: [970, 970] });
    const before = structuredClone(t);
    const band = bandFor(2);
    const factors = { casual: DRAFT_CASUAL_LEVEL_FACTOR, normal: 1000, hard: 1000, master: 1000 };
    const normal = buildNpcTeam(t, ctx({ k: 2, levelFactors: factors }), { db });
    const casual = buildNpcTeam(t, ctx({ k: 2, difficulty: 'casual', levelFactors: factors }), { db });
    expect(casual.kindrels.map((k) => k.level)).toEqual(
      normal.kindrels.map((k) => Math.floor((k.level * 950 + 500) / 1000)),
    );
    expect(casual.kindrels.some((k, i) => k.level < (normal.kindrels[i]?.level ?? 0))).toBe(true);
    expect(t).toEqual(before);
    expect(bandFor(2)).toEqual(band);
    // With the logged decision (m6) Casual leaves levels alone.
    const plain = buildNpcTeam(t, ctx({ k: 2, difficulty: 'casual' }), { db });
    expect(plain.kindrels.map((k) => k.level)).toEqual(normal.kindrels.map((k) => k.level));
  });

  it('marks Kindrels as NPC-issued in the trainer region; global trainers need a region', () => {
    const t = trainer('route', [member('fx-solo')]);
    const k = buildNpcTeam(t, ctx(), { db }).kindrels[0];
    expect(k?.capture).toMatchObject({ method: 'npc', regionId: 'tidewater', originalTrainer: t.id });
    const g = trainer('champion', [member('fx-solo')], { regionId: 'global' });
    expect(() => buildNpcTeam(g, ctx({ k: 8 }), { db })).toThrow(NpcTeamError);
    expect(buildNpcTeam(g, ctx({ k: 8, regionId: 'canopy' }), { db }).kindrels[0]?.capture.regionId).toBe(
      'canopy',
    );
  });

  it('rejects unknown families and empty teams', () => {
    expect(() => buildNpcTeam(trainer('route', [member('nope')]), ctx(), { db })).toThrow(NpcTeamError);
    expect(() => buildNpcTeam(trainer('route', []), ctx(), { db })).toThrow(NpcTeamError);
  });
});
