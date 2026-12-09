/**
 * Hard and Master content of the Fjord Isles (owner decision GDD v0.76; track LEADERS-fjord), live
 * since track DIFFICULTY's milestone 1. Checked per difficulty with the contract's rule (`membersOn`,
 * the same as the engine's `teamOnDifficulty`).
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import {
  existsOn,
  FJORD_HALLS,
  FJORD_HM_ROUTE_TRAINERS,
  FJORD_LEADER_UPGRADES,
  FJORD_PLACES,
  FJORD_TRAINERS,
  FJORD_TRAINERS_BY_ID,
  membersOn,
  withDifficulties,
} from '../../../../content/regions/fjord/trainers';
import { STORY_BANNED_WORDS } from '../../../../content/story/tone';
import { DIFFICULTIES, type Difficulty, type TrainerDef } from '../../../../src/contracts/trainer';
import { lintDialogue } from '../../../../src/engine/story/tone';
import { regionPacks } from '../../../../src/game/campaign/regions';
import { loadDenylist, scanText } from '../../../../tools/namescan/scan.mjs';
import { FAMILY_TRAINER_CAP, TEAM_OVERLAP_FLAG, teamOverlap } from '../../trainers/repetition';
import { REPETITION_BASELINE } from '../../trainers/repetitionBaseline';
import { CATALOG_FORMS, possibleForms } from './fixtures';

const DENYLIST = loadDenylist();
const on = (t: TrainerDef, d: Difficulty): TrainerDef => ({
  ...t,
  team: { ...t.team, members: membersOn(t, d) },
});
const LEADERS = Object.keys(FJORD_LEADER_UPGRADES);
const def = (id: string) => FJORD_TRAINERS_BY_ID.get(id as never) as TrainerDef;
const HALL_SIZES: Record<Difficulty, number[]> = {
  casual: [3, 3, 6, 6, 8, 8],
  normal: [3, 3, 6, 6, 8, 8],
  hard: [6, 6, 6, 6, 8, 8],
  master: [8, 8, 8, 8, 8, 8],
};

describe('Fjord Isles on Hard and Master (v0.76)', () => {
  it('tags the leaders: Casual and Normal field only every-difficulty members and the Casual/Normal side of alternates', () => {
    for (const id of LEADERS) {
      const t = def(id);
      const u = FJORD_LEADER_UPGRADES[id];
      const extra = (u?.hard.length ?? 0) + (u?.master.length ?? 0) + (u?.alternates.length ?? 0);
      expect(t.team.members.filter((x) => x.difficulties !== undefined).length, id).toBe(
        extra + (u?.alternates.length ?? 0),
      );
      for (const d of ['casual', 'normal'] as const)
        for (const x of membersOn(t, d)) {
          expect(
            x.difficulties === undefined || x.difficulties.join() === 'casual,normal',
            `${id} ${d}`,
          ).toBe(true);
          expect(withDifficulties(t)).toEqual(t);
        }
    }
  });

  it('places the Hard/Master route trainers with the region’s trainers: 5 on Hard and Master, 6 more on Master', () => {
    const ids = new Set(FJORD_TRAINERS.map((t) => t.id as string));
    for (const p of FJORD_HM_ROUTE_TRAINERS) expect(ids.has(p.trainer.id), p.trainer.id).toBe(true);
    expect(FJORD_HM_ROUTE_TRAINERS.filter((p) => existsOn(p.trainer, 'hard'))).toHaveLength(5);
    expect(FJORD_HM_ROUTE_TRAINERS.filter((p) => existsOn(p.trainer, 'master'))).toHaveLength(11);
  });

  it('fields 3, 3, 6, 6, 8, 8 on Casual and Normal, 6, 6, 6, 6, 8, 8 on Hard and 8 everywhere on Master', () => {
    for (const d of DIFFICULTIES)
      FJORD_HALLS.forEach((h, i) => {
        expect(membersOn(def(h.hallMasterId), d), `${h.id} ${d}`).toHaveLength(HALL_SIZES[d][i] as number);
      });
    for (const id of ['fjord-front-hale', 'fjord-champion-ragna'])
      for (const d of DIFFICULTIES)
        expect(membersOn(withDifficulties(def(id)), d), `${id} ${d}`).toHaveLength(
          membersOn(def(id), 'normal').length,
        );
  });

  it('keeps every plan member (lead, win condition, key-move holders) on every difficulty', () => {
    for (const id of LEADERS) {
      const t = def(id);
      const keys = new Set((t.plan?.keyMoves ?? []) as string[]);
      const core = new Set<string>([
        ...(t.plan?.lead ? [t.plan.lead as string] : []),
        ...((t.plan?.winCondition ?? []) as string[]),
        ...t.team.members
          .filter((x) => (x.moves ?? []).some((mv) => keys.has(mv)))
          .map((x) => x.familyId as string),
      ]);
      for (const a of FJORD_LEADER_UPGRADES[id]?.alternates ?? [])
        expect(core.has(a.normal), `${id}: ${a.normal}`).toBe(false);
      for (const d of DIFFICULTIES) {
        const fams = membersOn(t, d).map((x) => x.familyId as string);
        for (const c of core) expect(fams, `${id} ${d}`).toContain(c);
        expect(fams[0], `${id} ${d}: lead first`).toBe(t.team.members[0]?.familyId);
        expect(new Set(fams).size, `${id} ${d}`).toBe(fams.length);
      }
    }
  });

  it('fields only Fjord catalog forms, at the stage story position picks, on every difficulty', () => {
    const all = [
      ...LEADERS.map((id) => withDifficulties(def(id))),
      ...FJORD_HM_ROUTE_TRAINERS.map((p) => p.trainer),
    ];
    for (const t of all)
      for (const d of DIFFICULTIES)
        for (const x of membersOn(t, d))
          for (const f of possibleForms(on(t, d), x))
            expect(CATALOG_FORMS.has(f.id), `${t.id} ${d}: ${x.familyId} may field ${f.id}`).toBe(true);
    for (const t of all)
      for (const x of t.team.members) {
        const f =
          CONTENT.forms.get(x.familyId as never) ??
          CONTENT.forms.get(CONTENT.families.get(x.familyId)?.root as never);
        expect(f?.legendary ?? false, `${t.id}: ${x.familyId}`).toBe(false);
      }
  });

  it('places Hard/Master route trainers before the first hall, inside the area’s band, never on Casual or Normal', () => {
    const names = new Set(FJORD_TRAINERS.filter((t) => t.difficulties === undefined).map((t) => t.name));
    for (const { areaId, trainer: t } of FJORD_HM_ROUTE_TRAINERS) {
      const p = FJORD_PLACES.find((x) => x.areaId === areaId);
      expect(p, t.id).toBeDefined();
      expect(t.storyPos).toBe(p?.storyPos);
      expect(t.relLevel[0]).toBeGreaterThanOrEqual(p?.relLevel[0] ?? 0);
      expect(t.relLevel[1]).toBeLessThanOrEqual(p?.relLevel[1] ?? 0);
      expect(existsOn(t, 'casual') || existsOn(t, 'normal'), t.id).toBe(false);
      expect(existsOn(t, 'master'), t.id).toBe(true);
      expect(t.team.members.length, t.id).toBe(3);
      expect(t.storyPos, t.id).toBeLessThanOrEqual(FJORD_HALLS[0]?.storyPos ?? 0);
      expect(names.has(t.name), t.name).toBe(false);
      expect(lintDialogue([t.intro, t.defeat, t.after ?? []], { banned: STORY_BANNED_WORDS }), t.id).toEqual(
        [],
      );
      for (const line of [t.name, t.title, ...t.intro, ...t.defeat, ...(t.after ?? [])])
        expect(scanText(line, DENYLIST), line).toEqual([]);
    }
  });

  it('keeps the repetition rules on every difficulty (region overlap baseline, family cap)', () => {
    for (const d of DIFFICULTIES) {
      const fjord = [...FJORD_TRAINERS.filter((t) => t.role !== 'rival')]
        .filter((t) => existsOn(t, d))
        .map((t) => on(t, d));
      const multi = fjord.filter((t) => new Set(t.team.members.map((x) => x.familyId)).size >= 2);
      const flagged = multi.filter((a) =>
        multi.some((b) => b.id !== a.id && teamOverlap(a, b) >= TEAM_OVERLAP_FLAG),
      );
      expect(flagged.length, d).toBeLessThanOrEqual(REPETITION_BASELINE.overlapping.fjord as number);
      const uses = new Map<string, number>();
      const others = [...regionPacks().values()].filter((p) => p.id !== 'fjord').flatMap((p) => p.trainers);
      for (const t of [...others.filter((x) => x.role !== 'rival'), ...fjord])
        for (const f of new Set(t.team.members.map((x) => x.familyId as string)))
          uses.set(f, (uses.get(f) ?? 0) + 1);
      for (const [f, n] of uses)
        expect(n, `${d}: ${f}`).toBeLessThanOrEqual(REPETITION_BASELINE.overused[f] ?? FAMILY_TRAINER_CAP);
    }
  });
});
