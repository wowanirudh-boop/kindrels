/**
 * Repetitive opponents (SKILL-AUDIT problem 9; track LEADERS-CORE). Report mode with a baseline
 * ceiling: the counts may fall, never rise. Lower `REPETITION_BASELINE` when a region fixes teams.
 */
import { describe, expect, it } from 'vitest';
import { FAMILY_TRAINER_CAP, repetitionReport, TEAM_OVERLAP_FLAG, teamOverlap } from './repetition';
import { REPETITION_BASELINE } from './repetitionBaseline';

const report = repetitionReport();

describe('repetitive opponents (problem 9)', () => {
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
