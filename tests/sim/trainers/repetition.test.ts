/**
 * Repetitive opponents (SKILL-AUDIT problem 9; track LEADERS-CORE). Report mode with a baseline
 * ceiling: the counts may fall, never rise. Lower `REPETITION_BASELINE` when a region fixes teams.
 * Owner decision v0.76: the same baseline holds on every difficulty, each with the teams and
 * trainers of that difficulty (Hard and Master alternates, extra members, difficulty-only trainers).
 */
import { describe, expect, it } from 'vitest';
import { DIFFICULTIES } from '../../../src/contracts/trainer';
import { FAMILY_TRAINER_CAP, repetitionReport, TEAM_OVERLAP_FLAG, teamOverlap } from './repetition';
import { REPETITION_BASELINE } from './repetitionBaseline';

for (const difficulty of DIFFICULTIES) {
  const report = repetitionReport(difficulty);

  describe(`repetitive opponents (problem 9) on ${difficulty}`, () => {
    it.each(Object.keys(report.overlapping))('%s: overlapping teams do not exceed the baseline', (region) => {
      const n = report.overlapping[region]?.length ?? 0;
      const cap = REPETITION_BASELINE.overlapping[region];
      expect(cap, `no baseline for ${region}`).toBeDefined();
      expect(n, `${region}: ${n} teams overlap another by ≥ ${TEAM_OVERLAP_FLAG * 100}%`).toBeLessThanOrEqual(
        cap ?? 0,
      );
    });

    it('no family is fielded by more trainers than its baseline (or the cap)', () => {
      for (const [family, n] of Object.entries(report.overused)) {
        const cap = REPETITION_BASELINE.overused[family] ?? FAMILY_TRAINER_CAP;
        expect(n, `${family} is fielded by ${n} trainers`).toBeLessThanOrEqual(cap);
      }
    });

    it('measures overlap against the smaller team', () => {
      const t = (id: string, fams: string[]) =>
        ({ id, team: { members: fams.map((f) => ({ familyId: f })) } }) as never;
      expect(teamOverlap(t('a', ['x', 'y']), t('b', ['x', 'z', 'w']))).toBe(0.5);
      expect(teamOverlap(t('a', ['x']), t('b', ['y']))).toBe(0);
    });
  });
}
