/**
 * Iron Capital leader plans (track LEADERS-iron-capital; owner decision 2026-12-09): every hall
 * master, the faction leader and the champion play a distinct plan, written as authored moves
 * and held items. Authored moves must be moves the member's form already learns by its level
 * when the region is played (k = 6), and every authored item must exist and be a held item.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import {
  fieldedOn,
  IRON_CAPITAL_CHAMPION,
  IRON_CAPITAL_HALL_MASTERS,
  IRON_CAPITAL_LEADER_PLANS,
  IRON_CAPITAL_TRAINERS,
} from '../../../../content/regions/iron-capital/trainers';
import { bandFor } from '../../../../src/contracts/bands';
import type { Difficulty, TrainerDef } from '../../../../src/contracts/trainer';
import { canUse } from '../../../../src/engine/progression/library/library';
import { KIT_UNLOCK } from '../../../../src/engine/scaling';
import { buildNpcTeam } from '../../../../src/engine/trainers';
import { IRON_CAPITAL_K } from './skillGap';

const KAEL = 'ic-dominion-marshal-kael';
const authored = IRON_CAPITAL_TRAINERS.filter((t) => t.team.members.some((m) => m.moves || m.heldItem));

/** Built at the bottom of its band window, the lowest levels the members can have. */
/** Each difficulty's team (v0.76): Normal, and Hard with its alternates. */
const CHECKED: readonly Difficulty[] = ['normal', 'hard'];

function built(t: TrainerDef, saveSeed = 7, difficulty: Difficulty = 'normal') {
  return buildNpcTeam(
    { ...t, relLevel: [t.relLevel[0], t.relLevel[0]] },
    { k: IRON_CAPITAL_K, band: bandFor(IRON_CAPITAL_K), difficulty, saveSeed },
    { db: CONTENT, firstLegCut: false },
  );
}

describe('Iron Capital leader plans', () => {
  it('author moves for every hall master and the faction leader; plan the champion', () => {
    // The champion's kit comes from her plan (`planKitMoves` slots its key moves): with authored
    // combo kits she dropped champion8's k = 6 sample from 1/3 to 0/3, and champion8 takes
    // precedence over the leader targets (integrator ruling, 2026-12-09).
    for (const id of [...IRON_CAPITAL_HALL_MASTERS, KAEL]) {
      const t = IRON_CAPITAL_TRAINERS.find((x) => x.id === id) as TrainerDef;
      for (const m of t.team.members)
        expect(m.moves?.length ?? 0, `${id} ${m.familyId}`).toBeGreaterThanOrEqual(3);
    }
    for (const id of [...IRON_CAPITAL_HALL_MASTERS, KAEL, IRON_CAPITAL_CHAMPION.id]) {
      const t = IRON_CAPITAL_TRAINERS.find((x) => x.id === id) as TrainerDef;
      expect(t.plan?.keyMoves?.length ?? 0, id).toBeGreaterThanOrEqual(3);
    }
  });

  it('use only moves the form learns by its level at k = 6, and real held items', () => {
    const bad: string[] = [];
    // Several saves: an unpinned branching family could draw a form that lacks the moves.
    for (const t0 of authored)
      for (const d of CHECKED)
        for (const seed of [1, 2, 3, 4, 5, 6]) {
          const t = fieldedOn(t0, d);
          const team = built(t, seed, d);
          expect(team.kitTier, t.id).toBeGreaterThanOrEqual(KIT_UNLOCK.authoredMoves);
          for (const [i, m] of t.team.members.entries()) {
            const k = team.kindrels[i];
            if (!k) continue;
            const form = CONTENT.forms.get(k.formId);
            if (!form) throw new Error(`${t.id}: no form ${k.formId}`);
            for (const id of m.moves ?? []) {
              const mv = CONTENT.moves.get(id);
              const learned = form.learnset.some((e) => e.moveId === id && e.level <= k.level);
              if (!mv || !learned || !canUse(form, mv)) bad.push(`${t.id}: ${form.id} L${k.level} ${id}`);
            }
            if (m.heldItem !== undefined) {
              const item = CONTENT.items.get(m.heldItem);
              if (item?.kind !== 'held') bad.push(`${t.id}: item ${m.heldItem}`);
            }
          }
        }
    expect([...new Set(bad)]).toEqual([]);
  });

  it('equip the authored moves and give no two members the same held item', () => {
    // On Normal: on Hard the builder may evolve a non-plan member or slot plan moves (DIFFICULTY).
    for (const t0 of authored)
      for (const d of ['normal'] as const) {
        const t = fieldedOn(t0, d);
        const team = built(t, 7, d);
        const items = t.team.members.flatMap((m) => (m.heldItem ? [m.heldItem] : []));
        expect(new Set(items).size, t.id).toBe(items.length);
        for (const [i, m] of t.team.members.entries())
          if (m.moves)
            expect(
              team.kindrels[i]?.loadout.moves.filter((x) => x !== null),
              t.id,
            ).toEqual(m.moves);
      }
  });

  it('give the nine leaders nine different plans', () => {
    expect(IRON_CAPITAL_LEADER_PLANS).toHaveLength(9);
    expect(new Set(IRON_CAPITAL_LEADER_PLANS.map((p) => p.archetype)).size).toBe(9);
    for (const p of IRON_CAPITAL_LEADER_PLANS) {
      expect(
        IRON_CAPITAL_TRAINERS.some((t) => t.id === p.trainerId),
        p.trainerId,
      ).toBe(true);
      expect(p.counter.length, p.trainerId).toBeGreaterThan(0);
    }
  });
});
