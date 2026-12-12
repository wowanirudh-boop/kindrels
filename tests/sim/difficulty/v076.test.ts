/**
 * Owner decision v0.76 (GDD §20, track DIFFICULTY): what separates Hard and Master from Normal, in
 * the engine. Levels +5% / +10%; members more evolved as far as their level allows; trained-ahead
 * moves; more type Expertise and talent points; bigger early hall masters; members and trainers
 * that exist only on Hard and Master. Casual and Normal are unchanged (`casual-normal.test.ts`).
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import { bandFor } from '../../../src/contracts/bands';
import type { FamilyId, FormId, MoveId } from '../../../src/contracts/ids';
import {
  atLeastDifficulty,
  DIFFICULTIES,
  type Difficulty,
  memberOnDifficulty,
  type TeamMemberTemplate,
  type TrainerDef,
  trainerOnDifficulty,
} from '../../../src/contracts/trainer';
import { attackRankValue } from '../../../src/engine/progression/learnsets/levelMoveset';
import {
  DIFFICULTY_EXPERTISE_TENTHS,
  DIFFICULTY_LEVEL_FACTOR,
  DIFFICULTY_TALENT_SHARE,
  difficultyStage,
  KIT_UNLOCK,
  NPC_EXPERTISE_CAP_TENTHS,
  NPC_STAGE_MIN_LEVEL,
  npcExpertisePoints,
  npcExpertiseTenths,
  stageLevelAllows,
  trainedAheadMoves,
} from '../../../src/engine/scaling';
import { buildNpcTeam, isPlanMember, teamOnDifficulty, trainedAheadKit } from '../../../src/engine/trainers';
import {
  difficultyFlag,
  difficultyFlags,
  difficultyFlagsMatch,
  trainerWhen,
} from '../../../src/game/campaign/difficultyFlags';
import { regionPacks, trainersOn } from '../../../src/game/campaign/regions';
import { createSliceSaveSystem, SliceGame } from '../../../src/game/slice/game';
import { createMemoryStorage } from '../../../src/platform/storage';
import { movesReport } from './moves';

const packs = [...regionPacks().values()];
const fjord = regionPacks().get('fjord');
const planned = (): TrainerDef => {
  const t = fjord?.trainers.find((x) => x.id === fjord.councilIds[0]);
  if (!t?.plan) throw new Error('no planned councillor');
  return t;
};
const unplanned = (): TrainerDef => {
  const t = fjord?.trainers.find((x) => x.role === 'route' && x.team.members.length >= 2 && !x.plan);
  if (!t) throw new Error('no plain route trainer');
  return t;
};
const build = (t: TrainerDef, difficulty: Difficulty, k = 3) =>
  buildNpcTeam(t, { k, band: bandFor(k), difficulty, saveSeed: 9 }, { db: CONTENT });

describe('difficulty helpers', () => {
  it('orders the difficulties and reads member and trainer `difficulties`', () => {
    expect(atLeastDifficulty('master', 'hard')).toBe(true);
    expect(atLeastDifficulty('normal', 'hard')).toBe(false);
    const m: TeamMemberTemplate = { familyId: 'x' as FamilyId };
    for (const d of DIFFICULTIES) expect(memberOnDifficulty(m, d)).toBe(true);
    expect(
      DIFFICULTIES.map((d) => memberOnDifficulty({ ...m, difficulties: ['hard', 'master'] }, d)),
    ).toEqual([false, false, true, true]);
    expect(DIFFICULTIES.map((d) => memberOnDifficulty({ ...m, difficulties: ['master'] }, d))).toEqual([
      false,
      false,
      false,
      true,
    ]);
    expect(DIFFICULTIES.map((d) => trainerOnDifficulty({ difficulties: ['hard', 'master'] }, d))).toEqual([
      false,
      false,
      true,
      true,
    ]);
    expect(DIFFICULTIES.map((d) => trainerOnDifficulty({}, d))).toEqual([true, true, true, true]);
  });
});

describe('levels (+5% Hard, +10% Master)', () => {
  it('raise every member on Hard and Master only', () => {
    expect(DIFFICULTY_LEVEL_FACTOR).toEqual({ casual: 1000, normal: 1000, hard: 1050, master: 1100 });
    const t = unplanned();
    const n = build(t, 'normal').kindrels.map((k) => k.level);
    expect(build(t, 'casual').kindrels.map((k) => k.level)).toEqual(n);
    const h = build(t, 'hard').kindrels.map((k) => k.level);
    const m = build(t, 'master').kindrels.map((k) => k.level);
    for (const [i, l] of n.entries()) {
      expect(h[i]).toBe(Math.floor((l * 1050 + 500) / 1000));
      expect(m[i]).toBe(Math.floor((l * 1100 + 500) / 1000));
    }
  });
});

describe('more powerful Kindrels', () => {
  it('stage: Hard one above Normal, Master the most its level allows, gated by level', () => {
    expect(NPC_STAGE_MIN_LEVEL).toEqual([0, 1, 15, 25]);
    expect([1, 14, 15, 24, 25, 300].map((l) => stageLevelAllows(l, 3))).toEqual([1, 1, 2, 2, 3, 3]);
    expect(stageLevelAllows(300, 2)).toBe(2);
    expect(difficultyStage(1, 3, 100, 'normal')).toBe(1);
    expect(difficultyStage(1, 3, 100, 'casual')).toBe(1);
    expect(difficultyStage(1, 3, 100, 'hard')).toBe(2);
    expect(difficultyStage(1, 3, 100, 'master')).toBe(3);
    expect(difficultyStage(1, 3, 20, 'master')).toBe(2);
    expect(difficultyStage(1, 3, 10, 'master')).toBe(1);
    // Never below the Normal stage, even under the level gate.
    expect(difficultyStage(3, 3, 5, 'hard')).toBe(3);
  });

  it('fields every non-plan member at least as evolved as Normal, and more often than not more', () => {
    let more = 0;
    let members = 0;
    for (const t of trainersOn(fjord ?? { trainers: [] }, 'normal').slice(0, 80)) {
      const n = build(t, 'normal').kindrels;
      const m = build(t, 'master').kindrels;
      for (const [i, a] of n.entries()) {
        const b = m[i];
        if (!b) continue;
        const sa = CONTENT.forms.get(a.formId)?.stage ?? 0;
        const sb = CONTENT.forms.get(b.formId)?.stage ?? 0;
        expect(sb, `${t.id} #${i}`).toBeGreaterThanOrEqual(sa);
        members++;
        if (sb > sa) more++;
      }
    }
    expect(members).toBeGreaterThan(0);
    expect(more).toBeGreaterThan(0);
  });

  it('keeps plan members (lead, win condition, key pieces) as authored', () => {
    const t = planned();
    const plan = new Set(t.team.members.filter((m) => isPlanMember(t, m)).map((m) => m.familyId));
    expect(plan.size).toBeGreaterThan(0);
    const formOf = (d: Difficulty) =>
      new Map(build(t, d).kindrels.map((k) => [CONTENT.forms.get(k.formId)?.familyId, k.formId]));
    const n = formOf('normal');
    const m = formOf('master');
    for (const f of plan) expect(m.get(f), f).toBe(n.get(f));
  });

  it('fields a stronger alternate as two members with complementary difficulty lists, in the same slot', () => {
    const base = unplanned();
    const taken = new Set(base.team.members.map((m) => m.familyId));
    const other = (fjord?.trainers ?? [])
      .flatMap((t) => t.team.members.map((m) => m.familyId))
      .find((f) => !taken.has(f)) as FamilyId;
    const [first, ...rest] = base.team.members;
    if (!first) throw new Error('no member');
    const t: TrainerDef = {
      ...base,
      team: {
        ...base.team,
        members: [
          { ...first, difficulties: ['casual', 'normal'] },
          { familyId: other, difficulties: ['hard', 'master'] },
          ...rest,
        ],
      },
    };
    const fams = (d: Difficulty) => teamOnDifficulty(t, d).map((m) => m.familyId);
    expect(fams('normal')).toEqual(base.team.members.map((m) => m.familyId));
    expect(fams('casual')).toEqual(base.team.members.map((m) => m.familyId));
    expect(fams('hard')).toEqual([other, ...rest.map((m) => m.familyId)]);
    // Normal builds exactly as the trainer without the alternate.
    expect(build(t, 'normal')).toEqual(build(base, 'normal'));
    const fam = (k: { formId: FormId } | undefined) =>
      k ? CONTENT.forms.get(k.formId)?.familyId : undefined;
    const h = build(t, 'hard').kindrels;
    expect(h.some((k) => fam(k) === other)).toBe(true);
    expect(h.some((k) => fam(k) === first.familyId)).toBe(false);
    expect(h).toHaveLength(base.team.members.length);
  });

  it('fields extra members only on their difficulties, after the members every difficulty fields', () => {
    const base = unplanned();
    const extra = (fjord?.trainers ?? [])
      .flatMap((t) => t.team.members)
      .filter((m) => !base.team.members.some((b) => b.familyId === m.familyId))
      .slice(0, 2);
    const t: TrainerDef = {
      ...base,
      team: {
        ...base.team,
        members: [
          ...base.team.members,
          { familyId: extra[0]?.familyId as FamilyId, difficulties: ['hard', 'master'] },
          { familyId: extra[1]?.familyId as FamilyId, difficulties: ['master'] },
        ],
      },
    };
    const n = base.team.members.length;
    expect(build(t, 'normal').kindrels).toHaveLength(n);
    expect(build(t, 'casual').kindrels).toHaveLength(n);
    expect(build(t, 'hard').kindrels).toHaveLength(n + 1);
    expect(build(t, 'master').kindrels).toHaveLength(n + 2);
    expect(build(t, 'normal')).toEqual(build(base, 'normal'));
  });

  it('fields at most `teamSize` (a hall master’s size on the difficulty)', () => {
    const t = planned();
    const all = buildNpcTeam(t, { k: 3, band: bandFor(3), difficulty: 'hard', saveSeed: 9 }, { db: CONTENT });
    const three = buildNpcTeam(
      t,
      { k: 3, band: bandFor(3), difficulty: 'hard', saveSeed: 9 },
      { db: CONTENT, teamSize: 3 },
    );
    expect(all.kindrels.length).toBeGreaterThan(3);
    expect(three.kindrels).toHaveLength(3);
  });
});

describe('more powerful moves (trained ahead)', () => {
  it('trains 0 ahead on Casual and Normal, 1 on Hard, 2 on Master, from kit tier 1', () => {
    expect(DIFFICULTIES.map(trainedAheadMoves)).toEqual([0, 0, 1, 2]);
    expect(KIT_UNLOCK.trainedAhead).toBe(1);
  });

  it('replaces only weaker attacks, never a status move or a kept key move', () => {
    const form = [...CONTENT.forms.values()].find((f) => f.learnset.length > 20);
    if (!form) throw new Error('no form');
    const level = form.learnset[10]?.level ?? 50;
    const learned = form.learnset.filter((e) => e.level <= level).map((e) => e.moveId);
    const status = learned.find((id) => CONTENT.moves.get(id)?.category === 'status');
    const attacks = learned.filter((id) => CONTENT.moves.get(id)?.category !== 'status').slice(0, 3);
    const base = [...attacks, ...(status ? [status] : [])] as MoveId[];
    const keep = new Set<MoveId>([attacks[0] as MoveId]);
    const out = trainedAheadKit(base, form, level, 2, CONTENT.moves, keep);
    expect(out).toHaveLength(base.length);
    if (status) expect(out).toContain(status);
    expect(out).toContain(attacks[0]);
    const rank = (ids: readonly MoveId[]) =>
      Math.max(
        ...ids.map((id) => {
          const m = CONTENT.moves.get(id);
          return m && m.category !== 'status' ? attackRankValue(form, m) : 0;
        }),
      );
    expect(rank(out)).toBeGreaterThanOrEqual(rank(base));
    expect(trainedAheadKit(base, form, level, 0, CONTENT.moves)).toEqual(base);
  });

  it('keeps a matching attack through Hard and Master upgrades', () => {
    const barbwig = CONTENT.forms.get('barbwig' as FormId);
    if (!barbwig) throw new Error('no Barbwig form');
    const mandible = 'mandible-nip' as MoveId;
    const shoulder = 'shoulder-bump' as MoveId;
    const guard = 'hold-fast' as MoveId;
    const echo = 'echo-burst' as MoveId;
    const clamour = 'grand-clamour' as MoveId;
    const hug = 'crushing-hug' as MoveId;
    const form = {
      ...barbwig,
      learnset: [
        { level: 142, moveId: echo },
        { level: 158, moveId: clamour },
      ],
    };

    expect(trainedAheadKit([mandible, guard], form, 128, trainedAheadMoves('hard'), CONTENT.moves)).toEqual([
      mandible,
      guard,
    ]);
    expect(
      trainedAheadKit([mandible, shoulder, guard], form, 128, trainedAheadMoves('master'), CONTENT.moves),
    ).toEqual([clamour, shoulder, guard]);

    const physicalUpgrade = { ...form, learnset: [{ level: 142, moveId: hug }] };
    expect(trainedAheadKit([mandible, guard], physicalUpgrade, 128, 1, CONTENT.moves)).toEqual([hug, guard]);
  });

  it('visibly strengthens moves on Hard and more on Master (every region trainer at its k)', () => {
    // Before v0.76 (integ-w38): Hard changed moves for 11 of 708 trainers and Master 55, with the
    // members' best attack 1.0006× and 1.0009× Normal's.
    const [hard, master] = movesReport();
    expect(hard?.changedMoves ?? 0).toBeGreaterThan((hard?.trainers ?? 0) * 0.8);
    expect(hard?.meanBestRatio ?? 0).toBeGreaterThan(1.05);
    expect(master?.meanBestRatio ?? 0).toBeGreaterThan((hard?.meanBestRatio ?? 0) + 0.03);
  }, 300_000);
});

describe('expertise and talents', () => {
  it('adds +5% Hard and +10% Master type Expertise before the 30% cap', () => {
    expect(DIFFICULTY_EXPERTISE_TENTHS).toEqual({ casual: 0, normal: 0, hard: 50, master: 100 });
    expect(npcExpertiseTenths('route', 0, 'normal')).toBe(0);
    expect(npcExpertiseTenths('route', 0, 'hard')).toBe(50);
    expect(npcExpertiseTenths('route', 0, 'master')).toBe(100);
    expect(npcExpertiseTenths('champion', 8, 'master')).toBe(NPC_EXPERTISE_CAP_TENTHS);
    expect(npcExpertisePoints('hallMaster', 2)).toBe(npcExpertisePoints('hallMaster', 2, 'normal'));
    const t = unplanned();
    expect(build(t, 'hard').expertisePoints).toBeGreaterThan(build(t, 'normal').expertisePoints);
    expect(build(t, 'master').expertisePoints).toBeGreaterThan(build(t, 'hard').expertisePoints);
  });

  it('spends half the level’s talent points on Hard and all on Master, along the first path', () => {
    expect(DIFFICULTY_TALENT_SHARE).toEqual({ casual: 0, normal: 0, hard: 500, master: 1000 });
    const t = unplanned();
    const count = (d: Difficulty) => build(t, d).kindrels.reduce((s, k) => s + k.talents.length, 0);
    expect(count('hard')).toBeGreaterThan(count('normal'));
    expect(count('master')).toBeGreaterThanOrEqual(count('hard'));
  });
});

describe('difficulty-only trainers in the world', () => {
  it('mirrors the difficulty into flags and hides a trainer outside its difficulties', () => {
    expect(difficultyFlag('hard')).toBe('difficulty-hard');
    expect(difficultyFlags('master')).toEqual({
      'difficulty-casual': false,
      'difficulty-normal': false,
      'difficulty-hard': false,
      'difficulty-master': true,
    });
    expect(difficultyFlagsMatch(difficultyFlags('hard'), 'hard')).toBe(true);
    expect(difficultyFlagsMatch({}, 'normal')).toBe(false);
    expect(trainerWhen({})).toBeUndefined();
    expect(trainerWhen({ difficulties: ['hard', 'master'] })).toBe('difficulty-hard || difficulty-master');
    expect(trainerWhen({ difficulties: ['master'] })).toBe('difficulty-master');
  });

  it('the game keeps the flags in step with the difficulty, and leaves a plain Normal game alone', () => {
    const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 11);
    g.setDifficulty('normal');
    expect(Object.keys(g.flags.get()).filter((f) => f.startsWith('difficulty-'))).toEqual([]);
    g.setDifficulty('hard');
    expect(difficultyFlagsMatch(g.flags.get(), 'hard')).toBe(true);
    g.setDifficulty('normal');
    expect(difficultyFlagsMatch(g.flags.get(), 'normal')).toBe(true);
    g.setDifficulty('master');
    expect(g.flags.get()['difficulty-master' as never]).toBe(true);
    expect(g.flags.get()['difficulty-hard' as never]).toBe(false);
  });

  it('every difficulty-only trainer lists a difficulty, stands as its own NPC and is not a hall master', () => {
    for (const p of packs)
      for (const t of p.trainers.filter((x) => x.difficulties !== undefined)) {
        expect(t.difficulties?.length, t.id).toBeGreaterThan(0);
        // The world hides it through its own NPC's `when`; a person the world placed cannot be hidden.
        for (const pl of p.placements.filter((x) => x.trainerId === t.id))
          expect(pl.npcId, t.id).toBeUndefined();
        expect(
          p.halls.some((h) => h.hallMasterId === t.id),
          t.id,
        ).toBe(false);
      }
  });

  it('fields every plan member (lead, win condition, key pieces) on every difficulty the trainer exists on', () => {
    const missing: string[] = [];
    for (const p of packs)
      for (const t of p.trainers.filter((x) => x.plan))
        for (const d of DIFFICULTIES.filter((x) => trainerOnDifficulty(t, x))) {
          const on = new Set(teamOnDifficulty(t, d).map((m) => m.familyId));
          for (const m of t.team.members.filter((x) => isPlanMember(t, x) && memberOnDifficulty(x, 'normal')))
            if (!on.has(m.familyId)) missing.push(`${t.id} ${d}: ${m.familyId}`);
        }
    expect(missing).toEqual([]);
  });

  it('builds every trainer with difficulty-specific members on all four difficulties', () => {
    for (const p of packs)
      for (const t of p.trainers.filter((x) => x.team.members.some((m) => m.difficulties)))
        for (const d of DIFFICULTIES.filter((x) => trainerOnDifficulty(t, x)))
          expect(() => build(t, d), `${t.id} ${d}`).not.toThrow();
  });
});
