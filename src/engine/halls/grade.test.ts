import { describe, expect, it } from 'vitest';
import { HALL_GRADE_NAMES, hallGrade, hallGradeBonus, hallGradeStep } from './halls';

describe('the hall grade (owner decision v0.70)', () => {
  it('gives the top grade to a win at, under or up to two level steps over the master’s ace', () => {
    // Ace 8: the step is 3 levels, so up to 14 is grade 3, up to 20 grade 2.
    expect(hallGrade(3, 8)).toBe(3);
    expect(hallGrade(8, 8)).toBe(3);
    expect(hallGrade(14, 8)).toBe(3);
    expect(hallGrade(15, 8)).toBe(2);
    expect(hallGrade(20, 8)).toBe(2);
    expect(hallGrade(21, 8)).toBe(1);
  });

  it('scales the margin with the band: 10% and 20% over the ace at high levels', () => {
    expect(hallGradeStep(8)).toBe(3);
    expect(hallGradeStep(300)).toBe(15);
    expect(hallGrade(330, 300)).toBe(3);
    expect(hallGrade(331, 300)).toBe(2);
    expect(hallGrade(360, 300)).toBe(2);
    expect(hallGrade(361, 300)).toBe(1);
  });

  it('pays a small bonus for the top grade only', () => {
    expect(hallGradeBonus(3, 1200)).toBe(120);
    expect(hallGradeBonus(2, 1200)).toBe(0);
    expect(hallGradeBonus(1, 1200)).toBe(0);
    expect(hallGradeBonus(3, 9350)).toBe(935);
  });

  it('names every grade', () => {
    expect(HALL_GRADE_NAMES[3]).toBe('Masterful');
    expect(HALL_GRADE_NAMES[2]).toBe('Solid');
    expect(HALL_GRADE_NAMES[1]).toBe('Overpowered');
  });
});
