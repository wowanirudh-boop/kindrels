/**
 * Authored moves are a priority list (track LEADERS-CORE, at LEADERS-TERRACE's request): moves the
 * form has learned by its level are kept in order; the level moveset refills the slots of the
 * dropped ones. One list
 * then scales from the lowest band to the highest, and a Kindrel never carries a move it has not
 * learned yet.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import { bandFor } from '../../../src/contracts/bands';
import type { FamilyId, MoveId, TrainerId } from '../../../src/contracts/ids';
import type { TrainerDef } from '../../../src/contracts/trainer';
import { buildNpcTeam } from '../../../src/engine/trainers';

const def: TrainerDef = {
  id: 'test-authored' as TrainerId,
  name: 'Test',
  title: 'Test',
  role: 'hallMaster',
  regionId: 'tidewater',
  relLevel: [900, 900],
  storyPos: 600,
  aiProfile: 'adaptive',
  // torchkin learns kindle at 5 and sun-call at 212.
  team: { members: [{ familyId: 'torchkin' as FamilyId, moves: ['sun-call', 'kindle'] as MoveId[] }] },
  format: 'singles',
  intro: [],
  defeat: [],
};

const movesAt = (k: number) => {
  const t = buildNpcTeam(def, { k, band: bandFor(k), difficulty: 'normal', saveSeed: 1 }, { db: CONTENT });
  const kd = t.kindrels[0];
  if (!kd) throw new Error('no member');
  return { kit: t.kitTier, level: kd.level, moves: kd.loadout.moves.filter((m) => m !== null) as string[] };
};

describe('authored moves as a priority list', () => {
  it('drops a move the form has not learned yet, keeps the rest first and refills its slot', () => {
    const r = movesAt(0);
    expect(r.kit).toBeGreaterThanOrEqual(2);
    expect(r.level).toBeLessThan(212);
    expect(r.moves).not.toContain('sun-call');
    expect(r.moves[0]).toBe('kindle');
    expect(r.moves).toHaveLength(2);
  });

  it('never equips a move above the Kindrel’s level', () => {
    for (const k of [0, 2, 4, 7]) {
      const r = movesAt(k);
      const t = buildNpcTeam(
        def,
        { k, band: bandFor(k), difficulty: 'normal', saveSeed: 1 },
        { db: CONTENT },
      );
      const form = CONTENT.forms.get(t.kindrels[0]?.formId as never);
      if (!form) throw new Error('no form');
      for (const id of r.moves) {
        const at = Math.min(...form.learnset.filter((e) => e.moveId === id).map((e) => e.level));
        expect(at, `${id} at k ${k}`).toBeLessThanOrEqual(r.level);
      }
    }
  });
});
